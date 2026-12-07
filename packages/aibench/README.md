# dsh-aibench

AiMotion 创作台 — 一个 DeepSeek Harness 面板插件。不生图、不生视频，画面全部由 Remotion 用代码逐帧绘制。

**本地渲染 · 参数化**。文本模型和可选 Edge TTS 可能联网，模型服务可能收费。

## 装什么

装上后从 DSH 侧栏打开 **AiMotion**：

| 导航 | 内容 |
|---|---|
| 新建视频 | 选模板或自由模式、选择本次文本模型、输入需求；下方显示最近项目 |
| 我的项目 | 继续已有项目 |
| 出片任务 | 查看渲染任务和状态 |
| 工具 | 管理或自制创作助手、配置设置及扩展页面 |

工作室优先展示项目预览和导出。宽屏在旁边显示「再做一版」，窄屏将其放在预览下方。生成期间显示等待时长并提供取消操作。模板、风格、字幕、旁白及分镜单帧集中在「精细调整」，修改参数后需重新生成预览或导出。

## 开始出片

首页和工作室都能选择模式、模型并输入需求。点击「开始出片」后，渲染引擎可用时会自动排队生成预览；可在工作室导出高清 MP4。模板模式的「更多出片选项」包含随机选模板与保留当前模板。

`GET /director/models` 提供可选文本模型；`POST /director` 的可选 `model` 为 `provider/model`。手选模型用于本次选模板、写脚本和自由模式写代码，不会在失败时自动换用其他模型。选择「自动」时按 Agent 设置及默认路由工作；不同环境的模型列表和顺序可能不同。

自由模式目前仅支持 Explainer。写码默认首发 16,000 个输出 token，单次最长 240 秒，写码阶段合计最长 480 秒、最多三次请求。输出被截断时可在同一模型上提高预算，默认上限 32,768 token。供应商拒绝预算时会降低预算重试。超时或请求中止后直接回退模板。代码文件上限为 32 KiB，仍需通过导入白名单和 TSX 校验。

可在运行 DSH 的主机环境中设置 `AIBENCH_FREE_CODE_TOKENS` 和 `AIBENCH_FREE_CODE_TOKEN_CEILING`（允许 1024–65536），以及 `AIBENCH_FREE_CODE_TIMEOUT_MS`（允许 1000–900000）。写码阶段总时限为单次时限的两倍，最多 25 分钟。供应商的实际响应限制和定价仍由供应商决定。项目记录会保留每次尝试的预算、首个可见代码的等待时间和失败原因，排查时无需记录模型的思考内容。

Studio 模板栏的「AI 设计模板」会用面板首选模型生成模板。通过字段、风格、尺寸及 ID 校验后，模板写入该 Agent 的模板目录并出现在列表中。

在 Studio 的「旁白配音」里可为当前项目启用中文旁白。出片时会把分镜文案发送到 Edge TTS，并使用 FFmpeg 将旁白混入预览或正式成片。运行环境需有 `edge-tts`、`ffmpeg` 和 `ffprobe`。可通过 `AIBENCH_EDGE_TTS`、`AIBENCH_FFMPEG` 和 `AIBENCH_FFPROBE` 指定程序路径。

**本地回退不等于出片必定成功**：模型不可用时，本地规则可挑片并生成兜底脚本；预览和导出仍依赖浏览器、编码器及系统库。返回中的 `director.source` 和项目 `origin` 记录相应来源与尝试。

### 脚本层：词由模型写，版式由代码定

`POST /director` 是**两次模型调用**。第一次挑 Agent + 模板（`sanitizeDirectorPlan`），第二次写脚本（`authorScript`）。合成一次时，模型要在同一个回复里既挑模板又写完六个镜头的文案，实测会被 `maxTokens` 截断在第 3–4 镜，然后整条片子退回模板套话——所以脚本单独要 `maxTokens: 1800`。

