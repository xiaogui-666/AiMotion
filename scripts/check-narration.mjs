import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DEFAULT_NARRATION_VOICE, muxNarration, prepareNarration } from '../packages/aibench/narration.js'

const ffmpegPath = process.env.AIBENCH_FFMPEG || 'ffmpeg'
const ffprobePath = process.env.AIBENCH_FFPROBE || 'ffprobe'
const workDir = await mkdtemp(join(tmpdir(), 'aibench-narration-check-'))
const sampleRate = 48_000

function ffmpeg(...args) {
  return execFileSync(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-nostdin', ...args])
}

function probe(path) {
  return JSON.parse(execFileSync(ffprobePath, [
    '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,duration', '-of', 'json', path,
  ], { encoding: 'utf8' })).streams
}

function waveform(path) {
  return ffmpeg('-i', path, '-map', '0:a:0', '-ar', String(sampleRate), '-ac', '1', '-f', 'f32le', 'pipe:1')
}

function toneStrength(wave, frequency, start, end) {
  const first = Math.round(start * sampleRate)
  const last = Math.round(end * sampleRate)
  let real = 0
  let imaginary = 0
  for (let sample = first; sample < last; sample++) {
    const value = wave.readFloatLE(sample * 4)
    const phase = 2 * Math.PI * frequency * sample / sampleRate
    real += value * Math.cos(phase)
    imaginary += value * Math.sin(phase)
  }
  return 2 * Math.hypot(real, imaginary) / (last - first)
}

function assertSilent(wave, start, end) {
  const window = wave.subarray(Math.round(start * sampleRate) * 4, Math.round(end * sampleRate) * 4)
  assert.ok(window.length > 0)
  assert.ok(window.every((value) => value === 0), `expected silence from ${start} s to ${end} s`)
}

function videoDigest(path) {
  return ffmpeg('-i', path, '-map', '0:v:0', '-c', 'copy', '-f', 'hash', '-').toString().trim()
}

try {
  const storyboard = {
    fps: 30,
    totalFrames: 90,
    shots: [
      { from: 9, durationFrames: 21, caption: '  中文字幕  ', copy: '非旁白标题' },
      { from: 30, durationFrames: 15, caption: null, copy: '' },
      { from: 48, durationFrames: 27, caption: null, copy: '后备标题' },
    ],
  }
  const tools = { ffmpegPath, ffprobePath }
  const spoken = []
  const { audioPath, narratedShots, cleanup } = await prepareNarration({
    storyboard, workDir, ...tools,
    synthesize: ({ text, voice, outputPath }) => {
      assert.equal(voice, DEFAULT_NARRATION_VOICE)
      spoken.push(text)
      const [frequency, duration] = text === '中文字幕' ? [700, 2.4] : [1200, 0.3]
      ffmpeg('-f', 'lavfi', '-i', `sine=frequency=${frequency}:duration=${duration}`, '-f', 'wav', outputPath)
    },
  })
  assert.equal(narratedShots, 2)
  assert.deepEqual(spoken, ['中文字幕', '后备标题'])
  const voice = waveform(audioPath)
  assert.equal(voice.length / 4, 3 * sampleRate)
  assertSilent(voice, 0, 0.3)
  assert.ok(toneStrength(voice, 700, 0.32, 0.48) > 0.03, 'long clip starts within the first shot')
  assert.ok(toneStrength(voice, 700, 0.75, 0.90) > 0.03, 'long clip fills the first shot')
  assertSilent(voice, 1, 1.6)
  assert.ok(toneStrength(voice, 1200, 1.62, 1.78) > 0.03, 'second clip starts in its own shot')
  assertSilent(voice, 1.92, 3)

  const dryVideo = join(workDir, 'silent.mp4')
  const originalVideo = join(workDir, 'original.mp4')
  const dubbedVideo = join(workDir, 'dubbed.mp4')
  const mutedOriginalVideo = join(workDir, 'muted-original.mp4')
  const picture = 'color=c=black:size=64x64:rate=30:duration=3'
  ffmpeg('-f', 'lavfi', '-i', picture, '-c:v', 'mpeg4', dryVideo)
  ffmpeg('-i', dryVideo, '-f', 'lavfi', '-i', 'sine=frequency=400:duration=2', '-c:v', 'copy', '-c:a', 'aac', originalVideo)

  await muxNarration({ videoPath: dryVideo, outputPath: dubbedVideo, audioPath, ...tools })
  const streams = probe(dubbedVideo)
  assert.equal(streams.length, 2)
  assert.equal(streams.find((stream) => stream.codec_type === 'audio')?.codec_name, 'aac')
  assert.equal(Number(streams.find((stream) => stream.codec_type === 'audio')?.duration), 3)
  const imageDigest = videoDigest(dryVideo)
  assert.equal(videoDigest(dubbedVideo), imageDigest)
  assert.ok(toneStrength(waveform(dubbedVideo), 700, 0.4, 0.6) > 0.025)

  await muxNarration({ videoPath: originalVideo, outputPath: mutedOriginalVideo, audioPath, preserveOriginalAudio: false, ...tools })
  const noOriginal = waveform(mutedOriginalVideo)
  assert.ok(toneStrength(noOriginal, 400, 0.4, 0.6) < 0.002)
  assert.ok(toneStrength(noOriginal, 700, 0.4, 0.6) > 0.025)

  await assert.rejects(muxNarration({
    videoPath: originalVideo, outputPath: originalVideo, audioPath: join(workDir, 'missing.wav'), ...tools,
  }), /Narration MP4 mux failed/)
  assert.ok(toneStrength(waveform(originalVideo), 400, 0.4, 0.6) > 0.08, 'failed mux did not replace original audio')
  await muxNarration({ videoPath: originalVideo, outputPath: originalVideo, audioPath, ...tools })
  const mixed = waveform(originalVideo)
  assert.ok(toneStrength(mixed, 400, 0.4, 0.6) > 0.01)
  assert.ok(toneStrength(mixed, 700, 0.4, 0.6) > 0.025)
  assert.equal(videoDigest(originalVideo), imageDigest)

  await cleanup()
  const beforeFailure = await readdir(workDir)
  assert.ok(beforeFailure.every((item) => item.endsWith('.mp4')), 'temporary media directories were removed')
  await assert.rejects(prepareNarration({
    storyboard, workDir, ...tools,
    synthesize: () => { throw new Error('offline fake TTS failure') },
  }), /Narration shot 1 synthesis failed: offline fake TTS failure/)
  assert.deepEqual(await readdir(workDir), beforeFailure)
  await assert.rejects(prepareNarration({
    storyboard, workDir, ...tools, ffprobePath: join(workDir, 'not-ffprobe'),
    synthesize: () => {},
  }), /Narration shot 1 audio probe failed: cannot find .*Install it or set AIBENCH_FFPROBE/)
  assert.deepEqual(await readdir(workDir), beforeFailure)

  console.log('Narration passed offline. Verified Chinese text selection, timing, MP4 video copy, audio preservation and cleanup.')
} finally {
  await rm(workDir, { recursive: true, force: true })
}
