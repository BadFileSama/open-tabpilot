# 测试报告

本报告只记录**实际执行过**的检查。未执行的项单独列出，不计入通过。

---

# 第二轮 · v1.1.0（2026-12-19）

## 1. 单元 / 构建测试

命令：`node --test --test-concurrency=1 "tests/*.test.js"`

```text
# tests 93
# pass 93
# fail 0
```

| 文件 | 覆盖内容 | 用例 |
| --- | --- | --- |
| `tests/policy.test.js` | 拦截内核（来源白名单语义、Google、X、YouTube、window.open 等，本轮未改逻辑，仅随构建回归） | 19 |
| `tests/config.test.js` | 新增 `configVersion 2` 迁移、`accent` 规范化、`sync` 保留、`panelPosition` 仅油猴、旧配置保留自定义名称 | 14 |
| `tests/theme.test.js` | 新增：HEX 规范化、6 套预设合法性、预设/自定义解析、浅深两套 Token 完整性、**文字对比度阈值断言**、Surface 层级单调、深色继承主色 hue（防回归）、scheme 解析、浏览器主题 API 能力检测与映射 | 16 |
| `tests/transfer.test.js` | 新增：导出结构、往返恢复、旧数组格式导入、6 类非法输入、合并计数与幂等、替换、预览不改数据 | 8 |
| `tests/sync.test.js` | 新增：分块与重组、写读往返、空/损坏数据返回 null、缩短后清理旧块、超配额拒绝且不覆盖、浏览器报错拒绝、能力检测 | 7 |
| `tests/i18n.test.js` | 四语言键集一致、无空值、占位符一致、源码引用键全部存在、动态键（配色名/语言名）存在、**不含「白名单」旧称**、无硬编码 CJK | 9 |
| `tests/dom.test.js` | DOM 忽略规则（本轮未改） | 7 |
| `tests/branding.test.js` | 主 Logo 一致、PNG 尺寸、品牌目录唯一 SVG、Popup 品牌资源指向主 Logo | 7 |
| `tests/build.test.js` | 构建产物清单（含 app.js / theme / transfer / sync）、全部生成 JS `node --check`、Manifest 版本与元数据一致、扩展不注入页面 UI、油猴头部、zip 完整性 | 6 |

构建输出（实际执行 `python scripts/build.py`）：

```text
i18n OK (4 locales × 183 keys)
branding OK (logo.svg + 4 derived icons)
extension -> extension/            (含 app.js、core/{theme,transfer,sync}.js)
userscript -> dist/opentabpilot.user.js  (219,372 bytes)
package -> dist/opentabpilot-browser-1.1.0-20261219.zip (65,873 bytes)
```

## 2. 交互回归（无头 Chromium，真实点击/输入）

用带 `chrome.*` 桩的构建产物页面驱动真实 DOM 事件并断言存储与界面，共 **81 条断言，81 通过**：

- 全局大开关：点击后写入 `enabled=false`、主卡片变「已关闭」、顶栏状态变「保护已暂停」；再点恢复。
- Google 规则开关：写入配置；关闭时翻页开关自动禁用。
- 来源名单折叠/展开；数量徽标计算样式为 flex 居中且 `margin-left:0 / transform:none`；内层列表 `max-height` 生效且 `overflow-y:auto`。
- 搜索：按自定义名称、域名大小写不敏感、完整 URL 命中；无结果空状态；搜索不改数据；清空恢复全部。
- 当前网页：未加入时「添加」可用；添加后写入列表、状态翻为「已在名单中」、添加按钮禁用；移除弹确认框，取消/确认路径正确。
- 列表项重命名：内联输入 + 失焦保存为自定义名称（`auto:false`）。
- 列表项移除：先弹确认框，取消不改数据。
- 设置页：齿轮进入；7 张配色卡（6 预设 + 自定义）；「跟随浏览器颜色」在无 API 环境禁用且显示说明。
- 主题：切深色 → 存储 + `otp-dark` + 深色 Token（`--md-surface == #11161A`）；切回浅色。
- 配色：点「深海靛」→ 存储 preset + `--md-primary == #3B5BA9` + 选中态迁移。
- 自定义颜色：输入 `#112233` 立即预览并切到自定义 preset；非法值显示行内错误、不污染数据、失焦恢复上次有效值；防抖后持久化。
- 语言：切到日语即时全量重绘；切回简体。
- 云同步：开启后写入 `otp_sync_meta`/分块、远端独有域名合并进本地、保留本地数据、状态行显示「已写入浏览器同步存储」。
- 恢复默认外观：弹确认框；取消无变化；确认后主题/配色/语言回默认、来源名单不变；语言回落「跟随系统」。
- 恢复全部设置：确认框明确提及来源名单；取消保留名单与同步；确认后名单回到 6 个默认、同步关闭、主题/语言回默认、界面同步刷新。
- 同步失败路径：把 `chrome.storage.sync.set` 改为拒绝后删除一个来源 → 本地列表仍按操作更新、数据未被清空。
- 关于页：从设置进入，显示 1.1.0 更新记录；返回设置；再返回主界面。

