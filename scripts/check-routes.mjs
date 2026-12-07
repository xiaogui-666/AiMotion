// HTTP-contract gate: exercise the Host's route table without DSH.
//
// `apply()` registers one prefix handler with `webServer`; this script stands in
// for that service, captures the handler, and drives real request objects through
// it. That covers the wiring the unit-level checks cannot see — path matching,
// status codes, and the JSON envelope the panel parses.
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { Readable } from 'node:stream'
// Must precede the Host import: it redirects DATA_DIR to a throwaway sandbox so
// the Forge draft assertions cannot litter the user's real data dir.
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

// ---- stand in for the Host's webServer service ----
let handler = null
let llm = null
let defaultModel = null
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
    // The Host runs the effect body and keeps its disposer; the route is only
    // registered because of this call, so the stand-in must run it too.
    const disposer = typeof fn === 'function' ? fn() : undefined
    return typeof disposer === 'function' ? disposer : () => undefined
  },
  get(name) {
    if (name === 'skills') return null
    if (name === 'llm') return llm
    if (name === 'agentDefaultModel' && defaultModel) return { currentSelection: () => defaultModel }
    return null
  },
  on() {
    return () => undefined
  },
  logger: { info() {}, warn() {}, error() {} },
}

mod.apply(fakeCtx)
check('apply registers one prefix route', registered.length === 1, `got ${registered.length}`)
check('route path is the documented prefix', registered[0] && registered[0].path === '/aibench-api', registered[0] && registered[0].path)
check('route kind is prefix', registered[0] && registered[0].kind === 'prefix', registered[0] && registered[0].kind)
check('handler is callable', typeof handler === 'function')

// ---- minimal req/res ----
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
    setHeader(name, value) {
      out.headers[String(name).toLowerCase()] = value
    },
    end(chunk) {
      if (chunk) out.body += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk)
      out.status = this.statusCode
      return this
    },
    write(chunk) {
      if (chunk) out.body += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk)
      return true
    },
    getHeaders() {
      return out.headers
    },
    getHeader(name) {
      return out.headers[String(name).toLowerCase()]
    },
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

// ---- routes ----
const info = await call('GET', '/aibench-api/panel/info')
check('GET /panel/info is 200', info.status === 200, `got ${info.status}`)
check('panel/info reports forge enabled', info.json && info.json.features && info.json.features.forge === true, JSON.stringify(info.json && info.json.features))

const bp = await call('GET', '/aibench-api/forge/blueprint')
check('GET /forge/blueprint is 200', bp.status === 200, `got ${bp.status}`)
check('blueprint carries the track table', bp.json && bp.json.blueprint && bp.json.blueprint.tracks.length === 5)

const draftsEmpty = await call('GET', '/aibench-api/forge/drafts')
check('GET /forge/drafts is 200', draftsEmpty.status === 200, `got ${draftsEmpty.status}`)
check('drafts is a list', draftsEmpty.json && Array.isArray(draftsEmpty.json.items))

const noGoal = await call('POST', '/aibench-api/forge/drafts', {})
check('POST /forge/drafts without a goal is 400', noGoal.status === 400, `got ${noGoal.status}`)

const created = await call('POST', '/aibench-api/forge/drafts', {
  goal: 'route-check 命令行工具开场',
  track: '1.5',
  durationSec: 12,
  beatBpm: 128,
})
check('POST /forge/drafts is 200', created.status === 200, `got ${created.status} ${created.raw.slice(0, 120)}`)
const draftId = created.json && created.json.draft && created.json.draft.id
check('created draft has an id', typeof draftId === 'string' && draftId.startsWith('f_'), String(draftId))
check('created draft validates', created.json && created.json.validation && created.json.validation.ok === true, JSON.stringify(created.json && created.json.validation && created.json.validation.errors))
const files = (created.json && created.json.draft && created.json.draft.files) || []
const paths = files.map((f) => f.path)
check(
  'created draft ships manifest + template + skill',
  paths.includes('manifest.json') && paths.some((p) => p.startsWith('templates/')) && paths.some((p) => p.endsWith('SKILL.md')),
  paths.join(','),
)
check('draft.json is not advertised as a package file', !paths.includes('draft.json'), paths.join(','))