脚本的形态（`scriptPrompt()` 里的契约）：

```json
{ "title": "<=18 chars",
  "shots": [ { "kind": "hook|process|cta", "copy": "<=34", "caption": "<=40",
               "en": "<=48", "steps": [{"zh": "...", "en": "..."}], "weight": 3 } ] }
```

规则是硬的：3–8 个镜头、首 `hook` 尾 `cta`、`copy` 是标题不是标签、`process` 必须 2–4 个 `steps`、`weight` 1–6、**不许编造事实/数字/日期/引文**、禁止「让我们开始 / 敬请期待 / 以上就是」这类填充句。

三道防线：

1. `sanitizeScript()` —— 非对象 / 未知 `kind` / 空 `copy` 直接丢；`process` 少于 2 个 `step` 的**整镜丢弃**（一个标题底下孤零零一行读起来像做错了）；首镜不是 `hook` 就补一个、末镜不是 `cta` 就补一个。
2. `authorScript()` —— JSON 解析失败或 `sanitizeScript` 拿不出东西，回落 `localScript()`（确定性，用你的原句当钩子）。**模型挂了不算失败。**
3. `planScriptedStoryboard()` —— 先跑 `planStoryboard()` 复用配色/look/拍点网格/字幕决策，再用 `weight` 按比例分配帧数（最大余数法，`sum === totalFrames`），边界吸附到拍上。装不下的脚本**截断尾部**而不是压成 6 帧一闪而过。

只重写词、不动画面：`POST /projects/:id/script`（body 可带 `prompt`，缺省回落到 `origin.prompt`）。挑错模板是「片子形状错了」，写错词是「形状对了词错了」，后者不该逼用户重选模板。

### 钉死模板

「同一套版式，换句话再出一版」用 `templateId` 或 `agentId` 表达：

```bash
curl -X POST http://127.0.0.1:61013/aibench-api/director \
  -H 'content-type: application/json' \
  -d '{"prompt":"换个说法重写","templateId":"cli.main"}'
```

`sanitizeDirectorPlan()` 把 pin 当作**调用方的决定**，优先于模型回显的 `templateId`；`agentId` 只用来收窄候选（取该 agent 的第一个模板）。两种失败都是显式的：

| 情况 | 行为 | 为什么不能更宽容 |
|---|---|---|
| `templateId` 不存在 | `404 not_found` | 回落会静默渲成另一支片。用户看到「点了没反应」，比报错难查得多 |
| `agentId` 下没有模板 | `404 not_found` | 同上 |
| 只钉 `agentId` | 模板 = 该 agent 的第一个 | pin 的语义是「别换 agent」，不是「别换模板」 |

回显里带回 `director.pinned`（`{templateId, agentId}`），项目的 `origin.pinned` 也留档，所以事后能查清一支片是「模型挑的」还是「人钉的」。

## 技能桥（SkillBridge）

每个 Agent 包里的 `skills/<dir>/SKILL.md` 会被 Host 扫描，并按 frontmatter 注册进 DSH 的 `skills` 服务：

```markdown
---
name: data-run
description: 数据故事的流水线：抛数 → 拆结构 → 找异常 → 给结论
---
```

- **模型侧名字**取 frontmatter 的 `name`（必须 kebab-case），所以对话里用 `@data-run` 就能调到。
- **面板侧 id** 是命名空间化的 `aibench:<agentId>:<name>`，永远不会遮蔽 DSH 自带技能或别的插件的技能。
- 安装 / 卸载 Agent 后自动 `syncSkills()`：新包带来的技能立刻出现在目录里，卸载掉的**立刻消失**（先 dispose 旧注册再重扫，否则目录会继续服务已删的技能）。
- `skills` 服务不存在时（旧 Host / 未挂载的 preset）整体降级为 no-op，面板自己的 `GET /skills` 仍可用。

### 默认技能：不用手点

