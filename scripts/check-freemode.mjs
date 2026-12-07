// Free-mode gate: the model writes the render component, retries reuse the
// same model, and a failed code write falls back to template mode.
//
// Uses a fake llm (no network, no cost) like check-routes.mjs. The fake
// records every stream call with its route and step, so the "never switches
// models" rule is asserted on the actual calls, not on the code's intent.
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { EventEmitter, once } from 'node:events'
import { Readable } from 'node:stream'
import { setTimeout as delay } from 'node:timers/promises'
// Must precede the Host import: it redirects DATA_DIR to a throwaway sandbox.
import './sandbox-data.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const mod = await import(pathToFileURL(join(here, '..', 'packages', 'aibench', 'index.js')).href)

let failed = 0
function check(label, condition, detail) {
  if (condition) {
    console.log(`PASS  ${label}`)
  } else {
    failed += 1
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`)
  }
}

// ---- validateFreeCode: pure checks, no Host ----
const good = `import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
export default function FreeClip(props) {
  const frame = useCurrentFrame();
  return <AbsoluteFill><div>{props.brief}</div></AbsoluteFill>;
}`
check('valid code passes', mod.validateFreeCode(good).ok)
check('Date.now is rejected', !mod.validateFreeCode(good.replace('useCurrentFrame()', 'Date.now()')).ok)
check('unseeded Math.random is rejected', !mod.validateFreeCode(`${good}\nconst x = Math.random();`).ok)
check('requestAnimationFrame is rejected', !mod.validateFreeCode(`${good}\nrequestAnimationFrame(() => {});`).ok)
check('CSS transition is rejected', !mod.validateFreeCode(good.replace('</div>', '</div>').replace('AbsoluteFill>', 'AbsoluteFill style={{ transition: "all 1s" }}>')).ok)
check('fetch is rejected', !mod.validateFreeCode(`${good}\nfetch('https://example.com');`).ok)
check('unknown import is rejected', !mod.validateFreeCode(`import { x } from 'three';\n${good}`).ok)
check('missing default export is rejected', !mod.validateFreeCode(good.replace('export default ', '')).ok)
check('comment containing export default is rejected', !mod.validateFreeCode('// export default function FreeClip() {}').ok)
check('incomplete TSX is rejected', !mod.validateFreeCode(good.replace('</AbsoluteFill>', '')).ok)
check('default JSX element is rejected as a component', !mod.validateFreeCode('export default <div />;').ok)
check('default scalar binding is rejected', !mod.validateFreeCode('const FreeClip = 42; export default FreeClip;').ok)
check('local typed component binding passes', mod.validateFreeCode(`import React from 'react';
import type { BnProps } from './storyboard';
const FreeClip: React.FC<BnProps> = () => <div />;
export { FreeClip as default };`).ok)
check('memo-wrapped local component passes', mod.validateFreeCode(`import React from 'react';
const FreeClip = () => <div />;
export default React.memo(FreeClip);`).ok)
check('complete components over the old 15 KiB limit pass', mod.validateFreeCode(`${good}\n// ${'x'.repeat(16 * 1024)}`).ok)
check('oversize code is rejected', !mod.validateFreeCode(`${good}\n// ${'x'.repeat(32 * 1024)}`).ok)
check('allowed ./theme import passes', mod.validateFreeCode(good.replace("from 'remotion'", "from 'remotion'\nimport { makeTheme } from './theme'")).ok)
check('invented getShotTiming import is rejected', !mod.validateFreeCode(`import { getShotTiming } from './storyboard';\n${good}`).ok)
check('invented getTheme import is rejected', !mod.validateFreeCode(`import { getTheme } from './theme';\n${good}`).ok)
check('bare getShotTiming call is rejected', !mod.validateFreeCode(`${good}\nconst t = getShotTiming(frame, 300, []);`).ok)
check('bare getTheme call is rejected', !mod.validateFreeCode(`${good}\nconst t = getTheme();`).ok)
check('locally defined getShotTiming passes', mod.validateFreeCode(`${good}\nconst getShotTiming = (f) => f;`).ok)
check('real storyboard/theme imports pass', mod.validateFreeCode(good.replace("from 'remotion'", "from 'remotion'\nimport { planStoryboard, snapToBeat } from './storyboard'\nimport { makeTheme } from './theme'")).ok)

// ---- stand in for the Host's webServer service (same shape as check-routes) ----
let handler = null
let llm = null
const registered = []
const fakeCtx = {
  inject(_deps, cb) {
    cb({
      webServer: {
        register(entry) {
          registered.push(entry)
          handler = entry.handler
          return () => undefined
        },
      },
    })
  },
  effect(fn) {
    const disposer = typeof fn === 'function' ? fn() : undefined
    return typeof disposer === 'function' ? disposer : () => undefined
  },
  get(name) {
    if (name === 'skills') return null
    if (name === 'llm') return llm
    return null
  },
  on() {
    return () => undefined
  },
  logger: { info() {}, warn() {}, error() {} },
}

mod.apply(fakeCtx)
check('apply registers one prefix route', registered.length === 1, `got ${registered.length}`)

function makeReq(method, url, body) {
  const text = body === undefined ? '' : JSON.stringify(body)
  const stream = Readable.from(text ? [Buffer.from(text, 'utf8')] : [])
  stream.method = method
  stream.url = url
  stream.headers = { host: '127.0.0.1:49658', 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(text)) }
  return stream
}

function makeRes() {
  const out = { status: 0, body: '', headers: {} }
  return {
    out,
    statusCode: 0,
    setHeader(name, value) { out.headers[String(name).toLowerCase()] = value },
    end(chunk) {
      if (chunk) out.body += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk)
      out.status = this.statusCode
      return this
    },
    write(chunk) {
      if (chunk) out.body += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk)
      return true
    },
    getHeaders() { return out.headers },
    getHeader(name) { return out.headers[String(name).toLowerCase()] },
  }
}