const got = await call('GET', `/aibench-api/forge/drafts/${draftId}`)
check('GET /forge/drafts/:id is 200', got.status === 200, `got ${got.status}`)
check('the draft is in the list', (await call('GET', '/aibench-api/forge/drafts')).json.items.some((d) => d.id === draftId))

const refined = await call('POST', `/aibench-api/forge/drafts/${draftId}/refine`, {})
check('refine without a model is still 200', refined.status === 200, `got ${refined.status}`)
check('refine says it was skipped, not failed', refined.json && refined.json.ok === true && refined.json.refined === false, JSON.stringify(refined.json && refined.json.reason))

const acme = 'acme/chat-1'
const forgeCalls = []
const skill = files.find((file) => file.path.endsWith('SKILL.md'))?.content ?? ''
llm = {
  listProviders: () => [{ id: 'acme' }],
  listModels: async () => [{ id: 'chat-1', inputModalities: ['text'] }],
  async *stream({ provider, model }) {
    forgeCalls.push(`${provider}/${model}`)
    yield { type: 'text-delta', text: skill + '\nForge routing check.\n' }
  },
}
const refinedByAcme = await call('POST', `/aibench-api/forge/drafts/${draftId}/refine`, {})
check('Forge refines through the host-configured Acme model', refinedByAcme.status === 200 && refinedByAcme.json?.refined === true && refinedByAcme.json?.validation?.ok === true && forgeCalls.join() === acme, forgeCalls.join())
llm = null

const ghost = await call('GET', '/aibench-api/forge/drafts/f_nope')
check('unknown draft is 404', ghost.status === 404, `got ${ghost.status}`)

const ghostInstall = await call('POST', '/aibench-api/forge/drafts/f_nope/install', {})
check('installing an unknown draft is 404', ghostInstall.status === 404, `got ${ghostInstall.status}`)

const removed = await call('DELETE', `/aibench-api/forge/drafts/${draftId}`)
check('DELETE /forge/drafts/:id is 200', removed.status === 200, `got ${removed.status}`)
check('the draft is gone', !(await call('GET', '/aibench-api/forge/drafts')).json.items.some((d) => d.id === draftId))

// Record actual stream arguments separately for selection and script authoring.
const calls = []
const failOnce = new Set()
const sol = 'kakouai/gpt-6.2-sol'
const astra = 'kakouai/gpt-6.2-astra'
const terra = 'kakouai/gpt-6.1-terra'
const deepseek = 'deepseek-account/deepseek-flash'
let catalog = [sol, astra, terra, deepseek]
let providers = ['kakouai', 'deepseek-account']
llm = {
  listProviders: () => providers.map((id) => ({ id })),
  listModels: async (provider) => {
    if (provider === 'broken') throw new Error('test catalog unavailable')
    return catalog.filter((route) => route.startsWith(provider + '/')).map((route) => ({ id: route.slice(provider.length + 1) }))
  },
  async *stream({ provider, model, system }) {
    const route = `${provider}/${model}`
    calls.push(route)
    if (failOnce.delete(route)) throw new Error('test provider unavailable')
    const reply = system.includes('template director') ? designedReply : system.includes('scriptwriter')
      ? { title: 'Bayes', shots: [{ kind: 'hook', copy: 'Prior' }, { kind: 'cta', copy: 'Use evidence' }] }
      : { templateId: 'explainer.bayes', agentId: 'aibench-explainer' }
    yield { type: 'text-delta', text: JSON.stringify(reply) }
  },
}
const direct = (options) => call('POST', '/aibench-api/director', { prompt: '贝叶斯公式', ...options })
for (const model of ['bad', 'unconfigured/model', 'kakouai/gpt-6.1-typo']) {
  const result = await direct({ model })
  check(`invalid route ${model} returns 400 before streaming`, result.status === 400 && !calls.length)
}
const models = await call('GET', '/aibench-api/director/models')
check('panel catalog puts Terra first without changing the Host models', models.status === 200 && models.json?.available?.map(({ provider, model }) => `${provider}/${model}`).join() === [terra, astra, sol, deepseek].join())
async function checkSelection(label, options, expected) {
  calls.length = 0
  const result = await direct(options)
  check(label, result.status === 200 && result.json?.director?.source === 'llm' && result.json?.director?.script?.source === 'llm' && calls.join() === expected.join(), calls.join())
}
[terra, sol].forEach((route) => failOnce.add(route))
await checkSelection('video uses Terra first, falls back to Sol at most, never auto-tries Astra', {}, [terra, sol, deepseek, terra])
await checkSelection('explicit director model is used for selection and script', { model: sol }, [sol, sol])