每个 Agent 有一个**默认技能**，执行时自动生效：

- 解析顺序：`config.skill`（显式选择）→ 该 Agent 只带一个技能时自动绑定它 → 都没有则不绑定。
- **多技能且未显式选择时不猜** —— 静默跑错流水线比问一句更糟。
- `config.skill` 指向的技能被更新改名/删掉时，**不返回 null**，而是回落到单技能规则，避免一次包升级把 Agent 弄哑。
- 工作室模板模式的「更多出片选项」可将技能句柄插入需求；默认绑定仍由 Host 处理。
- `POST /director` 会把这个技能写进项目的 `origin.skill`，并在响应里返回 `director.skill`，所以事后能回答"这次为什么走了这条流水线"。
- 导演 prompt 里会注入**每个 Agent 的绑定流水线正文**（每个上限 1800 字符）——模型在自己那一轮才选 Agent，提前把配方给它，才能做到"说一句话就按该 Agent 的流水线出片"而不需要第二次往返。

## 模板 → 渲染参数

模板有两套描述同一支片的语言：给人/模型看的富描述符（`style.look`、`style.palette`、`style.rhythm`、`audio.subtitles.kind`、`audio.voice.mode`）和给渲染器看的数字 `defaults`。

`templateParams(template)` 把描述符翻译成索引（look 名 → `LOOK_IDS` 下标，palette 名 → `PALETTES` 下标，`rhythm` → `beatBpm`，`subtitles.kind` → `subtitle`，`voice.mode` → `voice`）；`templateDefaults(template)` 返回 `{ ...templateParams(tpl), ...tpl.defaults }`。

合并顺序是有意的：**描述符补齐，defaults 拍板**。模板里写了 `look: 'terminal-crt'` 却没写 `style: 2`，以前会静默退回 `normalizeParams` 的默认风格；现在描述符会把它补上。反过来，`defaults` 是人工校准过的，两者冲突时它赢。

`LOOK_IDS` / `PALETTE_NAMES` 必须与 `aibench/render/src/storyboard.ts` 的表保持同序 —— `scripts/check-templates.mjs` 会 import 两边做全等断言，顺序漂移直接失败。

## 字幕

`subtitle` 为 `zh` / `en` / `bilingual` 时，`planStoryboard` 给每个镜头写 `shot.caption`（以及 `bilingual` 用的 `shot.en`），`Captions` 把它画在底部字幕带。

- `Captions` **只认 `shot.caption`**，绝不回落到 `shot.copy`：大标题是版面元素（会截断），字幕是旁白句子，把标题复读一遍当字幕是错的。
- 所以旁白必须由 `planStoryboard` 自己产出。漏掉这一步时字幕会**静默消失** —— 不报错、不告警、视频照常出片。`scripts/check-timeline.mjs` 现在把「有字幕模式必须每镜有 caption、none 模式必须没有」当不变量守着。
- Host 供给的 storyboard（`props.storyboard`）里的 `caption` 优先，脚本层可以逐镜覆盖。

## 子智能体的安装 / 卸载 / 配置

卡片墙的动作都走真实 Host 路由：

| 动作 | 路由 | 说明 |
|---|---|---|
| 安装（内置） | `POST /agents/install` `{id}` | 从插件自带 `agents/` 重新播种 |
| 安装（本地目录） | `POST /agents/install` `{path}` | 校验源目录有合法 `manifest.json` 后整包复制 |
| 卸载 | `POST /agents/:id/uninstall` | 删目录、更新索引；**已建项目保留** |
| 配置环境 | `GET|PUT /agents/:id/config` | 见下 |

配置写在 `<AGENTS_DIR>/<id>/config.json`：

```json
{ "provider": "", "model": "", "skill": "reel-run", "env": { "MY_KEY": "value" }, "defaults": {} }
```

