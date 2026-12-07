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
    const EXPLAINER = 'aibench-explainer'

    // ---- copy: read the Client locale service, fall back to Chinese ----
    const I18N = {
      zh: {
        navCreate: "新建视频",
        navProjects: "我的项目",
        navTools: "工具",
        manageAgents: "管理创作助手",
        manageAgentsHint: "查看模板或设置助手的默认模型。",
        manageForge: "自制创作助手",
        manageForgeHint: "为常做的视频类型创建一套模板和流程。",
        manageSettings: "设置",
        manageSettingsHint: "查看出片环境，切换界面语言。",
        createTitle: "新建视频",
        createIntro: "写一句你想做的视频，AiMotion 会帮你写分镜并生成预览。",
        createAgain: "再做一版",
        createMode: "制作模式",
        createTemplate: "模板模式",
        createTemplateHint: "套用现成样式，适合第一次用",
        createFreeHint: "让模型设计画面",
        createFreeUnavailable: "需要安装科普解说助手",
        createFreeRule: "自由模式目前使用科普解说助手，失败时会改用模板。",
        createModel: "本次使用的模型",
        createAuto: "自动（推荐）",
        catalogLoading: "正在读取已配置的文本模型…",
        catalogEmpty: "暂无已配置的文本模型。模板模式可以用本地分镜。",
        catalogPartial: "部分通道的模型列表未能加载。",
        catalogFailed: "暂时读不到模型列表。",
        catalogMissing: "上次选的模型已不可用，请改选「自动」或其他模型。",
        createBrief: "你想做什么视频？",
        createPromptExample: "做一支 15 秒竖屏短片，用三个镜头解释为什么海水是咸的。",
        createTryExample: "填入示例",
        createOptions: "更多出片选项",
        createRandom: "随机选模板",
        createKeepLayout: "保留当前模板",
        createWorking: "正在写分镜…",
        createPlanning: "分镜完成后会在工作室开始生成预览。",
        createAllProjects: "查看全部",
        createNoTemplates: "当前没有可用模板。在「工具」里安装一个创作助手即可开始。",
        createRenderMissing: "本机渲染工具未就绪。可以先写分镜，工具就绪后再导出。",
        createFallback: "自由模式未生成可用代码，已改用模板。",
        createRenderFallback: "自由模式渲染失败，已改用模板画面。",
        createFreeWorking: "正在准备自由模式代码…",
        createFreeWaiting: "模型可能先思考一段时间，几分钟后才返回代码。",
        createCancel: "取消生成",
        createCancelled: "已取消生成。",
        createElapsed: "已等待",
        freeFailure_output_limit: "模型用完输出预算，未返回完整代码。",
        freeFailure_empty_output: "模型未返回可见代码。",
        freeFailure_timeout: "写代码请求超时。",
        freeFailure_aborted: "模型服务中止了请求。",
        freeFailure_invalid_code: "模型返回的代码未通过校验。",
        freeFailure_budget_rejected: "模型服务拒绝了输出预算。",
        freeFailure_provider_error: "模型服务返回错误。",
        freeFailure_model_unavailable: "没有可用的文本模型。",
        previewTemplate: "模板模式",
        previewFree: "自由模式",
        createLocalResult: "有步骤改用本地分镜，仍可预览和导出。",
        previewTitle: "预览与导出",
        previewModel: "指定模型",
        previewGenerate: "生成预览",
        previewExport: "导出高清 MP4",
        previewDownload: "下载高清 MP4",
        previewInProgress: "正在生成视频",
        previewProgressHint: "视频完成后会显示在这里。",
        previewEmpty: "还没有视频预览",
        previewEmptyHint: "可以先生成预览，也可以直接导出高清。",
        previewNoProject: "先写一句需求或从模板创建视频。",
        previewFailed: "视频渲染失败。可展开错误详情后重试。",
        previewInterrupted: "上次渲染已中断，请重新生成。",
        previewDirty: "项目已修改，请重新生成预览或导出。",
        studioFineTune: "精细调整",
        studioTemplates: "模板与画面",
        studioApplyTemplate: "用此模板新建项目",
        launcher: 'AiMotion',
        title: 'AiMotion',
        subtitle: '动效视频工作室',
        close: '关闭',
        refresh: '刷新',
        loading: '读取中…',
        offline: '无法连接本机服务（/aibench-api 无响应）',
        wallTitle: '创作台',
        wallHint: '选择助手来浏览模板或调整它的默认设置。',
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
        paramsTitle: '视频设置',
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
        shotKindHook: '开头',
        shotKindProcess: '正片',
        shotKindCta: '收尾',
        navAgents: 'Agent',
        navStudio: 'Studio 工作室',
        navTasks: '出片任务',
        navSettings: '设置',
        navCollapse: '收起导航栏',
        navExpand: '展开导航栏',
        studioTitle: 'Studio 工作室',
        studioEmpty: '暂无最近项目',
        studioEmptyHint: '从示例模板创建一个项目，试用单帧预览。',
        studioEmptyInstallHint: '先安装一个内置 Agent，再从模板开始创作。',
        studioExample: '试用示例',
        studioHint: '选择 Agent 和模板开始创作，或继续最近的项目。',
        taskTitle: '出片任务',
        taskHint: '渲染任务队列，单帧预览与成片导出都记在这里',
        taskEmpty: '还没有渲染任务',
        taskEmptyHint: '在 Studio 运行单帧预览或导出成片后，任务会显示在这里。',
        goToStudio: '查看我的项目',
        taskCol: '任务',
        taskKindStill: '单帧',
        taskKindRender: '成片',
        taskRunning: '进行中',
        taskNoJob: '没有任务在跑',
        settingTitle: '设置',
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
        navCreate: "New video",
        navProjects: "My projects",
        navTools: "Tools",
        manageAgents: "Manage creators",
        manageAgentsHint: "Browse templates or set a creator’s preferred model.",
        manageForge: "Make a creator",
        manageForgeHint: "Save a template and workflow for a kind of video you make often.",
        manageSettings: "Settings",
        manageSettingsHint: "Check the render environment or change the language.",
        createTitle: "New video",
        createIntro: "Describe your video in one sentence. AiMotion will write the shots and render a preview.",
        createAgain: "Make another version",
        createMode: "Creation mode",
        createTemplate: "Template mode",
        createTemplateHint: "Use a ready-made style",
        createFreeHint: "Let the model design each shot",
        createFreeUnavailable: "Requires the Explainer creator",
        createFreeRule: "Free mode uses Explainer. If it fails, AiMotion falls back to a template.",
        createModel: "Model for this video",
        createAuto: "Automatic (recommended)",
        catalogLoading: "Loading configured text models…",
        catalogEmpty: "No text models are configured. Template mode can use a local storyboard.",
        catalogPartial: "Some model providers could not be loaded.",
        catalogFailed: "The model list is temporarily unavailable.",
        catalogMissing: "The selected model is unavailable. Choose Automatic or another model.",
        createBrief: "What video do you want to make?",
        createPromptExample: "Make a 15-second vertical video explaining why the sea is salty in three shots.",
        createTryExample: "Use example",
        createOptions: "More creation options",
        createRandom: "Pick a random template",
        createKeepLayout: "Keep the current template",
        createWorking: "Writing shots…",
        createPlanning: "The studio starts rendering a preview once the shots are ready.",
        createAllProjects: "See all",
        createNoTemplates: "No templates are available. Install a creator in Tools to get started.",
        createRenderMissing: "The renderer is unavailable. You can draft a storyboard and export when it’s ready.",
        createFallback: "Free mode could not produce usable code. The project uses a template.",
        createRenderFallback: "Free-mode rendering failed. The preview uses a template.",
        createFreeWorking: "Preparing free-mode code…",
        createFreeWaiting: "The model may take a few minutes to return code.",
        createCancel: "Cancel generation",
        createCancelled: "Generation cancelled.",
        createElapsed: "Elapsed",
        freeFailure_output_limit: "The model ran out of output tokens before it returned complete code.",
        freeFailure_empty_output: "The model returned no visible code.",
        freeFailure_timeout: "The code-writing request timed out.",
        freeFailure_aborted: "The model provider stopped the request.",
        freeFailure_invalid_code: "The model's code failed validation.",
        freeFailure_budget_rejected: "The model provider rejected the output budget.",
        freeFailure_provider_error: "The model provider returned an error.",
        freeFailure_model_unavailable: "No text model was available.",
        previewTemplate: "Template mode",
        previewFree: "Free mode",
        createLocalResult: "Some steps used a local storyboard. You can still preview and export.",
        previewTitle: "Preview and export",
        previewModel: "Selected model:",
        previewGenerate: "Render preview",
        previewExport: "Export full-resolution MP4",
        previewDownload: "Download MP4",
        previewInProgress: "Rendering video",
        previewProgressHint: "The video will appear here when it finishes.",
        previewEmpty: "No video preview yet",
        previewEmptyHint: "Render a preview or export at full resolution.",
        previewNoProject: "Describe a video or start from a template.",
        previewFailed: "The video couldn’t render. Open the error details, then try again.",
        previewInterrupted: "The previous render stopped. Start another render to continue.",
        previewDirty: "The project changed. Render a new preview or export.",
        studioFineTune: "Fine-tune the video",
        studioTemplates: "Template and look",
        studioApplyTemplate: "Start a new project with this template",
        launcher: 'AiMotion',
        title: 'AiMotion',
        subtitle: 'Motion video studio',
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
        paramsTitle: 'Video settings',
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
        goToStudio: 'See my projects',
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
    const postJson = (path, body, signal) => api(path, { method: 'POST', body: JSON.stringify(body || {}), signal })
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
      '.abx-stage{position:relative;flex:none;width:min(100%, calc(72vh * 16 / 9));min-height:0;aspect-ratio:16/9;margin-inline:auto;border:1px solid var(--abx-rule);border-radius:var(--abx-card);background:var(--abx-void);overflow:hidden;display:flex;align-items:center;justify-content:center;}',
      '.abx-stage[data-aspect="9:16"]{aspect-ratio:9/16;width:min(100%, calc(72vh * 9 / 16));}',
      '.abx-stage[data-aspect="1:1"]{aspect-ratio:1/1;width:min(100%, 72vh);}',
      '.abx-stage img{width:100%;height:100%;object-fit:contain;display:block;}',
      '.abx-actrow{display:flex;align-items:center;gap:var(--abx-space-xs);flex-wrap:wrap;}',
      '.abx-shots{flex:none;display:flex;flex-direction:column;gap:var(--abx-space-2xs);border:1px solid var(--abx-rule);border-radius:var(--abx-card);overflow:hidden;}',
      '.abx-shot{display:grid;grid-template-columns:20px 52px minmax(0,1fr) auto;align-items:center;gap:var(--abx-space-xs);padding:var(--abx-space-2xs) var(--abx-space-xs);font-size:var(--abx-label);background:var(--abx-sheet);}',
      '.abx-shot[data-on="true"]{background:var(--abx-well);}',
      '.abx-shot-n{font-variant-numeric:tabular-nums;color:var(--abx-muted);}',
      '.abx-shot-k{font-size:var(--abx-label);color:var(--abx-signal);font-weight:600;}',
      '.abx-shot-c{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--abx-ink);}',
      '.abx-shot-r{font-variant-numeric:tabular-nums;color:var(--abx-muted);}',
      '.abx-note{font-size:var(--abx-label);color:var(--abx-muted);line-height:1.6;border:1px dashed var(--abx-edge);border-radius:var(--abx-card);padding:var(--abx-space-xs) var(--abx-space-xs);}',
      '.abx-inputrow{display:flex;gap:var(--abx-space-xs);align-items:center;}',
      '.abx-input{flex:1;border:1px solid var(--abx-field-edge);border-radius:var(--abx-control);padding:var(--abx-space-xs) var(--abx-space-xs);font:inherit;font-size:var(--abx-body);background:var(--abx-sheet);color:var(--abx-ink);min-width:0;min-height:36px;}',
      '.abx-job{font-size:var(--abx-label);color:var(--abx-muted);line-height:1.6;}',
      '.abx-progress{height:3px;border-radius:2px;background:var(--abx-rule);overflow:hidden;}',
      '.abx-progress-fill{height:100%;background:var(--abx-signal);}',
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
      '@container abx-shell (max-width:540px){.abx-stage-empty{gap:var(--abx-space-2xs);padding:var(--abx-space-xs);}.abx-shot{grid-template-columns:20px minmax(0,1fr) auto;}.abx-shot-c{grid-row:2;grid-column:2 / -1;white-space:normal;overflow-wrap:anywhere;}}',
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
      '@container abx-content (max-width:560px){.abx-task-stat{padding-inline:var(--abx-space-md);}.abx-page,.abx-body{padding:var(--abx-space-md);}.abx-forge{grid-template-columns:minmax(0,1fr);}}',
      '@container abx-shell (max-width:540px){.abx-main{flex-direction:column;}.abx-nav,.abx-nav[data-collapsed="true"]{flex-direction:row;width:100%;border-right:0;border-bottom:1px solid var(--abx-rule);}.abx-nav-btn{width:auto;}.abx-nav-foot{margin:0 0 0 auto;}.abx-nav-sep{display:none;}.abx-head .abx-sub{display:none;}}',
      `/* One scroll container for the creation form and the playback area. */
.abx-shell { -webkit-tap-highlight-color: transparent; }
.abx-shell :is(button, a, label, summary, select) { -webkit-tap-highlight-color: transparent; }
.abx-shell :is(button, a, summary):focus:not(:focus-visible) { outline: none; }
.abx-shell .abx-btn { min-height: 44px; white-space: normal; text-align: center; text-decoration: none; }
.abx-shell .abx-x { width: 44px; height: 44px; }
.abx-head { padding-block: 4px; }
.abx-nav .abx-nav-btn { min-height: 44px; }
.abx-nav-btn[aria-current='page'] { font-weight: 700; }
.abx-tools-back { padding-inline: 8px; min-height: 44px; }
.abx-create-page { max-width: 780px; gap: 16px; }
.abx-create-lead { flex: none; }
.abx-create-lead h1 { font-size: clamp(24px, 3.5cqi, 36px); letter-spacing: -.025em; }
.abx-create-lead p { margin: 4px 0 0; color: var(--abx-muted); max-width: 50ch; }
.abx-create-form {
  display: grid;
  gap: 12px;
  min-width: 0;
  flex: none;
  padding: clamp(12px, 2.5cqi, 24px);
  border: 1px solid var(--abx-edge);
  border-radius: var(--abx-card);
  background: var(--abx-sheet);
}
.abx-create-fieldset { min-inline-size: 0; border: 0; padding: 0; margin: 0; }
.abx-create-fieldset legend { padding: 0; margin-bottom: 6px; }
.abx-create-fieldset legend, .abx-create-field > label { font-weight: 650; color: var(--abx-ink); }
.abx-create-field { display: grid; gap: 4px; min-width: 0; }
.abx-create-modes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.abx-create-mode {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 8px;
  align-items: start;
  padding: 9px 10px;
  min-height: 54px;
  border: 1px solid var(--abx-field-edge);
  border-radius: var(--abx-control);
  background: var(--abx-sheet);
  cursor: pointer;
}
.abx-create-mode[data-on='true'] { border-color: var(--abx-signal); background: var(--abx-selection); }
.abx-create-mode:has(input:focus-visible) { outline: 2px solid var(--abx-signal); outline-offset: 2px; }
.abx-create-mode:has(input:disabled) { opacity: .68; cursor: default; }
.abx-create-mode input { inline-size: 16px; block-size: 16px; margin: 3px 0 0; accent-color: var(--abx-accent); }
.abx-create-mode strong, .abx-create-mode small { display: block; overflow-wrap: anywhere; }
.abx-create-mode strong { font-size: 14px; line-height: 1.3; }
.abx-create-mode small { margin-top: 2px; font-size: 12px; line-height: 1.4; color: var(--abx-muted); }
.abx-create-form :is(select, textarea) { width: 100%; min-height: 44px; font-size: 16px; }
.abx-create-form textarea { min-height: 72px; resize: vertical; }
.abx-create-help { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; color: var(--abx-muted); font-size: 13px; }
.abx-create-note { margin: 0; font-size: 13px; line-height: 1.45; color: var(--abx-muted); overflow-wrap: anywhere; }
.abx-create-note.abx-warn { color: var(--abx-danger); }
.abx-create-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.abx-create-actions [data-primary='true'] { min-inline-size: 8em; }
.abx-create-wait {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-inline-start: 2px solid var(--abx-signal);
  background: var(--abx-well);
}
.abx-result-note { display: grid; gap: 4px; padding: 12px; background: var(--abx-sheet); border-radius: var(--abx-control); }
.abx-create-options { border-top: 1px solid var(--abx-rule); }
.abx-create-options > summary { min-height: 44px; align-content: center; cursor: pointer; color: var(--abx-muted); }
.abx-create-option-body, .abx-create-skill-list { display: grid; gap: 8px; }
.abx-create-option-body > label { min-height: 44px; display: flex; gap: 8px; align-items: center; }
.abx-create-option-body input { accent-color: var(--abx-accent); }
.abx-create-section-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.abx-work-heading { font-size: var(--abx-title); line-height: 1.35; margin: 0; font-weight: 700; }
.abx-create-recent { flex: none; display: grid; gap: 8px; }
.abx-create-recent .abx-recent-row { grid-template-columns: minmax(0, 1fr) auto; min-height: 44px; }
.abx-tools-page { max-width: 780px; }
.abx-tools-list { display: grid; gap: 10px; }
.abx-tool-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--abx-sheet);
  color: var(--abx-ink);
  border: 1px solid var(--abx-edge);
  border-radius: var(--abx-control);
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.abx-tool-link:hover { border-color: var(--abx-signal); }
.abx-tool-link svg { flex: none; }
.abx-tool-link strong, .abx-tool-link small { display: block; }
.abx-tool-link small { font-size: 13px; color: var(--abx-muted); margin-top: 2px; }
.abx-workspace { gap: 16px; }
.abx-work-grid {
  display: grid;
  flex: none;
  grid-template-columns: minmax(0, 1.4fr) minmax(300px, 1fr);
  gap: 20px;
  align-items: start;
}
.abx-preview-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
.abx-video-actions .abx-btn[data-primary='true'] { margin-inline-start: auto; }
.abx-work-preview {
  display: grid;
  gap: 10px;
  min-width: 0;
  padding: clamp(12px, 2.5cqi, 24px);
  border: 1px solid var(--abx-edge);
  border-radius: var(--abx-card);
  background: var(--abx-well);
}
.abx-work-title { margin: 0; font-size: clamp(18px, 2.3cqi, 24px); font-weight: 650; line-height: 1.3; overflow-wrap: anywhere; }
.abx-work-metadata { font-family: var(--abx-mono); font-size: 13px; color: var(--abx-muted); }
.abx-work-preview .abx-stage { width: 100%; border-radius: var(--abx-control); }
.abx-work-preview .abx-stage[data-aspect='9:16'] { width: min(100%, 245px, calc(55svh * 9 / 16)); }
.abx-work-preview .abx-stage[data-aspect='1:1'] { width: min(100%, 350px); }
.abx-work-preview .abx-stage video { display: block; width: 100%; height: 100%; object-fit: contain; }
.abx-work-preview .abx-stage-empty { align-items: center; text-align: center; padding: 10px; }
.abx-work-progress { width: 100%; height: 8px; accent-color: var(--abx-accent); }
.abx-workspace > .abx-disclosure { flex: none; }
.abx-workspace .abx-disclosure > summary { min-height: 44px; align-content: center; }
.abx-fine-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 16px; }
.abx-fine-controls { min-width: 0; display: grid; gap: 8px; border: 0; padding: 0; margin: 0; }
.abx-fine-controls legend { padding: 0; font-weight: 650; }
.abx-nav[data-collapsed='true'] .abx-nav-l { display: none; }
.abx-crumb-cur { min-width: 0; overflow-wrap: anywhere; }
.abx-tools-return { border-bottom: 1px solid var(--abx-rule); padding-inline: 12px; }
.abx-shell .abx-crumb-btn { min-height: 44px; }
.abx-work-preview { scroll-margin-block-start: 12px; }
.abx-shell :is(.abx-work-preview, .abx-create-form):focus-visible { outline-offset: -3px; }
.abx-fine-column { min-width: 0; display: grid; gap: 8px; }
.abx-frame-image { display: block; width: 100%; max-height: 240px; object-fit: contain; }
.abx-fine-column .abx-shot { width: 100%; min-height: 44px; border: 0; text-align: start; font-family: inherit; cursor: pointer; }
.abx-fine-column .abx-shot:disabled { cursor: default; }
.abx-workspace .abx-tpl { white-space: normal; height: auto; min-height: 44px; }
.abx-workspace .abx-seg-btn { min-height: 44px; }
.abx-project-row { min-height: 44px; }
@container abx-shell (max-width: 780px) {
  .abx-work-grid, .abx-fine-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
}
@container abx-shell (max-width: 540px) {
  .abx-head .abx-badge { display: none; }
  .abx-nav[data-collapsed] { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; padding: 4px 6px; }
  .abx-nav[data-collapsed] .abx-nav-btn { width: 100%; justify-content: center; font-size: 12px; padding-inline: 2px; gap: 3px; }
  .abx-nav[data-collapsed] .abx-nav-btn svg { display: none; }
  .abx-nav[data-collapsed] .abx-nav-l { display: block; white-space: normal; text-align: center; }
  .abx-nav .abx-nav-foot { display: none; }
  .abx-page.abx-create-page, .abx-page.abx-workspace { padding: 12px; }
  .abx-create-form { gap: 8px; }
  .abx-create-form textarea { min-height: 68px; }
  .abx-create-actions > *, .abx-video-actions > * { flex: 1 1 auto; }
}
`,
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
          type: props.type || 'button',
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
    // The same creation form is used on the home page and in the studio.
    function DirectorWait({ startedAt, free, t, onCancel }) {
      const [elapsed, setElapsed] = React.useState(0)
      React.useEffect(() => {
        const tick = () => setElapsed((Date.now() - startedAt) / 1000)
        tick()
        const timer = setInterval(tick, 1000)
        return () => clearInterval(timer)
      }, [startedAt])
      return h('div', { className: 'abx-create-wait' },
        h('div', { className: 'abx-create-field' },
          h('strong', { role: 'status' }, t(free ? 'createFreeWorking' : 'createWorking')),
          h('p', { className: 'abx-create-note' }, t(free ? 'createFreeWaiting' : 'createPlanning')),
          h('span', { className: 'abx-work-metadata' }, `${t('createElapsed')} ${formatDuration(elapsed)}`),
        ),
        h(Btn, { onClick: onCancel }, t('createCancel')),
      )
    }

    function DirectorForm(props) {
      const { t, draft, onDraft, catalog, ready, busy, freeAvailable, loading, project, result } = props
      const formId = React.useId()
      const free = draft.kind === 'free'
      const routes = catalog.routes
      const modelMissing = !!draft.model && !routes.some((route) => `${route.provider}/${route.model}` === draft.model)
      const canSubmit = ready && !busy && draft.prompt.trim() && !modelMissing && (!free || freeAvailable)
      const groups = new Map()
      for (const route of routes) {
        if (!groups.has(route.provider)) groups.set(route.provider, [])
        groups.get(route.provider).push(route)
      }
      const modeOption = (kind, title, hint, unavailable = false) => h(
        'label',
        { key: kind, className: 'abx-create-mode', 'data-on': draft.kind === kind ? 'true' : 'false' },
        h('input', {
          type: 'radio', name: `${formId}-mode`, value: kind, checked: draft.kind === kind,
          disabled: busy || unavailable, onChange: () => onDraft({ kind }),
        }),
        h('span', null, h('strong', null, title), h('small', null, hint)),
      )
      const outdatedSelection = modelMissing && catalog.status !== 'loading'
      const catalogNotice = catalog.status === 'loading' ? t('catalogLoading')
        : outdatedSelection ? t('catalogMissing')
        : catalog.status === 'error' ? t(routes.length ? 'catalogPartial' : 'catalogFailed')
        : routes.length === 0 ? t('catalogEmpty') : ''
      return h(
        'form',
        {
          className: 'abx-create-form', 'aria-label': t(props.inStudio && project ? 'createAgain' : 'createTitle'),
          onSubmit: (event) => {
            event.preventDefault()
            if (canSubmit) props.onSubmit({ ...draft, prompt: draft.prompt.trim() })
          },
        },
        props.inStudio && h('h2', { className: 'abx-work-heading' }, t(project ? 'createAgain' : 'createTitle')),
        h('fieldset', { className: 'abx-create-fieldset' },
          h('legend', null, t('createMode')),
          h('div', { className: 'abx-create-modes' },
            modeOption('template', t('createTemplate'), t('createTemplateHint')),
            modeOption('free', t('freeMode'), freeAvailable || loading ? t('createFreeHint') : t('createFreeUnavailable'), !freeAvailable),
          ),
        ),
        free && freeAvailable && h('p', { className: 'abx-create-note' }, t('createFreeRule')),
        h('div', { className: 'abx-create-field' },
          h('label', { htmlFor: `${formId}-model` }, t('createModel')),
          h('select', {
            id: `${formId}-model`, className: 'abx-input', value: draft.model, disabled: busy,
            'aria-describedby': catalogNotice ? `${formId}-models-status` : undefined,
            onChange: (event) => onDraft({ model: event.target.value }),
          },
            h('option', { value: '' }, t('createAuto')),
            modelMissing && h('option', { value: draft.model, disabled: true }, draft.model),
            [...groups].map(([provider, entries]) => h('optgroup', { key: provider, label: provider }, entries.map((route) => {
              const value = `${provider}/${route.model}`
              return h('option', { key: value, value }, route.label || route.model)
            }))),
          ),
          catalogNotice && h('div', { className: 'abx-create-help', id: `${formId}-models-status`, role: 'status' },
            h('span', null, catalogNotice),
            catalog.status === 'error' && h(Btn, { type: 'button', disabled: busy, onClick: props.onReloadModels }, t('retry')),
          ),
        ),
        h('div', { className: 'abx-create-field' },
          h('label', { htmlFor: `${formId}-brief` }, t('createBrief')),
          h('textarea', {
            id: `${formId}-brief`, className: 'abx-textarea', rows: 2, required: true, disabled: busy,
            placeholder: t('createPromptExample'), value: draft.prompt,
            onChange: (event) => onDraft({ prompt: event.target.value }),
          }),
        ),
        busy ? h(DirectorWait, { startedAt: props.startedAt, free, t, onCancel: props.onCancel }) : h('div', { className: 'abx-create-actions' },
          !props.inStudio && h(Btn, {
            type: 'button', disabled: !!draft.prompt.trim(),
            onClick: () => onDraft({ prompt: t('createPromptExample') }),
          }, t('createTryExample')),
          h(Btn, { primary: true, type: 'submit', disabled: !canSubmit }, t('startMaking')),
        ),
        !free && h('details', { className: 'abx-create-options' },
          h('summary', null, t('createOptions')),
          h('div', { className: 'abx-create-option-body' },
            h('label', null,
              h('input', { type: 'checkbox', checked: draft.pick === 'random', disabled: busy || (!!project && draft.pin),
                onChange: (event) => onDraft({ pick: event.target.checked ? 'random' : 'template' }) }),
              t('createRandom'),
            ),
            project?.templateId && h('label', null,
              h('input', { type: 'checkbox', checked: draft.pin, disabled: busy,
                onChange: (event) => onDraft({ pin: event.target.checked }) }),
              t('createKeepLayout'),
            ),
            props.skillsBlock,
          ),
        ),
        result?.cancelled && h('p', { className: 'abx-create-note', role: 'status' }, t('createCancelled')),
        result?.error && h('p', { className: 'abx-warn abx-create-note', role: 'alert' }, result.error),
      )
    }

    function makeCreatePage(t) {
      return function CreatePage(props) {
        const projects = props.projects.slice(0, 4)
        return h('div', { className: 'abx-page abx-create-page' },
          h('section', { className: 'abx-create-lead' },
            h('h1', { className: 'abx-h1' }, t('createTitle')),
            h('p', null, t('createIntro')),
          ),
          h(DirectorForm, { ...props.form, t }),
          !props.form.ready && props.unavailable && h('p', { className: 'abx-create-note', role: 'status' }, props.unavailable),
          projects.length > 0 && h('section', { className: 'abx-create-recent' },
            h('div', { className: 'abx-create-section-heading' },
              h('h2', { className: 'abx-work-heading' }, t('recent')),
              h(Btn, { type: 'button', onClick: props.onAllProjects }, t('createAllProjects')),
            ),
            h('div', { className: 'abx-recent' }, projects.map((project) => h('button', {
              type: 'button', key: project.id, className: 'abx-recent-row', onClick: () => props.onOpenProject(project),
            },
              h('span', { className: 'abx-recent-t' }, project.title || project.id),
              h('span', { className: 'abx-recent-s', 'data-status': project.status || 'draft' }, t(`status_${project.status || 'draft'}`)),
            ))),
          ),
        )
      }
    }

    function ToolsPage({ t, sections, onSelect }) {
      return h('div', { className: 'abx-page abx-tools-page' },
        h('h1', { className: 'abx-h1' }, t('navTools')),
        h('div', { className: 'abx-tools-list' }, sections.map((section) => h('button', {
          key: section.id, type: 'button', className: 'abx-tool-link', onClick: () => onSelect(section.id),
        },
          navIcon(section.icon || section.id),
          h('span', null,
            h('strong', null, t(section.labelKey) || section.id),
            section.hintKey && h('small', null, t(section.hintKey)),
          ),
        ))),
      )
    }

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
        const { agents } = props

        const header = h(
          'div',
          { className: 'abx-toolrow' },
          h(
            'div',
            { style: { flex: 1, minWidth: 0 } },
            h('h1', { className: 'abx-h1' }, t('manageAgents')),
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

        return h(React.Fragment, null, header, grid)
      }
    }

    // ---------------------------------------------------------------
    // Studio — one agent's workbench
    // ---------------------------------------------------------------
    function makeStudio(t) {
      return function Studio(props) {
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
                      disabled: view.templatePending || props.form.busy,
                      'aria-pressed': project?.templateId === tpl.id,
                      onClick: () => props.onPickTemplate(tpl),
                    },
                    h('span', { className: 'abx-template-name' }, tpl.title),
                  ),
                ),
              )
            : h('div', { className: 'abx-empty' }, t('noTemplate'))

        const settings = h(
          'div',
          { className: 'abx-fine-column' },
          h('h3', { className: 'abx-work-heading' }, t('studioTemplates')),
          h(SettingGroup, { title: t('templatesTitle'), initiallyOpen: true },
            h('p', { className: 'abx-create-note' }, t('studioApplyTemplate')), templateList),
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
          project && h('fieldset', { className: 'abx-fine-controls', disabled: view.paramsSaving || view.stillLoading || view.renderPending || view.job?.status === 'running' },
            h('legend', null, t('paramsTitle')),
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
          ),
        )

        const aspect = params.aspect || '16:9'
        const storyboardShots = storyboard?.shots || []
        const totalFrames = storyboard?.totalFrames || 0
        const fps = storyboard?.fps || 30
        const currentFrame = still?.frame ?? 0
        const previewBusy = job?.status === 'running' || view.renderPending
        const savedVideo = project?.outputs?.video
        const mediaPrefix = project ? `/aibench-api/media/${encodeURIComponent(project.id)}/` : null
        const videoUrl = savedVideo?.url
        const mediaFile = mediaPrefix && typeof videoUrl === 'string' && videoUrl.startsWith(mediaPrefix)
          ? videoUrl.slice(mediaPrefix.length)
          : ''
        const video = !view.previewDirty && /^[\w.-]+\.mp4$/.test(mediaFile) && !mediaFile.includes('..') ? savedVideo : null
        const finalVideo = video?.quality === 'final'
        const codeFallback = project?.origin?.freeMode && !project.freeMode
        const renderFallback = project?.freeMode && video?.renderMode === 'template'
        const fallbackReason = project?.code?.reason ?? project?.origin?.code?.reason
        const freeFailureLabels = {
          output_limit: 'freeFailure_output_limit', empty_output: 'freeFailure_empty_output',
          timeout: 'freeFailure_timeout', aborted: 'freeFailure_aborted', invalid_code: 'freeFailure_invalid_code',
          budget_rejected: 'freeFailure_budget_rejected', provider_error: 'freeFailure_provider_error',
          model_unavailable: 'freeFailure_model_unavailable',
        }
        const localPlan = project?.origin?.source === 'local' || project?.origin?.script?.source === 'local'
        const canRender = !!project && props.renderOk && !previewBusy && !view.loadingProject && !view.paramsSaving && !view.stillLoading
        const previewFrame = (frame) => props.onPreview(frame)
        const title = project?.title || t('previewTitle')
        const duration = storyboard ? formatDuration(storyboard.durationSec) : null
        const renderModeLabel = project ? t(project.freeMode && !renderFallback ? 'previewFree' : 'previewTemplate') : null
        const previewRef = React.useRef(null)
        React.useEffect(() => {
          if (view.focusPreview) previewRef.current?.focus()
        }, [view.focusPreview, project?.id])
        const progress = Math.min(100, Math.max(0, Number(job?.progress) || 0))
        const renderError = view.renderError || job?.error
        const model = project?.origin?.model
        const modelLabel = model && (props.form.catalog.routes.find((route) => `${route.provider}/${route.model}` === model)?.label || model)
        const stage = h(
          'div',
          { className: 'abx-stage', 'data-aspect': aspect, 'data-placeholder': video || still?.url ? undefined : 'true' },
          video
            ? h('video', { key: video.url, src: video.url, controls: true, playsInline: true, preload: 'metadata', 'aria-label': t('previewTitle') })
            : still?.url
              ? h('img', { src: still.url, alt: t('preview') })
              : h('div', { className: 'abx-stage-empty' },
                h('strong', null, t(previewBusy ? 'previewInProgress' : 'previewEmpty')),
                h('p', null, t(previewBusy ? 'previewProgressHint' : project ? 'previewEmptyHint' : 'previewNoProject')),
              ),
        )
        const preview = h('section', { ref: previewRef, tabIndex: -1, className: 'abx-work-preview', 'aria-label': t('previewTitle') },
          h('h2', { className: 'abx-work-title' }, title),
          project && h('div', { className: 'abx-preview-meta' },
            h('span', { className: 'abx-create-note' }, renderModeLabel),
            h('span', { className: 'abx-work-metadata' }, aspect),
            duration && h('span', { className: 'abx-work-metadata' }, duration),
            modelLabel && h('span', { className: 'abx-create-note' }, `${t('previewModel')} ${modelLabel}`),
          ),
          stage,
          h('div', { className: 'abx-actrow abx-video-actions' },
            !finalVideo && h(Btn, { disabled: !canRender, onClick: () => props.onRender('preview') }, t('previewGenerate')),
            finalVideo
              ? h('a', { className: 'abx-btn', 'data-primary': 'true', href: video.url, download: '' }, t('previewDownload'))
              : h(Btn, { primary: true, disabled: !canRender, onClick: () => props.onRender('final') }, t('previewExport')),
          ),
          previewBusy && h('div', { className: 'abx-field' },
            h('progress', { className: 'abx-work-progress', max: 100, value: progress || undefined, 'aria-label': t('previewInProgress') }),
            h('span', { className: 'abx-job', role: 'status' }, progress ? `${t('jobRunning')} ${progress}%` : t('jobRunning')),
          ),
          !previewBusy && (view.renderError || job?.status === 'failed' || (!job && project?.status === 'failed')) && h('div', { className: 'abx-warn', role: 'alert' },
            t('previewFailed'),
            renderError && h(JobError, { key: job?.id || 'render', error: renderError, label: t('jobErrorDetails') }),
          ),
          codeFallback && h('div', { className: 'abx-result-note', role: 'status' },
            h('strong', null, t('createFallback')),
            Object.hasOwn(freeFailureLabels, fallbackReason) && h('p', { className: 'abx-create-note' }, t(freeFailureLabels[fallbackReason])),
          ),
          renderFallback && h('p', { className: 'abx-create-note', role: 'status' }, t('createRenderFallback')),
          localPlan && h('p', { className: 'abx-create-note' }, t('createLocalResult')),
          view.previewDirty && h('p', { className: 'abx-create-note' }, t('previewDirty')),
          props.renderOk === false && h('p', { className: 'abx-create-note' }, t('createRenderMissing')),
        )

        const shotRows = storyboardShots.length > 0 && h('div', { className: 'abx-shots' }, storyboardShots.map((shot) => h(
          'button', {
            type: 'button', key: `${shot.index}-${shot.kind}`, className: 'abx-shot',
            'data-on': currentFrame >= shot.from && currentFrame < shot.from + shot.durationFrames ? 'true' : 'false',
            disabled: view.stillLoading || previewBusy || !props.renderOk,
            onClick: () => previewFrame(shot.from + Math.floor(shot.durationFrames / 2)),
          },
          h('span', { className: 'abx-shot-n' }, String(shot.index).padStart(2, '0')),
          h('span', { className: 'abx-shot-k' }, shotKindLabel(shot.kind, zh)),
          h('span', { className: 'abx-shot-c' }, shot.copy || ''),
          h('span', { className: 'abx-shot-r' }, formatDuration(shot.from / fps)),
        )))
        const details = h(SettingGroup, { title: t('studioFineTune'), initiallyOpen: !project },
          h('div', { className: 'abx-fine-grid' },
            settings,
            project && h('div', { className: 'abx-fine-column' },
              h('h3', { className: 'abx-work-heading' }, t('shotTable')),
              h('div', { className: 'abx-actrow' },
                h(Btn, { disabled: view.stillLoading || previewBusy || !props.renderOk, onClick: () => previewFrame(currentFrame) }, t('preview')),
                h(Btn, { disabled: view.stillLoading || previewBusy || !props.renderOk || currentFrame <= 0, onClick: () => previewFrame(currentFrame - 1) }, t('prevFrame')),
                h(Btn, { disabled: view.stillLoading || previewBusy || !props.renderOk || currentFrame >= totalFrames - 1, onClick: () => previewFrame(currentFrame + 1) }, t('nextFrame')),
              ),
              view.stillLoading && h('span', { className: 'abx-job', role: 'status' }, t('renderingHint')),
              view.stillError && h('div', { className: 'abx-warn', role: 'alert' }, view.stillError),
              still?.url && video && h('img', { className: 'abx-frame-image', src: still.url, alt: t('preview') }),
              shotRows,
              project.freeMode && project.code?.code && h(SettingGroup, { title: t('freeModeCode') },
                h('pre', { className: 'abx-file-b', tabIndex: 0 }, project.code.code),
              ),
            ),
          ),
        )
        const skills = (props.skills || []).filter((skill) => skill.agentId === agent.id)
        const skillsBlock = skills.length > 0 && h('div', { className: 'abx-create-skill-list' },
          h('span', null, t('skillsTitle')),
          skills.map((skill) => h(Btn, { key: skill.id, disabled: props.form.busy, onClick: () => props.onInsertSkill(skill) }, skill.at)),
        )
        return h('div', { className: 'abx-page abx-workspace' },
          h('div', { className: 'abx-work-grid' },
            preview,
            h(DirectorForm, { ...props.form, t, inStudio: true, project, skillsBlock }),
          ),
          details,
        )
      }
    }

    // ---------------------------------------------------------------
    // Left navigation rail
    // ---------------------------------------------------------------
    // Extension point: push a section here and it shows up in the rail. A
    // section is { id, labelKey, icon?, render?(ctx) } — when `render` is
    // omitted the shell falls back to its built-in page for that id.
    // Keep the public section IDs stable. The main navigation is independent of the tool list.
    const PROJECTS_SECTION = { id: 'studio', labelKey: 'navProjects', icon: 'studio' }
    const TASKS_SECTION = { id: 'tasks', labelKey: 'navTasks', icon: 'tasks' }
    const PRIMARY_SECTIONS = [
      { id: 'create', labelKey: 'navCreate', icon: 'create' },
      PROJECTS_SECTION,
      TASKS_SECTION,
      { id: 'tools', labelKey: 'navTools', icon: 'settings' },
    ]
    const SECTIONS = [
      { id: 'agents', labelKey: 'manageAgents', hintKey: 'manageAgentsHint', icon: 'agents' },
      PROJECTS_SECTION,
      { id: 'forge', labelKey: 'manageForge', hintKey: 'manageForgeHint', icon: 'forge' },
      TASKS_SECTION,
      { id: 'settings', labelKey: 'manageSettings', hintKey: 'manageSettingsHint', icon: 'settings' },
    ]

    function registerSection(section) {
      if (!section || typeof section.id !== 'string' || !section.id) return false
      if (SECTIONS.some((item) => item.id === section.id) || PRIMARY_SECTIONS.some((item) => item.id === section.id)) return false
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
      if (name === 'create') return h('svg', common, h('path', { d: 'M8 3v10M3 8h10' }))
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
                 'aria-current': section.id === active ? 'page' : undefined,
                 'aria-label': t(section.labelKey),
                 title: t(section.labelKey) || section.id,
                onClick: () => onSelect(section.id),
              },
              navIcon(section.icon || section.id),
               h('span', { className: 'abx-nav-l' }, t(section.labelKey) || section.id),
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
                 'aria-label': collapsed ? t('navExpand') : t('navCollapse'),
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
        const recent = props.projects || []
        return h(
          'div',
          { className: 'abx-page' },
          h(
            'div',
            { className: 'abx-toolrow' },
            h(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              h('h1', { className: 'abx-h1' }, t('navProjects')),
            ),
          ),
          h(
            'div',
            { className: 'abx-page-section' },
            h('div', { className: 'abx-sec-h' }, t('recent')),
            recent.length === 0
              ? h(EmptyAction, {
                  title: t('studioEmpty'),
                   hint: t('emptyProjects'),
                   action: t('navCreate'),
                   onClick: props.onCreate,
                })
              : h(
                  'div',
                  { className: 'abx-table' },
                  recent.map((project) =>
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
                      h('span', { className: 'abx-row-m' }, project.params?.aspect || ''),
                      h('span', { className: 'abx-recent-s', 'data-status': project.status || 'draft' }, statusLabel(project.status || 'draft')),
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
      const Studio = makeStudio(t)
      const CreatePage = makeCreatePage(t)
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
        const [section, setSection] = React.useState('create')
        const [collapsed, setCollapsed] = React.useState(false)
        const pollRef = React.useRef(null)
        const viewVersion = React.useRef(0)
        const renderRequests = React.useRef(new Set())
        const stillRequests = React.useRef(new Set())
        const paramRequests = React.useRef(new Set())
        const creatingTemplate = React.useRef(false)
        const directorRequest = React.useRef(null)
        const loadingCatalog = React.useRef(false)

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
        const [directorDraft, setDirectorDraft] = React.useState({ kind: 'template', model: '', prompt: '', pick: 'template', pin: false })
        const [directorStartedAt, setDirectorStartedAt] = React.useState(null)
        const directorBusy = directorStartedAt !== null
        const [directorResult, setDirectorResult] = React.useState(null)
        const [catalog, setCatalog] = React.useState({ routes: [], status: 'loading' })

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
          viewVersion.current += 1
          return viewVersion.current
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

        const rememberProject = React.useCallback((project) => {
          if (!project?.id) return
          store.set((previous) => ({
            projects: [project, ...previous.projects.filter((item) => item.id !== project.id)],
          }))
        }, [])

        const loadModels = React.useCallback(async () => {
          if (loadingCatalog.current) return
          loadingCatalog.current = true
          setCatalog((previous) => ({ ...previous, status: 'loading' }))
          const res = await getJson('/director/models')
          loadingCatalog.current = false
          const routes = (res.ok && Array.isArray(res.payload?.available) ? res.payload.available : [])
            .filter((item) => item && typeof item.provider === 'string' && typeof item.model === 'string')
          setCatalog({ routes, status: res.ok && !res.payload?.error ? 'ready' : 'error' })
        }, [])

        const onDirectorDraft = React.useCallback((patch) => {
          setDirectorDraft((previous) => ({ ...previous, ...patch }))
          setDirectorResult(null)
        }, [])

        const clearProjectForm = () => {
          setDirectorDraft((previous) => ({ ...previous, prompt: '', pin: false }))
          setDirectorResult(null)
        }

        const pollJob = React.useCallback(async function poll(jobId, projectId, version, reconnecting = false) {
          if (version !== viewVersion.current) return
          const res = await getJson(`/jobs/${encodeURIComponent(jobId)}`)
          if (version !== viewVersion.current) return
          if (!res.ok) {
            setViewState((view) => view.project?.id === projectId ? {
              ...view, job: null, renderPending: false,
              renderError: reconnecting ? t('previewInterrupted') : res.error,
            } : view)
            return
          }
          const job = res.payload.job
          if (job.status === 'running') {
            setViewState((view) => view.project?.id === projectId ? { ...view, job, renderPending: false } : view)
            pollRef.current = setTimeout(() => poll(jobId, projectId, version), 1500)
            return
          }
          const fresh = await getJson(`/projects/${encodeURIComponent(projectId)}`)
          if (version !== viewVersion.current) return
          if (fresh.ok) rememberProject(fresh.payload.project)
          setViewState((view) => {
            if (view.project?.id !== projectId) return view
            if (!fresh.ok) return { ...view, job, renderPending: false, renderError: fresh.error }
            const project = fresh.payload.project
            return { ...view, job, renderPending: false, project, previewDirty: !!project.outputs?.video?.stale }
          })
        }, [rememberProject])

        const onRender = React.useCallback(async (project, quality, version = viewVersion.current) => {
          if (!project || renderRequests.current.has(project.id) || paramRequests.current.has(project.id) || stillRequests.current.has(project.id)) return
          const update = (patch) => {
            if (version === viewVersion.current) setViewState((view) => view.project?.id === project.id ? { ...view, ...patch } : view)
          }
          renderRequests.current.add(project.id)
          update({ renderPending: true, renderError: null, job: null })
          try {
            const res = await postJson(`/projects/${encodeURIComponent(project.id)}/render`, { quality })
            if (!res.ok) {
              update({ renderPending: false, renderError: res.error })
              return
            }
            const { job, jobId, storyboard } = res.payload
            rememberProject({ ...project, status: 'rendering', jobId, storyboard })
            update({ job, storyboard, renderPending: false })
            await pollJob(jobId, project.id, version)
          } finally {
            renderRequests.current.delete(project.id)
          }
        }, [pollJob, rememberProject])

        const openAgent = React.useCallback(async (agent) => {
          const version = stopPoll()
          clearProjectForm()
          setViewState({ mode: 'studio', agent, templates: [], project: null, storyboard: null })
          const templates = await getJson(`/templates?agentId=${encodeURIComponent(agent.id)}`)
          if (version === viewVersion.current && templates.ok) {
            setViewState((view) => ({ ...view, templates: templates.payload.items || [] }))
          }
        }, [stopPoll])

        const openProject = React.useCallback(async (summary) => {
          const version = stopPoll()
          clearProjectForm()
          const agent = store.get().agents.find((item) => item.id === summary.agentId) || { id: summary.agentId, name: summary.agentId }
          setViewState({ mode: 'studio', agent, templates: [], project: summary, storyboard: summary.storyboard || null,
            loadingProject: true, focusPreview: true, renderPending: summary.status === 'rendering' && !!summary.jobId,
            previewDirty: !!summary.outputs?.video?.stale })
          const [templates, planned, fresh] = await Promise.all([
            getJson(`/templates?agentId=${encodeURIComponent(agent.id)}`),
            getJson(`/projects/${encodeURIComponent(summary.id)}/storyboard`),
            getJson(`/projects/${encodeURIComponent(summary.id)}`),
          ])
          if (version !== viewVersion.current) return
          const project = fresh.ok ? fresh.payload.project : summary
          if (fresh.ok) rememberProject(project)
          const rendering = project.status === 'rendering' && !!project.jobId
          setViewState((view) => ({ ...view, project, templates: templates.ok ? templates.payload.items || [] : [],
            storyboard: planned.ok ? planned.payload.storyboard : project.storyboard || null,
            loadingProject: false, renderPending: rendering, previewDirty: !!project.outputs?.video?.stale }))
          if (rendering) void pollJob(project.jobId, project.id, version, true)
        }, [pollJob, stopPoll])

        const createProject = React.useCallback(async (agent, template) => {
          if (creatingTemplate.current) return
          creatingTemplate.current = true
          let version = viewVersion.current
          setViewState((view) => ({ ...view, templatePending: true }))
          try {
            const created = await postJson('/projects', { templateId: template.id, title: template.title, brief: template.brief })
            if (!created.ok) {
              if (version === viewVersion.current) store.set({ notice: created.error })
              return
            }
            const project = created.payload.project
            rememberProject(project)
            if (version !== viewVersion.current) return
            version = stopPoll()
            setDirectorDraft((previous) => ({ ...previous, pin: false }))
            setViewState((view) => ({ ...view, agent, project, storyboard: null, still: null, stillError: null,
              job: null, stillLoading: false, paramsSaving: false, loadingProject: false,
              renderPending: false, renderError: null, previewDirty: false, focusPreview: true }))
            const planned = await getJson(`/projects/${encodeURIComponent(project.id)}/storyboard`)
            if (version === viewVersion.current && planned.ok) setViewState((view) => ({ ...view, storyboard: planned.payload.storyboard }))
          } finally {
            creatingTemplate.current = false
            if (version === viewVersion.current) setViewState((view) => ({ ...view, templatePending: false }))
          }
        }, [rememberProject, stopPoll])

        const renderStill = React.useCallback(async (projectId, frame) => {
          const requests = stillRequests.current
          if (!projectId || requests.has(projectId) || paramRequests.current.has(projectId) || renderRequests.current.has(projectId)) return
          const version = viewVersion.current
          requests.add(projectId)
          setViewState((view) => ({ ...view, stillLoading: true, stillError: null }))
          const res = await postJson('/still', { projectId, frame })
          requests.delete(projectId)
          if (version !== viewVersion.current) return
          setViewState((view) => view.project?.id === projectId ? {
            ...view, stillLoading: false, stillError: res.ok ? null : res.error,
            ...(res.ok ? {
              still: { url: res.payload.image, frame: res.payload.frame },
              storyboard: res.payload.storyboard || view.storyboard,
            } : {}),
          } : view)
        }, [])

        const onParams = React.useCallback(async (patch) => {
          const project = viewState.project
          if (!project || viewState.job?.status === 'running' || viewState.renderPending || viewState.loadingProject ||
              renderRequests.current.has(project.id) || paramRequests.current.has(project.id) || stillRequests.current.has(project.id)) return
          const version = viewVersion.current
          paramRequests.current.add(project.id)
          setViewState((view) => ({ ...view, paramsSaving: true }))
          try {
            const saved = await patchJson(`/projects/${encodeURIComponent(project.id)}`, { params: patch })
            if (!saved.ok) {
              if (version === viewVersion.current) store.set({ notice: saved.error })
              return
            }
            const next = saved.payload.project
            rememberProject(next)
            if (version !== viewVersion.current) return
            setViewState((view) => view.project?.id === project.id ? { ...view, project: next, still: null, stillError: null,
              previewDirty: !!next.outputs?.video?.stale } : view)
            const planned = await getJson(`/projects/${encodeURIComponent(project.id)}/storyboard`)
            if (version === viewVersion.current && planned.ok) setViewState((view) => view.project?.id === project.id
              ? { ...view, storyboard: planned.payload.storyboard } : view)
          } finally {
            paramRequests.current.delete(project.id)
            if (version === viewVersion.current) setViewState((view) => view.project?.id === project.id ? { ...view, paramsSaving: false } : view)
          }
        }, [viewState, rememberProject])

        const onDesignTemplate = React.useCallback(async (agentId, prompt) => {
          const result = await postJson('/templates/design', { agentId, prompt })
          if (!result.ok) return { ok: false, error: result.error }
          const template = result.payload.template
          setViewState((prev) => prev.mode === 'studio' && prev.agent.id === agentId
            ? { ...prev, templates: [...(prev.templates || []).filter((item) => item.id !== template.id), template] }
            : prev)
          return { ok: true, title: template.title }
        }, [])

        const onPickTemplate = (template) => {
          if (viewState.mode === 'studio') void createProject(viewState.agent, template)
        }

        const onPreview = (frame) => {
          if (viewState.project && !viewState.renderPending && viewState.job?.status !== 'running') {
            void renderStill(viewState.project.id, frame)
          }
        }

        const backToWall = () => {
          stopPoll()
          setViewState({ mode: 'wall' })
          setDirectorResult(null)
        }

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
        const onInsertSkill = (skill) => {
          const token = skill?.at
          if (!token || directorDraft.prompt.split(/\s+/).includes(token)) return
          onDirectorDraft({ prompt: directorDraft.prompt.trim() ? `${directorDraft.prompt} ${token}` : token })
        }

        const onDirector = async (draft, currentProject) => {
          if (directorRequest.current) return
          const controller = new AbortController()
          directorRequest.current = controller
          const version = viewVersion.current
          setDirectorStartedAt(Date.now())
          setDirectorResult(null)
          try {
            const freeMode = draft.kind === 'free'
            const body = { prompt: draft.prompt, mode: freeMode ? 'template' : draft.pick }
            if (draft.model) body.model = draft.model
            if (freeMode) body.freeMode = true
            else if (draft.pin && currentProject?.templateId) {
              body.mode = 'template'
              body.templateId = currentProject.templateId
            }
            const res = await postJson('/director', body, controller.signal)
            if (controller.signal.aborted) return
            if (!res.ok) {
              if (version === viewVersion.current) setDirectorResult({ error: `${t('directorFailed')} — ${res.error}` })
              return
            }
            const { project, storyboard } = res.payload
            rememberProject(project)
            const shouldRender = store.get().panel?.render?.available === true
            if (version !== viewVersion.current) {
              if (shouldRender) void onRender(project, 'preview', version)
              return
            }
            const nextVersion = stopPoll()
            const agent = store.get().agents.find((item) => item.id === project.agentId) || { id: project.agentId, name: project.agentId }
            setDirectorDraft((previous) => ({ ...previous, pin: false }))
            setViewState({ mode: 'studio', agent, templates: [], project, storyboard,
              focusPreview: true, renderPending: shouldRender, previewDirty: false })
            void getJson(`/templates?agentId=${encodeURIComponent(project.agentId)}`).then((templates) => {
              if (nextVersion === viewVersion.current && templates.ok) {
                setViewState((view) => ({ ...view, templates: templates.payload.items || [] }))
              }
            })
            if (shouldRender) void onRender(project, 'preview', nextVersion)
          } finally {
            if (directorRequest.current === controller) {
              directorRequest.current = null
              setDirectorStartedAt(null)
            }
          }
        }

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

        React.useEffect(() => { void loadModels() }, [loadModels])
        React.useEffect(() => () => {
          directorRequest.current?.abort()
          directorRequest.current = null
          stopPoll()
        }, [stopPoll])

        const panel = state.panel
        const renderOk = panel ? panel.render?.available === true : undefined
        const mode = viewState.mode
        const refreshingForge = mode !== 'studio' && section === 'forge'
        const refreshing = refreshingForge ? forgeBusy === 'load' : state.loading
        const inTools = !PRIMARY_SECTIONS.some((item) => item.id === section)
        const hasTemplates = state.agents.some((agent) => agent.templates > 0)
        const form = {
          draft: directorDraft,
          onDraft: onDirectorDraft,
          ready: Boolean(panel && hasTemplates && !viewState.templatePending && !viewState.loadingProject),
          loading: state.loading || !panel,
          catalog,
          busy: directorBusy,
          startedAt: directorStartedAt,
          onCancel: () => {
            if (!directorRequest.current) return
            directorRequest.current.abort()
            setDirectorResult({ cancelled: true })
          },
          freeAvailable: state.agents.some((agent) => agent.id === EXPLAINER && agent.templates > 0),
          result: directorResult,
          onReloadModels: loadModels,
          onSubmit: (draft) => onDirector(draft, viewState.project),
        }

        const backLabel = SECTIONS.find((item) => item.id === section)?.labelKey || 'navCreate'
        const crumb = mode === 'studio' && h('div', { className: 'abx-crumb' },
          h('button', { type: 'button', className: 'abx-crumb-btn', onClick: backToWall }, `← ${t(backLabel)}`),
          viewState.project && h('span', { className: 'abx-crumb-cur' }, viewState.project.title),
        )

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
        } else if (section === 'create') {
          page = h(CreatePage, {
            projects: state.projects || [], form,
            unavailable: state.loading ? t('loading') : !panel ? t('offline') : !hasTemplates ? t('createNoTemplates') : null,
            onOpenProject: openProject,
            onAllProjects: () => setSection('studio'),
          })
        } else if (section === 'tools') {
          page = h(ToolsPage, { t, sections: SECTIONS.filter((item) => !PRIMARY_SECTIONS.includes(item)), onSelect: setSection })
        } else if (section === 'agents') {
          page = h('div', { className: 'abx-page' }, h(Wall, {
            agents: state.agents,
            onOpen: openAgent,
            onInstall: openInstall,
            onConfigure,
            onUninstall,
          }))
        } else if (section === 'studio') {
          page = h(StudioHome, {
            agents: state.agents,
            projects: state.projects || [],
            onCreate: () => setSection('create'),
            onOpenProject: openProject,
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
              h(Btn, { onClick: refreshingForge ? loadForge : () => { void refresh(); void loadModels() }, disabled: refreshing }, refreshing ? t('loading') : t('refresh')),
              props.onClose
                ? h('button', { className: 'abx-x', onClick: props.onClose, 'aria-label': t('close') }, '×')
                : null,
            ),
             crumb,
             mode !== 'studio' && inTools && h('div', { className: 'abx-tools-return' },
               h('button', { type: 'button', className: 'abx-crumb-btn abx-tools-back', onClick: () => setSection('tools') }, `← ${t('navTools')}`),
             ),
             mode === 'studio'
              ? h(Studio, {
                    key: `studio-${viewState.agent.id}`,
                    onDesignTemplate,
                    view: viewState,
                    zh: isZh(),
                    onParams,
                    onPickTemplate,
                    onPreview,
                     form,
                     renderOk,
                     onRender: (quality) => onRender(viewState.project, quality),
                    skills: state.skills || [],
                    onInsertSkill,
                  })
              : h(
                  'div',
                  { className: 'abx-main' },
                  h(Nav, {
                     sections: PRIMARY_SECTIONS,
                     active: inTools ? 'tools' : section,
                    collapsed,
                    onSelect: (id) => {
                      stopPoll()
                       setSection(id)
                       setDirectorResult(null)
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
