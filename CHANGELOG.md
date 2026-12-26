# Changelog

## v1.2.0 · 浏览器扩展 / 油猴脚本 — 2026-12-26

界面与功能优化版 + MIT License 打包。

- 采用提供的 1.2.0 界面/功能优化成品（油猴脚本 + 扩展 zip）：
  - 默认四色改为蓝色（#1967D2 / #0F7B55 / #8A46C8 / #B35300），6 套四色预设重新配平；
  - 界面细节打磨：顶栏品牌、字号/间距/圆角、列表副标题精简、关于页精简；
  - 来源名单输入与草稿状态等交互细节优化。
- MIT License：仓库新增 LICENSE（Copyright (c) 2026 BadFileSama），version.json license=MIT，
  关于页显示 MIT；构建脚本将 LICENSE 复制进扩展产物与 zip；油猴脚本头补 @license MIT。
- 版本 1.2.0（1.2.0-20261226），配置不重置。

---

## v1.1.2 · 浏览器扩展 / 油猴脚本 — 2026-12-26

完整修复版（1.1.2-20261226）。

- 油猴脚本采用完整修复版成品（相对 1.1.1 增加：纯 createElementNS 的 setMarkup，完全避开 Trusted Types；X 链接从 analytics/photo/video/likes/retweets/quotes 子路径反推原推文；评论按钮按 reply/replies 多语言词与 like/repost/bookmark/share 排除表识别；引用贴文链接归属修正；X 手势守卫与右键/拖选保护；面板打开后保视口、popstate/visibilitychange 触发 UI 恢复检查、host 损坏检测与修复限流）。
- 扩展构建与元数据同步到 1.1.2 / 1.1.2-20261226。
- 其余继承 1.1.1：四色主题（强调色）、移除跟随浏览器颜色、日志导出。

---

## v1.1.1 · 浏览器扩展 / 油猴脚本 — 2026-12-26

X 贴文交互与 Google 全家桶悬浮 UI 缺陷修复。

### X / Twitter
- 重写 X 点击识别（`dom.js` 的 `classifyXClick / resolveXTweetUrl / parseXStatusUrl / isXReplyTarget / isXBlockedControl`），两端事件层共用：
  - 推文正文、正文周围空白区域均可打开当前贴文详情；
  - 评论按钮/评论数量（`[data-testid="reply"]` 或 aria-label 为 Reply/回复/回覆/返信）即使没有 `href` 也会解析所属贴文并新标签打开；
  - 贴文地址优先取所属作用域内的时间戳 / 纯 `/status/<id>` 链接，排除 `/photo/`、`/video/`、`/analytics`；嵌套引用贴文按更深 `[role="group"]` 作用域取被点击那条；支持 x.com 与 twitter.com；
  - 保留：图片/视频原生灯箱、点赞/转发/书签/分享不接管、输入框与可编辑区不接管、作者头像/用户名/时间戳走普通锚点规则、修饰键与中键沿用原设计、同贴文详情页不重复开、推文内划词不触发新标签（仅当选区落在本次点击的推文文本内）。

### Google 全家桶 / 油猴 UI
- Host 改为自定义元素 `opentabpilot-host` 并以 `!important` 固定定位/尺寸/变换等关键属性，隔离宿主页面全局 CSS；仍挂载在文档根 `document.documentElement`。
- 启动先 `clampPosition()` 再应用位置；位置出现 NaN/越界时记录诊断并复位到默认（right 16 / bottom 80）；窗口 resize 与拖动结束都重新校正。
- 面板宽度与左右偏移按视口钳制，始终依附悬浮按钮且不越出视口。
- 生命周期：MutationObserver 仅在 host 被移除或内部 FAB/Panel 丢失时做防抖重建（`scheduleRepair`），避免重复创建与循环；重建前清理旧实例与观察器。
- 分阶段诊断（配置读取/迁移、host 创建、Shadow DOM、FAB、Panel、挂载、位置异常、重建失败）写入共享日志缓冲，不再无限 console 输出。

