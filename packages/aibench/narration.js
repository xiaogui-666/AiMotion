import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { promisify } from 'node:util'

export const DEFAULT_NARRATION_VOICE = 'zh-CN-XiaoxiaoNeural'
const SAMPLE_RATE = 48_000
const TTS_TIMEOUT_MS = 45_000
const MEDIA_TIMEOUT_MS = 120_000
const NORMALIZE_AUDIO = `aresample=${SAMPLE_RATE}:async=1:first_pts=0,aformat=sample_fmts=fltp:channel_layouts=stereo`
const runFile = promisify(execFile)

async function runTool(command, args, { label, setting, signal, timeout = MEDIA_TIMEOUT_MS }) {
  try {
    signal?.throwIfAborted()
    const { stdout } = await runFile(command, args, {
      timeout,
      killSignal: 'SIGKILL',
      windowsHide: true,
      signal,
    })
    return stdout
  } catch (error) {
    let detail
    if (signal?.aborted) detail = 'cancelled'
    else if (error.code === 'ENOENT') detail = `cannot find ${command}. Install it or set ${setting}`
    else if (error.killed && error.signal === 'SIGKILL') detail = `timed out after ${timeout / 1000} seconds`
    else detail = error.stderr?.trim().slice(-900) || error.code || error.message
    throw new Error(`${label}: ${detail}`, { cause: error })
  }
}

function runFfmpeg(ffmpegPath, args, options) {
  return runTool(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-nostdin', ...args], {
    ...options,
    setting: 'AIBENCH_FFMPEG',
  })
}

async function probeMedia(ffprobePath, mediaPath, { label, signal }) {
  const stdout = await runTool(ffprobePath, [
    '-v', 'error', '-show_entries', 'stream=codec_type,duration:format=duration', '-of', 'json', mediaPath,
  ], { label, signal, setting: 'AIBENCH_FFPROBE' })
  try {
    return JSON.parse(stdout)
  } catch (error) {
    throw new Error(`${label}: ffprobe returned invalid JSON`, { cause: error })
  }
}

function streamDuration(stream, media) {
  for (const value of [stream?.duration, media.format?.duration]) {
    const duration = Number(value)
    if (Number.isFinite(duration) && duration > 0) return duration
  }
  return null
}

async function synthesizeWithEdge({ text, voice, outputPath, signal }) {
  const localCommand = join(homedir(), '.local', 'share', 'aibench', 'tts', 'bin', 'edge-tts')
  const command = process.env.AIBENCH_EDGE_TTS || (existsSync(localCommand) ? localCommand : 'edge-tts')
  const textPath = `${outputPath}.txt`
  await writeFile(textPath, text, { encoding: 'utf8', signal })
  await runTool(command, ['--no-progress', '--voice', voice, '--file', textPath, '--write-media', outputPath], {
    label: 'Edge TTS',
    setting: 'AIBENCH_EDGE_TTS',
    timeout: TTS_TIMEOUT_MS,
    signal,
  })
}

function narrationTimeline(storyboard) {
  const { fps, totalFrames, shots } = storyboard ?? {}
  if (!Number.isFinite(fps) || fps <= 0 || !Number.isSafeInteger(totalFrames) || totalFrames <= 0 || !Array.isArray(shots)) {
    throw new Error('Narration requires a planned storyboard with fps, totalFrames and shots')
  }
  const toSamples = (frame) => Math.round(frame * SAMPLE_RATE / fps)
  const totalSamples = toSamples(totalFrames)
  if (!Number.isSafeInteger(totalSamples) || totalSamples <= 0) {
    throw new Error('Narration storyboard duration is out of range')
  }
  const timeline = Array.from(shots, (shot, index) => {
    const { from, durationFrames, caption, copy } = shot ?? {}
    const end = from + durationFrames
    const label = `Narration shot ${index + 1}`
    if (!Number.isSafeInteger(from) || !Number.isSafeInteger(durationFrames) ||
        from < 0 || durationFrames <= 0 || end > totalFrames || toSamples(end) <= toSamples(from)) {
      throw new Error(`${label}: invalid frame range`)
    }
    const text = (typeof caption === 'string' && caption.trim()) || (typeof copy === 'string' && copy.trim()) || ''
    return { label, index, start: toSamples(from), end: toSamples(end), text }
  }).sort((a, b) => a.start - b.start)
  for (let i = 1; i < timeline.length; i++) {
    if (timeline[i].start < timeline[i - 1].end) {
      throw new Error(`${timeline[i].label}: overlaps the previous shot`)
    }
  }
  return { totalSamples, lines: timeline.filter(({ text }) => text) }
}

/**
 * Pre-render speech into a WAV covering the whole storyboard. Call cleanup()
 * after using the WAV. workDir, if given, is an existing writable directory.
 * A test synthesizer can write any FFmpeg-readable audio to outputPath.
 */