说明：该交互脚本在 `.workbuddy/uitest.py`（开发期工具，不入库）；它使用真实构建产物和真实 DOM 事件，不是静态快照。

## 3. 渲染核对（无头 Chromium 截图，人工逐张查看）

- Popup：主界面（简中浅色 / 简中深色 / English / 日本語 / 繁體深色 / 关闭态 / 深海靛配色）、来源名单（展开、搜索命中、搜索空态、深色）、设置页（浅色 / 深色 / 深海靛）、关于页。
- 油猴面板（Shadow DOM，注入 `GM_*` 桩）：主界面（浅色 / 深色 / 日语）、设置页（浅色 / 深色 / 滚动到底）、关于页、来源名单展开。
- 核对点：大开关开/关两态、配色卡三色圆形分区、自定义颜色行（取色器 + HEX）、设置页分区与层级、折叠头、数量徽标、当前网页操作条、内层滚动列表、同步状态行与说明、页脚版本。

截图归档：`docs/screenshots/r2-*.png`。

## 4. 渲染阶段发现并修复的缺陷

1. 大开关选中态选择器写成兄弟元素（thumb 实际在 track 内）→ 开态拇指不变色不动；改为后代选择器。
2. `buildTokens` 深色分支把数字 hue 传给只接受 hex 的 `hsl()` → 整组深色 Surface 偏红（#1A1111）；改为 `hslToHex(hue, …)`，并加回归测试断言深色面蓝通道 > 红通道。
3. `hooks.cloud` 在脚本加载时求值，`syncClient` 尚未赋值 → 扩展版同步卡片永不出现；改为运行时判断。
4. 设置页「外观」「数据与同步」标题与右侧 kicker 文案重复；重置按钮文案与行标题重复。

## 5. 浏览器 API 兼容性结论

| 能力 | 结论 | 处理 |
| --- | --- | --- |
| `chrome.storage.sync` | 存在（`storage` 权限即可）；单条约 8 KB、总计约 100 KB；未登录/关闭同步时仍本地保存、稍后同步；无可靠接口判断登录态 | 分块存储（6000 字符/块）+ 总量预算 90 KB 拒绝；状态文案只说「已写入浏览器同步存储」；需浏览器账号同步才会跨设备 |
| `chrome.theme.getCurrent` | **Chrome 不提供**（仅 Firefox 系 `browser.theme.getCurrent`） | 能力检测；不支持时开关禁用并显示原因；油猴版隐藏该选项 |
| 文件导入 | 扩展与油猴均可用 `<input type=file>` + FileReader；取消通过 `cancel` 事件处理 | 导入失败/取消不触碰现有数据 |

## 6. 未执行项（不计入通过）

