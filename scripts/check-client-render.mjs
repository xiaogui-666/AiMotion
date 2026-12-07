// Render the panel for real, outside DSH.
//
// `check-sections.mjs` proves the section API; this goes further and renders the
// whole shell with actual React + react-dom/server. A page that throws while
// rendering (a bad hook order, an undefined variable, a missing i18n key used as
// a function) shows up here as an exception instead of a blank panel in the
// browser — which is how the dead-code bug in `makeWall` reached the user once.
//
// Override the shell's initial 'create' section to exercise each view.
//
// Run: node scripts/check-client-render.mjs
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const here = dirname(fileURLToPath(import.meta.url))
const renderDir = join(here, '..', 'packages', 'aibench', 'render')
const require = createRequire(pathToFileURL(join(renderDir, 'package.json')).href)
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

let failed = 0
function check(label, condition, detail) {
  if (condition) console.log(`PASS  ${label}`)
  else {
    failed += 1
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`)
  }
}

const source = await readFile(join(here, '..', 'packages', 'aibench', 'client.js'), 'utf8')

function loadClient(sectionOverride) {
  let captured = null
  globalThis.window = {
    __ModuleLoader__: {
      load: (definition) => {
        captured = definition
      },
    },
    open: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }
  globalThis.document = { querySelector: () => null, createElement: () => ({ style: {}, select() {}, remove() {} }), body: { appendChild() {}, removeChild() {} }, execCommand: () => false }
  // Node 24 exposes `navigator` as a getter-only global; define it rather than assign.
  Object.defineProperty(globalThis, 'navigator', { value: { clipboard: undefined }, configurable: true })
  globalThis.fetch = async () => ({ ok: false, status: 503, text: async () => '' })

  // Real React with initial state supplied for each fixture view.
  const patched = {
    ...React,
    useState: (initial) => {
      const value = typeof initial === 'function' ? initial() : initial
      if (sectionOverride === 'studio-editor' && value?.mode === 'wall') {
        const project = {
          id: 'demo', title: '示例视频', params: { aspect: '9:16' },
          origin: { freeMode: true }, code: { reason: 'output_limit' },
        }
        return React.useState({ mode: 'studio', agent: { id: 'test-agent', name: 'Test Agent' }, templates: [], project })
      }
      if (sectionOverride === 'waiting' && value?.kind === 'template' && Object.hasOwn(value, 'prompt')) {
        return React.useState({ ...value, kind: 'free' })
      }
      return React.useState(sectionOverride && value === 'create' && !['studio-editor', 'waiting'].includes(sectionOverride) ? sectionOverride : initial)
    },
  }

  // Each load must be a distinct module URL: the same data: URL resolves to the
  // cached instance and the loader would never run a second time. A trailing
  // comment changes the bytes without changing the code.
  const fixture = sectionOverride === 'waiting'
    ? source.replace('const [directorStartedAt, setDirectorStartedAt] = React.useState(null)',
      'const [directorStartedAt, setDirectorStartedAt] = React.useState(Date.now())')
    : source
  const tagged = `${fixture}\n// variant: ${String(sectionOverride)}\n`
  return import(`data:text/javascript;base64,${Buffer.from(tagged).toString('base64')}`).then(() => {
    const mod = captured.factory((name) => {
      if (name === 'react') return patched
      throw new Error(`unexpected require(${name})`)
    })
    return mod
  })
}

function renderPanel(mod) {
  let panel = null
  const slots = {
    inject(_name, fn) {
      fn()
    },
    register(_meta, component) {
      panel = component
      return () => undefined
    },
  }
  const ctx = {
    slots,
    get(name) {
      if (name === 'locale') return { getLocale: () => ({ id: 'zh' }) }
      return null
    },
    effect(fn) {
      const disposer = typeof fn === 'function' ? fn() : undefined
      return typeof disposer === 'function' ? disposer : () => undefined
    },
  }
  mod.apply(ctx)
  if (!panel) throw new Error('the client registered no main panel')
  return renderToStaticMarkup(React.createElement(panel))
}

// ---- home, tools, and studio ----
const homeHtml = renderPanel(await loadClient(null))
const navLabels = ['新建视频', '我的项目', '出片任务', '工具']
check('main navigation shows the four destinations', navLabels.every((label) => homeHtml.includes(`>${label}<`)))
check('home shows one creation action and a model selector', (homeHtml.match(/>开始出片<\//g) || []).length === 1 && homeHtml.includes('本次使用的模型'))

const toolsHtml = renderPanel(await loadClient('tools'))
check('tools exposes creator and forge pages', toolsHtml.includes('管理创作助手') && toolsHtml.includes('自制创作助手'))
const agentsHtml = renderPanel(await loadClient('agents'))
check('agent tools have an install action', agentsHtml.includes('安装 Agent'))

const studioHtml = renderPanel(await loadClient('studio-editor'))
check('Studio shows the project title and preview before the composer', studioHtml.indexOf('>示例视频</h2>') > 0 && studioHtml.indexOf('>示例视频</h2>') < studioHtml.indexOf('>再做一版</h2>'))
check('Studio shows why free mode fell back', studioHtml.includes('模型用完输出预算，未返回完整代码。'))
check('Studio offers template design in the template area', studioHtml.includes('AI 设计模板') && studioHtml.includes('生成并保存模板'))
check('Studio offers project narration', studioHtml.includes('启用中文旁白') && studioHtml.includes('Edge TTS'))

const waitingHtml = renderPanel(await loadClient('waiting'))
check('free-mode wait explains the delay and offers cancellation', waitingHtml.includes('正在准备自由模式代码') && waitingHtml.includes('已等待') && waitingHtml.includes('取消生成'))

// ---- forge ----
const forgeHtml = renderPanel(await loadClient('forge'))
check('forge page renders', forgeHtml.length > 500, `${forgeHtml.length} chars`)
check('forge asks for a goal', forgeHtml.includes('abx-textarea'), 'missing the goal textarea')
// The pickers are fed by `/forge/blueprint`, which this offline render never
// fetches, so the option buttons are legitimately absent — but the fields that
// host them must still render, which is what a first paint looks like.
check('forge shows the track field', forgeHtml.includes('赛道'), 'missing the track field')
check('forge shows the look and palette fields', forgeHtml.includes('风格 look') && forgeHtml.includes('配色'), 'missing look/palette')
check('forge shows the duration and bpm fields', forgeHtml.includes('时长') && forgeHtml.includes('BPM'), 'missing duration/bpm')
check('forge has the create action', forgeHtml.includes('生成草稿'), 'missing 生成草稿')
check('forge has a drafts column', forgeHtml.includes('abx-forge-side'), 'missing abx-forge-side')
check('forge shows its empty state', forgeHtml.includes('abx-empty') || forgeHtml.includes('还没有草稿'), 'missing empty state')

// ---- tasks ----
const tasksHtml = renderPanel(await loadClient('tasks'))
check('tasks page renders', tasksHtml.length > 300, `${tasksHtml.length} chars`)
check('tasks shows its empty state', tasksHtml.includes('abx-empty') || tasksHtml.includes('没有'), 'missing empty state')

// ---- settings ----
const settingsHtml = renderPanel(await loadClient('settings'))
check('settings page renders', settingsHtml.length > 300, `${settingsHtml.length} chars`)
check('settings lists the data directory', settingsHtml.includes('abx-kv'), 'missing the key/value block')
check('settings offers the language switch', settingsHtml.includes('abx-seg-btn'), 'missing the language switch')

if (failed > 0) {
  console.log(`\n${failed} client render check(s) failed`)
  process.exit(1)
}
console.log('\nclient render checks ok (home, tools, studio, waiting, forge, tasks, settings)')