`env` 会合并进渲染子进程的环境变量（`runRemotion` 的第 4 个参数），所以 Agent 需要的 API key、字体路径、地区变量都可以在这里配。`skill` 是这个 Agent 的默认技能（写 `name`，留空表示按单技能规则自动绑定）。重装同一个 Agent 会**保留**这份 config。

`GET|PUT /agents/:id/config` 同时返回 `skills: agentSkillBindings(id)`，每项带 `default` 布尔，弹层据此渲染"哪个技能是自动的"，不用二次请求。

## 造 Agent（Forge）

「一句话造一个智能体」不是让模型凭空写代码，而是**脚手架先行、模型只改散文**：

1. `GET /forge/blueprint` 给出向导要用的全部选项（5 条赛道、look / palette / 画幅 / 时长 / BPM / 字幕的取值域、包文件清单、硬约束）。
2. `POST /forge/drafts {goal, track, ...}` 用 `scaffoldAgentPackage()` **纯函数**生成三个文件 —— `manifest.json`、`templates/main.template.json`、`skills/<name>/SKILL.md`。同一份 spec 两次调用逐字节相同：无时钟、无随机、无模型。
3. `POST /forge/drafts/:id/refine` 可选地让模型改写 SKILL.md 正文。**模型挂了不算失败** —— 返回 `{refined:false, reason}`，草稿照旧可用。回复丢了 frontmatter 就直接丢弃。
4. `POST /forge/drafts/:id/install` **先校验再安装**：`validateDraft()` 不过就回 `409 invalid_draft` 并带上错误列表，半成品永远进不了 `AGENTS_DIR`。

设计理由写在代码注释里：模型限流或答错时，用户绝不能得到一个「装得上但渲染不出东西」的 Agent。校验器抓的是那类静默失败 —— 未知的 `style.look` 会安静地渲染成默认 look，没有 frontmatter 的技能注册不上，manifest 指向的模板文件不存在。

`draft.json` 是 Forge 自己的账本（目标、赛道、创建时间），不是包的一部分：`readDraftFiles()` 不把它列进文件预览，`installAgentFromDir()` 也不会把它复制进 `AGENTS_DIR`。

| 路由 | 说明 |
|---|---|
| `GET /forge/blueprint` | 向导的全部选项与硬约束 |
| `GET /forge/drafts` | 草稿列表，新到旧 |
| `POST /forge/drafts` | `{goal, track?, look?, palette?, aspect?, durationSec?, beatBpm?, subtitle?, name?}` → 脚手架 + 校验 |
| `GET /forge/drafts/:id` | 单个草稿（含文件全文与校验结果） |
| `POST /forge/drafts/:id/refine` | 可选模型润色，离线降级 |
| `POST /forge/drafts/:id/install` | 校验闸门 → 安装 → 同步技能 |
| `DELETE /forge/drafts/:id` | 删草稿 |

## 扩展新的子栏目

Client 模块对外提供栏目注册函数；注册的扩展栏目会出现在「工具」页：

```js
const aibench = require('dsh-aibench')

aibench.registerSection({
  id: 'store',              // 唯一 id，重复注册返回 false（幂等）
  labelKey: 'navStore',     // i18n key；找不到时回落到 id
  icon: 'agents',           // 内置图标名：agents / studio / tasks / settings / 自定义
  render(ctx) {             // 省略则回落到内置页
    // ctx = { store, t, panel, agents, projects, jobs, settings,
    //         openAgent, openProject, refresh }
    return React.createElement('div', { className: 'abx-page' }, '…')
  },
})

aibench.listSections()      // 返回副本，改它不会影响导航栏
```

新栏目会出现在「工具」页。自建页面可复用 `.abx-page` / `.abx-table` / `.abx-row` / `.abx-kv` 样式。

`scripts/check-sections.mjs` 是这个 API 的回归测试（假 module loader 加载 client.js 后断言行为）。

## Host 与 Client