- 真实 Chrome / Edge 通过 `chrome://extensions` 加载扩展并点击真实网页链接的回归。
- 真实 Tampermonkey / Violentmonkey 中从 raw 链接安装、自动更新、菜单命令与拖动位置记忆。
- 两台已登录浏览器账号设备之间 `chrome.storage.sync` 的真实跨设备同步。
- Firefox 下 `browser.theme.getCurrent` 生效路径（本机只有 Chrome/Edge）。
- Google / X / YouTube / Gemini 真实站点 DOM 的回归。

---

# 第一轮 · v0.2.0 / v2.9.0（2026-12-13）

本报告只记录**实际执行过**的检查。未执行的项在文末单独列出，不计入通过。

## 1. 自动化测试

命令：`node --test --test-concurrency=1 "tests/*.test.js"`

```text
# tests 54
# pass 54
# fail 0
# skipped 0
```

| 文件 | 覆盖内容 | 用例数 |
| --- | --- | --- |
| `tests/policy.test.js` | 来源白名单语义、子域与仿冒域、Google 重定向与翻页、Gemini、X 媒体/同推文、YouTube 时间戳、`window.open`、协议白名单、内核无平台 API | 18 |
| `tests/config.test.js` | 与内核默认值同步、油猴 `fnt_*` 迁移、扩展 v0.1.0 结构迁移、新配置优先、空白名单回退、非法枚举回落、域名规范化、序列化往返、系统语言解析 | 9 |
| `tests/dom.test.js` | 修饰键/中键、下载/opt-out/aria-disabled、空 href 与非法协议、嵌套控件、已处理事件、Google 翻页提示 | 7 |
| `tests/i18n.test.js` | 键集合一致、无空值、占位符一致、源码中引用的键全部存在、Popup HTML 无硬编码文案、浏览器侧无中文硬编码 | 6 |
| `tests/branding.test.js` | 主 Logo 与工作区源文件 SHA-256 一致、SVG 结构与品牌色、四个 PNG 尺寸、品牌目录仅一个 SVG、Manifest 图标声明、Popup 使用共享 Logo、模板不含第二份 Logo | 7 |
| `tests/build.test.js` | 构建成功与产物清单、全部生成 JS 语法检查（`node --check`）、Manifest 与版本元数据一致、扩展不注入页面 UI、油猴头部合法、zip 条目完整 | 6 |

## 2. 静态与构建检查

| 检查 | 方式 | 结果 |
| --- | --- | --- |
| JavaScript 语法 | 对 `extension/**/*.js` 与 `dist/opentabpilot.user.js` 逐个执行 `node --check` | 通过（8 个文件） |
| Manifest V3 合法性 | `build.py` 校验 `manifest_version` / version / version_name | 通过 |
| i18n 键一致性 | `build.py` 与 `i18n.test.js` 双重校验 | 通过（113 键 × 2 语言） |
| 品牌资源一致性 | SHA-256 比对 + 尺寸校验 | 通过 |

构建产物：

```text
extension/                                 18 个文件（加载已解压的扩展程序）
dist/opentabpilot-browser-0.2.0-20261213.zip   39,610 bytes
dist/opentabpilot.user.js                     121,015 bytes（单文件）
dist/branding/{logo.svg, icon-16/32/48/128.png}
```

## 3. 渲染验证（无头 Chromium）

用 Chromium 无头模式加载构建产物（注入 `chrome.*` / `GM_*` 桩），截图并逐个目视检查。

| 场景 | 尺寸 | 结果 |
| --- | --- | --- |
| Popup · 简体中文 · 浅色 | 384×600 @2x | 通过 |
| Popup · 简体中文 · 深色 | 384×600 @2x | 通过 |
| Popup · English · 浅色 | 384×600 @2x | 通过 |
| Popup · 关于页 | 384×600 @2x | 通过 |
| 油猴面板 · 简体中文 · 浅色 | 980×760 @2x | 通过（修复后） |
| 油猴面板 · 简体中文 · 深色 | 980×760 @2x | 通过 |
| 油猴面板 · 关于页 | 980×760 @2x | 通过（修复后） |
| Logo 图标 16/32/48/128 | — | 通过，四尺寸均来自同一主 SVG |

渲染阶段发现并修复的**真实缺陷**：

