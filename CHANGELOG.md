# Changelog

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