async function call(method, path, body) {
  const res = makeRes()
  await handler(makeReq(method, path, body), res)
  let json = null
  try {
    json = JSON.parse(res.out.body)
  } catch {
    json = null
  }
  return { status: res.out.status, json, raw: res.out.body }
}

// ---- fake llm: Terra first, records every call ----
const terra = 'kakouai/gpt-6.1-terra'
const sol = 'kakouai/gpt-6.2-sol'
const astra = 'kakouai/gpt-6.2-astra'
const deepseek = 'deepseek-account/deepseek-flash'
const catalog = [sol, astra, terra, deepseek]
const providers = ['kakouai', 'deepseek-account']
const calls = []
let codeReplies = [good]
let codeCallCount = 0
let directorReply = { templateId: 'explainer.bayes', agentId: 'aibench-explainer' }
let scriptReply = { title: 'Bayes', shots: [{ kind: 'hook', copy: 'Prior' }, { kind: 'cta', copy: 'Use evidence' }] }
llm = {
  listProviders: () => providers.map((id) => ({ id })),
  listModels: async (provider) => catalog
    .filter((route) => route.startsWith(provider + '/'))
    .map((route) => ({ id: route.slice(provider.length + 1) })),
  async *stream({ provider, model, system, messages, maxTokens, signal }) {
    const route = `${provider}/${model}`
    const step = system.includes('code writer') ? 'code' : system.includes('scriptwriter') ? 'script' : 'director'
    calls.push({ route, step, maxTokens, prompt: messages?.[0]?.content?.[0]?.text ?? '' })
    if (step === 'code') {
      codeCallCount += 1
      const reply = codeReplies[Math.min(codeCallCount - 1, codeReplies.length - 1)]
      if (typeof reply === 'function') {
        yield* reply({ maxTokens, signal })
      } else {
        yield { type: 'text-delta', text: reply }
      }
      return
    }
    const reply = step === 'script' ? scriptReply : directorReply
    yield { type: 'text-delta', text: JSON.stringify(reply) }
  },
}