### 主题与新能力
- 每套配色新增第 4 个颜色「强调色（quaternary）」：6 套预设与自定义颜色都包含，推导 `--md-quaternary*` Token；配色圆环改为四色分区。
- 删除「跟随 Chrome 浏览器颜色」选项与相关能力探测（旧配置中的 `followBrowser` 自动忽略）。
- 新增 **运行日志导出**：`core/log.js` 环形缓冲（上限 400 条），设置 → 数据与同步 → 「导出日志」生成 `.log` 文本。

### 兼容
- 版本 `1.1.1`（`1.1.1-20261226`），不重置用户配置；`configVersion` 仍为 2，旧 `accent` 自动补第 4 色。

---

## v1.1.1 · 浏览器扩展 / 油猴脚本 — 2026-12-26

X 贴文交互与 Google 全家桶悬浮 UI 缺陷修复。

### X / Twitter
- 重写 X 点击识别（`dom.js` 的 `classifyXClick / resolveXTweetUrl / parseXStatusUrl / isXReplyTarget / isXBlockedControl`），两端事件层共用：
  - 推文正文、正文周围空白区域均可打开当前贴文详情；
  - 评论按钮/评论数量（`[data-testid="reply"]` 或 aria-label 为 Reply/回复/回覆/返信）即使没有 `href` 也会解析所属贴文并新标签打开；
  - 贴文地址优先取所属作用域内的时间戳 / 纯 `/status/<id>` 链接，排除 `/photo/`、`/video/`、`/analytics`；嵌套引用贴文按更深 `[role="group"]` 作用域取被点击那条；支持 x.com 与 twitter.com；
  - 保留：图片/视频原生灯箱、点赞/转发/书签/分享不接管、输入框与可编辑区不接管、作者头像/用户名/时间戳走普通锚点规则、修饰键与中键沿用原设计、同贴文详情页不重复开、推文内划词不触发新标签（仅当选区落在本次点击的推文文本内）。

### Google 全家桶 / 油猴 UI
- Host 改为自定义元素 `opentabpilot-host` 并以 `!important` 固定定位/尺寸/变换等关键属性，隔离宿主页面全局 CSS；仍挂载在文档根 `document.documentElement`。
- 启动先 `clampPosition()` 再应用位置；位置出现 NaN/越界时记录诊断并复位到默认（right 16 / bottom 80）；窗口 resize 与拖动结束都重新校正。
- 面板宽度与左右偏移按视口钳制，始终依附悬浮按钮且不越出视口。
- 生命周期：MutationObserver 仅在 host 被移除或内部 FAB/Panel 丢失时做防抖重建（`scheduleRepair`），避免重复创建与循环；重建前清理旧实例与观察器。
- 分阶段诊断（配置读取/迁移、host 创建、Shadow DOM、FAB、Panel、挂载、位置异常、重建失败）写入共享日志缓冲，不再无限 console 输出。

### 主题与新能力
- 每套配色新增第 4 个颜色「强调色（quaternary）」：6 套预设与自定义颜色都包含，推导 `--md-quaternary*` Token；配色圆环改为四色分区。
- 删除「跟随 Chrome 浏览器颜色」选项与相关能力探测（旧配置中的 `followBrowser` 自动忽略）。
- 新增 **运行日志导出**：`core/log.js` 环形缓冲（上限 400 条），设置 → 数据与同步 → 「导出日志」生成 `.log` 文本。

### 兼容
- 版本 `1.1.1`（`1.1.1-20261226`），不重置用户配置；`configVersion` 仍为 2，旧 `accent` 自动补第 4 色。

---

## v1.1.0 · 浏览器扩展 / 油猴脚本 — 2026-12-19

第二轮 UI 重构与功能扩展。主界面、来源名单、设置、主题与数据能力全面升级，两平台仍共用同一内核与同一 UI 应用层。

### 主界面与设置
- 主界面重构：顶部导航栏（设置齿轮 / 品牌 / 状态）+ **全局控制大卡片**（大尺寸开关、明确开/关态、状态提示）+ 网站行为 + 来源名单 + 页脚（版本 + 关于入口）。
- 新增独立**设置页**（左上角齿轮进入）：外观、语言、数据与同步、恢复默认、关于入口；主题与语言不再堆在主界面。
- 全局控制开关、Google 规则、翻页开关全部真实读写配置并即时反映到界面与拦截逻辑。
- 恢复默认拆分为「恢复默认外观」与「恢复全部设置」，均通过 MD3 对话框二次确认；取消不改任何数据。