1. 油猴面板 `max-height` 未扣除悬浮按钮的底边偏移，窗口较矮时面板顶部被裁掉 → 新增 `layoutPanel()`，在创建、打开、拖动、`resize` 时按 `innerHeight - bottom - 76` 重算。
2. 油猴白名单标题同时显示徽章与"N 个网站"，重复 → 只保留文本。
3. `.otp .otp-about` 的 `padding` 覆盖了面板容器的内边距，导致关于页左右贴边、右侧数值被裁 → 移除该 `padding`，由外层容器负责。

> 说明：截图里面板的入场动画在虚拟时间下会停在 `opacity: 0` 帧，预览时显式置 `animation: none`；这是预览手段，不是产品缺陷。

截图归档见 `docs/screenshots/`：

```text
popup-zh-light.png   popup-zh-dark.png   popup-en-light.png   popup-about.png
panel-zh-light.png   panel-zh-dark.png   panel-about.png
```

## 4. 回归对照（v2.7.2 业务基准）

| 行为 | 基准 | 现状 |
| --- | --- | --- |
| 白名单为**来源站点** | 是 | 是（扩展版已从"目标域名"纠正为"来源站点"） |
| 默认白名单 6 项 | github / stackoverflow / zhihu / bilibili / x / twitter | 一致 |
| Google 翻页新标签默认关闭 | 关闭 | 关闭 |
| Google 重定向解析 | `/url` `/goto` `/interstitial` | 一致 |
| Gemini / AI Studio 始终受控 | 是 | 是 |
| X 媒体点击排除 | 是 | 是 |
| YouTube 同视频时间戳放行 | 是 | 是 |
| `window.open` 拦截 | 是 | 是（扩展经 MAIN world 桥接） |
| Google 全家桶去 `target="_blank"` | 是 | 是（两平台均实现） |
| 白名单手动重命名 | 是 | 是 |
| 站点标题自动抓取 | 是 | 是（仅油猴，扩展无跨域抓取需求） |

**有意变更（需你确认）**：扩展版 v0.1.0 的"同一推文不开重复标签页"守卫原先只作用于推文文本路径，现与油猴共用同一内核后，普通链接路径同样生效。理由是两个平台必须是同一产品、且该守卫已在 0.1.0 交付，移除属于回退。若你要求严格对齐 v2.7.2 的"普通链接不判定同推文"，改动点在 `src/core/policy.js` 的 X 分支。

## 5. 未执行的检查（不计入通过）

以下项目**没有**执行，交付时不应视为已验证：

- 在真实 Chrome / Edge 中通过 `chrome://extensions` 加载并点击真实页面链接的回归。
- 在真实 Tampermonkey / Violentmonkey 中安装运行。
- Google / X / YouTube / Gemini 真实站点的 DOM 选择器回归（选择器取自 v2.7.2，站点改版后需人工确认）。
- 系统主题切换的实时响应（代码路径存在 `matchMedia` 监听，但未在真实系统切换中验证）。
- 白名单自动抓取标题的跨域实际成功率。
- 扩展打包后从 zip 安装的完整流程。

## 6. 建议的人工验收清单

1. `chrome://extensions` → 加载 `extension/` → 点击图标 → 切换主题/语言 → 关掉 Popup 再打开，确认持久化。
2. 在 `github.com` 打开任意文章，点击站内链接，确认新前台标签页打开。
3. 在非白名单站点点击指向 `github.com` 的链接，确认**不**被接管（验证来源语义）。
4. Google 搜索页点击结果 → 应直达目标域名；点击"下一页" → 默认留在当前页。
5. X 中点击推文正文 → 打开该推文；点击图片 → 原生灯箱；在推文详情页再点正文 → 不重复开标签页。
6. YouTube 视频页点击同视频时间戳 → 留在当前页。
7. 油猴版：拖动悬浮按钮 → 刷新页面 → 位置保持；从菜单执行"把当前站点加入白名单"。
8. 升级路径：先装旧版、改几项配置，再装新版，确认白名单与主题未丢失。