const direct = (body) => call('POST', '/aibench-api/director', { prompt: '做一支10秒竖版短片，讲清楚什么是贝叶斯公式', ...body })
const codeCalls = () => calls.filter((c) => c.step === 'code').map((c) => c.route)

// 1. Happy path: free mode writes code with the first route only.
calls.length = 0
codeCallCount = 0
codeReplies = [good]
const happy = await direct({ freeMode: true })
check('free mode director is 200', happy.status === 200, `got ${happy.status} ${happy.raw.slice(0, 160)}`)
check('free mode is applied', happy.json?.project?.freeMode === true)
check('code is stored on the project', typeof happy.json?.project?.code?.code === 'string' && happy.json.project.code.code.includes('FreeClip'))
check('code source is llm', happy.json?.project?.code?.source === 'llm')
check('code step used Terra once', codeCalls().join() === terra, codeCalls().join())
check('director reports free mode applied', happy.json?.director?.freeMode?.applied === true)

// 1b. The code-writer prompt names the real shot fields, so the model does
// not invent {type, text} again (2026-12-03: blank title, 4 hand fixes).
const codePrompt = (calls.find((c) => c.step === 'code')?.prompt ?? '')
check('code prompt lists the real shot fields', codePrompt.includes('shot.copy') && codePrompt.includes('shot.caption') && codePrompt.includes('shot.steps') && codePrompt.includes('shot.weight'), codePrompt.slice(0, 120))
check('code prompt forbids invented raw shot fields', codePrompt.includes('Do not invent raw shot fields') && codePrompt.includes('type, text, title, subtitle, index, from or durationFrames'))
check('code prompt explains planned frame and step timing', codePrompt.includes('resolveStoryboard(props).shots') && codePrompt.includes('[from, from + durationFrames)') && codePrompt.includes('step.at with frame - from'))
check('code prompt allows real ScriptShot overrides', codePrompt.includes('name, card, motion and transition overrides'))
check('code prompt lists storyboard type imports', codePrompt.includes('Types from ./storyboard (use import type)') && codePrompt.includes('BnParams, BnProps, ShotStep, Shot and Storyboard.'))
check('code prompt demands vertical fill', codePrompt.includes('Fill the frame vertically too'), codePrompt.slice(0, 120))

// 2. Retry: first code fails validation, second passes — same model both times.
calls.length = 0
codeCallCount = 0
codeReplies = [`${good}\nconst t = Date.now();`, good]
const retry = await direct({ freeMode: true })
check('retry director is 200', retry.status === 200, `got ${retry.status}`)
check('retry still applies free mode', retry.json?.project?.freeMode === true)
check('retry used Terra twice, never another model', codeCalls().join() === [terra, terra].join(), codeCalls().join())

// 2b. Code wrapped in prose + a fence is still extracted and applied.
calls.length = 0
codeCallCount = 0
codeReplies = [`这是你要的代码：\n\`\`\`tsx\n${good}\n\`\`\``]
const fenced = await direct({ freeMode: true })
check('fenced code director is 200', fenced.status === 200, `got ${fenced.status}`)
check('fenced code is extracted and applied', fenced.json?.project?.freeMode === true && fenced.json?.project?.code?.code === good, fenced.json?.project?.code?.code?.slice(0, 80))

// A virtual clock drives the real AbortSignal passed to the model.
const clock = {
  time: 0,
  timers: [],
  tick(ms) {
    this.time += ms
    for (const timer of this.timers) {
      if (timer.end <= this.time && !timer.controller.signal.aborted) {
        timer.controller.abort(new DOMException('Test deadline exceeded', 'TimeoutError'))
      }
    }
  },
}
const originalTimeout = AbortSignal.timeout
AbortSignal.timeout = (ms) => {
  const controller = new AbortController()
  clock.timers.push({ end: clock.time + ms, controller })
  return controller.signal
}