### 三色主题系统
- 新增 `src/core/theme.js`：由一组三色实时推导浅色/深色两套完整 MD3 Token（Surface 层级、容器、描边、对比度）。
- 6 套三色预设（晨雾蓝[默认]、深海靛、松林绿、琥珀棕、干枯玫瑰、暮光紫）+ 圆形三色分区配色卡片。
- **自定义三色**：取色器 + HEX 输入，实时预览；非法 HEX 显示行内错误且不写入；可恢复默认值；自定义颜色独立保存，切换主题/预设不丢失。
- 「跟随 Chrome 浏览器颜色」：仅在浏览器实际提供 `theme.getCurrent` 时可用；Chrome 中开关禁用并写明原因，不伪造接口；油猴版隐藏该选项。

### 来源名单重构
- 界面与文案统一由「白名单」更名为**「来源名单」**（含义仍是来源站点，匹配方向未变）。
- 「添加当前网页 / 移除当前网页」移至名单顶部，并显示「已在名单中 / 未加入名单」状态；移除按实际匹配条目处理。
- 名单默认折叠为「标题 + 数量徽标 + 数量摘要 + 箭头」，展开后为受限高度、内部独立滚动的列表，不会随条目数撑长页面。
- 新增即时搜索（网站名称、域名、URL，不区分大小写，支持模糊匹配与空状态）；搜索不改动数据，清空恢复全部。
- 数量徽标改为纯 Flex 居中（无 margin/transform 补偿），多位数不抖动。

### 数据与同步
- 浏览器扩展版新增基于 `chrome.storage.sync` 的**浏览器云同步**：分块存储（适配 8 KB/项 与 100 KB 总配额）、开启时合并、`storage.onChanged` 合并其他设备写入、失败只更新状态行且不清空本地、关闭不删云端。
- 油猴版不提供也不伪造云同步；仅提供通用导入/导出。
- 新增来源名单 **JSON 导出 / 导入**（导入可选「合并」或「替换」，替换需确认；非法文件与旧版数组格式均有处理，导入失败保留原数据）。
- 导出格式 `format: "opentabpilot.source-list"`, `version: 1`，可往返恢复。

### 多语言
- 新增繁体中文（zh-TW）与日本語（ja），共四种语言：zh-CN / zh-TW / en-US / ja；`system` 跟随系统并按 `zh-TW/HK/MO → 繁中`、`ja → 日本語`、其余中文 → 简中、其他 → English 解析。
- 全部新增文案（设置、配色、同步状态、导入导出、对话框、错误）四语齐全，键集与占位符由测试强制一致。

### 结构与兼容
- 新增共享 UI 应用层 `src/ui/app.js` 与 `src/design/app.css`：扩展 Popup 与油猴 Shadow DOM 面板渲染同一套主界面 / 设置页 / 关于页。
- 新增 `src/core/transfer.js`、`src/core/sync.js`、`src/core/theme.js`；`config.js` 升级为 `configVersion: 2`，新增 `accent`、`sync`，旧配置（含第一轮 1.0.0、扩展 0.1.0、油猴 `fnt_*`）自动迁移且不清空数据。
- 油猴脚本头部新增 `@downloadURL` / `@updateURL`（指向 `main` 分支 `dist/opentabpilot.user.js`），并把该单文件纳入版本库以便一键安装与自动更新。
- README 新增仓库内自带的 SVG 安装按钮（油猴一键安装 / 安装引导 / 浏览器扩展）与 `docs/install.md` 安装指引。

### 修复
- 全局大开关选中态 CSS 选择器写错（thumb 在 track 内）导致开态拇指不变色不右移。
- 深色主题 Surface 误用 hex 种子函数导致整组深色面偏红；现按主色 hue 推导冷调层级。
- 浏览器扩展云同步卡片因初始化顺序永远不显示。
- 设置页「外观」「数据与同步」标题与右侧 kicker 重复；重置按钮与行标题重复文案（改为「重置」）。

---

## v1.0.0 · 浏览器扩展 / 油猴脚本 — 2026-12-13

统一内核与双平台重构版本。

### 架构