Host 半部在 `/aibench-api` 上注册**一个前缀路由**，所有面板数据都从这里出：

```
GET  /panel/info | /panel/health | /panel/settings (GET|PUT)
GET  /agents | /templates?agentId=&track=&q=
GET  /agents/available                  → 内置包里还没装的
POST /agents/install                    → {id} 或 {path}
POST /agents/:id/uninstall
GET|PUT /agents/:id/config              → {provider, model, skill, env, defaults} + skills[]
GET  /director/models                   → 可用模型通道
POST /director                          → {prompt, mode?, model?, freeMode?, templateId?, agentId?} → project + storyboard
GET|POST /projects     GET|PATCH|DELETE /projects/:id
GET  /projects/:id/storyboard
POST /still              → 单帧 PNG（3–6 秒）
POST /projects/:id/render → 任务化，立即返回 jobId
GET  /jobs               → 任务队列，新到旧
GET  /jobs/:id
GET  /skills             → 已装 Agent 的 SKILL.md 清单（含 @ 句柄与 default 标记）
POST /skills/sync        → 手动重扫并重新注册到 DSH 技能库
GET  /forge/blueprint | /forge/drafts (GET|POST)
GET|DELETE /forge/drafts/:id
POST /forge/drafts/:id/refine | /forge/drafts/:id/install
GET  /media/:projectId/:fileName
```

Client 半部通过 DSH module loader 加载，注册两个 slot：

- `sidebar.panellist`，`id: 'aibench'` — 纯图标（侧栏自己包按钮，label 从 locale 取）
- `main`，`key: 'aibench'` — 主面板。**两个 id 必须一致**：点侧栏条目时 shell 会执行 `layout.selectPanel(<id>)`，key 不匹配会抛 `main panel "..." is not registered`。

## 安装

```bash
# 当前唯一通道：本仓库目录直接装进 DSH
plugin_manager action=install_bundle target=<绝对路径>/packages/aibench
```

npm 上没有发（首创新包只接受 classic automation token）。`scripts/publish-npm.mjs` 已就绪，有 token 随时能发。

## 内置 Agent

三个包随插件分发（`agents/`），首次 `apply()` 时幂等播种到数据目录——已存在的目录不覆盖，所以你改过的不会被冲掉。

每个包 = `manifest.json` + `skills/<id>/SKILL.md` + `templates/*.template.json`：

| Agent | 赛道 | 默认画幅 | 模板 |
|---|---|---|---|
| aibench-explainer | 0 / 1.6 | 16:9 | 熵增 / 贝叶斯 / 阈值 |
| aibench-reel | 1.1 / 1.4 / 1.5 | 9:16 | 字标 / 卡点倒数 / 三点卖点 |
| aibench-data | 1.3 | 16:9 | 三个数字 / 增长曲线 / 结构拆分 |

## 数据放在哪

`<DSH profile>/aibench/`：

```
agents/          已安装的 Agent 包
agents.json      安装索引
projects/        项目（每个项目一个目录，含 project.json 与 outputs/）
forge/           造 Agent 会话的草稿
settings.json    面板设置
```

项目数据与插件代码分离，卸载插件不会删你的片子。

## 渲染引擎

`/panel/info` 的 `render.available` 目前只检查 Remotion CLI 文件是否存在，**不代表 Chromium、系统动态库或编码器已可用**。渲染工程随插件发布，Remotion 是由包管理器安装的依赖。

Linux 渲染时报 `libnspr4.so`、`libnss3.so` 或 `libnssutil3.so` 找不到时，需检查运行 DSH 的环境是否安装 `libnspr4`、`libnss3` 等浏览器依赖。Ubuntu 上可由管理员按系统包管理流程安装；修复后仍需再次检查是否有其他缺失项。Windows 和 macOS 使用各自平台的浏览器，不适用上述 Ubuntu 包名。

`resolveRenderCli()` 会按四种布局依次找 CLI：