// Simulate a provider that spends its initial output budget entirely on reasoning.
calls.length = 0
codeCallCount = 0
codeReplies = [async function* () {
  yield { type: 'reasoning-delta', text: 'simulated reasoning, never persisted' }
  yield { type: 'finish', reason: { kind: 'max-tokens' } }
}, async function* ({ signal }) {
  yield { type: 'reasoning-delta', text: 'long reasoning' }
  // Advance the same timers used by the production deadlines, without waiting minutes.
  clock.tick(83_600)
  signal.throwIfAborted()
  yield { type: 'text-delta', text: good }
  clock.tick(18_300)
  signal.throwIfAborted()
  yield { type: 'finish', reason: { kind: 'stop' } }
}]
const reasoning = await direct({ freeMode: true, model: deepseek })
const thinkingAttempts = reasoning.json?.director?.freeMode?.attempts ?? []
check('reasoning-only exhaustion recovers on the same model', reasoning.json?.project?.freeMode === true && codeCalls().join() === [deepseek, deepseek].join())
check('free code starts at 16000 tokens and increases the exhausted budget', thinkingAttempts[0]?.maxTokens === 16000 && thinkingAttempts[1]?.maxTokens > thinkingAttempts[0].maxTokens)
check('deadline covers the reported 102-second response', thinkingAttempts[0]?.timeoutMs === 240_000)
check('reasoning-only finish is distinguished from validation failure', thinkingAttempts[0]?.sawReasoning === true && thinkingAttempts[0]?.firstTextMs === null && thinkingAttempts[0]?.outcome === 'output_limit')
check('reasoning content is never stored', !reasoning.raw.includes('simulated reasoning, never persisted'))

calls.length = 0
codeCallCount = 0
codeReplies = [async function* () {
  yield { type: 'finish', reason: { kind: 'error', failure: { code: 'INVALID_REQUEST', message: 'max_tokens exceeds the maximum allowed' } } }
}, good]
const smallerBudget = await direct({ freeMode: true })
check('provider token ceiling is handled on the same model', smallerBudget.json?.project?.freeMode === true && codeCalls().join() === [terra, terra].join() && calls.filter((c) => c.step === 'code')[1]?.maxTokens === 8000)

calls.length = 0
codeCallCount = 0
codeReplies = [async function* () {
  yield { type: 'finish', reason: { kind: 'aborted', failure: { code: 'ABORTED', message: 'Request was aborted' } } }
}]
const aborted = await direct({ freeMode: true })
check('provider abort reports its own cause and avoids duplicate calls', aborted.json?.director?.freeMode?.reason === 'aborted' && codeCallCount === 1)

calls.length = 0
codeCallCount = 0
codeReplies = [async function* ({ signal }) {
  yield { type: 'reasoning-delta', text: 'still thinking' }
  clock.tick(240_000)
  signal.throwIfAborted()
}]
const timedOut = await direct({ freeMode: true })
check('elapsed deadline is reported as timeout without retry', timedOut.json?.director?.freeMode?.reason === 'timeout' && codeCallCount === 1)
AbortSignal.timeout = originalTimeout

const response = Object.assign(new EventEmitter(), makeRes())
const codeStarted = once(response, 'code-started')
let cancelledSignal
codeReplies = [async function* ({ signal }) {
  cancelledSignal = signal
  response.emit('code-started')
  await delay(1000, undefined, { signal })
}]
codeCallCount = 0
const beforeCancel = (await call('GET', '/aibench-api/projects')).json.items.length
const pending = handler(makeReq('POST', '/aibench-api/director', { prompt: 'Explain Bayes', freeMode: true }), response)
await codeStarted
response.emit('close')
await pending
check('disconnect aborts writing without saving a project', cancelledSignal?.aborted && response.out.status === 0 && (await call('GET', '/aibench-api/projects')).json.items.length === beforeCancel)