providers = ['acme']
catalog = [acme]
await checkSelection('Acme-only Host uses its configured model for both stages', {}, [acme, acme])
providers = ['deepseek-official']
const official = 'deepseek-official/test-chat'
catalog = [official]
await checkSelection('DeepSeek Official-only Host uses its configured model for both stages', {}, [official, official])
providers = ['broken', 'empty', 'acme', 'deepseek-official']
catalog = [acme, official]
await checkSelection('a failed or empty provider catalog does not block other providers', {}, [acme, acme])
defaultModel = { provider: 'deepseek-official', model: 'test-chat' }
await checkSelection('the chat default does not change panel video routing', {}, [acme, acme])
defaultModel = null
providers = ['kakouai', 'deepseek-account']
catalog = [sol, astra, terra, deepseek]
const config = await call('PUT', '/aibench-api/agents/aibench-explainer/config', { provider: 'kakouai', model: 'gpt-6.2-astra' })
check('agent model is saved', config.status === 200)
await checkSelection('unpinned selection uses Terra and the chosen agent authors', {}, [terra, astra])
await checkSelection('template owner config drives both stages', { templateId: 'explainer.bayes' }, [astra, astra])
await checkSelection('agent pin config drives both stages', { agentId: 'aibench-explainer' }, [astra, astra])

const list = () => call('GET', '/aibench-api/templates?agentId=aibench-explainer')
const baseline = (await list()).json.items
const example = structuredClone(baseline.find(({ id }) => id === 'explainer.bayes'))
example.id = 'explainer.mock-blueprint'
example.title = '三步理解条件概率'
let designedReply = example
const design = () => call('POST', '/aibench-api/templates/design', {
  agentId: 'aibench-explainer', prompt: '25 秒横版，蓝图风格的三步教程',
})
for (const [name, invalid] of [
  ['missing audio', { ...example, audio: undefined }],
  ['unsafe ID', { ...example, id: '../invalid' }],
  ['unrecognized look token', { ...example, style: { ...example.style, tokens: [example.style.look, 'unknown'] } }],
  ['unrecognized motion', { ...example, style: { ...example.style, motion: 'unknown' } }],
  ['out-of-range duration', { ...example, durationSec: 301 }],
  ['unsupported aspect', { ...example, aspect: '4:3' }],
  ['duplicate ID', { ...example, id: 'explainer.bayes' }],
]) {
  designedReply = invalid
  const result = await design()
  check(`template design rejects ${name} without saving`, result.status === 400 && (await list()).json.items.length === baseline.length, result.raw)
}
designedReply = example
calls.length = 0
const designed = await design()
check('template design uses the first panel model once', calls.join() === terra)
check('validated template can be selected immediately', designed.status === 201 && (await list()).json.items.some(({ id }) => id === example.id), designed.raw)
const agent = mod.listAgents().find(({ id }) => id === 'aibench-explainer')
const { readFileSync } = await import('node:fs')
const savedManifest = JSON.parse(readFileSync(join(agent.path, 'manifest.json'), 'utf8'))
const savedEntry = savedManifest.templates.find(({ id }) => id === example.id)
check('validated template has a matching manifest entry and file', savedEntry?.file === `templates/${example.id}.template.json` && JSON.parse(readFileSync(join(agent.path, savedEntry.file), 'utf8')).title === example.title)

const noRoute = await call('GET', '/aibench-api/nope')
check('unknown route is 404', noRoute.status === 404, `got ${noRoute.status}`)
check('404 uses the documented envelope', noRoute.json && noRoute.json.ok === false && noRoute.json.error && noRoute.json.error.code === 'not_found', noRoute.raw.slice(0, 120))

if (failed > 0) {
  console.log(`\n${failed} route check(s) failed`)
  process.exit(1)
}
console.log('\nroute checks ok')