export async function prepareNarration({
  storyboard,
  workDir = tmpdir(),
  voice = DEFAULT_NARRATION_VOICE,
  synthesize = synthesizeWithEdge,
  ffmpegPath = process.env.AIBENCH_FFMPEG || 'ffmpeg',
  ffprobePath = process.env.AIBENCH_FFPROBE || 'ffprobe',
  signal,
}) {
  const { totalSamples, lines } = narrationTimeline(storyboard)
  if (lines.length === 0) throw new Error('Narration storyboard contains no captions or shot copy to speak')
  signal?.throwIfAborted()
  const dir = await mkdtemp(join(resolve(workDir), 'aibench-narration-'))
  const cleanup = () => rm(dir, { recursive: true, force: true })
  try {
    const inputs = []
    const filters = []
    const labels = []
    for (const { label, index, start, end, text } of lines) {
      const clipPath = join(dir, `shot-${index + 1}.mp3`)
      signal?.throwIfAborted()
      try {
        await synthesize({ text, voice, outputPath: clipPath, signal })
      } catch (error) {
        throw new Error(`${label} synthesis failed: ${error?.message ?? String(error)}`, { cause: error })
      }
      const media = await probeMedia(ffprobePath, clipPath, { label: `${label} audio probe failed`, signal })
      const audio = media.streams?.find(({ codec_type }) => codec_type === 'audio')
      const duration = streamDuration(audio, media)
      if (!audio || duration === null) throw new Error(`${label}: TTS did not produce timed audio`)

      const samples = end - start
      // Keep modest overruns intelligible by speeding them up. The trim remains
      // authoritative when a line is too long or the decoder rounds differently.
      const speed = Math.min(2, duration * SAMPLE_RATE / samples)
      const tempo = speed > 1 ? `,atempo=${speed.toFixed(6)}` : ''
      const fadeSamples = Math.min(960, Math.floor(samples / 2))
      const fade = speed >= 1 && fadeSamples > 0 ? `,afade=t=out:ss=${samples - fadeSamples}:ns=${fadeSamples}` : ''
      const outputLabel = `[shot${index}]`
      filters.push(
        `[${labels.length}:a:0]${NORMALIZE_AUDIO}${tempo},atrim=end_sample=${samples}${fade},adelay=${start}S:all=1${outputLabel}`,
      )
      inputs.push('-i', clipPath)
      labels.push(outputLabel)
    }

    const mix = labels.length > 1 ? `amix=inputs=${labels.length}:duration=longest:normalize=0,` : ''
    filters.push(`${labels.join('')}${mix}apad=whole_len=${totalSamples},atrim=end_sample=${totalSamples}[voice]`)
    const audioPath = join(dir, 'narration.wav')
    await runFfmpeg(ffmpegPath, [
      ...inputs, '-filter_complex', filters.join(';'), '-map', '[voice]', '-c:a', 'pcm_s16le', audioPath,
    ], { label: 'Narration timeline assembly failed', signal })
    return { audioPath, narratedShots: lines.length, cleanup }
  } catch (error) {
    await cleanup().catch(() => {})
    throw error
  }
}

/**
 * Attach narration to an MP4 without re-encoding its video. Existing audio, if
 * retained, is mixed underneath the voice. The completed MP4 is moved into
 * place only after FFmpeg succeeds, including when outputPath equals videoPath.
 */
export async function muxNarration({
  videoPath,
  audioPath,
  outputPath,
  preserveOriginalAudio = true,
  ffmpegPath = process.env.AIBENCH_FFMPEG || 'ffmpeg',
  ffprobePath = process.env.AIBENCH_FFPROBE || 'ffprobe',
  signal,
}) {
  const video = resolve(videoPath)
  const output = resolve(outputPath)
  const media = await probeMedia(ffprobePath, video, { label: 'Rendered MP4 probe failed', signal })
  const videoStream = media.streams?.find(({ codec_type }) => codec_type === 'video')
  const duration = streamDuration(videoStream, media)
  if (!videoStream || duration === null) throw new Error('Rendered MP4 has no timed video stream')

  const hasOriginal = preserveOriginalAudio && media.streams?.some(({ codec_type }) => codec_type === 'audio')
  const samples = Math.round(duration * SAMPLE_RATE)
  const fit = `apad=whole_len=${samples},atrim=end_sample=${samples}`
  const filter = hasOriginal
    ? `[0:a:0]${NORMALIZE_AUDIO}[original];[1:a:0]${NORMALIZE_AUDIO}[voice];` +
      `[original][voice]amix=inputs=2:duration=longest:weights='0.25 0.75':normalize=0,${fit}[audio]`
    : `[1:a:0]${NORMALIZE_AUDIO},${fit}[audio]`
  const dir = await mkdtemp(join(dirname(output), '.aibench-mux-'))
  try {
    const staged = join(dir, 'muxed.mp4')
    await runFfmpeg(ffmpegPath, [
      '-i', video, '-i', resolve(audioPath), '-filter_complex', filter,
      '-map', '0:v:0', '-map', '[audio]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
      '-movflags', '+faststart', staged,
    ], { label: 'Narration MP4 mux failed', signal })
    signal?.throwIfAborted()
    await rename(staged, output)
    return output
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {})
  }
}
