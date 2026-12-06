/**
 * AiMotion — Client half.
 *
 * Loaded through the DSH module loader; no build step, no JSX, no TS.
 * React comes from the browser module table, so we only require('react').
 *
 * Two views, one shell:
 *   wall    -> the control panel: a card per installed agent
 *   studio  -> one agent's workbench: templates + params, live still, shot table
 *
 * Registers two slots, both under the same panel key:
 *   sidebar.panellist -> id: 'aibench'  (a plain glyph; the sidebar owns the button)
 *   main              -> key: 'aibench' (the panel the sidebar entry selects)
 *
 * The two ids must match: clicking a sidebar entry dispatches
 * layout.selectPanel(<id>), which throws if that `main` key is not registered.
 *
 * Every fetch is individually guarded: one failing endpoint degrades to a
 * notice line instead of blanking the panel.
 */
window.__ModuleLoader__.load({
  id: 'dsh-aibench',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const BASE = '/aibench-api'
    const BRAND = 'AiMotion'

    // ---- copy: read the Client locale service, fall back to Chinese ----
    const I18N = {
      zh: {
        launcher: 'AiMotion',
        title: 'AiMotion',
        subtitle: '本地渲染，参数化，不生图不生视频',
        close: '关闭',
        refresh: '刷新',
        loading: '读取中…',
        offline: '无法连接本机服务（/aibench-api 无响应）',
        wallTitle: '创作台',
        wallHint: '选择一个 Agent 开始创作，每个 Agent 有独立的动效风格。',
        back: '创作台',
        library: '项目库',
        forge: '造 Agent',
        forgeSoon: '造 Agent 将在 S3 开放：用对话生成你自己的技能包。',
        installed: '已安装',
        builtin: '内置',
        templates: '模板',
        skills: '技能',
        track: '赛道',
        openStudio: '打开创作台',
        startMaking: '开始出片',
        agentsInProgress: '进行中',
        agentsCompleted: '已完成',
        // ---- agent lifecycle ----
        installAgent: '安装 Agent',
        installTitle: '安装 Agent',
        installHint: '可直接安装内置包，也可选择包含配置文件（manifest.json）的本地目录。',
        installBuiltin: '内置包',
        installAllInstalled: '内置包都已安装。',
        installFromDir: '从本地目录安装',
        installPath: 'Agent 包目录（含配置文件 manifest.json）',
        installPathPh: 'D:\\my-agents\\my-agent',
        install: '安装',
        installing: '安装中…',
        installOk: '已安装',
        installFailed: '安装失败',
        reinstall: '重装',
        uninstall: '卸载',
        uninstallTitle: '卸载 Agent',
        uninstallConfirm: '确定卸载这个 Agent？它的模板会一起删除，已建的项目会保留。',
        uninstalled: '已卸载',
        uninstallFailed: '卸载失败',
        configure: 'Agent 设置',
        configTitle: 'Agent 设置',
        configHint: '这些设置会以键值对的形式传给该 Agent 的渲染进程，可用于指定字体缓存、时区等。',
        configProvider: '默认模型通道',
        configModel: '默认模型',
        configModelHint: '一键成片优先使用这个通道，留空则按面板默认顺序选择模型。',
        configEnv: '高级设置',
        configEnvEmpty: '尚未添加渲染设置。',
        configEnvKey: '变量名',
        configEnvValue: '值',
        configAddEnv: '＋ 加一条',
        configRemoveEnv: '删除',
        save: '保存',
        saving: '保存中…',
        saveFailed: '保存失败',
        configSaved: '已保存',
        // ---- one-click director ----
        director: '一键成片',
        directorPromptPh: '例：给新上线的命令行工具做个 15 秒竖版开场，卡点、终端绿',
        directorMode: '选片方式',
        directorTemplate: '参考模板',
        directorRandom: '随机',
        directorRunning: 'AI 正在挑片…',
        directorSourceLlm: 'AI 选片',
        directorSourceLocal: '离线备用',
        directorOffline: '模型通道暂时不可用，本次已通过离线备用模式按输入选择模板。',
        directorRejected: '已修正',
        directorNeedPrompt: '先写一句你要什么。',
        directorFailed: '成片失败',
        directorPin: '固定版式',
        directorPinHint: '开启后保留当前模板，重新生成时只更新文案。',
        directorPinned: '版式已固定',
        freeMode: '自由模式',
        freeModeHint: 'AI 直接写渲染代码出片，第一阶段只支持 Explainer；写不出来就自动回落模板模式。',
        freeModeCode: '自由模式代码',
        freeModeFallback: '自由模式没写出可用代码，已按模板模式出片。',
        freeModeApplied: '自由模式已启用',
        skillsTitle: '技能',
        skillsHint: '点一下插入到输入框，用 @ 让模型调用',
        skillsDefault: '默认技能',
        skillsAuto: '自动',
        skillsDefaultHint: '出片时自动带上这条流水线，不用手点。',
        skillsEmpty: '这个 Agent 没有技能包',
        skillsInserted: '已插入技能',
        skillSynced: '已同步到 DSH 技能库',
        skillNotSynced: 'DSH 技能库不可用，技能只在面板内可见',
        configSkill: '默认技能',
        configSkillHint: '不选时，只有一个技能的 Agent 会自动用它。再点一次可取消。',
        configSkillNone: '这个 Agent 没有技能包',
        directorSkill: '自动技能',
        agents: 'Agent',
        projects: '项目',
        renderEngine: '出片工具',
        renderReady: '就绪',
        renderMissing: '未装依赖',
        dataDir: '数据目录',
        templatesTitle: '模板',
        noTemplate: '这个 Agent 还没有模板。',
        paramsTitle: '7 个设置项',
        studioEditing: '字幕与镜头清单',
        studioVisual: '风格与配色',
        studioTiming: '时长、画幅与节奏',
        look: '风格 look',
        palette: '配色',
        duration: '时长 / 画幅',
        bpm: '节奏 BPM',
        subtitleLabel: '字幕',
        flow: '镜头清单顺序',
        seconds: '秒',
        frame: '画幅',
        preview: '单帧预览',
        prevFrame: '上一帧',
        nextFrame: '下一帧',
        replan: '重新生成镜头清单',
        rendering: '渲染中…',
        renderingHint: '正在渲染单帧预览，完成后会显示在这里。',
        shotTable: '镜头清单',
        shotTotal: '帧',
        beatNote: '每镜起点都卡在 1/拍 的整数倍上',
        beatUnit: '拍长',
        frames: '帧',
        assistant: 'AI 助手',
        assistantHint: '说一句话，助手挑模板、定风格，直接出片。',
        askPlaceholder: '说说你要拍什么…',
        jobRunning: '渲染中',
        jobDone: '完成',
        jobFailed: '失败',
        cancel: '取消',
        retry: '重试',
        jobErrorDetails: '错误详情',
        emptyProjects: '暂无最近项目。开始出片后，项目会显示在这里。',
        recent: '最近项目',
        status_draft: '草稿',
        status_storyboard: '镜头清单就绪',
        status_rendering: '出片中',
        status_done: '已出片',
        status_failed: '失败',
        draft: '草稿',
        done: '已出片',
        failedState: '上次失败',
        openProject: '继续',
        shotKindHook: '钩子',
        shotKindProcess: '展开',
        shotKindCta: '收尾',
        navAgents: 'Agent',
        navStudio: 'Studio 工作室',
        navTasks: 'Task 任务',
        navSettings: 'Setting 设置',
        navCollapse: '收起导航栏',
        navExpand: '展开导航栏',
        studioTitle: 'Studio 工作室',
        studioEmpty: '暂无最近项目',
        studioEmptyHint: '从示例模板创建一个项目，试用单帧预览。',
        studioEmptyInstallHint: '先安装一个内置 Agent，再从模板开始创作。',
        studioExample: '试用示例',
        studioHint: '选择 Agent 和模板开始创作，或继续最近的项目。',
        taskTitle: 'Task 任务',
        taskHint: '渲染任务队列，单帧预览与成片导出都记在这里',
        taskEmpty: '还没有渲染任务',
        taskEmptyHint: '在 Studio 运行单帧预览或导出成片后，任务会显示在这里。',
        goToStudio: '前往 Studio',
        taskCol: '任务',
        taskKindStill: '单帧',
        taskKindRender: '成片',
        taskRunning: '进行中',
        taskNoJob: '没有任务在跑',
        settingTitle: 'Setting 设置',
        settingHint: '只读信息来自 /panel/info，偏好项保存在 settings.json',
        settingData: '数据目录',
        settingRender: '出片工具',
        settingRenderCli: 'CLI 路径',
        settingEngine: '工具名称',
        settingNode: 'Node',
        settingPlatform: '平台',
        settingVersion: '版本',
        settingLocale: '界面语言',
        settingLocaleHint: '跟随 DSH 语言设置，改了要刷新面板',
        settingSaved: '已保存',
        settingAgentsDir: 'Agent 目录',
        settingProjectsDir: '项目目录',
        copy: '复制',
        copied: '已复制到剪贴板',
        copyFailed: '复制失败，请手动选中复制',
        open: '打开',
        // ---- forge ----
        navForge: '造 Agent',
        forgeTitle: '造 Agent',
        forgeHint: '一句话描述你要做的片子，AiMotion 生成一个能直接安装的 Agent 包。不依赖模型：模型不可用时生成的东西一样完整。',
        forgeGoal: '一句话目标',
        forgeGoalPh: '给新上线的命令行工具做个 15 秒开场',
        forgeTrack: '赛道',
        forgeAdvanced: '细节（可留默认）',
        forgeCreate: '生成草稿',
        forgeCreating: '生成中…',
        forgeDrafts: '草稿',
        forgeEmpty: '还没有草稿。在上面写一句话就能造一个。',
        forgeFiles: '文件',
        forgeValidate: '重新校验',
        forgeValid: '校验通过',
        forgeInvalid: '校验未通过',
        forgeInstall: '安装为 Agent',
        forgeInstalling: '安装中…',
        forgeInstalled: '已安装为 Agent',
        forgeDelete: '删除草稿',
        forgeRefine: '让模型润色',
        forgeRefining: '润色中…',
        forgeRefined: '已润色',
        forgeRefineOffline: '模型通道不可用，草稿本身已经是完整的。',
        forgeWarnings: '提示',
        forgeErrors: '错误',
        forgeCreated: '草稿已生成',
        forgeDeleted: '草稿已删除',
        forgeFailed: '造 Agent 失败',
      },
      en: {
        launcher: 'AiMotion',
        title: 'AiMotion',
        subtitle: 'Local render · parametric · no AI media generation',
        close: 'Close',
        refresh: 'Refresh',
        loading: 'Loading…',
        offline: 'Cannot reach the local service (/aibench-api did not respond)',
        wallTitle: 'Studio',
        wallHint: 'Pick an agent to start · each agent is its own motion language',
        back: 'Studio',
        library: 'Projects',
        forge: 'Forge agent',
        forgeSoon: 'Forge arrives in S3: build your own skill package by chatting.',
        installed: 'Installed',
        builtin: 'Built-in',
        templates: 'Templates',
        skills: 'Skills',
        track: 'Track',
        openStudio: 'Open studio',
        startMaking: 'Start rendering',
        agentsInProgress: 'In progress',
        agentsCompleted: 'Completed',
        // ---- agent lifecycle ----
        installAgent: 'Install agent',
        installTitle: 'Install agent',
        installHint: 'Install a built-in package in one click, or choose a local folder with a configuration file (manifest.json).',
        installBuiltin: 'Built-in packages',
        installAllInstalled: 'Every built-in package is already installed.',
        installFromDir: 'Install from a local folder',
        installPath: 'Agent package folder (with the configuration file manifest.json)',
        installPathPh: 'D:\\my-agents\\my-agent',
        install: 'Install',
        installing: 'Installing…',
        installOk: 'Installed',
        installFailed: 'Install failed',
        reinstall: 'Reinstall',
        uninstall: 'Uninstall',
        uninstallTitle: 'Uninstall agent',
        uninstallConfirm: 'Uninstall this agent? Its templates go with it; projects you already made are kept.',
        uninstalled: 'Uninstalled',
        uninstallFailed: 'Uninstall failed',
        configure: 'Agent settings',
        configTitle: 'Agent settings',
        configHint: 'These key-value settings are passed to this agent’s rendering process for options such as font caches and time zones.',
        configProvider: 'Preferred provider route',
        configModel: 'Preferred model',
        configModelHint: 'One-click uses this route first; leave it blank to use the panel\'s fallback chain.',
        configEnv: 'Advanced settings',
        configEnvEmpty: 'No render settings added yet.',
        configEnvKey: 'Name',
        configEnvValue: 'Value',
        configAddEnv: '+ Add a row',
        configRemoveEnv: 'Remove',
        save: 'Save',
        saving: 'Saving…',
        saveFailed: 'Save failed',
        configSaved: 'Saved',
        // ---- one-click director ----
        director: 'One-click video',
        directorPromptPh: 'e.g. a 15s vertical opener for our new CLI tool — beat-synced, terminal green',
        directorMode: 'Picking',
        directorTemplate: 'By template',
        directorRandom: 'Random',
        directorRunning: 'The director is choosing…',
        directorSourceLlm: 'AI picked',
        directorSourceLocal: 'Offline fallback',
        directorOffline: 'The model route is unavailable, so offline fallback selected a template from your prompt.',
        directorRejected: 'corrected',
        directorNeedPrompt: 'Write one sentence first.',
        directorFailed: 'Render failed',
        directorPin: 'Lock layout',
        directorPinHint: 'When enabled, regeneration updates the script and keeps the current template.',
        directorPinned: 'Layout locked',
        freeMode: 'Free mode',
        freeModeHint: 'The AI writes the render code itself. Phase 1 supports Explainer only; falls back to template mode when the code is not usable.',
        freeModeCode: 'Free mode code',
        freeModeFallback: 'Free mode could not produce usable code; rendered in template mode instead.',
        freeModeApplied: 'Free mode on',
        skillsTitle: 'Skills',
        skillsHint: 'Click to insert; the model then calls it via @',
        skillsDefault: 'Default skill',
        skillsAuto: 'auto',
        skillsDefaultHint: 'This pipeline runs on its own — no click needed.',
        skillsEmpty: 'This agent ships no skills',
        skillsInserted: 'Skill inserted',
        skillSynced: 'Synced into the DSH skill catalog',
        skillNotSynced: 'DSH skill catalog unavailable; skills are panel-local',
        configSkill: 'Default skill',
        configSkillHint: 'Left empty, an agent with a single skill uses it automatically. Click again to clear.',
        configSkillNone: 'This agent ships no skills',
        directorSkill: 'Auto skill',
        agents: 'Agents',
        projects: 'Projects',
        renderEngine: 'Render tool',
        renderReady: 'ready',
        renderMissing: 'deps missing',
        dataDir: 'Data dir',
        templatesTitle: 'Templates',
        noTemplate: 'This agent has no templates yet.',
        paramsTitle: '7 settings',
        look: 'Look',
        studioEditing: 'Subtitles and shot list',
        studioVisual: 'Look and palette',
        studioTiming: 'Format and rhythm',
        palette: 'Palette',
        duration: 'Duration / aspect',
        bpm: 'Tempo',
        subtitleLabel: 'Subtitles',
        flow: 'Shot order',
        seconds: 's',
        frame: 'aspect',
        preview: 'Preview frame',
        prevFrame: 'Prev',
        nextFrame: 'Next',
        replan: 'Regenerate shot list',
        rendering: 'Rendering…',
        renderingHint: 'The frame preview will appear here when it finishes rendering.',
        shotTable: 'Shot list',
        shotTotal: 'frames',
        beatNote: 'Every shot starts on a whole beat',
        beatUnit: 'beat',
        frames: 'frames',
        assistant: 'Assistant',
        assistantHint: 'One sentence in: it picks a template, sets the style, and renders.',
        askPlaceholder: 'Say what you want to make…',
        jobRunning: 'Rendering',
        jobDone: 'Done',
        jobFailed: 'Failed',
        cancel: 'Cancel',
        retry: 'Retry',
        jobErrorDetails: 'Error details',
        emptyProjects: 'No recent projects yet. New projects will appear here.',
        recent: 'Recent projects',
        status_draft: 'Draft',
        status_storyboard: 'Shot list ready',
        status_rendering: 'Rendering',
        status_done: 'Rendered',
        status_failed: 'Failed',
        draft: 'Draft',
        done: 'Rendered',
        failedState: 'Last run failed',
        openProject: 'Resume',
        shotKindHook: 'Hook',
        shotKindProcess: 'Body',
        shotKindCta: 'Close',
        navAgents: 'Agents',
        navStudio: 'Studio',
        navTasks: 'Tasks',
        navSettings: 'Settings',
        navCollapse: 'Collapse navigation',
        navExpand: 'Expand navigation',
        studioTitle: 'Studio',
        studioEmpty: 'No recent projects yet',
        studioEmptyHint: 'Start from an example template and preview a frame.',
        studioEmptyInstallHint: 'Install a built-in agent to start from a template.',
        studioExample: 'Try an example',
        studioHint: 'Pick a template to start, or resume a recent project',
        taskTitle: 'Tasks',
        taskHint: 'Render queue · both still previews and video exports land here',
        taskEmpty: 'No render tasks yet',
        taskEmptyHint: 'Run a frame preview or export a video in Studio to see the task here.',
        goToStudio: 'Go to Studio',
        taskCol: 'Task',
        taskKindStill: 'Still',
        taskKindRender: 'Video',
        taskRunning: 'Running',
        taskNoJob: 'No task running',
        settingTitle: 'Settings',
        settingHint: 'Read-only facts come from /panel/info; preferences live in settings.json',
        settingData: 'Data directory',
        settingRender: 'Render tool',
        settingRenderCli: 'CLI path',
        settingEngine: 'Tool name',
        settingNode: 'Node',
        settingPlatform: 'Platform',
        settingVersion: 'Version',
        settingLocale: 'Panel language',
        settingLocaleHint: 'Follows the DSH locale; refresh the panel after changing it',
        settingSaved: 'Saved',
        settingAgentsDir: 'Agents directory',
        settingProjectsDir: 'Projects directory',
        copy: 'Copy',
        copied: 'Copied to clipboard',
        copyFailed: 'Copy failed — select the text manually',
        open: 'Open',
        // ---- forge ----
        navForge: 'Forge agent',
        forgeTitle: 'Forge agent',
        forgeHint: 'Describe the video in one sentence; AiMotion generates an agent package you can install right away. No model required — what it builds is complete even when every model route is down.',
        forgeGoal: 'One-sentence goal',
        forgeGoalPh: 'A 15-second opener for the CLI tool we just shipped',
        forgeTrack: 'Track',
        forgeAdvanced: 'Details (defaults are fine)',
        forgeCreate: 'Generate draft',
        forgeCreating: 'Generating…',
        forgeDrafts: 'Drafts',
        forgeEmpty: 'No drafts yet. Write one sentence above to build one.',
        forgeFiles: 'Files',
        forgeValidate: 'Revalidate',
        forgeValid: 'Validation passed',
        forgeInvalid: 'Validation failed',
        forgeInstall: 'Install as agent',
        forgeInstalling: 'Installing…',
        forgeInstalled: 'Installed as agent',
        forgeDelete: 'Delete draft',
        forgeRefine: 'Let a model polish it',
        forgeRefining: 'Polishing…',
        forgeRefined: 'Polished',
        forgeRefineOffline: 'No model route is reachable; the draft is already complete.',
        forgeWarnings: 'Notes',
        forgeErrors: 'Errors',
        forgeCreated: 'Draft generated',
        forgeDeleted: 'Draft deleted',
        forgeFailed: 'Forge failed',
      },
    }

    // ---- option tables mirroring aibench-render/src/storyboard.ts ----
    const LOOKS = [
      { value: 0, zh: '瑞士排版', en: 'Swiss' },
      { value: 1, zh: '蓝图', en: 'Blueprint' },
      { value: 2, zh: '终端 CRT', en: 'Terminal CRT' },
      { value: 3, zh: '半调案卷', en: 'Halftone' },
      { value: 4, zh: '一笔画', en: 'One line' },
    ]
    const PALETTES = [
      { value: 0, zh: '科技暗色', en: 'Tech dark' },
      { value: 1, zh: '终端绿', en: 'Terminal green' },
      { value: 2, zh: '霓虹紫', en: 'Neon violet' },
      { value: 3, zh: '极简白', en: 'Paper white' },
    ]
    const SUBTITLES = [
      { value: 'none', zh: '关', en: 'Off' },
      { value: 'zh', zh: '中文', en: 'Chinese' },
      { value: 'en', zh: '英文', en: 'English' },
      { value: 'bilingual', zh: '双语', en: 'Both' },
    ]
    const FLOWS = [
      { value: 0, zh: '钩子优先', en: 'Hook first' },
      { value: 1, zh: '过程优先', en: 'Body first' },
      { value: 2, zh: '结果前置', en: 'Result first' },
    ]
    const ASPECTS = [
      { value: '16:9', zh: '16:9 横版', en: '16:9' },
      { value: '9:16', zh: '9:16 竖版', en: '9:16' },
      { value: '1:1', zh: '1:1 方版', en: '1:1' },
    ]
    const DURATIONS = [10, 15, 20, 25, 30, 45, 60]
    const BPM_CHOICES = [90, 100, 110, 120, 128, 140]

    // ---- shared state between the two slots ----
    function createStore(initial) {
      let state = initial
      const listeners = new Set()
      return {
        get() {
          return state
        },
        set(patch) {
          state = Object.assign({}, state, typeof patch === 'function' ? patch(state) : patch)
          listeners.forEach((fn) => fn())
        },
        subscribe(fn) {
          listeners.add(fn)
          return () => listeners.delete(fn)
        },
      }
    }

    function useStore(store) {
      const [, force] = React.useState(0)
      React.useEffect(() => store.subscribe(() => force((n) => n + 1)), [store])
      return store.get()
    }

    // ---- HTTP helpers: never throw upward ----
    async function api(path, init) {
      try {
        const response = await fetch(BASE + path, {
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          ...init,
        })
        const text = await response.text()
        let payload = null
        try {
          payload = text ? JSON.parse(text) : null
        } catch {
          return { ok: false, error: `bad JSON from ${path}` }
        }
        if (!response.ok || (payload && payload.ok === false)) {
          const message = (payload && payload.error && payload.error.message) || `HTTP ${response.status}`
          return { ok: false, error: message, payload }
        }
        return { ok: true, payload }
      } catch (error) {
        return { ok: false, error: String((error && error.message) || error) }
      }
    }

    const getJson = (path) => api(path)
    const postJson = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body || {}) })
    const patchJson = (path, body) => api(path, { method: 'PATCH', body: JSON.stringify(body || {}) })

    // ---- styles: theme tokens only, so light/dark both work ----
    const CSS = [
      `/* Hallmark · v2.0.0 · theme: Bloom (dealt 1/3) · genre: atmospheric · shape: app screen · redesign: full · copy: verbatim · posture: restrained · signature: template style strips */
/* Hallmark · pre-emit critique: P4 H4 E4 S4 R5 V3 · weakest: variety, the existing rail stays; the queue, template stage and Agent style strips give the screens different focal points */
:root {
  --abx-sans: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", system-ui, sans-serif;
  --abx-mono: ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  --abx-warm: oklch(73% 0.05 65);
  --abx-accent: oklch(49% 0.132 39);
  --abx-on-accent: oklch(98.5% 0.008 72);
  --abx-void: oklch(16% 0.02 258);
  --abx-scrim: oklch(17% 0.02 52 / 0.58);
  --abx-modal-shadow: oklch(15% 0.018 53 / 0.3);
  --abx-lift: 0 1px 2px oklch(22% 0.025 52 / 0.12), 0 12px 24px -20px oklch(22% 0.025 52 / 0.35);
  --abx-label: 12px;
  --abx-body: 14px;
  --abx-title: 16px;
  --abx-heading: 24px;
  --abx-figure: 36px;
  --abx-measure: 1280px;
  --abx-card: 16px;
  --abx-control: 11px;
  --abx-space-2xs: 4px;
  --abx-space-xs: 8px;
  --abx-space-sm: 12px;
  --abx-space-md: 16px;
  --abx-space-lg: 24px;
  --abx-fallback-paper: oklch(99% 0.007 75);
  --abx-fallback-ink: oklch(23% 0.025 50);
  --abx-error-base: oklch(52% 0.17 27);
  --abx-default-id: oklch(43% 0.018 50);
  --abx-swiss-bg: #0c0c0e;
  --abx-swiss-ink: #f5f5f7;
  --abx-swiss-mark: #a65aab;
  --abx-swiss-id: oklch(46% 0.097 309);
  --abx-oneline-bg: #25262e;
  --abx-oneline-ink: #f2f2f4;
  --abx-oneline-mark: #b08073;
  --abx-oneline-id: oklch(51% 0.105 44);
  --abx-blueprint-bg: #0a2a4d;
  --abx-blueprint-ink: #eaf4ff;
  --abx-blueprint-mark: #7fa6fd;
  --abx-blueprint-id: oklch(46% 0.098 254);
  --abx-crt-bg: #050806;
  --abx-crt-ink: #b9ffcf;
  --abx-crt-mark: #3ddc84;
  --abx-halftone-bg: #efe8da;
  --abx-halftone-ink: #1d1a15;
  --abx-halftone-mark: #c0392b;
}
.abx-shell,.abx-icon {
  --abx-sheet: color-mix(in oklab, var(--dsw-alias-bg-layer-1, var(--abx-fallback-paper)) 98%, var(--abx-warm));
  --abx-paper: color-mix(in oklab, var(--dsw-alias-bg-layer-1, var(--abx-fallback-paper)) 90%, var(--abx-warm));
  --abx-well: color-mix(in oklab, var(--dsw-alias-bg-layer-1, var(--abx-fallback-paper)) 82%, var(--abx-warm));
  --abx-ink: var(--dsw-alias-label-primary, var(--abx-fallback-ink));
  --abx-muted: color-mix(in oklab, var(--abx-ink) 73%, var(--abx-sheet));
  --abx-rule: color-mix(in oklab, var(--abx-ink) 14%, var(--abx-sheet));
  --abx-edge: color-mix(in oklab, var(--abx-ink) 26%, var(--abx-sheet));
  --abx-field-edge: color-mix(in oklab, var(--abx-ink) 57%, var(--abx-sheet));
  --abx-signal: color-mix(in oklab, var(--abx-ink) 68%, var(--abx-accent));
  --abx-selection: color-mix(in oklab, var(--abx-accent) 13%, var(--abx-sheet));
  --abx-positive: var(--abx-ink);
  --abx-danger: color-mix(in oklab, var(--abx-ink) 54%, var(--abx-error-base));
}
/* Miniatures use the tones of representative templates, independently of the UI accent. */
.abx-style {
  --sample-bg: var(--abx-well);
  --sample-ink: var(--abx-ink);
  --sample-mark: var(--abx-signal);
  --abx-id: var(--abx-default-id);
}
.abx-style[data-look="swiss"] {
  --sample-bg: var(--abx-swiss-bg);
  --sample-ink: var(--abx-swiss-ink);
  --sample-mark: var(--abx-swiss-mark);
  --abx-id: var(--abx-swiss-id);
}
.abx-style[data-look="oneline"] {
  --sample-bg: var(--abx-oneline-bg);
  --sample-ink: var(--abx-oneline-ink);
  --sample-mark: var(--abx-oneline-mark);
  --abx-id: var(--abx-oneline-id);
}
.abx-style[data-look="blueprint"] {
  --sample-bg: var(--abx-blueprint-bg);
  --sample-ink: var(--abx-blueprint-ink);
  --sample-mark: var(--abx-blueprint-mark);
  --abx-id: var(--abx-blueprint-id);
}
.abx-style[data-look="crt"] {
  --sample-bg: var(--abx-crt-bg);
  --sample-ink: var(--abx-crt-ink);
  --sample-mark: var(--abx-crt-mark);
}
.abx-style[data-look="halftone"] {
  --sample-bg: var(--abx-halftone-bg);
  --sample-ink: var(--abx-halftone-ink);
  --sample-mark: var(--abx-halftone-mark);
}
`,
      // The host does not ship a global border-box reset, so a padded element
      // would render wider than its declared width (the collapsed rail measured
      // 59px instead of 46px). Scope the reset to our own tree.
      '.abx-shell,.abx-shell *,.abx-shell *::before,.abx-shell *::after,.abx-icon,.abx-icon *{box-sizing:border-box;}',
      '.abx-icon{display:flex;align-items:center;justify-content:center;color:currentColor;}',
      '.abx-icon[data-active="true"]{color:var(--abx-signal);}',
      '.abx-shell{container:abx-shell / inline-size;position:relative;display:flex;flex-direction:column;min-height:0;height:100%;background:var(--abx-paper);overflow:hidden;color:var(--abx-ink);font-family:var(--abx-sans);font-size:var(--abx-body);line-height:1.55;}',
      '.abx-head{flex:0 0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:var(--abx-space-xs) var(--abx-space-md);padding:var(--abx-space-xs) var(--abx-space-lg);border-bottom:1px solid var(--abx-rule);background:var(--abx-sheet);}',
      '.abx-brand{font-size:var(--abx-title);font-weight:700;}',
      '.abx-sub{font-size:var(--abx-label);color:var(--abx-muted);}',
      '.abx-spacer{flex:1;}',
      '.abx-badge{display:inline-flex;align-items:center;gap:var(--abx-space-xs);font-size:var(--abx-label);padding:var(--abx-space-2xs) var(--abx-space-xs);border-radius:var(--abx-control);background:var(--abx-well);color:var(--abx-muted);white-space:nowrap;}',
      '.abx-badge[data-tone="ok"]{color:var(--abx-ink);}',
      '.abx-badge[data-tone="warn"]{color:var(--abx-muted);}',
      '.abx-btn{display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--abx-edge);background:var(--abx-sheet);color:var(--abx-ink);font:inherit;font-size:13px;line-height:1.25;min-height:36px;padding:var(--abx-space-xs) var(--abx-space-sm);border-radius:var(--abx-control);cursor:pointer;white-space:nowrap;}',
      '.abx-btn:hover{border-color:var(--abx-signal);}',
      '.abx-btn:disabled{opacity:.5;cursor:not-allowed;border-color:var(--abx-rule);}',
      '.abx-btn[data-primary="true"]{background:var(--abx-accent);border-color:var(--abx-accent);color:var(--abx-on-accent);font-weight:700;}',
      '.abx-btn[data-primary="true"]:hover{opacity:.92;}',
      '.abx-x{border:none;background:transparent;color:var(--abx-muted);cursor:pointer;font-size:18px;line-height:1;padding:var(--abx-space-2xs) var(--abx-space-xs);border-radius:var(--abx-control);}',
      '.abx-x:hover{background:var(--abx-well);color:var(--abx-ink);}',
      '.abx-notice{font-size:var(--abx-label);color:var(--abx-danger);max-width:46ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.abx-body{flex:1;overflow:auto;min-height:0;width:100%;max-width:var(--abx-measure);margin-inline:auto;padding:var(--abx-space-lg);display:flex;flex-direction:column;gap:var(--abx-space-lg);}',
      '.abx-toolrow{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--abx-space-sm);flex:0 0 auto;}',
      '.abx-h1{font-size:var(--abx-heading);line-height:1.25;font-weight:700;margin:0;overflow-wrap:break-word;min-width:0;}',
      '.abx-hint{font-size:var(--abx-body);line-height:1.55;color:var(--abx-muted);margin-top:var(--abx-space-2xs);}',
      '.abx-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:var(--abx-space-sm);}',
      '.abx-agentcard{display:flex;flex-direction:column;gap:var(--abx-space-sm);min-width:0;border-radius:var(--abx-card);padding:var(--abx-space-md);background:var(--abx-sheet);box-shadow:var(--abx-lift);}',
      '.abx-agentcard-top{display:flex;align-items:center;gap:var(--abx-space-sm);}',
      '.abx-glyph{width:32px;height:32px;border-radius:var(--abx-control);display:grid;place-items:center;font-size:var(--abx-body);font-weight:700;background:var(--abx-id);color:var(--abx-on-accent);flex:0 0 auto;}',
      '.abx-agentcard-t{font-size:var(--abx-title);min-width:0;overflow-wrap:break-word;font-weight:700;line-height:1.3;}',
      '.abx-agentcard-v{font-size:var(--abx-label);color:var(--abx-muted);margin-top:var(--abx-space-2xs);}',
      '.abx-agentcard-d{font-size:var(--abx-body);color:var(--abx-muted);line-height:1.55;overflow-wrap:anywhere;}',
      '.abx-meta{display:flex;flex-wrap:wrap;gap:var(--abx-space-2xs) var(--abx-space-sm);font-size:var(--abx-label);color:var(--abx-muted);}',
      '.abx-agentcard-acts{display:flex;flex-wrap:wrap;align-items:center;gap:var(--abx-space-xs);margin-top:auto;padding-top:var(--abx-space-2xs);}',
      '.abx-agentcard-acts .abx-btn{flex:1;text-align:center;}',
      '.abx-foot{flex:0 0 auto;margin-top:auto;display:flex;flex-wrap:wrap;align-items:center;gap:var(--abx-space-xs) var(--abx-space-md);padding:var(--abx-space-xs) var(--abx-space-md);border-top:1px solid var(--abx-rule);font-size:var(--abx-label);color:var(--abx-muted);}',
      '.abx-foot b{color:var(--abx-ink);}',
      '.abx-foot-path{margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:52%;}',
      '.abx-crumb{flex:0 0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:var(--abx-space-xs);padding:var(--abx-space-xs) var(--abx-space-md);border-bottom:1px solid var(--abx-rule);font-size:var(--abx-label);color:var(--abx-muted);}',
      '.abx-crumb-btn{border:none;background:transparent;color:var(--abx-signal);font:inherit;font-size:var(--abx-label);line-height:1.25;cursor:pointer;padding:var(--abx-space-2xs) var(--abx-space-xs);border-radius:var(--abx-control);}',
      '.abx-crumb-btn:hover{background:var(--abx-well);}',
      '.abx-crumb-sep{opacity:.45;}',
      '.abx-crumb-cur{color:var(--abx-ink);font-weight:600;}',
      '.abx-studio{flex:1;display:grid;grid-template-columns:205px minmax(0,1fr) 230px;gap:0;min-height:0;overflow:hidden;}',
      '.abx-col{display:flex;flex-direction:column;gap:var(--abx-space-sm);padding:var(--abx-space-sm);overflow:auto;min-width:0;min-height:0;background:var(--abx-well);}',
      '.abx-studio[data-assistant-open="false"]{grid-template-columns:205px minmax(0,1fr) 38px;}',
      '.abx-studio[data-assistant-open="false"] .abx-col-right{overflow:hidden;padding:var(--abx-space-xs) var(--abx-space-2xs);align-items:center;}',
      '.abx-assistant-toggle{width:100%;min-height:32px;display:flex;align-items:center;justify-content:center;gap:var(--abx-space-xs);border:0;background:transparent;color:var(--abx-signal);font:inherit;font-size:var(--abx-label);padding:var(--abx-space-2xs);cursor:pointer;border-radius:var(--abx-control);}',
      '.abx-studio[data-assistant-open="false"] .abx-assistant-toggle span{writing-mode:vertical-rl;}',
      '.abx-studio[data-assistant-open="false"] .abx-assistant-content{display:none;}',
      '.abx-assistant-content{display:flex;flex-direction:column;gap:var(--abx-space-xs);flex:1;min-height:0;}',
      '.abx-col-left{border-right:1px solid var(--abx-rule);}',
      '.abx-col-right{border-left:1px solid var(--abx-rule);}',
      '.abx-sec-h{font-size:var(--abx-title);font-weight:600;color:var(--abx-ink);display:flex;align-items:center;flex-wrap:wrap;gap:var(--abx-space-xs);}',
      '.abx-tpl{width:100%;height:52px;white-space:nowrap;text-align:left;font:inherit;line-height:1.2;color:var(--abx-ink);border:1px solid var(--abx-rule);border-radius:var(--abx-control);padding:var(--abx-space-xs);cursor:pointer;background:var(--abx-sheet);}',
      '.abx-tpl:hover{border-color:var(--abx-edge);}',
      '.abx-tpl[data-on="true"]{border-color:var(--abx-signal);background:var(--abx-selection);}',
      '.abx-field{display:flex;flex-direction:column;gap:var(--abx-space-xs);}',
      '.abx-field-l{font-size:var(--abx-label);color:var(--abx-muted);}',
      '.abx-seg{display:flex;gap:var(--abx-space-2xs);flex-wrap:wrap;}',
      '.abx-seg-btn{border:1px solid var(--abx-rule);background:var(--abx-sheet);color:var(--abx-muted);font:inherit;font-size:var(--abx-label);line-height:1.25;padding:var(--abx-space-xs) var(--abx-space-xs);border-radius:var(--abx-control);cursor:pointer;}',
      '.abx-seg-btn:hover{border-color:var(--abx-edge);}',
      '.abx-seg-btn[data-on="true"]{border-color:var(--abx-signal);color:var(--abx-signal);font-weight:600;}',
      '.abx-center{display:flex;flex-direction:column;gap:var(--abx-space-sm);padding:var(--abx-space-md);overflow:auto;min-width:0;min-height:0;}',
      '.abx-stage{position:relative;flex:none;width:min(100%, calc(72vh * 16 / 9));min-height:0;aspect-ratio:16/9;margin-inline:auto;border:1px solid var(--abx-rule);border-radius:var(--abx-card);background:var(--abx-void);overflow:hidden;display:flex;align-items:center;justify-content:center;}',
      '.abx-stage[data-aspect="9:16"]{aspect-ratio:9/16;width:min(100%, calc(72vh * 9 / 16));}',
      '.abx-stage[data-aspect="1:1"]{aspect-ratio:1/1;width:min(100%, 72vh);}',
      '.abx-stage img{width:100%;height:100%;object-fit:contain;display:block;}',
      '.abx-playbar{display:flex;align-items:center;gap:var(--abx-space-xs);font-size:var(--abx-label);color:var(--abx-muted);font-variant-numeric:tabular-nums;}',
      '.abx-track{position:relative;flex:1;height:4px;border-radius:2px;background:var(--abx-rule);}',
      '.abx-track-fill{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:var(--abx-signal);}',
      '.abx-track-head{position:absolute;top:-3px;width:2px;height:10px;background:var(--abx-signal);}',
      '.abx-actrow{display:flex;align-items:center;gap:var(--abx-space-xs);flex-wrap:wrap;}',
      '.abx-shots{flex:none;display:flex;flex-direction:column;gap:var(--abx-space-2xs);border:1px solid var(--abx-rule);border-radius:var(--abx-card);overflow:hidden;}',
      '.abx-shot{display:grid;grid-template-columns:20px 52px minmax(0,1fr) auto;align-items:center;gap:var(--abx-space-xs);padding:var(--abx-space-2xs) var(--abx-space-xs);font-size:var(--abx-label);background:var(--abx-sheet);}',
      '.abx-shot[data-on="true"]{background:var(--abx-well);}',
      '.abx-shot-n{font-variant-numeric:tabular-nums;color:var(--abx-muted);}',
      '.abx-shot-k{font-size:var(--abx-label);color:var(--abx-signal);font-weight:600;}',
      '.abx-shot-c{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--abx-ink);}',
      '.abx-shot-r{font-variant-numeric:tabular-nums;color:var(--abx-muted);}',
      '.abx-note{font-size:var(--abx-label);color:var(--abx-muted);line-height:1.6;border:1px dashed var(--abx-edge);border-radius:var(--abx-card);padding:var(--abx-space-xs) var(--abx-space-xs);}',
      '.abx-chat{display:flex;flex-direction:column;gap:var(--abx-space-xs);flex:1;min-height:0;overflow:auto;}',
      '.abx-bubble{font-size:var(--abx-label);line-height:1.6;padding:var(--abx-space-xs) var(--abx-space-xs);border-radius:var(--abx-control);background:var(--abx-sheet);border:1px solid var(--abx-rule);}',
      '.abx-bubble[data-me="true"]{background:var(--abx-well);}',
      '.abx-inputrow{display:flex;gap:var(--abx-space-xs);align-items:center;}',
      '.abx-input{flex:1;border:1px solid var(--abx-field-edge);border-radius:var(--abx-control);padding:var(--abx-space-xs) var(--abx-space-xs);font:inherit;font-size:var(--abx-body);background:var(--abx-sheet);color:var(--abx-ink);min-width:0;min-height:36px;}',
      '.abx-job{font-size:var(--abx-label);color:var(--abx-muted);line-height:1.6;}',
      '.abx-progress{height:3px;border-radius:2px;background:var(--abx-rule);overflow:hidden;}',
      '.abx-progress-fill{height:100%;background:var(--abx-signal);}',
      '.abx-video{width:100%;border-radius:var(--abx-card);display:block;margin-top:var(--abx-space-2xs);}',
      // ---- modal (install / uninstall / configure / one-click) ----
      '.abx-mask{position:absolute;inset:0;background:var(--abx-scrim);display:flex;align-items:center;justify-content:center;padding:var(--abx-space-lg);z-index:5;}',
      '.abx-modal{width:100%;max-width:560px;max-height:100%;display:flex;flex-direction:column;background:var(--abx-well);border-radius:var(--abx-card);overflow:hidden;box-shadow:0 18px 48px var(--abx-modal-shadow);}',
      '.abx-modal-h{display:flex;align-items:center;gap:var(--abx-space-xs);padding:var(--abx-space-sm) var(--abx-space-md);border-bottom:1px solid var(--abx-rule);flex:0 0 auto;}',
      '.abx-modal-t{font-size:var(--abx-label);font-weight:700;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.abx-modal-b{padding:var(--abx-space-md);display:flex;flex-direction:column;gap:var(--abx-space-sm);overflow:auto;min-height:0;}',
      '.abx-modal-f{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--abx-space-xs);padding:var(--abx-space-xs) var(--abx-space-md);border-top:1px solid var(--abx-rule);flex:0 0 auto;}',
      '.abx-pick{display:flex;flex-direction:column;gap:var(--abx-space-xs);}',
      '.abx-pick-row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:var(--abx-space-xs);border:1px solid var(--abx-rule);border-radius:var(--abx-card);padding:var(--abx-space-xs) var(--abx-space-xs);background:var(--abx-sheet);}',
      '.abx-pick-t{font-size:var(--abx-label);font-weight:600;}',
      '.abx-pick-m{font-size:var(--abx-label);color:var(--abx-muted);margin-top:var(--abx-space-2xs);}',
      '.abx-env{display:flex;flex-direction:column;gap:var(--abx-space-xs);}',
      '.abx-env-row{display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr) auto;gap:var(--abx-space-xs);align-items:center;}',
      '.abx-env-row .abx-input{font-size:var(--abx-label);}',
      '.abx-textarea{width:100%;min-height:64px;resize:vertical;border:1px solid var(--abx-field-edge);border-radius:var(--abx-control);padding:var(--abx-space-xs) var(--abx-space-xs);font:inherit;font-size:var(--abx-label);background:var(--abx-sheet);color:var(--abx-ink);box-sizing:border-box;}',
      '.abx-skills{display:flex;flex-direction:column;gap:var(--abx-space-2xs);}',
      '.abx-skill{display:flex;align-items:baseline;gap:var(--abx-space-xs);border:1px solid var(--abx-rule);background:var(--abx-sheet);border-radius:var(--abx-control);padding:var(--abx-space-2xs) var(--abx-space-xs);font:inherit;font-size:var(--abx-label);color:var(--abx-muted);cursor:pointer;text-align:left;width:100%;overflow:hidden;}',
      '.abx-skill:hover{border-color:var(--abx-signal);color:var(--abx-ink);}',
      '.abx-skill-at{flex:0 0 auto;font-family:var(--abx-mono);color:var(--abx-signal);}',
      '.abx-skill-d{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.abx-skill[data-on="true"]{border-color:var(--abx-signal);color:var(--abx-ink);background:var(--abx-well);}',
      '.abx-skill-bound{display:flex;align-items:baseline;gap:var(--abx-space-xs);border:1px solid var(--abx-edge);background:var(--abx-well);border-radius:var(--abx-control);padding:var(--abx-space-2xs) var(--abx-space-xs);font-size:var(--abx-label);color:var(--abx-ink);overflow:hidden;}',
      '.abx-skill-tag{flex:0 0 auto;margin-left:auto;font-size:var(--abx-label);color:var(--abx-positive);}',
      '.abx-warn{font-size:var(--abx-label);color:var(--abx-danger);line-height:1.6;}',
      '.abx-ok{font-size:var(--abx-label);color:var(--abx-positive);line-height:1.6;}',
      '.abx-empty{font-size:var(--abx-label);color:var(--abx-muted);line-height:1.7;border:1px dashed var(--abx-edge);border-radius:var(--abx-card);padding:var(--abx-space-md);}',
      '.abx-recent{display:flex;flex-direction:column;border:1px solid var(--abx-rule);border-radius:var(--abx-card);overflow:hidden;max-width:760px;}',
      '.abx-recent-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,auto) auto;align-items:center;gap:var(--abx-space-sm);padding:var(--abx-space-xs) var(--abx-space-sm);background:var(--abx-sheet);border:none;border-bottom:1px solid var(--abx-rule);font:inherit;font-size:var(--abx-label);color:var(--abx-ink);cursor:pointer;text-align:left;}',
      '.abx-recent-row:last-child{border-bottom:none;}',
      '.abx-recent-row:hover{background:var(--abx-well);}',
      '.abx-recent-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;}',
      '.abx-recent-m{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--abx-label);color:var(--abx-muted);font-variant-numeric:tabular-nums;}',
      '.abx-recent-s{font-size:var(--abx-label);padding:var(--abx-space-2xs) var(--abx-space-xs);border-radius:999px;border:1px solid var(--abx-edge);color:var(--abx-muted);}',
      '.abx-recent-s[data-status="done"]{border-color:var(--abx-positive);color:var(--abx-positive);}',
      '.abx-recent-s[data-status="rendering"]{border-color:var(--abx-signal);color:var(--abx-signal);}',
      '.abx-recent-s[data-status="failed"]{border-color:var(--abx-danger);color:var(--abx-danger);}',
      '.abx-chip{font-size:var(--abx-label);padding:var(--abx-space-2xs) var(--abx-space-xs);border-radius:999px;border:1px solid var(--abx-edge);color:var(--abx-muted);white-space:nowrap;}',
      // ---- left nav rail (collapsible) ----
      '.abx-main{flex:1;display:flex;min-height:0;overflow:hidden;}',
      '.abx-nav{flex:0 0 auto;width:166px;display:flex;flex-direction:column;gap:var(--abx-space-2xs);padding:var(--abx-space-xs);border-right:1px solid var(--abx-rule);background:var(--abx-well);overflow:auto;}',
      '.abx-nav[data-collapsed="true"]{width:46px;padding:var(--abx-space-xs) var(--abx-space-xs);}',
      '.abx-nav[data-collapsed="true"] .abx-nav-btn{justify-content:center;padding-inline:0;}',
      '.abx-nav-btn{display:flex;align-items:center;gap:var(--abx-space-xs);border:none;background:transparent;color:var(--abx-muted);font:inherit;font-size:13px;line-height:1.25;padding:var(--abx-space-xs) var(--abx-space-xs);border-radius:var(--abx-control);cursor:pointer;text-align:left;white-space:nowrap;width:100%;}',
      '.abx-nav-btn:hover{background:var(--abx-well);color:var(--abx-ink);}',
      '.abx-nav-btn[data-on="true"]{background:var(--abx-selection);color:var(--abx-signal);font-weight:600;}',
      '.abx-nav-btn svg{flex:0 0 auto;}',
      '.abx-nav-l{overflow:hidden;text-overflow:ellipsis;}',
      '.abx-nav-sep{height:1px;background:var(--abx-rule);margin:var(--abx-space-xs) var(--abx-space-2xs);}',
      '.abx-nav-foot{margin-top:auto;display:flex;flex-direction:column;gap:var(--abx-space-2xs);}',
      '.abx-content{container:abx-content / inline-size;flex:1;display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;}',
      // ---- standalone pages (studio library / task / setting) ----
      '.abx-page{flex:1;overflow:auto;min-height:0;width:100%;max-width:var(--abx-measure);margin-inline:auto;padding:var(--abx-space-lg);display:flex;flex-direction:column;gap:var(--abx-space-lg);}',
      '.abx-table{flex:none;display:flex;flex-direction:column;border:1px solid var(--abx-rule);border-radius:var(--abx-card);overflow:hidden;max-width:900px;}',
      '.abx-row{display:grid;align-items:center;gap:var(--abx-space-xs);padding:var(--abx-space-xs) var(--abx-space-sm);font:inherit;font-size:var(--abx-label);color:inherit;text-align:left;border:0;background:var(--abx-sheet);border-bottom:1px solid var(--abx-rule);}',
      '.abx-row:last-child{border-bottom:none;}',
      '.abx-row[data-clickable="true"]{cursor:pointer;}',
      '.abx-row[data-clickable="true"]:hover{background:var(--abx-well);}',
      '.abx-row-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;}',
      '.abx-row-m{font-size:var(--abx-label);color:var(--abx-muted);font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.abx-kv{display:grid;grid-template-columns:minmax(86px,1fr) minmax(0,3fr);gap:var(--abx-space-sm) var(--abx-space-md);padding:var(--abx-space-md);border-radius:var(--abx-card);font-size:var(--abx-body);background:var(--abx-sheet);}',
      '.abx-kv-k{color:var(--abx-muted);}',
      '.abx-kv-v{word-break:break-all;font-variant-numeric:tabular-nums;min-width:0;}',
      '.abx-kv-copy{border:none;background:transparent;color:var(--abx-signal);font:inherit;font-size:var(--abx-label);cursor:pointer;border-radius:var(--abx-control);padding:0 0 0 var(--abx-space-xs);}',
      '.abx-bar{height:3px;border-radius:2px;background:var(--abx-rule);overflow:hidden;}',
      '.abx-bar-fill{height:100%;background:var(--abx-signal);}',
      '.abx-page-section{flex:none;display:flex;flex-direction:column;gap:var(--abx-space-xs);}',
      '.abx-studio-cards{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:var(--abx-space-md);}',
      '.abx-studio-cards .abx-agentcard{min-height:164px;padding:20px;gap:var(--abx-space-md);}',
      '.abx-empty-action{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--abx-space-xs);min-height:clamp(180px,28vh,300px);padding:var(--abx-space-lg);text-align:center;}',
      '.abx-empty-action .abx-btn{margin-top:var(--abx-space-xs);}',
      '.abx-empty-title{margin:0;font-size:16px;line-height:1.35;color:var(--abx-ink);}',
      '.abx-empty-action p{margin:0;max-width:48ch;}',
      '.abx-task-empty{flex:1;min-height:200px;border:0;background:none;}',
      '.abx-agent-start{flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--abx-space-sm);align-items:center;padding:var(--abx-space-md);border-radius:var(--abx-card);background:var(--abx-well);}',
      '.abx-agent-start .abx-textarea{min-height:44px;max-height:90px;resize:vertical;}',
       '.abx-agent-start .abx-btn{min-height:44px;}',
       '.abx-agent-start .abx-warn{grid-column:1 / -1;overflow-wrap:anywhere;}',
      '.abx-wall-cards{grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:var(--abx-space-md);}',
      '.abx-wall-cards .abx-agentcard{padding:var(--abx-space-md);gap:var(--abx-space-sm);}',
      '.abx-task-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding-block:var(--abx-space-sm);border-radius:var(--abx-card);background:var(--abx-sheet);box-shadow:var(--abx-lift);}',
      '.abx-task-stat{display:flex;flex-direction:column;align-items:flex-start;gap:var(--abx-space-xs);padding:var(--abx-space-sm) var(--abx-space-lg);color:var(--abx-muted);}',
      '.abx-task-stat b{font-variant-numeric:tabular-nums;font-size:var(--abx-figure);line-height:1;color:var(--abx-ink);}',
      '.abx-task-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));align-content:start;gap:var(--abx-space-md);}',
      '.abx-task-card{display:flex;flex-direction:column;gap:var(--abx-space-sm);min-width:0;min-height:152px;padding:var(--abx-space-md);border-radius:var(--abx-card);background:var(--abx-sheet);box-shadow:var(--abx-lift);}',
      '.abx-task-card-head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--abx-space-2xs) var(--abx-space-sm);min-width:0;}',
      '.abx-task-card-title{grid-column:1 / -1;grid-row:1;font-size:var(--abx-title);font-weight:600;overflow-wrap:break-word;min-width:0;}',
      '.abx-task-card-meta{display:flex;align-items:center;gap:var(--abx-space-xs);flex-wrap:wrap;font-size:var(--abx-label);color:var(--abx-muted);}',
      '.abx-task-card .abx-bar{height:5px;}',
      '.abx-task-card-actions{display:flex;gap:var(--abx-space-xs);margin-top:auto;padding-top:var(--abx-space-2xs);}',
      '.abx-task-card-actions .abx-btn{flex:0 0 auto;text-decoration:none;}',
      '.abx-project-row{grid-template-columns:minmax(0,1fr) minmax(0,auto) auto;}',
      '@container abx-shell (max-width:880px){.abx-studio,.abx-studio[data-assistant-open="false"]{grid-template-columns:minmax(0,1fr) minmax(0,1fr);overflow:auto;align-content:start;}.abx-studio .abx-center{grid-column:1 / -1;grid-row:1;}.abx-studio .abx-col,.abx-studio .abx-center{overflow:visible;}.abx-col-left{border-right:none;}.abx-studio[data-assistant-open="false"] .abx-assistant-toggle span{writing-mode:horizontal-tb;}.abx-studio .abx-col{border-top:1px solid var(--abx-rule);}.abx-studio[data-assistant-open="false"] .abx-col-right{padding:var(--abx-space-sm);}}',
      '@container abx-shell (max-width:540px){.abx-studio,.abx-studio[data-assistant-open="false"]{grid-template-columns:minmax(0,1fr);}.abx-col-right{border-left:none;}.abx-stage-empty{gap:var(--abx-space-2xs);padding:var(--abx-space-xs);}.abx-shot{grid-template-columns:20px minmax(0,1fr) auto;}.abx-shot-c{grid-row:2;grid-column:2 / -1;white-space:normal;overflow-wrap:anywhere;}}',
      // ---- forge ----
      '.abx-forge{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:var(--abx-space-md);align-items:start;max-width:1200px;}',
      '.abx-forge-main{display:flex;flex-direction:column;gap:var(--abx-space-sm);min-width:0;}',
      '.abx-forge-side{display:flex;flex-direction:column;gap:var(--abx-space-xs);min-width:0;}',
      '.abx-forge-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--abx-space-xs);}',
      '.abx-file{display:flex;flex-direction:column;border:1px solid var(--abx-rule);border-radius:var(--abx-card);overflow:hidden;background:var(--abx-sheet);}',
      '.abx-file-h{display:flex;align-items:center;gap:var(--abx-space-xs);padding:var(--abx-space-xs) var(--abx-space-xs);border-bottom:1px solid var(--abx-rule);font-size:var(--abx-label);font-family:var(--abx-mono);color:var(--abx-signal);background:var(--abx-well);}',
      '.abx-file-b{margin:0;padding:var(--abx-space-xs) var(--abx-space-xs);max-height:230px;overflow:auto;font-family:var(--abx-mono);font-size:var(--abx-label);line-height:1.55;white-space:pre-wrap;word-break:break-word;color:var(--abx-muted);}',
      '.abx-draft{display:grid;grid-template-columns:1fr auto;align-items:center;gap:var(--abx-space-xs);border:1px solid var(--abx-rule);border-radius:var(--abx-control);padding:var(--abx-space-xs) var(--abx-space-xs);background:var(--abx-sheet);cursor:pointer;font:inherit;text-align:left;width:100%;color:var(--abx-ink);}',
      '.abx-draft:hover{border-color:var(--abx-signal);}',
      '.abx-draft[data-on="true"]{border-color:var(--abx-signal);background:var(--abx-well);}',
      '.abx-draft-t{font-size:var(--abx-label);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.abx-draft-m{font-size:var(--abx-label);color:var(--abx-muted);margin-top:var(--abx-space-2xs);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.abx-forge-list{display:flex;flex-direction:column;gap:var(--abx-space-2xs);max-height:260px;overflow:auto;}',
      '.abx-tag{font-size:var(--abx-label);padding:var(--abx-space-2xs) var(--abx-space-xs);border-radius:999px;border:1px solid currentColor;}',

      // Chrome and native control states stay inside the plugin.
      '.abx-shell h2,.abx-shell h1{text-wrap:balance;min-width:0;overflow-wrap:break-word;}',
      '.abx-shell :is(button,a,input,textarea,select,summary,video,[tabindex]):focus-visible{outline:2px solid var(--abx-signal);outline-offset:2px;}',
      '.abx-shell :is(input,textarea,select,.abx-job-error-text,.abx-row,.abx-recent-row):focus-visible{outline-offset:-3px;}',
      '.abx-shell :is(button,a,summary):active:not(:disabled){filter:brightness(.94);}',
      '.abx-shell :is(input,textarea,select):disabled{opacity:.55;cursor:not-allowed;}',
      '.abx-content,.abx-main{overflow-x:clip;}',
      '.abx-num,.abx-shell code,.abx-foot-path,.abx-playbar,.abx-shot-n,.abx-shot-r,.abx-task-stat b,.abx-task-card-meta{font-family:var(--abx-mono);font-variant-numeric:tabular-nums;}',
      '.abx-label{font-size:var(--abx-label);color:var(--abx-muted);font-weight:400;}',
      '.abx-head-version{border-inline-start:1px solid var(--abx-edge);padding-inline-start:var(--abx-space-xs);}',
      '.abx-body .abx-foot{padding-inline:0;}',
      '.abx-task-stat + .abx-task-stat{border-inline-start:1px solid var(--abx-rule);}',
      '.abx-task-queue{flex:1 0 auto;display:flex;flex-direction:column;gap:var(--abx-space-md);min-height:254px;padding:var(--abx-space-md);border-radius:var(--abx-card);background:var(--abx-well);}',
      '.abx-task-queue-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:var(--abx-space-sm);}',
      '.abx-task-queue-head h2{margin:0;}',
      '.abx-task-card-head .abx-recent-s{justify-self:end;}',
      '.abx-job-error{min-width:0;color:var(--abx-danger);font-size:var(--abx-label);line-height:1.55;}',
       '.abx-job-error summary{width:fit-content;max-width:100%;padding:var(--abx-space-2xs);border-radius:var(--abx-control);cursor:pointer;}',
       '.abx-job-error summary:hover{background:var(--abx-selection);}',
       '.abx-job-error-text{max-height:16rem;overflow:auto;overflow-wrap:anywhere;white-space:pre-wrap;background:var(--abx-well);border-radius:var(--abx-card);font-family:var(--abx-mono);margin:var(--abx-space-2xs) 0 0;padding:var(--abx-space-xs);}',
      '.abx-disclosure{flex:none;border-block-start:1px solid var(--abx-edge);}',
      '.abx-disclosure summary{cursor:pointer;padding:var(--abx-space-xs) var(--abx-space-2xs);font-weight:600;border-radius:var(--abx-control);overflow-wrap:anywhere;}',
      '.abx-disclosure summary:hover{background:var(--abx-selection);}',
      '.abx-disclosure-body{display:flex;flex-direction:column;gap:var(--abx-space-sm);padding:var(--abx-space-2xs) var(--abx-space-2xs) var(--abx-space-sm);}',
      '.abx-tpl .abx-template-name{overflow:hidden;text-overflow:ellipsis;font-size:13px;}',
      '.abx-template-name{display:block;font-size:var(--abx-body);font-weight:600;}',
      '.abx-style-sample{height:76px;display:grid;align-items:center;position:relative;overflow:clip;padding:var(--abx-space-sm);background:var(--sample-bg);color:var(--sample-ink);border-radius:var(--abx-control);isolation:isolate;}',
      '.abx-style-sample span{background:var(--sample-bg);width:fit-content;max-width:100%;position:relative;z-index:1;font-size:var(--abx-title);font-weight:700;overflow-wrap:break-word;line-height:1.15;}',
      '.abx-style[data-look="swiss"] .abx-style-sample{align-items:end;}',
      '.abx-style[data-look="swiss"] .abx-style-sample span{font-size:var(--abx-heading);}',
      '.abx-style[data-look="swiss"] .abx-style-sample::before{content:"";position:absolute;inset:var(--abx-space-sm) 12% auto auto;width:32%;height:3px;background:var(--sample-mark);}',
      '.abx-style[data-look="oneline"] .abx-style-sample::after{content:"";position:absolute;inset:auto 10% var(--abx-space-md) 40%;height:32px;border:2px solid var(--sample-mark);border-radius:65% 30% 55% 30%;transform:rotate(-11deg);}',
      '.abx-style[data-look="blueprint"] .abx-style-sample{background-image:linear-gradient(90deg,color-mix(in oklab,var(--sample-mark) 24%,transparent) 1px,transparent 1px),linear-gradient(color-mix(in oklab,var(--sample-mark) 24%,transparent) 1px,transparent 1px);background-size:16px 16px;}',
      '.abx-style[data-look="blueprint"] .abx-style-sample::after{content:"";position:absolute;inset:var(--abx-space-md) var(--abx-space-md) var(--abx-space-md) 61%;border:1px solid var(--sample-mark);}',
      '.abx-style[data-look="crt"] .abx-style-sample{background-image:repeating-linear-gradient(0deg,transparent 0 4px,color-mix(in oklab,var(--sample-mark) 18%,transparent) 4px 5px);}',
      '.abx-style[data-look="halftone"] .abx-style-sample{background-image:radial-gradient(color-mix(in oklab,var(--sample-mark) 25%,transparent) 1px,transparent 1px);background-size:6px 6px;}',
      '.abx-stage[data-placeholder="true"]{background:var(--abx-well);color:var(--abx-ink);}',
      '.abx-stage-empty{width:100%;height:100%;overflow:auto;display:flex;flex-direction:column;justify-content:safe center;align-items:center;gap:var(--abx-space-xs);padding:var(--abx-space-md);text-align:center;}',
      '.abx-stage-empty .abx-style-sample{width:min(100%,152px);height:clamp(20px,8cqi,64px);flex:none;}',
      '.abx-stage-empty .abx-template-name{font-size:var(--abx-title);overflow-wrap:anywhere;}',
      '.abx-stage-empty p{margin:0;color:var(--abx-muted);font-size:var(--abx-label);}',
      '@container abx-content (max-width:560px){.abx-agent-start{grid-template-columns:minmax(0,1fr);}.abx-task-stat{padding-inline:var(--abx-space-md);}.abx-page,.abx-body{padding:var(--abx-space-md);}.abx-forge{grid-template-columns:minmax(0,1fr);}}',
      '@container abx-shell (max-width:540px){.abx-main{flex-direction:column;}.abx-nav,.abx-nav[data-collapsed="true"]{flex-direction:row;width:100%;border-right:0;border-bottom:1px solid var(--abx-rule);}.abx-nav-btn{width:auto;}.abx-nav-foot{margin:0 0 0 auto;}.abx-nav-sep{display:none;}.abx-head .abx-sub{display:none;}}',
    ].join('\n')

    // ---------------------------------------------------------------
    // Small pieces
    // ---------------------------------------------------------------
    function Btn(props) {
      return h(
        'button',
        {
          className: 'abx-btn',
          'data-primary': props.primary ? 'true' : 'false',
          disabled: props.disabled,
          onClick: props.onClick,
          type: props.type,
          title: props.title,
        },
        props.children,
      )
    }

    function JobError({ error, label }) {
      return h(
        'details',
        { className: 'abx-job-error' },
        h('summary', null, label),
        h('pre', { className: 'abx-job-error-text', tabIndex: 0, 'aria-label': label }, String(error)),
      )
    }

    function Seg(props) {
      return h(
        'div',
        { className: 'abx-seg', role: props.label ? 'group' : undefined, 'aria-label': props.label },
        props.options.map((option) =>
          h(
            'button',
            {
              key: String(option.value),
              type: 'button',
              className: 'abx-seg-btn',
              'aria-pressed': String(props.value) === String(option.value),
              'data-on': String(props.value) === String(option.value) ? 'true' : 'false',
              onClick: () => props.onChange(option.value),
            },
            props.zh ? option.zh : option.en,
          ),
        ),
      )
    }

    function EmptyAction(props) {
      return h(
        'div',
        { className: `abx-empty abx-empty-action${props.className ? ` ${props.className}` : ''}` },
        h('h2', { className: 'abx-empty-title' }, props.title),
        h('p', null, props.hint),
        h(Btn, { primary: true, onClick: props.onClick }, props.action),
      )
    }

    const AGENT_STYLES = {
      'aibench-explainer': { char: '解', look: 'swiss', sample: ['熵增', 'Entropy'] },
      'aibench-reel': { char: '片', look: 'oneline', sample: ['字标', 'Wordmark'] },
      'aibench-data': { char: '数', look: 'blueprint', sample: ['三个数字', 'Three numbers'] },
    }
    const SAMPLE_LOOKS = ['swiss', 'blueprint', 'crt', 'halftone', 'oneline']

    function agentStyle(agentId) {
      return AGENT_STYLES[agentId] || { char: String(agentId || '?').slice(0, 1).toUpperCase() }
    }

    function StyleSample({ text }) {
      return h('div', { className: 'abx-style-sample', 'aria-hidden': true }, text ? h('span', null, text) : null)
    }

    function AgentGlyph({ agentId }) {
      return h('div', { className: 'abx-glyph', 'aria-hidden': true }, agentStyle(agentId).char)
    }

    function SettingGroup({ title, children, initiallyOpen }) {
      return h('details', { className: 'abx-disclosure', open: initiallyOpen },
        h('summary', null, title),
        h('div', { className: 'abx-disclosure-body' }, children),
      )
    }

    function formatDuration(seconds) {
      const total = Math.max(0, Math.round(Number(seconds) || 0))
      const m = Math.floor(total / 60)
      const s = total % 60
      return `${m}:${String(s).padStart(2, '0')}`
    }

    function shotKindLabel(kind, zh) {
      if (kind === 'hook') return zh ? I18N.zh.shotKindHook : I18N.en.shotKindHook
      if (kind === 'process') return zh ? I18N.zh.shotKindProcess : I18N.en.shotKindProcess
      return zh ? I18N.zh.shotKindCta : I18N.en.shotKindCta
    }

    // ---------------------------------------------------------------
    // Sidebar icon (sidebar.panellist) — the sidebar owns the button and
    // dispatches layout.selectPanel(<id>), so this must be a plain glyph
    // sized by the owner props, and its id must equal the `main` key.
    // ---------------------------------------------------------------
    function makeIcon() {
      return function AiMotionIcon(props) {
        const size = (props && props.size) || 18
        return h(
          'span',
          { className: 'abx-icon', 'data-active': props && props.active ? 'true' : 'false' },
          h(
            'svg',
            { viewBox: '0 0 64 64', width: size, height: size, 'aria-hidden': true },
            h('rect', { x: 8, y: 10, width: 30, height: 8, rx: 4, fill: 'currentColor' }),
            h('rect', { x: 8, y: 25, width: 44, height: 8, rx: 4, fill: 'currentColor', opacity: 0.62 }),
            h('rect', { x: 8, y: 40, width: 20, height: 8, rx: 4, fill: 'currentColor', opacity: 0.38 }),
            h('path', { d: 'M46 39l10 5.5-10 10.5z', fill: 'currentColor' }),
          ),
        )
      }
    }

    // ---------------------------------------------------------------
    // Card wall — the control panel
    // ---------------------------------------------------------------
    function makeWall(store, t, zh) {
      function AgentCard(props) {
        const { agent } = props
        const style = agentStyle(agent.id)
        return h(
          'div',
          { className: 'abx-agentcard abx-style', 'data-look': style.look },
          h(StyleSample, { text: style.sample ? style.sample[zh ? 0 : 1] : agent.name }),
          h(
            'div',
            { className: 'abx-agentcard-top' },
            h(AgentGlyph, { agentId: agent.id }),
            h(
              'div',
              { style: { minWidth: 0, flex: 1 } },
              h('div', { className: 'abx-agentcard-t' }, agent.name),
              h('div', { className: 'abx-agentcard-v abx-num' }, `v${agent.version}`),
            ),
            h('span', { className: 'abx-badge', 'data-tone': 'ok' }, t('installed')),
          ),
          h('div', { className: 'abx-agentcard-d' }, agent.description || agent.id),
          h(
            'div',
            { className: 'abx-meta' },
            h('span', {}, `${t('templates')} `, h('span', { className: 'abx-num' }, agent.templates)),
            h('span', {}, `${t('skills')} `, h('span', { className: 'abx-num' }, agent.skills ? agent.skills.length : 0)),
            agent.tracks && agent.tracks.length ? h('span', {}, `${t('track')} ${agent.tracks.join(' / ')}`) : null,
          ),
          h(
            'div',
            { className: 'abx-agentcard-acts' },
            h(Btn, { onClick: () => props.onConfigure(agent) }, t('configure')),
            h(Btn, { onClick: () => props.onOpen(agent) }, t('openStudio')),
            h(Btn, { onClick: () => props.onUninstall(agent) }, t('uninstall')),
          ),
        )
      }

      return function Wall(props) {
        const [quickPrompt, setQuickPrompt] = React.useState('')
        const { agents, panel, directorBusy, directorError } = props
        const counts = (panel && panel.counts) || {}
        const renderOk = panel && panel.render && panel.render.available === true

        const header = h(
          'div',
          { className: 'abx-toolrow' },
          h(
            'div',
            { style: { flex: 1, minWidth: 0 } },
            h('h1', { className: 'abx-h1' }, t('wallTitle')),
            h('div', { className: 'abx-hint' }, t('wallHint')),
          ),
          h(Btn, { onClick: () => props.onInstall() }, `＋ ${t('installAgent')}`),
        )

        const grid =
          agents && agents.length > 0
            ? h(
                'div',
                { className: 'abx-cards abx-wall-cards' },
                agents.map((agent) =>
                  h(AgentCard, {
                    key: agent.id,
                    agent,
                    onOpen: () => props.onOpen(agent),
                    onConfigure: () => props.onConfigure(agent),
                    onUninstall: () => props.onUninstall(agent),
                  }),
                ),
              )
            : h(
                'div',
                { className: 'abx-empty' },
                h('div', {}, t('offline')),
                h('div', { style: { marginTop: 8 } }, h(Btn, { onClick: () => props.onInstall() }, `＋ ${t('installAgent')}`)),
              )

        const projects = props.projects || []
        const statusLabel = (status) => t(`status_${status}`) || status

        const recent =
          projects.length > 0
            ? h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                h('div', { className: 'abx-sec-h' }, t('recent')),
                h(
                  'div',
                  { className: 'abx-recent' },
                  projects.slice(0, 8).map((project) =>
                    h(
                      'button',
                      {
                        key: project.id,
                        className: 'abx-recent-row',
                        onClick: () => props.onOpenProject(project),
                        title: project.brief || project.title,
                      },
                      h('span', { className: 'abx-recent-t' }, project.title || project.id),
                      h('span', { className: 'abx-recent-m' }, project.templateId || ''),
                      h('span', { className: 'abx-recent-s', 'data-status': project.status || 'draft' }, statusLabel(project.status || 'draft')),
                    ),
                  ),
                ),
              )
            : h('section', { className: 'abx-page-section' },
                h('h2', { className: 'abx-sec-h' }, t('recent')),
                h('div', { className: 'abx-empty' }, t('emptyProjects')),
              )

        const foot = h(
          'div',
          { className: 'abx-foot' },
          h('span', {}, `${t('agents')} `, h('b', { className: 'abx-num' }, String(agents ? agents.length : 0))),
          h('span', {}, `${t('templates')} `, h('b', { className: 'abx-num' }, String(counts.templates || 0))),
          h('span', {}, `${t('projects')} `, h('b', { className: 'abx-num' }, String(counts.projects || 0))),
          h('span', {}, `${t('renderEngine')} `, h('b', null, renderOk ? t('renderReady') : t('renderMissing'))),
          panel && panel.dataDir ? h('span', { className: 'abx-foot-path', title: panel.dataDir }, panel.dataDir) : null,
        )

        const quickStart = h(
          'form',
          {
            className: 'abx-agent-start',
            onSubmit: (event) => {
              event.preventDefault()
              const prompt = quickPrompt.trim()
              if (prompt && !directorBusy) props.onQuickStart(prompt)
            },
          },
          h('textarea', {
            className: 'abx-textarea',
            rows: 1,
            placeholder: t('directorPromptPh'),
            'aria-label': t('askPlaceholder'),
            disabled: directorBusy,
            value: quickPrompt,
            onChange: (event) => setQuickPrompt(event.target.value),
          }),
          h(Btn, { primary: true, type: 'submit', disabled: directorBusy || !quickPrompt.trim() }, directorBusy ? t('directorRunning') : t('startMaking')),
          directorError ? h('div', { className: 'abx-warn', role: 'alert' }, directorError) : null,
        )

        return h(React.Fragment, null, header, quickStart, grid, recent, foot)
      }
    }

    // ---------------------------------------------------------------
    // Studio — one agent's workbench
    // ---------------------------------------------------------------
    function makeStudio(store, t) {
      const pick = (options, value) => {
        for (const option of options) if (String(option.value) === String(value)) return option
        return options[0]
      }

      return function Studio(props) {
        const [assistantOpen, setAssistantOpen] = React.useState(true)
        const [templatePrompt, setTemplatePrompt] = React.useState('')
        const [templateBusy, setTemplateBusy] = React.useState(false)
        const [templateResult, setTemplateResult] = React.useState(null)
        // Language comes from props, not the closure: the Setting page can change
        // it while the panel is open.
        const zh = props.zh !== false
        const label = (option) => (zh ? option.zh : option.en)
        const view = props.view
        const agent = view.agent
        const templates = view.templates || []
        const project = view.project
        const storyboard = view.storyboard
        const params = (project && project.params) || (templates[0] && templates[0].defaults) || {}
        const still = view.still
        const job = view.job

        const setParam = (patch) => props.onParams(patch)

        // ---- left: templates + seven slots ----
        const templateList =
          templates.length > 0
            ? h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                templates.map((tpl) =>
                  h(
                    'button',
                    {
                      key: tpl.id,
                      type: 'button',
                      className: 'abx-tpl',
                      title: [tpl.title, `${t('track')} ${tpl.track}`, `${tpl.durationSec}${t('seconds')}`, tpl.style?.look].filter(Boolean).join(' / '),
                      'data-on': project && project.templateId === tpl.id ? 'true' : 'false',
                      onClick: () => props.onPickTemplate(tpl),
                    },
                    h('span', { className: 'abx-template-name' }, tpl.title),
                  ),
                ),
              )
            : h('div', { className: 'abx-empty' }, t('noTemplate'))

        const left = h(
          'div',
          { className: 'abx-col abx-col-left' },
          h(SettingGroup, { title: t('templatesTitle'), initiallyOpen: true }, templateList),
          h(SettingGroup, { title: zh ? 'AI 设计模板' : 'Design a template with AI' },
            h('form', {
              className: 'abx-field',
              onSubmit: async (event) => {
                event.preventDefault()
                if (templateBusy || !templatePrompt.trim()) return
                setTemplateBusy(true)
                setTemplateResult(null)
                try {
                  const result = await props.onDesignTemplate(agent.id, templatePrompt.trim())
                  setTemplateResult(result)
                  if (result.ok) setTemplatePrompt('')
                } finally {
                  setTemplateBusy(false)
                }
              },
            },
            h('label', { className: 'abx-field-l', htmlFor: 'abx-template-prompt' }, zh ? '用途、风格、时长、画幅' : 'Purpose, look, duration, aspect ratio'),
            h('textarea', {
              id: 'abx-template-prompt', className: 'abx-textarea', rows: 3, maxLength: 600, required: true,
              placeholder: zh ? '例：25 秒横版，蓝图风格的三步教程' : 'E.g. a 25-second landscape tutorial in blueprint style',
              value: templatePrompt, onChange: (event) => setTemplatePrompt(event.target.value),
            }),
            h('button', { className: 'abx-btn', 'data-primary': 'true', type: 'submit', disabled: templateBusy || !templatePrompt.trim() },
              templateBusy ? (zh ? '正在设计…' : 'Designing…') : (zh ? '生成并保存模板' : 'Generate and save template')),
            templateResult && (templateResult.ok
              ? h('div', { className: 'abx-hint', role: 'status' }, zh ? `已保存「${templateResult.title}」，可在上方选择。` : `Saved “${templateResult.title}”. Select it above.`)
              : h('div', { className: 'abx-hint', role: 'alert' }, templateResult.error)),
            ),
          ),
          h('div', { className: 'abx-sec-h' }, t('paramsTitle')),
          h(SettingGroup, { title: t('studioVisual') },
            h(
              'div',
              { className: 'abx-field' },
              h('div', { className: 'abx-field-l' }, t('look')),
              h(Seg, { label: t('look'), options: LOOKS, value: params.style, zh, onChange: (value) => setParam({ style: value }) }),
            ),
            h(
              'div',
              { className: 'abx-field' },
              h('div', { className: 'abx-field-l' }, t('palette')),
              h(Seg, { label: t('palette'), options: PALETTES, value: params.palette, zh, onChange: (value) => setParam({ palette: value }) }),
            ),
          ),
          h(SettingGroup, { title: t('studioTiming') },
            h(
              'div',
              { className: 'abx-field' },
              h('div', { className: 'abx-field-l' }, t('duration')),
              h(
                'div',
                { className: 'abx-seg' },
                DURATIONS.map((seconds) =>
                  h(
                    'button',
                    {
                      key: seconds,
                      className: 'abx-seg-btn abx-num',
                      'data-on': Number(params.durationSec) === seconds ? 'true' : 'false',
                      onClick: () => setParam({ durationSec: seconds }),
                    },
                    `${seconds}${t('seconds')}`,
                  ),
                ),
              ),
              h(Seg, { label: t('frame'), options: ASPECTS, value: params.aspect || '16:9', zh, onChange: (value) => setParam({ aspect: value }) }),
            ),
            h(
              'div',
              { className: 'abx-field' },
              h('div', { className: 'abx-field-l' }, t('bpm')),
              h(
                'div',
                { className: 'abx-seg' },
                BPM_CHOICES.map((bpm) =>
                  h(
                    'button',
                    {
                      key: bpm,
                      className: 'abx-seg-btn abx-num',
                      'data-on': Number(params.beatBpm) === bpm ? 'true' : 'false',
                      onClick: () => setParam({ beatBpm: bpm }),
                    },
                    String(bpm),
                  ),
                ),
              ),
            ),
          ),
          h(SettingGroup, { title: zh ? '旁白配音' : 'Narration' },
            h('div', { className: 'abx-field' },
              h('label', { className: 'abx-field-l' },
                h('input', { type: 'checkbox', checked: Number(params.voice) === 1, disabled: !project,
                  onChange: (event) => setParam({ voice: event.target.checked ? 1 : 0 }) }),
                zh ? ' 启用中文旁白' : ' Enable Mandarin narration'),
              h('div', { className: 'abx-hint' }, zh ? '出片时，分镜文案会发送到 Edge TTS 合成语音。' : 'When rendering video, shot copy is sent to Edge TTS for synthesis.'),
            ),
          ),
          h(SettingGroup, { title: t('studioEditing') },
            h(
              'div',
              { className: 'abx-field' },
              h('div', { className: 'abx-field-l' }, t('subtitleLabel')),
              h(Seg, { label: t('subtitleLabel'), options: SUBTITLES, value: params.subtitle || 'bilingual', zh, onChange: (value) => setParam({ subtitle: value }) }),
            ),
            h(
              'div',
              { className: 'abx-field' },
              h('div', { className: 'abx-field-l' }, t('flow')),
              h(Seg, { label: t('flow'), options: FLOWS, value: params.flow, zh, onChange: (value) => setParam({ flow: value }) }),
            ),
          ),
        )

        // ---- center: stage + controls + shot table ----
        const aspect = (params && params.aspect) || '16:9'
        const activeTemplate = project ? templates.find((tpl) => tpl.id === project.templateId) : templates[0]
        const lookIndex = params.style ?? activeTemplate?.defaults?.style
        const activeLook = LOOKS.find((option) => String(option.value) === String(lookIndex))
        const styleLabel = activeLook ? label(activeLook) : activeTemplate?.style?.look
        const templateName = activeTemplate?.title || project?.templateId || t('noTemplate')
        const stage = h(
          'div',
          { className: 'abx-stage', 'data-aspect': aspect, 'data-placeholder': still?.url ? undefined : 'true' },
          still?.url
            ? h('img', { src: still.url, alt: t('preview'), key: still.url })
            : h(
                'div',
                { className: 'abx-stage-empty abx-style', 'data-look': SAMPLE_LOOKS[lookIndex] },
                h(StyleSample),
                h('strong', { className: 'abx-template-name' }, templateName),
                styleLabel ? h('p', null, styleLabel) : null,
                h('p', { role: 'status' }, view.stillLoading ? t('renderingHint') : t('preview')),
              ),
        )

        const totalFrames = storyboard ? storyboard.totalFrames : 0
        const fps = (storyboard && storyboard.fps) || 30
        const beatFrames = storyboard ? storyboard.beatFrames : 0
        const currentFrame = (still && Number.isFinite(still.frame) ? still.frame : 0) || 0
        const progressPct = totalFrames > 0 ? Math.min(100, (currentFrame / totalFrames) * 100) : 0

        const playbar = h(
          'div',
          { className: 'abx-playbar' },
          h('span', {}, `${formatDuration(currentFrame / fps)} / ${formatDuration(totalFrames / fps)}`),
          h(
            'div',
            { className: 'abx-track' },
            h('div', { className: 'abx-track-fill', style: { width: `${progressPct}%` } }),
            h('div', { className: 'abx-track-head', style: { left: `${progressPct}%` } }),
          ),
          h('span', {}, `${currentFrame} / ${totalFrames}`),
        )

        const acts = h(
          'div',
          { className: 'abx-actrow' },
          h(Btn, { primary: true, disabled: view.stillLoading || !project, onClick: () => props.onPreview(currentFrame) }, t('preview')),
          h(Btn, { disabled: view.stillLoading || !project, onClick: () => props.onPreview(Math.max(0, currentFrame - beatFrames)) }, t('prevFrame')),
          h(Btn, { disabled: view.stillLoading || !project, onClick: () => props.onPreview(Math.min(Math.max(0, totalFrames - 1), currentFrame + beatFrames)) }, t('nextFrame')),
          h('span', { style: { flex: 1 } }),
          h(Btn, { disabled: view.stillLoading || !project, onClick: () => props.onPreview(currentFrame, true) }, t('replan')),
        )

        const shotRows =
          storyboard && storyboard.shots && storyboard.shots.length > 0
            ? h(
                'div',
                { className: 'abx-shots' },
                storyboard.shots.map((shot) =>
                  h(
                    'div',
                    {
                      key: `${shot.index}-${shot.kind}`,
                      className: 'abx-shot',
                      'data-on':
                        currentFrame >= shot.from && currentFrame < shot.from + shot.durationFrames ? 'true' : 'false',
                    },
                    h('span', { className: 'abx-shot-n' }, String(shot.index).padStart(2, '0')),
                    h('span', { className: 'abx-shot-k' }, shotKindLabel(shot.kind, zh)),
                    h('span', { className: 'abx-shot-c' }, shot.copy || ''),
                    h('span', { className: 'abx-shot-r' }, `${shot.from}–${shot.from + shot.durationFrames}`),
                  ),
                ),
              )
            : null

        const note =
          beatFrames > 0
            ? h(
                'div',
                { className: 'abx-note' },
                `${t('beatNote')}：${t('beatUnit')} ${beatFrames} ${t('frames')} @${storyboard ? storyboard.beatBpm : ''}BPM`,
              )
            : null

        const center = h(
          'div',
          { className: 'abx-center' },
          stage,
          playbar,
          acts,
          storyboard
            ? h(
                'div',
                { className: 'abx-sec-h' },
                t('shotTable'),
                 h('span', { className: 'abx-label' }, h('span', { className: 'abx-num' }, totalFrames), ` ${t('shotTotal')}`),
              )
            : null,
          shotRows,
          note,
        )

        // ---- right: one-click director ----
        const lastVideo = project && project.outputs && project.outputs.video ? project.outputs.video : null
        const busy = !!props.directorBusy
        const result = props.directorResult
        const agentSkills = (props.skills || []).filter((skill) => !agent || skill.agentId === agent.id)
        const boundSkill = agentSkills.find((skill) => skill.default) || null
        // The bound skill runs on its own, so the block leads with it as a fact
        // rather than as a button. The other skills stay clickable because they
        // are the escape hatch when the sentence really wants a different pipeline.
        const skillsBlock = agentSkills.length > 0
          ? h(
              'div',
              { className: 'abx-field' },
              h(
                'div',
                { className: 'abx-field-l' },
                boundSkill
                  ? `${t('skillsDefault')} · ${boundSkill.at}`
                  : `${t('skillsTitle')} · ${agentSkills.length}`,
              ),
              boundSkill
                ? h(
                    'div',
                    { className: 'abx-skill abx-skill-bound', title: boundSkill.description || '' },
                    h('span', { className: 'abx-skill-at' }, boundSkill.at),
                    h('span', { className: 'abx-skill-d' }, boundSkill.description || ''),
                    h('span', { className: 'abx-skill-tag' }, t('skillsAuto')),
                  )
                : null,
              agentSkills.length > (boundSkill ? 1 : 0)
                ? h(
                    'div',
                    { className: 'abx-skills' },
                    agentSkills
                      .filter((skill) => !boundSkill || skill.id !== boundSkill.id)
                      .map((skill) =>
                        h(
                          'button',
                          {
                            key: skill.id,
                            className: 'abx-skill',
                            title: skill.description || '',
                            onClick: () => props.onInsertSkill(skill),
                          },
                          h('span', { className: 'abx-skill-at' }, skill.at),
                          h('span', { className: 'abx-skill-d' }, skill.description || ''),
                        ),
                      ),
                  )
                : null,
              h('div', { className: 'abx-hint' }, boundSkill ? t('skillsDefaultHint') : t('skillsHint')),
            )
          : h('div', { className: 'abx-hint' }, t('skillsEmpty'))

        const chat = h(
          'div',
          { className: 'abx-chat' },
          h('div', { className: 'abx-bubble' }, t('assistantHint')),
          props.directorNote ? h('div', { className: 'abx-bubble', 'data-me': 'true' }, props.directorNote) : null,
          result && result.project
            ? h(
                'div',
                { className: 'abx-bubble' },
                h('div', null, `${result.project.title}`),
                h(
                  'div',
                  { className: 'abx-job', style: { marginTop: 4 } },
                  `${result.director && result.director.source === 'llm' ? t('directorSourceLlm') : t('directorSourceLocal')} · ${result.project.templateId}`,
                ),
                result.director && result.director.skill
                  ? h(
                      'div',
                      { className: 'abx-job', style: { marginTop: 2 }, title: result.director.skill.description || '' },
                      `${t('directorSkill')} · ${result.director.skill.at}`,
                    )
                  : null,
                result.director && result.director.pinned && result.director.pinned.templateId
                  ? h(
                      'div',
                      { className: 'abx-job', style: { marginTop: 2 }, title: t('directorPinHint') },
                      `${t('directorPinned')} · ${result.director.pinned.templateId}`,
                    )
                  : null,
                result.director && result.director.rejected && result.director.rejected.length > 0
                  ? h(
                      'div',
                      { className: 'abx-warn', style: { marginTop: 4 } },
                      `${t('directorRejected')}: ${result.director.rejected.join(', ')}`,
                    )
                  : null,
                result.director && result.director.source === 'local'
                  ? h(
                      'div',
                      { className: 'abx-job', style: { marginTop: 4 }, title: result.director.error || '' },
                      t('directorOffline'),
                    )
                  : null,
              )
            : null,
          result && result.error ? h('div', { className: 'abx-warn' }, result.error) : null,
        )

        const composer = h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
          h(
            'div',
            { className: 'abx-field' },
            h('div', { className: 'abx-field-l' }, t('directorMode')),
            h(
              'div',
              { className: 'abx-seg' },
              h(
                'button',
                {
                  className: 'abx-seg-btn',
                  'data-on': props.directorMode !== 'random' ? 'true' : 'false',
                  onClick: () => props.onDirectorMode('template'),
                },
                t('directorTemplate'),
              ),
              h(
                'button',
                {
                  className: 'abx-seg-btn',
                  'data-on': props.directorMode === 'random' ? 'true' : 'false',
                  onClick: () => props.onDirectorMode('random'),
                },
                t('directorRandom'),
              ),
            ),
          ),
          h(
            'div',
            { className: 'abx-field' },
            h(
              'button',
              {
                className: 'abx-seg-btn',
                'data-on': props.directorFreeMode ? 'true' : 'false',
                title: t('freeModeHint'),
                onClick: () => props.onDirectorFreeMode(!props.directorFreeMode),
              },
              t('freeMode'),
            ),
            h('div', { className: 'abx-hint' }, t('freeModeHint')),
          ),
          // Only meaningful once a template is on screen: "pin" is what turns
          // this box from "pick something for me" into "rewrite the words of
          // the film I am looking at". Offering it with no project would be a
          // switch that cannot do anything.
          project && project.templateId
            ? h(
                'div',
                { className: 'abx-field' },
                h(
                  'button',
                  {
                    className: 'abx-seg-btn',
                    'data-on': props.directorPin ? 'true' : 'false',
                    title: t('directorPinHint'),
                    onClick: () => props.onDirectorPin(!props.directorPin),
                  },
                  `${t('directorPin')} (${project.templateId})`,
                ),
                h('div', { className: 'abx-hint' }, t('directorPinHint')),
              )
            : null,
          h('textarea', {
            className: 'abx-textarea',
            placeholder: t('directorPromptPh'),
            'aria-label': t('askPlaceholder'),
            value: props.directorPrompt || '',
            disabled: busy,
            onChange: (event) => props.onDirectorPrompt(event.target.value),
          }),
          h(
            'div',
            { className: 'abx-inputrow' },
            h(Btn, {
              primary: true,
              disabled: busy || !String(props.directorPrompt || '').trim(),
              onClick: () =>
                props.onDirector(
                  String(props.directorPrompt || '').trim(),
                  props.directorMode || 'template',
                  props.directorPin && project && project.templateId ? project.templateId : '',
                  !!props.directorFreeMode,
                ),
            }, busy ? t('directorRunning') : t('director')),
          ),
        )

        const jobLine = job
          ? h(
              'div',
              { className: 'abx-job' },
              `${job.status === 'done' ? t('jobDone') : job.status === 'failed' ? t('jobFailed') : t('jobRunning')} (${job.progress || 0}%)`,
            )
          : null

        const preview = h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 5 } },
          job && job.status === 'running'
            ? h('div', { className: 'abx-progress' }, h('div', { className: 'abx-progress-fill', style: { width: `${job.progress || 0}%` } }))
            : null,
          jobLine,
          job?.error ? h(JobError, { key: job.id, error: job.error, label: t('jobErrorDetails') }) : null,
          lastVideo ? h('video', { className: 'abx-video', src: lastVideo.url, controls: true }) : null,
        )

        // ---- free mode: show the model-written component, or the fallback ----
        const freeModeBlock =
          project && project.freeMode && project.code && project.code.code
            ? h(
                'div',
                { className: 'abx-field' },
                h('div', { className: 'abx-field-l' }, t('freeModeApplied')),
                h(
                  'details',
                  {},
                  h('summary', { style: { cursor: 'pointer' } }, t('freeModeCode')),
                  h(
                    'pre',
                    {
                      style: {
                        maxHeight: 260,
                        overflow: 'auto',
                        fontSize: 11,
                        lineHeight: 1.4,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        margin: '6px 0 0',
                      },
                    },
                    project.code.code,
                  ),
                ),
              )
            : result && result.director && result.director.freeMode && result.director.freeMode.requested && !result.director.freeMode.applied
              ? h(
                  'div',
                  { className: 'abx-warn', title: result.director.freeMode.error || '' },
                  t('freeModeFallback'),
                )
              : null

        const right = h(
          'div',
          { className: 'abx-col abx-col-right' },
          h(
            'button',
            {
              type: 'button',
              className: 'abx-assistant-toggle',
              'aria-expanded': assistantOpen,
              onClick: () => setAssistantOpen((open) => !open),
            },
            h('span', {}, t('assistant')),
            h('span', { 'aria-hidden': true }, assistantOpen ? '−' : '+'),
          ),
          h(
            'div',
            { className: 'abx-assistant-content' },
            chat,
            skillsBlock,
            composer,
            freeModeBlock,
            preview,
          ),
        )

        return h('div', { className: 'abx-studio', 'data-assistant-open': assistantOpen ? 'true' : 'false' }, left, center, right)
      }
    }

    // ---------------------------------------------------------------
    // Left navigation rail
    // ---------------------------------------------------------------
    // Extension point: push a section here and it shows up in the rail. A
    // section is { id, labelKey, icon?, render?(ctx) } — when `render` is
    // omitted the shell falls back to its built-in page for that id.
    const SECTIONS = [
      { id: 'agents', labelKey: 'navAgents', icon: 'agents' },
      { id: 'studio', labelKey: 'navStudio', icon: 'studio' },
      { id: 'forge', labelKey: 'navForge', icon: 'forge' },
      { id: 'tasks', labelKey: 'navTasks', icon: 'tasks' },
      { id: 'settings', labelKey: 'navSettings', icon: 'settings' },
    ]

    function registerSection(section) {
      if (!section || typeof section.id !== 'string' || !section.id) return false
      if (SECTIONS.some((item) => item.id === section.id)) return false
      SECTIONS.push(section)
      // SECTIONS is mutated in place, so React needs a nudge to re-read it.
      store.set({ sectionsVersion: (store.get().sectionsVersion || 0) + 1 })
      return true
    }

    function listSections() {
      return SECTIONS.slice()
    }

    function navIcon(name) {
      const common = {
        width: 16,
        height: 16,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
      }
      if (name === 'agents') {
        return h('svg', common, h('rect', { key: 'a', x: 2, y: 2, width: 5, height: 5, rx: 1 }), h('rect', { key: 'b', x: 9, y: 2, width: 5, height: 5, rx: 1 }), h('rect', { key: 'c', x: 2, y: 9, width: 5, height: 5, rx: 1 }), h('rect', { key: 'd', x: 9, y: 9, width: 5, height: 5, rx: 1 }))
      }
      if (name === 'studio') return h('svg', common, h('path', { d: 'M4.5 3.2 12.5 8l-8 4.8z' }))
      if (name === 'tasks') return h('svg', common, h('path', { d: 'M3 4h10M3 8h10M3 12h6' }))
      if (name === 'forge') return h('svg', common, h('path', { d: 'M8 1.8 9.6 6l4.2 1.6L9.6 9.2 8 13.4 6.4 9.2 2.2 7.6 6.4 6z' }))
      if (name === 'settings') return h('svg', common, h('circle', { cx: 8, cy: 8, r: 2.6 }), h('path', { d: 'M8 1.6v1.8M8 12.6v1.8M1.6 8h1.8M12.6 8h1.8' }))
      if (name === 'collapse') return h('svg', common, h('path', { d: 'M10 3.5 5.5 8l4.5 4.5' }))
      if (name === 'expand') return h('svg', common, h('path', { d: 'M6 3.5 10.5 8 6 12.5' }))
      return h('svg', common, h('circle', { cx: 8, cy: 8, r: 3 }))
    }

    function makeNav(store, t, zh) {
      return function Nav(props) {
        const { sections, active, collapsed, onSelect, onToggle } = props
        return h(
          'nav',
          { className: 'abx-nav', 'data-collapsed': collapsed ? 'true' : 'false', 'aria-label': t('title') },
          sections.map((section) =>
            h(
              'button',
              {
                key: section.id,
                className: 'abx-nav-btn',
                'data-on': section.id === active ? 'true' : 'false',
                title: t(section.labelKey) || section.id,
                onClick: () => onSelect(section.id),
              },
              navIcon(section.icon || section.id),
              collapsed ? null : h('span', { className: 'abx-nav-l' }, t(section.labelKey) || section.id),
            ),
          ),
          h('div', { className: 'abx-nav-sep' }),
          h(
            'div',
            { className: 'abx-nav-foot' },
            h(
              'button',
              {
                className: 'abx-nav-btn',
                title: collapsed ? t('navExpand') : t('navCollapse'),
                onClick: onToggle,
              },
              navIcon(collapsed ? 'expand' : 'collapse'),
              collapsed ? null : h('span', { className: 'abx-nav-l' }, t('navCollapse')),
            ),
          ),
        )
      }
    }

    // ---------------------------------------------------------------
    // Studio home — resume a project or start from an agent
    // ---------------------------------------------------------------
    function makeStudioHome(store, t, zh) {
      const statusLabel = (status) => t(`status_${status}`) || status
      return function StudioHome(props) {
        const agents = props.agents || []
        const recent = props.projects || []
        const exampleAgent = agents.find((agent) => agent.id === 'aibench-explainer' && agent.templates > 0)
          || agents.find((agent) => agent.templates > 0)
        return h(
          'div',
          { className: 'abx-page' },
          h(
            'div',
            { className: 'abx-toolrow' },
            h(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              h('h1', { className: 'abx-h1' }, t('studioTitle')),
              h('div', { className: 'abx-hint' }, t('studioHint')),
            ),
          ),
          h(
            'div',
            { className: 'abx-page-section' },
            h('div', { className: 'abx-sec-h' }, t('recent')),
            recent.length === 0
              ? h(EmptyAction, {
                  title: t('studioEmpty'),
                  hint: t(exampleAgent ? 'studioEmptyHint' : 'studioEmptyInstallHint'),
                  action: t(exampleAgent ? 'studioExample' : 'installAgent'),
                  onClick: exampleAgent ? () => props.onOpen(exampleAgent) : props.onInstall,
                })
              : h(
                  'div',
                  { className: 'abx-table' },
                  recent.slice(0, 20).map((project) =>
                    h(
                      'button',
                      {
                        key: project.id,
                        className: 'abx-row abx-project-row',
                        'data-clickable': 'true',
                        onClick: () => props.onOpenProject(project),
                        title: project.brief || project.title,
                      },
                      h('span', { className: 'abx-row-t' }, project.title || project.id),
                      h('span', { className: 'abx-row-m' }, project.agentId || ''),
                      h('span', { className: 'abx-recent-s', 'data-status': project.status || 'draft' }, statusLabel(project.status || 'draft')),
                    ),
                  ),
                ),
          ),
          agents.length > 0 && h(
            'div',
            { className: 'abx-page-section' },
            h('div', { className: 'abx-sec-h' }, t('navAgents')),
            h(
              'div',
              { className: 'abx-cards abx-studio-cards abx-wall-cards' },
              agents.map((agent) =>
                h(
                  'div',
                  { key: agent.id, className: 'abx-agentcard abx-style', 'data-look': agentStyle(agent.id).look },
                  h(StyleSample, { text: agentStyle(agent.id).sample?.[zh ? 0 : 1] || agent.name }),
                  h(
                    'div',
                    { className: 'abx-agentcard-top' },
                    h(AgentGlyph, { agentId: agent.id }),
                    h(
                      'div',
                      { style: { minWidth: 0, flex: 1 } },
                      h('div', { className: 'abx-agentcard-t' }, agent.name),
                      h('div', { className: 'abx-agentcard-v' }, `${t('templates')} ${agent.templates}`),
                    ),
                  ),
                  h('div', { className: 'abx-agentcard-d' }, agent.description || agent.id),
                  h(
                    'div',
                    { className: 'abx-agentcard-acts' },
                    h(Btn, { onClick: () => props.onOpen(agent) }, t('openStudio')),
                  ),
                ),
              ),
            ),
          ),
        )
      }
    }

    // ---------------------------------------------------------------
    // Tasks — the render queue
    // ---------------------------------------------------------------
    function makeTasks(store, t, zh) {
      return function Tasks(props) {
        const { jobs, projects } = props
        const titleOf = (projectId) => {
          const found = (projects || []).find((item) => item.id === projectId)
          return found ? found.title : projectId
        }
        const statusLabel = (job) => {
          if (job.status === 'running') return t('taskRunning')
          if (job.status === 'done') return t('jobDone')
          return t('jobFailed')
        }
        const taskList = jobs || []
        const runningCount = taskList.filter((job) => job.status === 'running').length
        const completedCount = taskList.filter((job) => job.status === 'done').length
        return h(
          'div',
          { className: 'abx-page' },
          h(
            'div',
            { className: 'abx-toolrow' },
            h(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              h('h1', { className: 'abx-h1' }, t('taskTitle')),
              h('div', { className: 'abx-hint' }, t('taskHint')),
            ),
          ),
          h(
            'div',
            { className: 'abx-task-summary' },
            h('div', { className: 'abx-task-stat' }, h('b', {}, String(runningCount)), h('span', {}, t('agentsInProgress'))),
            h('div', { className: 'abx-task-stat' }, h('b', {}, String(completedCount)), h('span', {}, t('agentsCompleted'))),
          ),
          h(
            'section',
            { className: 'abx-task-queue', 'aria-label': t('taskCol') },
            h(
              'div',
              { className: 'abx-task-queue-head' },
              h('h2', { className: 'abx-sec-h' }, t('taskCol')),
              taskList.length > 0 ? h(Btn, { onClick: props.onOpenStudio }, t('goToStudio')) : null,
            ),
            taskList.length === 0
              ? h(EmptyAction, {
                  className: 'abx-task-empty',
                  title: t('taskEmpty'),
                  hint: t('taskEmptyHint'),
                  action: t('goToStudio'),
                  onClick: props.onOpenStudio,
                })
              : h(
                  'div',
                  { className: 'abx-task-cards' },
                  taskList.map((job) =>
                    h(
                      'div',
                      {
                        key: job.id,
                        className: 'abx-task-card',
                      },
                      h(
                        'div',
                        { className: 'abx-task-card-head' },
                        h('span', { className: 'abx-shot-k' }, job.kind === 'still' ? t('taskKindStill') : t('taskKindRender')),
                        h('span', { className: 'abx-task-card-title' }, titleOf(job.projectId)),
                        h(
                          'span',
                          { className: 'abx-recent-s', 'data-status': job.status === 'done' ? 'done' : job.status === 'running' ? 'rendering' : 'failed' },
                          statusLabel(job),
                        ),
                      ),
                      h('div', { className: 'abx-task-card-meta' }, h('span', {}, `${job.width}×${job.height}`), h('span', {}, `${job.progress || 0}%`)),
                      h('div', { className: 'abx-bar' }, h('span', { className: 'abx-bar-fill', style: { width: `${job.status === 'done' ? 100 : job.progress || 0}%`, display: 'block' } })),
                      job.error ? h(JobError, { error: job.error, label: t('jobErrorDetails') }) : null,
                      h(
                        'div',
                        { className: 'abx-task-card-actions' },
                        job.output
                          ? h(
                              'a',
                              {
                                className: 'abx-btn',
                                href: job.output,
                                target: '_blank',
                                rel: 'noopener',
                              },
                              t('open'),
                            )
                          : h('span', { className: 'abx-row-m' }, ''),
                      ),
                    ),
                  ),
              ),
          ),
        )
      }
    }

    // ---------------------------------------------------------------
    // Settings — read-only facts + the few preferences we persist
    // ---------------------------------------------------------------
    function makeSettings(store, t, zh) {
      return function Settings(props) {
        const panel = props.panel || {}
        const render = panel.render || {}
        const settings = props.settings || {}
        const zhNow = props.zh !== undefined ? props.zh : zh
        // Long filesystem paths are unreadable when they wrap, so every path-ish
        // value gets a copy button instead of forcing the user to select text.
        // `navigator.clipboard` can hang forever when the document lacks the
        // clipboard-write permission, so race it and fall back to the legacy
        // selection trick rather than leaving the click silently dead.
        const copy = async (value) => {
          const text = String(value)
          const legacy = () => {
            try {
              const area = document.createElement('textarea')
              area.value = text
              area.setAttribute('readonly', '')
              area.style.position = 'fixed'
              area.style.opacity = '0'
              document.body.appendChild(area)
              area.select()
              const ok = document.execCommand('copy')
              document.body.removeChild(area)
              return ok
            } catch {
              return false
            }
          }
          let ok = false
          try {
            const clipboard = navigator.clipboard
            if (clipboard && typeof clipboard.writeText === 'function') {
              ok = await Promise.race([
                clipboard.writeText(text).then(() => true),
                new Promise((resolve) => setTimeout(() => resolve(false), 500)),
              ])
            }
          } catch {
            ok = false
          }
          if (!ok) ok = legacy()
          store.set({ notice: ok ? t('copied') : t('copyFailed') })
        }
        const row = (key, value, options) => {
          const text = value === undefined || value === null || value === '' ? '—' : String(value)
          const canCopy = options && options.copy === true && text !== '—'
          return h(
            React.Fragment,
            { key },
            h('div', { className: 'abx-kv-k' }, key),
            h(
              'div',
              { className: 'abx-kv-v' },
              text,
              canCopy
                ? h(
                    'button',
                    { className: 'abx-kv-copy', title: t('copy'), onClick: () => copy(text) },
                    t('copy'),
                  )
                : null,
            ),
          )
        }
        return h(
          'div',
          { className: 'abx-page' },
          h(
            'div',
            { className: 'abx-toolrow' },
            h(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              h('h1', { className: 'abx-h1' }, t('settingTitle')),
              h('div', { className: 'abx-hint' }, t('settingHint')),
            ),
          ),
          h(
            'div',
            { className: 'abx-kv' },
            row(t('settingData'), panel.dataDir, { copy: true }),
            row(t('settingAgentsDir'), panel.agentsDir, { copy: true }),
            row(t('settingProjectsDir'), panel.projectsDir, { copy: true }),
            row(t('settingRender'), render.available ? `${t('renderReady')} ✓` : t('renderMissing')),
            row(t('settingEngine'), render.engine),
            row(t('settingRenderCli'), render.cli, { copy: true }),
            row(t('settingVersion'), `${panel.name || BRAND} ${panel.version || ''}`),
            row(t('settingNode'), panel.node),
            row(t('settingPlatform'), panel.platform),
          ),
          h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 900 } },
            h('div', { className: 'abx-sec-h' }, t('settingLocale')),
            h(
              'div',
              { className: 'abx-seg' },
              [
                { value: 'zh', zh: '中文', en: '中文' },
                { value: 'en', zh: 'English', en: 'English' },
              ].map((option) =>
                h(
                  'button',
                  {
                    key: option.value,
                    className: 'abx-seg-btn',
                    'data-on': (settings.locale || 'zh') === option.value ? 'true' : 'false',
                    onClick: () => props.onLocale(option.value),
                  },
                  zhNow ? option.zh : option.en,
                ),
              ),
            ),
            h('div', { className: 'abx-hint' }, t('settingLocaleHint')),
          ),
        )
      }
    }

    // ---------------------------------------------------------------
    // Forge — build an agent package from one sentence
    // ---------------------------------------------------------------
    // The Host does the scaffolding; this page only collects the sentence and
    // shows what came out. Nothing here needs a model: `refine` is optional
    // polish, and the page says so instead of failing when no route is up.
    function makeForge(store, t, zh) {
      const zhNow = () => (store.get().settings && store.get().settings.locale ? String(store.get().settings.locale).toLowerCase().indexOf('en') !== 0 : zh)
      return function Forge(props) {
        // Every list the page iterates must exist here: the first paint happens
        // before `/forge/blueprint` resolves, and a missing key would throw
        // inside the render instead of showing an empty picker.
        const blueprint = props.blueprint || {
          tracks: [],
          looks: [],
          palettes: [],
          aspects: [],
          durations: [],
          bpms: [],
          subtitles: [],
          constraints: [],
        }
        const drafts = props.drafts || []
        const draft = props.draft
        const validation = props.validation
        const pick = (options, value) =>
          (options || []).map((option) =>
            h(
              'button',
              {
                key: String(option.value),
                className: 'abx-seg-btn',
                'data-on': String(option.value) === String(value) ? 'true' : 'false',
                onClick: () => props.onForm({ [option.field]: option.value }),
              },
              option.label,
            ),
          )

        return h(
          'div',
          { className: 'abx-page' },
          h(
            'div',
            { className: 'abx-toolrow' },
            h(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              h('h1', { className: 'abx-h1' }, t('forgeTitle')),
              h('div', { className: 'abx-hint' }, t('forgeHint')),
            ),
          ),
          h(
            'div',
            { className: 'abx-forge' },
            // ---- left: the sentence + the result ----
            h(
              'div',
              { className: 'abx-forge-main' },
              h(
                'div',
                { className: 'abx-field' },
                h('div', { className: 'abx-field-l' }, t('forgeGoal')),
                h('textarea', {
                  className: 'abx-textarea',
                  placeholder: t('forgeGoalPh'),
                  value: props.form.goal || '',
                  onChange: (event) => props.onForm({ goal: event.target.value }),
                }),
              ),
              h(
                'div',
                { className: 'abx-field' },
                h('div', { className: 'abx-field-l' }, t('forgeTrack')),
                h('div', { className: 'abx-seg', style: { flexWrap: 'wrap' } },
                  blueprint.tracks.map((track) =>
                    h(
                      'button',
                      {
                        key: track.id,
                        className: 'abx-seg-btn',
                        'data-on': props.form.track === track.id ? 'true' : 'false',
                        title: track.hint,
                        onClick: () => props.onForm({ track: track.id }),
                      },
                      `${track.id} ${zhNow() ? track.name : track.id}`,
                    ),
                  ),
                ),
              ),
              h(
                'div',
                { className: 'abx-field' },
                h('div', { className: 'abx-field-l' }, t('forgeAdvanced')),
                h(
                  'div',
                  { className: 'abx-forge-grid' },
                  h('div', { className: 'abx-field' },
                    h('div', { className: 'abx-field-l' }, t('look')),
                    h('div', { className: 'abx-seg', style: { flexWrap: 'wrap' } },
                      pick(blueprint.looks.map((id, index) => ({ value: id, field: 'look', label: LOOKS.find((l) => l.value === index) ? (zhNow() ? LOOKS.find((l) => l.value === index).zh : LOOKS.find((l) => l.value === index).en) : id })), props.form.look),
                    ),
                  ),
                  h('div', { className: 'abx-field' },
                    h('div', { className: 'abx-field-l' }, t('palette')),
                    h('div', { className: 'abx-seg', style: { flexWrap: 'wrap' } },
                      pick(blueprint.palettes.map((name) => ({ value: name, field: 'palette', label: name })), props.form.palette),
                    ),
                  ),
                  h('div', { className: 'abx-field' },
                    h('div', { className: 'abx-field-l' }, t('frame')),
                    h('div', { className: 'abx-seg' },
                      pick(blueprint.aspects.map((value) => ({ value, field: 'aspect', label: value })), props.form.aspect),
                    ),
                  ),
                  h('div', { className: 'abx-field' },
                    h('div', { className: 'abx-field-l' }, t('duration')),
                    h('div', { className: 'abx-seg', style: { flexWrap: 'wrap' } },
                      pick(blueprint.durations.map((value) => ({ value, field: 'durationSec', label: `${value}s` })), props.form.durationSec),
                    ),
                  ),
                  h('div', { className: 'abx-field' },
                    h('div', { className: 'abx-field-l' }, t('bpm')),
                    h('div', { className: 'abx-seg', style: { flexWrap: 'wrap' } },
                      pick(blueprint.bpms.map((value) => ({ value, field: 'beatBpm', label: String(value) })), props.form.beatBpm),
                    ),
                  ),
                  h('div', { className: 'abx-field' },
                    h('div', { className: 'abx-field-l' }, t('subtitleLabel')),
                    h('div', { className: 'abx-seg', style: { flexWrap: 'wrap' } },
                      pick(blueprint.subtitles.map((value) => ({ value, field: 'subtitle', label: value })), props.form.subtitle),
                    ),
                  ),
                ),
              ),
              h(
                'div',
                { className: 'abx-inputrow' },
                h(Btn, {
                  primary: true,
                  disabled: props.busy === 'create' || !String(props.form.goal || '').trim(),
                  onClick: props.onCreate,
                }, props.busy === 'create' ? t('forgeCreating') : `${t('forgeCreate')}`),
              ),
              draft
                ? h(
                    'div',
                    { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
                    h(
                      'div',
                      { className: 'abx-toolrow' },
                      h(
                        'div',
                        { style: { flex: 1, minWidth: 0 } },
                        h('div', { className: 'abx-sec-h' }, `${t('forgeFiles')} · ${draft.id}`),
                        h('div', { className: 'abx-hint' }, `${draft.meta?.agentId || ''} · ${draft.meta?.track || ''} · ${draft.meta?.look || ''}`),
                      ),
                      h(Btn, { onClick: props.onValidate, disabled: props.busy === 'validate' }, t('forgeValidate')),
                      h(Btn, { onClick: props.onRefine, disabled: props.busy === 'refine' }, props.busy === 'refine' ? t('forgeRefining') : t('forgeRefine')),
                      h(Btn, {
                        primary: true,
                        disabled: props.busy === 'install' || !validation || !validation.ok,
                        onClick: props.onInstall,
                      }, props.busy === 'install' ? t('forgeInstalling') : t('forgeInstall')),
                      h(Btn, { onClick: props.onDelete, disabled: props.busy === 'delete' }, t('forgeDelete')),
                    ),
                    validation
                      ? h(
                          'div',
                          { className: validation.ok ? 'abx-ok' : 'abx-warn' },
                          validation.ok ? `✓ ${t('forgeValid')}` : `✗ ${t('forgeInvalid')}`,
                          (validation.errors || []).length > 0
                            ? h('div', null, `${t('forgeErrors')}：`, h('ul', { style: { margin: '3px 0 0 16px' } }, validation.errors.map((e, i) => h('li', { key: i }, e))))
                            : null,
                          (validation.warnings || []).length > 0
                            ? h('div', { style: { marginTop: 4 } }, `${t('forgeWarnings')}：`, h('ul', { style: { margin: '3px 0 0 16px' } }, validation.warnings.map((w, i) => h('li', { key: i }, w))))
                            : null,
                        )
                      : null,
                    (draft.files || []).map((file) =>
                      h(
                        'div',
                        { key: file.path, className: 'abx-file' },
                        h('div', { className: 'abx-file-h' }, file.path),
                        h('pre', { className: 'abx-file-b' }, file.content),
                      ),
                    ),
                  )
                : null,
            ),
            // ---- right: existing drafts ----
            h(
              'div',
              { className: 'abx-forge-side' },
              h('div', { className: 'abx-sec-h' }, `${t('forgeDrafts')} · ${drafts.length}`),
              drafts.length === 0
                ? h('div', { className: 'abx-empty' }, t('forgeEmpty'))
                : h(
                    'div',
                    { className: 'abx-forge-list' },
                    drafts.map((item) =>
                      h(
                        'button',
                        {
                          key: item.id,
                          className: 'abx-draft',
                          'data-on': draft && draft.id === item.id ? 'true' : 'false',
                          onClick: () => props.onPick(item.id),
                        },
                        h(
                          'div',
                          { style: { minWidth: 0 } },
                          h('div', { className: 'abx-draft-t' }, item.goal || item.agentId || item.id),
                          h('div', { className: 'abx-draft-m' }, `${item.agentId || ''} · ${item.track || ''}`),
                        ),
                        h('span', { className: 'abx-tag abx-label' }, item.look || ''),
                      ),
                    ),
                  ),
            ),
          ),
        )
      }
    }

    // ---------------------------------------------------------------
    // Shell (main panel)
    // ---------------------------------------------------------------
    // ---------------------------------------------------------------
    // Overlays: install / uninstall / environment / one-click director
    // ---------------------------------------------------------------
    // One factory for all four so they share the mask, header and footer
    // rhythm; each returns null when its state says "closed".
    function makeModals(t) {
      function Mask(props) {
        return h(
          'div',
          {
            className: 'abx-mask',
            // Clicking the backdrop dismisses, but only the backdrop itself:
            // the modal stops propagation so a click inside never closes it.
            onClick: (event) => {
              if (event.target === event.currentTarget) props.onClose()
            },
          },
          h(
            'div',
            { className: 'abx-modal', onClick: (event) => event.stopPropagation() },
            h(
              'div',
              { className: 'abx-modal-h' },
              h('span', { className: 'abx-modal-t' }, props.title),
              h('button', { className: 'abx-x', onClick: props.onClose, 'aria-label': t('cancel') }, '×'),
            ),
            h('div', { className: 'abx-modal-b' }, props.children),
            props.footer ? h('div', { className: 'abx-modal-f' }, props.footer) : null,
          ),
        )
      }

      function InstallModal(props) {
        // The Host reports every built-in with an `installed` flag; the list
        // here is only the ones you can still add.
        const items = props.available === null ? null : (props.available || []).filter((item) => !item.installed)
        return h(
          Mask,
          { title: t('installTitle'), onClose: props.onClose },
          h('div', { className: 'abx-hint' }, t('installHint')),
          h('div', { className: 'abx-sec-h' }, t('installBuiltin')),
          items === null
            ? h('div', { className: 'abx-job' }, t('loading'))
            : items.length === 0
              ? h('div', { className: 'abx-job' }, t('installAllInstalled'))
              : h(
                  'div',
                  { className: 'abx-pick' },
                  items.map((item) =>
                    h(
                      'div',
                      { key: item.id, className: 'abx-pick-row' },
                      h(
                        'div',
                        { style: { minWidth: 0 } },
                        h('div', { className: 'abx-pick-t' }, item.name || item.id),
                        h('div', { className: 'abx-pick-m' }, `${item.id} · v${item.version || '0.1.0'}`),
                      ),
                      h(Btn, {
                        primary: true,
                        disabled: props.busy === item.id,
                        onClick: () => props.onInstall({ id: item.id }),
                      }, props.busy === item.id ? t('installing') : t('install')),
                    ),
                  ),
                ),
          h('div', { className: 'abx-sec-h' }, t('installFromDir')),
          h(
            'div',
            { className: 'abx-field' },
            h('div', { className: 'abx-field-l' }, t('installPath')),
            h('input', {
              className: 'abx-input',
              placeholder: t('installPathPh'),
              value: props.path,
              onChange: (event) => props.onPath(event.target.value),
            }),
          ),
          h(
            'div',
            { className: 'abx-inputrow' },
            h(Btn, {
              disabled: props.busy === 'path' || !String(props.path || '').trim(),
              onClick: () => props.onInstall({ path: String(props.path || '').trim() }),
            }, props.busy === 'path' ? t('installing') : t('install')),
          ),
        )
      }

      function ConfirmModal(props) {
        return h(
          Mask,
          { title: props.title, onClose: props.onClose, footer: props.footer },
          h('div', { className: 'abx-warn' }, props.message),
          props.detail ? h('div', { className: 'abx-job' }, props.detail) : null,
        )
      }

      function ConfigModal(props) {
        const draft = props.draft
        const setDraft = props.onDraft
        if (!draft) {
          return h(Mask, { title: t('configTitle'), onClose: props.onClose }, h('div', { className: 'abx-job' }, t('loading')))
        }
        const rows = draft.envRows || []
        return h(
          Mask,
          {
            title: `${t('configTitle')} · ${props.agent ? props.agent.name || props.agent.id : ''}`,
            onClose: props.onClose,
            footer: h(
              React.Fragment,
              null,
              h(Btn, { onClick: props.onClose }, t('cancel')),
              h(Btn, { primary: true, disabled: props.busy, onClick: props.onSave }, props.busy ? t('saving') : t('save')),
            ),
          },
          h(
            'div',
            { className: 'abx-field' },
            h('div', { className: 'abx-field-l' }, t('configProvider')),
            h('input', {
              className: 'abx-input',
              placeholder: 'workbuddy',
              value: draft.provider || '',
              onChange: (event) => setDraft({ ...draft, provider: event.target.value }),
            }),
          ),
          h(
            'div',
            { className: 'abx-field' },
            h('div', { className: 'abx-field-l' }, t('configModel')),
            h('input', {
              className: 'abx-input',
              placeholder: 'deepseek-v4.1-flash',
              value: draft.model || '',
              onChange: (event) => setDraft({ ...draft, model: event.target.value }),
            }),
            h('div', { className: 'abx-job' }, t('configModelHint')),
          ),
          h(
            'div',
            { className: 'abx-field' },
            h('div', { className: 'abx-field-l' }, t('configSkill')),
            (props.skills || []).length === 0
              ? h('div', { className: 'abx-job' }, t('configSkillNone'))
              : h(
                  'div',
                  { className: 'abx-skills' },
                  (props.skills || []).map((skill) => {
                    // An agent with a single skill runs it with no explicit pick.
                    // Showing that as unselected would read as "nothing is bound"
                    // when in fact it is — mark it active and tag it as implicit.
                    const explicit = (draft.skill || '') === skill.name
                    const implicit = !draft.skill && (props.skills || []).length === 1
                    const active = explicit || implicit
                    return h(
                      'button',
                      {
                        key: skill.id,
                        className: 'abx-skill',
                        'data-on': active ? 'true' : 'false',
                        title: skill.description || '',
                        onClick: () =>
                          // Clicking the already-bound skill clears it: that is the
                          // only way back to "no explicit pick" without a menu.
                          setDraft({ ...draft, skill: explicit ? '' : skill.name }),
                      },
                      h('span', { className: 'abx-skill-at' }, skill.at),
                      h('span', { className: 'abx-skill-d' }, skill.description || ''),
                      implicit ? h('span', { className: 'abx-skill-tag' }, t('skillsAuto')) : null,
                    )
                  }),
                ),
            h('div', { className: 'abx-job' }, t('configSkillHint')),
          ),
          h(
            'div',
            null,
            h('div', { className: 'abx-sec-h' }, t('configEnv')),
            h('div', { className: 'abx-hint' }, t('configHint')),
          ),
          rows.length === 0 ? h('div', { className: 'abx-job' }, t('configEnvEmpty')) : null,
          h(
            'div',
            { className: 'abx-env' },
            rows.map((row, index) =>
              h(
                'div',
                { key: index, className: 'abx-env-row' },
                h('input', {
                  className: 'abx-input',
                  placeholder: t('configEnvKey'),
                  value: row.key,
                  onChange: (event) => {
                    const next = rows.slice()
                    next[index] = { ...row, key: event.target.value }
                    setDraft({ ...draft, envRows: next })
                  },
                }),
                h('input', {
                  className: 'abx-input',
                  placeholder: t('configEnvValue'),
                  value: row.value,
                  onChange: (event) => {
                    const next = rows.slice()
                    next[index] = { ...row, value: event.target.value }
                    setDraft({ ...draft, envRows: next })
                  },
                }),
                h(Btn, {
                  onClick: () => setDraft({ ...draft, envRows: rows.filter((_, i) => i !== index) }),
                }, t('configRemoveEnv')),
              ),
            ),
          ),
          h(Btn, {
            onClick: () => setDraft({ ...draft, envRows: [...rows, { key: '', value: '' }] }),
          }, t('configAddEnv')),
        )
      }

      return { Mask, InstallModal, ConfirmModal, ConfigModal }
    }

    function makeShell(store, t, zh) {
      const Wall = makeWall(store, t, zh)
      const Studio = makeStudio(store, t)
      const Nav = makeNav(store, t, zh)
      const StudioHome = makeStudioHome(store, t, zh)
      const Tasks = makeTasks(store, t, zh)
      const Settings = makeSettings(store, t, zh)
      const Forge = makeForge(store, t, zh)
      const Modals = makeModals(t)

      // `zh` above is the language DSH started with; a preference saved by the
      // Setting page overrides it while the panel stays open.
      const isZh = () => {
        const pref = store.get().settings && store.get().settings.locale
        return pref ? String(pref).toLowerCase().indexOf('en') !== 0 : zh
      }

      return function AiMotionShell(props) {
        const state = useStore(store)
        const [viewState, setViewState] = React.useState({ mode: 'wall' })
        // `section` is the left-rail selection; `collapsed` is its fold state.
        // Both live here rather than in the module store because they are pure
        // view concerns and reset when the panel remounts.
        const [section, setSection] = React.useState('agents')
        const [collapsed, setCollapsed] = React.useState(false)
        const pollRef = React.useRef(null)

        // ---- overlays: install / uninstall / environment / one-click ----
        const [installOpen, setInstallOpen] = React.useState(false)
        const [installPath, setInstallPath] = React.useState('')
        const [installBusy, setInstallBusy] = React.useState('')
        const [available, setAvailable] = React.useState(null)
        const [uninstallTarget, setUninstallTarget] = React.useState(null)
        const [configTarget, setConfigTarget] = React.useState(null)
        const [configDraft, setConfigDraft] = React.useState(null)
        const [configSkills, setConfigSkills] = React.useState(null)
        const [configBusy, setConfigBusy] = React.useState(false)
        const [directorPrompt, setDirectorPrompt] = React.useState('')
        const [directorMode, setDirectorMode] = React.useState('template')
        const [directorBusy, setDirectorBusy] = React.useState(false)
        const [directorResult, setDirectorResult] = React.useState(null)
        const [directorNote, setDirectorNote] = React.useState('')
        // Pinning keeps the current studio template fixed and lets the model
        // rewrite only the words. Default off: "make me a video about X" is the
        // common case, and pinning by default would silently ignore a request
        // that clearly wants a different shape.
        const [directorPin, setDirectorPin] = React.useState(false)
        // 自由模式: the model writes the render component instead of filling
        // a template. Default off; phase 1 supports Explainer only.
        const [directorFreeMode, setDirectorFreeMode] = React.useState(false)

        // ---- forge ----
        const [blueprint, setBlueprint] = React.useState(null)
        const [drafts, setDrafts] = React.useState([])
        const [draft, setDraft] = React.useState(null)
        const [validation, setValidation] = React.useState(null)
        const [forgeBusy, setForgeBusy] = React.useState('')
        const [forgeForm, setForgeForm] = React.useState({
          goal: '',
          track: '1.3',
          look: '',
          palette: '',
          aspect: '',
          durationSec: 20,
          beatBpm: 120,
          subtitle: 'zh',
        })

        const stopPoll = React.useCallback(() => {
          if (pollRef.current) {
            clearTimeout(pollRef.current)
            pollRef.current = null
          }
        }, [])

        // ---- data loads ----
        const refresh = React.useCallback(async () => {
          store.set({ loading: true, notice: '' })
          const info = await getJson('/panel/info')
          if (!info.ok) {
            store.set({ loading: false, notice: `${t('offline')} — ${info.error}`, panel: null })
            return
          }
          const [agents, projects, jobs, settings, skills] = await Promise.all([
            getJson('/agents'),
            getJson('/projects'),
            getJson('/jobs'),
            getJson('/panel/settings'),
            getJson('/skills'),
          ])
          store.set({
            loading: false,
            panel: info.payload,
            agents: agents.ok ? agents.payload.items || [] : [],
            projects: projects.ok ? projects.payload.items || [] : [],
            jobs: jobs.ok ? jobs.payload.items || [] : [],
            settings: settings.ok ? settings.payload.settings || {} : {},
            skills: skills.ok ? skills.payload.items || [] : [],
            notice: agents.ok && projects.ok ? '' : agents.error || projects.error,
          })
        }, [])

        const openAgent = React.useCallback(
          async (agent) => {
            stopPoll()
            // A skill handle from the previous agent would resolve to nothing here.
            setDirectorPrompt('')
            setDirectorResult(null)
            setDirectorNote('')
            setViewState({ mode: 'studio', agent, templates: [], project: null, storyboard: null, still: null, stillLoading: false, job: null })
            const tpl = await getJson(`/templates?agentId=${encodeURIComponent(agent.id)}`)
            const templates = tpl.ok ? tpl.payload.items || [] : []
            setViewState((prev) => (prev.mode === 'studio' && prev.agent.id === agent.id ? { ...prev, templates } : prev))
            if (templates.length > 0) await createProject(agent, templates[0])
          },
          [stopPoll],
        )

        // Resume a project listed on the wall: same studio, but skip creating a
        // new project and reuse the stored params so the picture matches the disk.
        const openProject = React.useCallback(
          async (project) => {
            stopPoll()
            // A skill handle from the previous agent would resolve to nothing here.
            setDirectorPrompt('')
            setDirectorResult(null)
            setDirectorNote('')
            const agent = (store.get().agents || []).find((item) => item.id === project.agentId) || { id: project.agentId, name: project.agentId }
            setViewState({ mode: 'studio', agent, templates: [], project, storyboard: null, still: null, stillLoading: false, job: null })
            const [tpl, sb] = await Promise.all([
              getJson(`/templates?agentId=${encodeURIComponent(project.agentId)}`),
              getJson(`/projects/${project.id}/storyboard`),
            ])
            const templates = tpl.ok ? tpl.payload.items || [] : []
            setViewState((prev) => (prev.project && prev.project.id === project.id ? { ...prev, templates } : prev))
            if (sb.ok) {
              setViewState((prev) => (prev.project && prev.project.id === project.id ? { ...prev, storyboard: sb.payload.storyboard } : prev))
              const hook = (sb.payload.storyboard.shots || []).find((shot) => shot.kind === 'hook') || sb.payload.storyboard.shots[0]
              if (hook) await renderStill(project.id, hook.from + Math.floor(hook.durationFrames / 2))
            }
          },
          [stopPoll],
        )

        const createProject = React.useCallback(
          async (agent, template) => {
            const created = await postJson('/projects', {
              templateId: template.id,
              title: template.title,
              brief: template.brief,
            })
            if (!created.ok) {
              store.set({ notice: created.error })
              return
            }
            const project = created.payload.project
            setViewState((prev) => ({
              ...prev,
              project,
              storyboard: null,
              still: null,
              job: null,
            }))
            const sb = await getJson(`/projects/${project.id}/storyboard`)
            if (sb.ok) {
              setViewState((prev) => (prev.project && prev.project.id === project.id ? { ...prev, storyboard: sb.payload.storyboard } : prev))
              // Auto-render the hook midpoint so the stage is never blank.
              const hook = (sb.payload.storyboard.shots || []).find((shot) => shot.kind === 'hook') || sb.payload.storyboard.shots[0]
              if (hook) {
                const frame = hook.from + Math.floor(hook.durationFrames / 2)
                renderStill(project.id, frame)
              }
            }
          },
          [],
        )

        const renderStill = React.useCallback(async (projectId, frame) => {
          setViewState((prev) => ({ ...prev, stillLoading: true }))
          const res = await postJson('/still', { projectId, frame })
          if (!res.ok) {
            setViewState((prev) => ({ ...prev, stillLoading: false }))
            store.set({ notice: res.error })
            return
          }
          setViewState((prev) => ({
            ...prev,
            stillLoading: false,
            still: { url: res.payload.image, frame: res.payload.frame, width: res.payload.width, height: res.payload.height },
            storyboard: res.payload.storyboard || prev.storyboard,
            project: prev.project ? { ...prev.project, params: { ...prev.project.params } } : prev.project,
          }))
        }, [])

        const onParams = React.useCallback(
          async (patch) => {
            const prev = viewState
            if (prev.mode !== 'studio' || !prev.project) return
            const nextProject = { ...prev.project, params: { ...prev.project.params, ...patch } }
            setViewState({ ...prev, project: nextProject })
            const saved = await patchJson(`/projects/${prev.project.id}`, { params: nextProject.params })
            if (!saved.ok) {
              store.set({ notice: saved.error })
              setViewState((current) => current.project === nextProject ? { ...current, project: prev.project } : current)
              return
            }
            if (Object.keys(patch).length === 1 && 'voice' in patch) return
            const frame = prev.still && Number.isFinite(prev.still.frame) ? prev.still.frame : 0
            await renderStill(prev.project.id, frame)
          },
          [viewState, renderStill],
        )

        const onDesignTemplate = React.useCallback(async (agentId, prompt) => {
          const result = await postJson('/templates/design', { agentId, prompt })
          if (!result.ok) return { ok: false, error: result.error }
          const template = result.payload.template
          setViewState((prev) => prev.mode === 'studio' && prev.agent.id === agentId
            ? { ...prev, templates: [...(prev.templates || []).filter((item) => item.id !== template.id), template] }
            : prev)
          return { ok: true, title: template.title }
        }, [])

        const onPickTemplate = React.useCallback(
          async (template) => {
            if (viewState.mode !== 'studio') return
            await createProject(viewState.agent, template)
          },
          [viewState, createProject],
        )

        const onPreview = React.useCallback(
          async (frame, replan) => {
            if (viewState.mode !== 'studio' || !viewState.project) return
            if (replan) {
              const sb = await getJson(`/projects/${viewState.project.id}/storyboard`)
              if (sb.ok) setViewState((prev) => ({ ...prev, storyboard: sb.payload.storyboard }))
            }
            await renderStill(viewState.project.id, frame)
          },
          [viewState, renderStill],
        )

        const pollJob = React.useCallback(
          async (jobId, projectId) => {
            const res = await getJson(`/jobs/${jobId}`)
            if (!res.ok) {
              store.set({ notice: res.error })
              return
            }
            const job = res.payload.job
            setViewState((prev) => (prev.mode === 'studio' ? { ...prev, job } : prev))
            if (job.status === 'running') {
              pollRef.current = setTimeout(() => pollJob(jobId, projectId), 1500)
              return
            }
            const fresh = await getJson(`/projects/${projectId}`)
            if (fresh.ok) {
              setViewState((prev) => (prev.mode === 'studio' ? { ...prev, project: fresh.payload.project } : prev))
            }
          },
          [],
        )

        const backToWall = React.useCallback(() => {
          stopPoll()
          setViewState({ mode: 'wall' })
          setSection('agents')
        }, [stopPoll])

        const onLocale = React.useCallback(
          async (locale) => {
            const saved = await api('/panel/settings', { method: 'PUT', body: JSON.stringify({ locale }) })
            if (!saved.ok) {
              store.set({ notice: saved.error })
              return
            }
            store.set({ settings: saved.payload.settings || {}, notice: t('settingSaved') })
          },
          [],
        )

        const refreshJobs = React.useCallback(async () => {
          const res = await getJson('/jobs')
          if (res.ok) store.set({ jobs: res.payload.items || [] })
        }, [])

        // Skills come from the Host's SKILL.md scan, so they follow install and
        // uninstall — but the DSH catalog is synced Host-side, not here.
        const refreshSkills = React.useCallback(async () => {
          const res = await getJson('/skills')
          if (res.ok) store.set({ skills: res.payload.items || [] })
        }, [])

        // ---- agent lifecycle ----
        const openInstall = React.useCallback(async () => {
          setInstallOpen(true)
          setInstallPath('')
          setInstallBusy('')
          setAvailable(null)
          const res = await getJson('/agents/available')
          setAvailable(res.ok ? res.payload.items || [] : [])
        }, [])

        // `ref` is either `{ id }` for a built-in package or `{ path }` for a
        // folder the user points at; the Host decides which one it got.
        const onInstall = React.useCallback(async (ref) => {
          setInstallBusy(ref.id || 'path')
          const res = await postJson('/agents/install', ref)
          setInstallBusy('')
          if (!res.ok) {
            store.set({ notice: `${t('installFailed')} — ${res.error}` })
            return
          }
          store.set({ agents: res.payload.agents || [], notice: t('installOk') })
          await refreshSkills()
          setInstallOpen(false)
          setInstallPath('')
        }, [])

        const onUninstall = React.useCallback(async (agent) => {
          setUninstallTarget(agent)
        }, [])

        const confirmUninstall = React.useCallback(async () => {
          const agent = uninstallTarget
          if (!agent) return
          const res = await postJson(`/agents/${encodeURIComponent(agent.id)}/uninstall`, {})
          setUninstallTarget(null)
          if (!res.ok) {
            store.set({ notice: `${t('uninstallFailed')} — ${res.error}` })
            return
          }
          store.set({ agents: res.payload.agents || [], notice: t('uninstalled') })
          await refreshSkills()
        }, [uninstallTarget])

        const onConfigure = React.useCallback(async (agent) => {
          setConfigTarget(agent)
          setConfigDraft(null)
          setConfigSkills(null)
          const res = await getJson(`/agents/${encodeURIComponent(agent.id)}/config`)
          const cfg = res.ok ? res.payload.config || {} : {}
          const envRows = Object.keys(cfg.env || {}).map((key) => ({ key, value: String(cfg.env[key]) }))
          // The skill list comes from the same response, so the modal never has
          // to guess which pipeline this agent owns.
          setConfigSkills(res.ok ? res.payload.skills || [] : [])
          setConfigDraft({
            provider: cfg.provider || '',
            model: cfg.model || '',
            skill: cfg.skill || '',
            envRows: envRows.length > 0 ? envRows : [],
          })
        }, [])

        const onSaveConfig = React.useCallback(async () => {
          if (!configTarget || !configDraft) return
          setConfigBusy(true)
          const env = {}
          for (const row of configDraft.envRows) {
            const key = String(row.key || '').trim()
            if (key) env[key] = String(row.value || '')
          }
          const res = await api(`/agents/${encodeURIComponent(configTarget.id)}/config`, {
            method: 'PUT',
            body: JSON.stringify({
              provider: configDraft.provider,
              model: configDraft.model,
              skill: configDraft.skill || '',
              env,
            }),
          })
          setConfigBusy(false)
          if (!res.ok) {
            store.set({ notice: `${t('saveFailed')} — ${res.error}` })
            return
          }
          store.set({ notice: t('configSaved') })
          setConfigTarget(null)
          setConfigDraft(null)
          setConfigSkills(null)
          // The binding decides which pipeline a bare sentence runs, so the
          // cached skill list must be re-read instead of patched in place.
          await refreshSkills()
        }, [configTarget, configDraft])

        // ---- one-click director ----
        // Inserting a skill is a composer convenience: the model still decides
        // whether to load it, but `@name` in the sentence is what makes it findable.
        const onInsertSkill = React.useCallback((skill) => {
          const token = skill && skill.at ? skill.at : ''
          if (!token) return
          setDirectorPrompt((prev) => {
            const text = String(prev || '')
            if (text.indexOf(token) >= 0) return text
            return text ? `${text} ${token}` : token
          })
          setDirectorNote('')
          store.set({ notice: t('skillsInserted') })
        }, [])

        const onDirector = React.useCallback(async (prompt, mode, templateId, freeMode) => {
          if (!prompt) {
            setDirectorNote(t('directorNeedPrompt'))
            return
          }
          setDirectorBusy(true)
          setDirectorResult(null)
          setDirectorNote('')
          const body = { prompt, mode }
          if (freeMode) body.freeMode = true
          // An empty pin is omitted rather than sent as "": the Host treats a
          // blank string as "no pin" too, but sending nothing keeps the request
          // shape identical to the pre-pin API for everything that does not ask.
          if (templateId) body.templateId = templateId
          const res = await postJson('/director', body)
          setDirectorBusy(false)
          if (!res.ok) {
            setDirectorResult({ error: `${t('directorFailed')} — ${res.error}` })
            return
          }
          setDirectorResult(res.payload)
          setDirectorNote(prompt)
          // Land the user in the studio on the freshly directed project, with
          // the storyboard already planned by the Host.
          const project = res.payload.project
          const agent = (store.get().agents || []).find((item) => item.id === project.agentId) || { id: project.agentId, name: project.agentId }
          stopPoll()
          setViewState({ mode: 'studio', agent, templates: [], project, storyboard: res.payload.storyboard || null, still: null, stillLoading: false, job: null })
          setSection('agents')
          const tpl = await getJson(`/templates?agentId=${encodeURIComponent(project.agentId)}`)
          const templates = tpl.ok ? tpl.payload.items || [] : []
          setViewState((prev) => (prev.project && prev.project.id === project.id ? { ...prev, templates } : prev))
          const hook = ((res.payload.storyboard && res.payload.storyboard.shots) || []).find((shot) => shot.kind === 'hook')
          if (hook) renderStill(project.id, hook.from + Math.floor(hook.durationFrames / 2))
          // "One-click video" has to hand back a video, not a still: queue the
          // render right away and let the queue view track it.
          const queued = await postJson(`/projects/${project.id}/render`, { quality: 'preview' })
          if (queued.ok) {
            setViewState((prev) => (prev.project && prev.project.id === project.id ? { ...prev, job: queued.payload.job } : prev))
            pollJob(queued.payload.jobId, project.id)
          } else {
            store.set({ notice: `${t('directorFailed')} — ${queued.error}` })
          }
        }, [stopPoll, renderStill, pollJob])

        // ---- forge ----
        // The scaffold runs Host-side with no model, so "create" cannot fail for
        // lack of quota; only the optional `refine` step talks to a model.
        const loadForge = React.useCallback(async () => {
          setForgeBusy('load')
          const [bp, list] = await Promise.all([getJson('/forge/blueprint'), getJson('/forge/drafts')])
          if (bp.ok) {
            const next = bp.payload.blueprint
            setBlueprint(next)
            setForgeForm((prev) => ({
              ...prev,
              track: prev.track || (next.tracks[0] && next.tracks[0].id) || '1.3',
              look: prev.look || (next.looks[0] ?? ''),
              palette: prev.palette || (next.palettes[0] ?? ''),
              aspect: prev.aspect || (next.aspects[0] ?? ''),
            }))
          }
          if (list.ok) setDrafts(list.payload.items || [])
          setForgeBusy('')
        }, [])

        const pickDraft = React.useCallback(async (id) => {
          const res = await getJson(`/forge/drafts/${encodeURIComponent(id)}`)
          if (!res.ok) {
            store.set({ notice: res.error })
            return
          }
          setDraft(res.payload.draft)
          setValidation(res.payload.validation)
        }, [])

        const createDraft = React.useCallback(async () => {
          const goal = String(forgeForm.goal || '').trim()
          if (!goal) return
          setForgeBusy('create')
          const res = await postJson('/forge/drafts', {
            goal,
            track: forgeForm.track,
            look: forgeForm.look,
            palette: forgeForm.palette,
            aspect: forgeForm.aspect,
            durationSec: forgeForm.durationSec,
            beatBpm: forgeForm.beatBpm,
            subtitle: forgeForm.subtitle,
          })
          setForgeBusy('')
          if (!res.ok) {
            store.set({ notice: `${t('forgeFailed')} — ${res.error}` })
            return
          }
          setDraft(res.payload.draft)
          setValidation(res.payload.validation)
          const list = await getJson('/forge/drafts')
          if (list.ok) setDrafts(list.payload.items || [])
          store.set({ notice: t('forgeCreated') })
        }, [forgeForm])

        const validateDraftNow = React.useCallback(async () => {
          if (!draft) return
          setForgeBusy('validate')
          const res = await getJson(`/forge/drafts/${encodeURIComponent(draft.id)}`)
          setForgeBusy('')
          if (!res.ok) {
            store.set({ notice: res.error })
            return
          }
          setDraft(res.payload.draft)
          setValidation(res.payload.validation)
        }, [draft])

        const refineDraft = React.useCallback(async () => {
          if (!draft) return
          setForgeBusy('refine')
          const res = await postJson(`/forge/drafts/${encodeURIComponent(draft.id)}/refine`, {})
          setForgeBusy('')
          if (!res.ok) {
            store.set({ notice: `${t('forgeFailed')} — ${res.error}` })
            return
          }
          setDraft(res.payload.draft)
          setValidation(res.payload.validation)
          // `refined: false` is a normal outcome, not a failure: the scaffold is
          // already complete, so a dead model route only costs the polish.
          store.set({ notice: res.payload.refined ? t('forgeRefined') : res.payload.reason || t('forgeRefineOffline') })
        }, [draft])

        const installDraft = React.useCallback(async () => {
          if (!draft) return
          setForgeBusy('install')
          const res = await postJson(`/forge/drafts/${encodeURIComponent(draft.id)}/install`, {})
          setForgeBusy('')
          if (!res.ok) {
            const detail = res.payload && res.payload.error && res.payload.error.detail
            const first = detail && detail.errors && detail.errors[0]
            store.set({ notice: `${t('installFailed')} — ${first || res.error}` })
            return
          }
          store.set({ agents: res.payload.agents || [], notice: t('forgeInstalled') })
          await refreshSkills()
        }, [draft])

        const deleteDraft = React.useCallback(async () => {
          if (!draft) return
          setForgeBusy('delete')
          const res = await api(`/forge/drafts/${encodeURIComponent(draft.id)}`, { method: 'DELETE' })
          setForgeBusy('')
          if (!res.ok) {
            store.set({ notice: res.error })
            return
          }
          setDraft(null)
          setValidation(null)
          const list = await getJson('/forge/drafts')
          if (list.ok) setDrafts(list.payload.items || [])
          store.set({ notice: t('forgeDeleted') })
        }, [draft])

        React.useEffect(() => {
          if (state.panel || state.loading) return undefined
          refresh()
          return undefined
        }, [])

        // The Task page is a live view of the queue, so poll it while it is on
        // screen — nothing else needs a timer.
        React.useEffect(() => {
          if (section !== 'tasks') return undefined
          const id = setInterval(() => {
            refreshJobs()
          }, 2000)
          return () => clearInterval(id)
        }, [section, refreshJobs])

        // Forge needs its option tables once, the first time the page opens.
        React.useEffect(() => {
          if (section !== 'forge') return undefined
          if (!blueprint) loadForge()
          return undefined
        }, [section, blueprint, loadForge])

        React.useEffect(() => stopPoll, [stopPoll])

        const panel = state.panel
        const renderOk = panel && panel.render && panel.render.available === true
        const mode = viewState.mode
        const refreshingForge = mode !== 'studio' && section === 'forge'
        const refreshing = refreshingForge ? forgeBusy === 'load' : state.loading

        const crumb =
          mode === 'studio'
            ? h(
                'div',
                { className: 'abx-crumb' },
                h('button', { className: 'abx-crumb-btn', onClick: backToWall }, `← ${t('back')}`),
                h('span', { className: 'abx-crumb-sep' }, '/'),
                h('span', {}, viewState.agent.name),
                viewState.project ? h('span', { className: 'abx-crumb-sep' }, '/') : null,
                viewState.project ? h('span', { className: 'abx-crumb-cur' }, viewState.project.title) : null,
                h('span', { style: { flex: 1 } }),
                viewState.storyboard
                  ? h(
                      'span',
                      {},
                      `${t('draft')} · ${viewState.storyboard.totalFrames} ${t('shotTotal')} · ${viewState.storyboard.durationSec}${t('seconds')}`,
                    )
                  : null,
              )
            : null

        // Whatever the rail selects ends up here. A section may carry its own
        // `render` (see SECTIONS) — that is the extension point for new pages.
        const sectionDef = SECTIONS.find((item) => item.id === section) || SECTIONS[0]
        let page = null
        if (sectionDef.render) {
          page = sectionDef.render({
            store,
            t,
            panel,
            agents: state.agents,
            projects: state.projects || [],
            jobs: state.jobs || [],
            settings: state.settings || {},
            openAgent,
            openProject,
            refresh,
          })
        } else if (section === 'agents') {
          page = h(
            'div',
            { className: 'abx-body' },
            h(Wall, {
              agents: state.agents,
              projects: state.projects || [],
              panel,
              onOpen: openAgent,
              onOpenProject: openProject,
              onInstall: openInstall,
              onConfigure: onConfigure,
              onUninstall: onUninstall,
              directorBusy,
              directorError: directorResult && directorResult.error,
              onQuickStart: (prompt) => {
                setDirectorPrompt(prompt)
                onDirector(prompt, 'template', '')
              },
            }),
          )
        } else if (section === 'studio') {
          page = h(StudioHome, {
            agents: state.agents,
            projects: state.projects || [],
            onOpen: openAgent,
            onOpenProject: openProject,
            onInstall: openInstall,
          })
        } else if (section === 'tasks') {
          page = h(Tasks, {
            jobs: state.jobs || [],
            projects: state.projects || [],
            onOpenStudio: () => setSection('studio'),
          })
        } else if (section === 'forge') {
          page = h(Forge, {
            blueprint,
            drafts,
            draft,
            validation,
            form: forgeForm,
            busy: forgeBusy,
            onForm: (patch) => setForgeForm((prev) => ({ ...prev, ...patch })),
            onCreate: createDraft,
            onPick: pickDraft,
            onValidate: validateDraftNow,
            onRefine: refineDraft,
            onInstall: installDraft,
            onDelete: deleteDraft,
          })
        } else if (section === 'settings') {
          page = h(Settings, { panel, settings: state.settings || {}, zh: isZh(), onLocale })
        }

        return h(
          React.Fragment,
          null,
          h('style', { key: 'css' }, CSS),
          h(
            'div',
            { key: 'sh', className: 'abx-shell', 'aria-label': t('title') },
            h(
              'div',
              { className: 'abx-head' },
              h('span', { className: 'abx-brand' }, BRAND),
              h('span', { className: 'abx-sub' }, t('subtitle')),
              h('span', { className: 'abx-spacer' }),
              panel
                ? h(
                    'span',
                    { className: 'abx-badge', 'data-tone': renderOk ? 'ok' : 'warn' },
                    `${t('renderEngine')} ${renderOk ? `✓ ${t('renderReady')}` : t('renderMissing')}`,
                    panel.version ? h('span', { className: 'abx-head-version abx-num' }, `v${panel.version}`) : null,
                  )
                : null,
              state.notice ? h('span', { className: 'abx-notice', title: state.notice }, state.notice) : null,
              h(Btn, { onClick: refreshingForge ? loadForge : refresh, disabled: refreshing }, refreshing ? t('loading') : t('refresh')),
              props.onClose
                ? h('button', { className: 'abx-x', onClick: props.onClose, 'aria-label': t('close') }, '×')
                : null,
            ),
            crumb,
            mode === 'studio'
              ? h(Studio, {
                    key: `studio-${viewState.agent.id}`,
                    onDesignTemplate,
                    view: viewState,
                    zh: isZh(),
                    onParams,
                    onPickTemplate,
                    onPreview,
                    directorPrompt,
                    directorMode,
                    directorBusy,
                    directorResult,
                    directorNote,
                    directorPin,
                    directorFreeMode,
                    onDirectorPrompt: setDirectorPrompt,
                    onDirectorMode: setDirectorMode,
                    onDirectorPin: setDirectorPin,
                    onDirectorFreeMode: setDirectorFreeMode,
                    onDirector,
                    skills: state.skills || [],
                    onInsertSkill,
                  })
              : h(
                  'div',
                  { className: 'abx-main' },
                  h(Nav, {
                    sections: SECTIONS,
                    active: section,
                    collapsed,
                    onSelect: (id) => {
                      setSection(id)
                      if (id !== 'studio') setViewState({ mode: 'wall' })
                    },
                    onToggle: () => setCollapsed((value) => !value),
                  }),
                  h('div', { className: 'abx-content' }, page),
                ),
            installOpen
              ? h(Modals.InstallModal, {
                  available,
                  path: installPath,
                  busy: installBusy,
                  onPath: setInstallPath,
                  onInstall,
                  onClose: () => setInstallOpen(false),
                })
              : null,
            uninstallTarget
              ? h(Modals.ConfirmModal, {
                  title: `${t('uninstallTitle')} · ${uninstallTarget.name || uninstallTarget.id}`,
                  message: t('uninstallConfirm'),
                  detail: uninstallTarget.id,
                  onClose: () => setUninstallTarget(null),
                  footer: h(
                    React.Fragment,
                    null,
                    h(Btn, { onClick: () => setUninstallTarget(null) }, t('cancel')),
                    h(Btn, { primary: true, onClick: confirmUninstall }, t('uninstall')),
                  ),
                })
              : null,
            configTarget
              ? h(Modals.ConfigModal, {
                  agent: configTarget,
                  draft: configDraft,
                  skills: configSkills || [],
                  busy: configBusy,
                  onDraft: setConfigDraft,
                  onSave: onSaveConfig,
                  onClose: () => {
                    setConfigTarget(null)
                    setConfigDraft(null)
                    setConfigSkills(null)
                  },
                })
              : null,
          ),
        )
      }
    }

    // ---------------------------------------------------------------
    // Module entry
    // ---------------------------------------------------------------
    // Panel key: the sidebar list id and the keyed `main` occupant must be the
    // same string, because clicking a sidebar entry dispatches selectPanel(<id>).
    const PANEL_KEY = 'aibench'

    const store = createStore({
      loading: false,
      panel: null,
      agents: [],
      projects: [],
      jobs: [],
      settings: {},
      skills: [],
      sectionsVersion: 0,
      notice: '',
    })

    return {
      inject: ['slots'],
      // Public extension API for other bundles (and for future AiMotion pages):
      // a section is { id, labelKey, icon?, render?(ctx) }. Returns false when
      // the id is already taken, so re-registering is harmless.
      registerSection,
      listSections,
      apply(ctx) {
        const localeSvc = ctx.get('locale')
        const snap = localeSvc && typeof localeSvc.getLocale === 'function' ? localeSvc.getLocale() : null
        const langId = String((snap && (snap.id || snap.locale || snap.current)) || '').toLowerCase()
        const useZh = langId.indexOf('en') !== 0

        // The Setting page writes `locale` to settings.json, so the copy must be
        // resolved per render, not once at activation: reading the store here is
        // what makes a language switch take effect without a reload.
        const t = (key) => {
          const pref = store.get().settings && store.get().settings.locale
          const zhNow = pref ? String(pref).toLowerCase().indexOf('en') !== 0 : useZh
          const dict = zhNow ? I18N.zh : I18N.en
          return dict[key] || I18N.zh[key] || key
        }

        const Shell = makeShell(store, t, useZh)

        // A panel that blanks out teaches nobody anything: catch a render fault,
        // show the message in place, and keep the rest of the app alive.
        class PanelBoundary extends React.Component {
          constructor(props) {
            super(props)
            this.state = { error: null }
          }

          static getDerivedStateFromError(error) {
            return { error }
          }

          componentDidCatch(error, info) {
            console.error('[AiMotion] panel render failed:', error, info)
          }

          render() {
            if (this.state.error) {
              const message = this.state.error && this.state.error.message ? this.state.error.message : String(this.state.error)
              return h(
                'div',
                { className: 'abx-shell' },
                h(
                  'div',
                  { className: 'abx-body' },
                  h('div', { className: 'abx-empty' }, `${t('title')} · ${message}`),
                ),
              )
            }
            return this.props.children
          }
        }

        function AiMotionPanel() {
          const close = React.useCallback(() => {
            const layout = ctx.get('layout')
            if (layout && typeof layout.selectPanel === 'function') {
              try {
                layout.selectPanel(null)
              } catch (error) {
                console.error('[AiMotion] selectPanel(null) failed:', error)
              }
            }
          }, [])
          return h(PanelBoundary, null, h(Shell, { onClose: close }))
        }

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: PANEL_KEY, order: 60, label: () => t('launcher') },
            makeIcon(),
          ),
        )
        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: PANEL_KEY }, AiMotionPanel),
        )
      },
    }
  },
})