```js
join(RENDER_DIR, 'node_modules', '@remotion', 'cli', 'remotion-cli.js')  // 源码 checkout
join(PLUGIN_DIR, 'node_modules', '@remotion', 'cli', 'remotion-cli.js')  // npm nested
join(PKG_ROOT, '@remotion', 'cli', 'remotion-cli.js')                    // pnpm 兄弟布局 ← 关键
join(PKG_ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js')    // npm flat
```

第三个候选是 pnpm 的布局：pnpm 不把依赖提升到项目 `node_modules`，而是放在虚拟仓里**与包并列**的位置：

```
node_modules/.pnpm/dsh-aibench@<hash>/node_modules/
├── dsh-aibench/     ← 插件本身
├── @remotion/       ← 它的依赖，兄弟位置
└── react/
```

少这一条候选，装得好好的环境里也会报 `render.available: false`、`POST /still` 返回 `503 render_unavailable`。

`render.available: false` 时面板照常可用（浏览模板、管项目、改参数），预览与导出会提示先装依赖。面板永远能打开，渲染是可选能力。

`scripts/check-installed-layout.mjs` 守着这件事：它用真实的 tgz 安装布局验证，**依赖存在但解析不到就判失败**（不静默 SKIP）——那正是这个 bug 的形状。

### Windows：`still` 能出、`render` 报 `write EPIPE`

如果你的导出总是失败、日志末尾只有 `Error: write EPIPE` 或 `write EOF`，那不是磁盘满、也不是杀毒软件，而是 **NTFS 完整性标签（Mandatory Integrity Level）**。

机制：一个进程的完整性级别取自它启动的**可执行文件**。Remotion 渲 mp4 时会拉起自己的 `ffmpeg.exe`（来自 `@remotion/compositor-*`）。Windows 的 Mandatory Integrity Control 有一条 **No-Write-Up** 规则：**Low 完整性进程不能写 Medium 完整性对象**。所以只要插件所在路径上有 `Mandatory Label\Low Mandatory Level` 这类 ACE（工作区目录很常见，尤其是被沙箱化过的仓库根），ffmpeg 就继承 Low，而它要写的临时目录是 Medium —— 于是每次打开输出文件都是 `Permission denied`（退出码 `-13`）。

这两件事让它特别难查：

- **`still` 照常成功**。渲单帧只写 PNG，从不启动 ffmpeg。所以从面板看，引擎「一半能用」，`render.available: true`，彻底像一个随机故障。
- **你看到的错误是下游症状**。Node 往已死的 ffmpeg 写帧，收到的是 `EPIPE`；真正的原因行（`Error opening output …: Permission denied`）在 stderr 前面几百行，只有 `--log=verbose` 才看得见。

AiMotion 的处理方式是**不改你的系统权限**：渲染前把 compositor 那 22 个文件（28.4 MB）复制到数据目录下的 `bin/compositor`（普通 Medium 位置），再用 `--binaries-directory` 让 CLI 从那里启动 ffmpeg。复制过去的文件取目标目录的标签，这正是它生效的原因。这份副本**会先用一次真实编码验证**——继承了 Low 标签的副本在磁盘上看不出区别，所以「复制成功」不算数，「这个 ffmpeg 能不能写出 mp4」才算数。

`render.binaries` 报告当前使用的目录（未暂存过为 `null`）。`scripts/check-binaries.mjs` 守着整条链路；失败信息也会直接说明这一点，而不是只丢一句 EPIPE 给你。

## 边界

- 不做 AI 生图 / 生视频，不调用任何图像或视频生成 API
- 画面在运行 DSH 的主机上渲染；文本模型或 Edge TTS 可使用联网服务
- 只接受本机同源请求（`isTrustedRequest` 校验 `sec-fetch-site`、`host`、`origin`）
- 没有付费闸门、没有账号体系、没有遥测

## 许可证

MIT