// 3. Free mode on a non-Explainer template is a 400, not a silent downgrade.
calls.length = 0
codeCallCount = 0
codeReplies = [good]
const wrongAgent = await direct({ freeMode: true, templateId: 'reel.feature' })
check('free mode on Reel is 400', wrongAgent.status === 400, `got ${wrongAgent.status}`)
check('incompatible template pin spends no model calls', calls.length === 0)
const wrongAgentPin = await direct({ freeMode: true, agentId: 'aibench-reel' })
check('incompatible agent pin is rejected before planning', wrongAgentPin.status === 400 && calls.length === 0)

// Even if the model suggests a Reel, the allowed catalog and fallback stay Explainer.
codeCallCount = 0
directorReply = { templateId: 'reel.feature', agentId: 'aibench-reel' }
const unpinned = await direct({ freeMode: true, mode: 'random' })
const directorPrompt = calls.find((c) => c.step === 'director')?.prompt ?? ''
check('unpinned free mode offers Explainer templates only', directorPrompt.includes('explainer.bayes') && !directorPrompt.includes('reel.feature') && !directorPrompt.includes('aibench-reel'))
check('unpinned free mode overrides an out-of-catalog reply', unpinned.status === 200 && unpinned.json?.project?.agentId === 'aibench-explainer' && unpinned.json?.project?.freeMode === true)
directorReply = { templateId: 'explainer.bayes', agentId: 'aibench-explainer' }

// 4. Code that never validates: three attempts, all Terra, template fallback.
calls.length = 0
codeCallCount = 0
codeReplies = [good.replace('</AbsoluteFill>', ''), '// export default function FreeClip() {}', 'export default <div />;']
const fallen = await direct({ freeMode: true })
check('unfixable code still returns 200 (template fallback)', fallen.status === 200, `got ${fallen.status}`)
check('fallback project is not free mode', fallen.json?.project?.freeMode === false)
check('fallback reports the code error', typeof fallen.json?.director?.freeMode?.error === 'string' && fallen.json.director.freeMode.error.length > 0)
check('three code attempts, all Terra, never Astra or Sol', codeCalls().join() === [terra, terra, terra].join(), codeCalls().join())

// 5. Free mode off: nothing about code is touched.
calls.length = 0
codeCallCount = 0
codeReplies = [good]
const plain = await direct({})
check('plain director is 200', plain.status === 200, `got ${plain.status}`)
check('plain project has no free-mode code', plain.json?.project?.freeMode === false && plain.json?.project?.code === null)
check('plain director made no code calls', codeCalls().length === 0, codeCalls().join())

// 6. Script rewrites invalidate the component tied to the previous words.
calls.length = 0
scriptReply = { title: 'New story', shots: [{ kind: 'hook', copy: 'A new opening' }, { kind: 'cta', copy: 'A new close' }] }
const projectPath = `/aibench-api/projects/${happy.json?.project?.id}`
const rewritten = await call('POST', `${projectPath}/script`, { prompt: 'Rewrite the story' })
check('free-mode project can be rewritten', rewritten.status === 200 && rewritten.json?.storyboard?.shots?.[0]?.copy === 'A new opening')
check('rewrite invalidates old component without another code call', rewritten.json?.project?.freeMode === false && rewritten.json?.project?.code === null && codeCalls().length === 0)
const persisted = await call('GET', projectPath)
check('rewritten script and template mode are persisted', persisted.json?.project?.script?.shots?.[0]?.copy === 'A new opening' && persisted.json?.project?.freeMode === false && persisted.json?.project?.code === null)

if (failed > 0) {
  console.log(`\n${failed} free-mode check(s) failed`)
  process.exit(1)
}
console.log('\nfree-mode checks ok')