- 新增 `src/core/policy.js`：两个平台唯一的拦截判定内核，无 DOM、无平台 API，可直接单测。
- 新增 `src/core/dom.js`：共享 DOM 读取助手（Shadow DOM 穿透、修饰键与下载链接忽略、X 媒体识别、Gemini 数据属性取链）。
- 新增 `src/core/config.js`：统一配置结构、默认值与旧版迁移。
- `src/core/version.json` 成为版本、作者、仓库、更新记录、许可状态的唯一来源。
- `scripts/build.py` 一次产出扩展目录、扩展 zip 与单文件油猴 bundle，并做 i18n / 版本 / 品牌一致性校验。

### 设计系统

- 新增 `src/design/md3.css`：MD3 语义色角色、Surface 层级、圆角与排版体系、Switch / Button / 文本框 / Select / Snackbar / Dialog / Tooltip 组件，两个平台共用同一文件。
- 界面中的 Emoji 图标全部替换为内联 SVG。
- 主题支持跟随系统 / 浅色 / 深色，监听系统外观变化并持久化。

### 品牌

- `assets/branding/logo.svg` 成为唯一主 Logo，Popup 品牌区、悬浮入口与面板、关于页、Manifest 图标全部由它派生。
- PNG 图标（16/32/48/128）由 `scripts/make_icons.py` 用无头 Chromium 从主 SVG 渲染，不再独立绘制。
- 油猴脚本以同一个 SVG 作为 `@icon` 与界面标识。

### 新增功能

- 新增独立「关于 OpenTabPilot」信息页，浏览器版与油猴版内容、排版、品牌元素一致；包含项目信息、版本与构建标识、更新记录、版权与许可状态。
- 完整简体中文 / English 双语，以及「跟随系统」；手动选择后持久化。
- 浏览器版白名单支持点击名称重命名。
- 浏览器版支持「加入当前站点 / 移除当前站点」。
- 移除白名单、恢复默认、移除当前站点改为 MD3 确认对话框与 Snackbar，不再使用 `alert` / `confirm`。

### 修正

- **浏览器版白名单语义纠正**：v0.1.0 按「目标域名」判定，与 v2.7.2 基准的「来源站点白名单」相反，现改为来源站点。
- 油猴悬浮面板 `max-height` 未扣除悬浮按钮底边偏移，窗口较矮时面板顶部被裁切。
- 关于页内边距被 `.otp-about` 覆盖，导致左右贴边、右侧数值裁切。
- 油猴白名单标题同时显示计数徽章与"N 个网站"文案，重复。

### 兼容

- 旧配置自动迁移，不清空用户数据：
  - 油猴 `fnt_enabled` / `fnt_whitelist` / `fnt_dark` / `fnt_language` / `fnt_theme` / `fnt_pos` / `fnt_all_google` / `fnt_google_paging`
  - 扩展 v0.1.0 `googleSearchEnabled` / `googlePaginationNewTab` / `darkMode` / 字符串白名单
- 默认白名单回到 v2.7.2 的 6 项来源站点；Google 翻页新标签默认关闭。

### 说明

- 本轮验证为静态检查、单元测试与构建校验；真实浏览器 / 油猴管理器的人工回归见 `docs/test-report.md` 第 5、6 节。
- 仓库尚未声明 `LICENSE`，关于页如实显示"待补充"。

---

## v0.1.0-20261213

- Reworked the browser popup with a Simplified Chinese interface and Material Design 3-inspired components and color roles.
- Added the `zh_CN` Chrome extension locale for the extension name, description, and toolbar tooltip.
- Refined popup status feedback, whitelist list items, theme switching, and accessible control labels.
- Aligned the default Google pagination setting with the original userscript behavior (disabled by default).
- Initial standalone Chromium Manifest V3 browser implementation.
- Added toolbar popup controls for global enablement, Google search behavior, pagination, theme, and whitelist management.
- Added foreground-tab link opening for whitelisted destination domains.
- Added Google Search redirect handling and pagination policy.
- Added X/Twitter same-tweet and text-selection guards.
- Added YouTube same-video timestamp guard.
- Removed all page-floating controls from the browser edition by design.
- Added policy unit tests and installation/permission documentation.
- Added a MAIN-world `window.open` bridge with policy decisions and extension messaging kept in the isolated world.
