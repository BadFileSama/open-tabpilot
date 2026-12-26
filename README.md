# OpenTabPilot

> 跨平台标签页行为控制器。一套拦截内核、一套 Material Design 3 设计系统、一套配置与文案，同时驱动**浏览器扩展**与**油猴脚本**两个正式版。

[![安装油猴脚本](docs/badges/install-userscript.svg)](https://raw.githubusercontent.com/BadFileSama/open-tabpilot/main/dist/opentabpilot.user.js)
[![油猴安装引导](docs/badges/install-guide.svg)](docs/install.md)
[![安装浏览器扩展](docs/badges/install-extension.svg)](https://github.com/BadFileSama/open-tabpilot/releases/latest)

- 浏览器扩展：`v1.2.0`（`1.2.0-20261226`，Chromium Manifest V3）
- 油猴脚本：`v1.2.0`（`1.2.0-20261226`）
- 许可证：**MIT License**（见 [LICENSE](LICENSE)，`Copyright (c) 2026 BadFileSama`）
- 业务基准：原油猴脚本 v2.7.2
- 仓库：<https://github.com/BadFileSama/open-tabpilot>
- 安装与常见问题：[docs/install.md](docs/install.md)

---

## 一、它做什么

**来源名单**记录的是**来源站点**。当你正在浏览的站点在名单里时，链接会被强制在新的前台标签页打开，而不是当前页跳走。

在此之上有针对性的站点适配：

| 场景 | 行为 |
| --- | --- |
| Google 搜索结果页 | 结果链接解析 `google.com/url` 重定向后在新标签页打开 |
| Google 翻页 | 独立开关；默认关闭，即翻页留在当前标签页 |
| Google 全家桶 | 移除 `target="_blank"`，兼容 SPA 动态插入的链接 |
| Gemini / AI Studio | 从 `data-href` / `data-url` 等属性取链接，强制新标签页 |
| X / Twitter | 推文正文、正文周围区域、评论按钮与评论数量都能打开所属贴文；点赞/转发/书签/分享、媒体灯箱与输入控件保持原生 |
| YouTube | 指向当前视频的时间戳链接留在当前页；同视频点击不重复开标签 |
| `window.open` | 浏览器版经 MAIN world 桥接 + 隔离世界判定；油猴版直接包装 |

## 二、1.2.0 的主要变化

- **界面与交互优化**：顶栏品牌与设置页/列表/关于页的层次、字号、间距、圆角逐项打磨；列表副标题精简，关于页信息更聚焦。
- **全新默认四色配色**：默认改为蓝色（主色 `#1967D2` / 辅助色 `#0F7B55` / 第三色 `#8A46C8` / 强调色 `#B35300`），6 套四色预设重新配平。
- **功能细节**：来源名单输入与草稿状态等交互细节优化；设置页「恢复默认」拆分为「外观」与「全部设置」，均二次确认。

继承 1.1.1 / 1.1.2 的修复与能力：

- **X 点击识别重写**：推文正文、周围空白区、评论按钮/评论数量（即使没有 `href`）都会解析到所属贴文并新标签打开；排除 `photo` / `video` / `analytics` 子路径；嵌套引用贴文归属正确；保留图片/视频灯箱、like/retweet/bookmark/share、输入框与可编辑区不接管；同贴文不重复打开；推文内划词只在本次点击的文本内生效。
- **Google 全家桶 / YouTube 悬浮入口修复**：Host 改用自定义元素 `opentabpilot-host` 并以 `!important` 隔离定位样式；启动先校正位置；面板按视口钳制、始终依附悬浮按钮；`MutationObserver` 仅在 host/内部缺失时防抖重建；`setMarkup` 不依赖 `innerHTML`，兼容 Trusted Types 页面。
- **四色主题 + 运行日志导出**：每套配色含强调色；设置 → 数据与同步可导出最近 400 条诊断/操作日志（`.log`）。

## 三、主题与配色

- 三种主题模式：跟随系统 / 浅色 / 深色，监听系统外观变化并持久化。
- **四色主体配色**：主色（primary）/ 辅助色（secondary）/ 第三色（tertiary）/ 强调色（quaternary），配色卡片以四色圆形分区展示；同时推导完整的 MD3 浅色 / 深色语义 Token（Surface 层级、容器、描边、误差色与对比度）。
- **6 套四色预设**：蓝色（默认）、青色、绿色、橙色、粉色、紫色；默认蓝色为 `#1967D2` / `#0F7B55` / `#8A46C8` / `#B35300`。
- **自定义四色**：标准取色器 + HEX 输入，实时预览，非法 HEX 明确报错且不写入数据，可一键恢复该配色默认值；自定义颜色独立保存，切换主题或预设不会丢失。
- 已**移除**「跟随 Chrome 浏览器颜色」：Chrome 未向普通扩展开放主题颜色接口，不再提供该开关与相关探测。

## 四、界面与设置

- **主界面**：顶部导航栏（设置齿轮 / 品牌 / 状态）+ 全局控制大卡片（大尺寸开关、明确的开启/关闭状态与提示）+ 网站行为 + 来源名单 + 页脚（版本 + 关于入口）。
- **来源名单**：默认折叠为标题 + 数量徽标 + 摘要；展开后是限定高度、内部独立滚动的列表；「添加当前网页 / 移除当前网页」位于名单顶部并显示「已在名单中 / 未加入名单」；支持即时搜索（名称 / 域名 / URL，不区分大小写）；数量徽标纯 Flex 居中。
- **设置页**（左上角齿轮）：外观（主题 / 配色 / 自定义四色）、语言（简中 / 繁中 / English / 日本語）、数据与同步（云同步、导入、导出、导出日志）、恢复默认、关于入口。
- **关于页**：项目信息、版本与构建标识、更新记录与许可信息（显示 MIT），四语言一致。

## 五、平台形态差异（有意为之）

| | 浏览器扩展 | 油猴脚本 |
| --- | --- | --- |
| 入口 | 工具栏图标 → 独立 Popup | 网页悬浮按钮 → 悬浮面板 |
| 网页内注入 UI | **不注入任何 UI** | 保留悬浮入口、拖动、位置记忆 |
| 样式隔离 | 扩展页面作用域 | Shadow DOM |
| 存储 | `chrome.storage.local` | `GM_setValue` / `GM_getValue` |
| 浏览器云同步 | `chrome.storage.sync`（分块 + 合并） | 无；用 JSON 导入导出搬运 |
| 站点标题自动获取 | 不支持 | 支持（`GM_xmlhttpRequest`，失败回退域名） |
| 打开标签页 | `chrome.tabs.create`（经 service worker） | `GM_openInTab` |

## 六、目录结构

```text
LICENSE                     MIT License（Copyright (c) 2026 BadFileSama）
assets/branding/            唯一主 Logo + 由其导出的 PNG 图标
  logo.svg                  ← 唯一品牌源文件（不得二次绘制）
  icon-16/32/48/128.png     ← 由 logo.svg 经无头 Chromium 导出

docs/
  install.md                安装引导（油猴 / 扩展 / FAQ）
  badges/*.svg              README 安装按钮（仓库内自带，不依赖外部服务）
  architecture.md           架构说明
  test-report.md            测试记录

src/
  core/
    policy.js               ← 拦截判定内核（无 DOM、无平台 API）
    dom.js                  ← 共享 DOM 助手（含 X 点击分类与 Trusted Types 安全的 setMarkup）
    config.js               ← 统一配置结构 + 迁移（configVersion 2）
    theme.js                ← 四色 → MD3 Token 推导、6 套预设
    transfer.js             ← 来源名单 JSON 导出 / 导入校验 / 合并与替换
    sync.js                 ← chrome.storage.sync 客户端（分块、配额、失败处理）
    log.js                  ← 环形诊断日志（400 条，供导出）
    version.json            ← 版本、作者、仓库、许可（MIT）、更新记录
  i18n/                     ← zh-CN / zh-TW / en-US / ja（四份键集必须一致）
  design/                   ← md3.css / about.css / app.css（两平台共用）
  ui/app.js                 ← 共享应用层：主界面 / 设置页 / 关于页渲染与交互
  about/about.js            ← 关于页渲染
  browser/                  ← 扩展适配：manifest / popup / content / background / main-world
  userscript/               ← 油猴适配：main.js / panel.css / 打包模板

scripts/
  build.py                  ← 一次产出两个平台并校验 i18n / 版本 / 品牌一致性（含 MIT LICENSE 打包）
  make_icons.py             ← 从 logo.svg 渲染 PNG 图标
  publish.sh                ← 推送 main / 三条发行分支 / 标签

tests/                      ← node:test 单测与构建测试

extension/                  ← 构建产物：可直接「加载已解压的扩展程序」（含 LICENSE）
dist/                       ← 扩展 zip + 单文件油猴脚本（opentabpilot.user.js 入库供一键安装）+ 品牌资源
```

## 七、构建与打包

需要 Node.js ≥ 18 与 Python ≥ 3.9，无第三方依赖。

```bash
python scripts/build.py     # 生成 extension/、dist/*.zip、dist/opentabpilot.user.js
npm test                    # 单测 + 配置迁移 + i18n + 品牌 + 构建校验
python scripts/make_icons.py --force   # 需要 Chromium，重渲染 PNG 图标
```

`build.py` 的硬校验（不通过直接退出）：四个语言文件的键集与占位符一致且无空值；`manifest.json` 的 `version` / `version_name` 必须等于 `version.json`；品牌目录必须存在主 Logo 与四个尺寸 PNG；扩展产物必须包含 `LICENSE`。

MIT 打包约定：仓库根 `LICENSE` 会被复制进 `extension/` 并在 `dist/opentabpilot-browser-<build>.zip` 中随包分发；油猴脚本头部带 `@license MIT`。

> 1.2.0 的 `dist/opentabpilot.user.js` 与 `dist/opentabpilot-browser-1.2.0-20261226.zip` 是界面/功能优化后的成品（已规范化版本号、补 `@license MIT`，扩展 zip 内附 `LICENSE`）；仓库 `src/` 仍为 1.1.x 源码，重新运行 `build.py` 会按 `src/` 生成构建物。

## 八、安装

见 [docs/install.md](docs/install.md)。最省事：点 README 顶部「安装油猴脚本」按钮（Tampermonkey 会直接弹出安装页），或下载 Releases 里的扩展 zip 解压后「加载已解压的扩展程序」。

脚本头部带 `@downloadURL` / `@updateURL` 指向 `main` 分支的 `dist/opentabpilot.user.js`，后续版本由管理器自动提示更新。

## 九、配置与迁移

存储键 `otp_config`（油猴）/ `settings`（扩展），`configVersion: 2`：

```json
{
  "configVersion": 2,
  "enabled": true,
  "whitelist": [{ "domain": "github.com", "name": "GitHub", "auto": true }],
  "language": "system",
  "theme": "system",
  "accent": {
    "preset": "default",
    "custom": { "primary": "#1967D2", "secondary": "#0F7B55", "tertiary": "#8A46C8", "quaternary": "#B35300" }
  },
  "googleEnabled": true,
  "googlePagingNewTab": false,
  "sync": { "enabled": false },
  "panelPosition": { "right": 16, "bottom": 80 }
}
```

（`sync` 仅浏览器版；`panelPosition` 仅油猴版。内部键名仍叫 `whitelist`，界面与文档统一称「来源名单」。旧配置里的 `followBrowser` 字段会被自动忽略。）

升级不会清空数据。旧键自动迁移：

- 油猴 v2.7.x：`fnt_enabled` / `fnt_whitelist` / `fnt_dark` / `fnt_language` / `fnt_theme` / `fnt_pos` / `fnt_all_google` / `fnt_google_paging`
- 扩展 v0.1.0：`googleSearchEnabled` → `googleEnabled`，`googlePaginationNewTab` → `googlePagingNewTab`，`darkMode` 布尔 → `theme`，字符串白名单 → 对象白名单
- 第一轮 v1.0.0：缺 `accent` / `sync` / `configVersion` 时补默认值；旧 `accent` 缺第 4 色时自动补默认强调色

## 十、来源名单导入 / 导出

设置页「数据与同步」→「导出 JSON」生成可读文件，「选择文件」导入后弹出确认，可选 **合并** 或 **替换**（取消不做任何修改；非法文件不触碰现有数据）。

```json
{
  "format": "opentabpilot.source-list",
  "version": 1,
  "exportedAt": "2026-12-26T00:00:00.000Z",
  "app": { "name": "OpenTabPilot", "version": "1.2.0-20261226" },
  "sources": [{ "domain": "github.com", "name": "GitHub", "auto": true, "url": "https://github.com" }]
}
```

- 也接受旧的纯数组格式（`["github.com", { "domain": "a.com", "name": "A" }]`）。
- 合并规则：新域名加入；已存在且尚未自定义名称的条目可采用导入的自定义名称；已有自定义名称保持不动；重复导入幂等。
- 替换：整表换成文件内容（自动去重、规范化），有明确二次确认。

## 十一、浏览器云同步（仅扩展）

- 基于 `chrome.storage.sync`，只同步来源名单，不写入任何第三方服务。
- 受单条 ~8 KB / 总计 ~100 KB 配额限制，`core/sync.js` 将名单切成多块存储并记录 meta（`otp_sync_meta` + `otp_sync_c*`）；超出总预算时直接拒绝并保留原有数据。
- 开启时与云端做并集合并，写入浏览器同步存储；其他设备写入时通过 `storage.onChanged` 合并进本地。
- 同步失败（配额、浏览器报错）只更新状态行，**绝不会清空本地数据**；关闭只停止同步，不删除云端数据。
- 需要浏览器已登录账号并开启同步才会跨设备生效。

## 十二、运行日志

- 设置 → 数据与同步 →「导出日志」下载 `opentabpilot-log-YYYYMMDD.log`。
- 日志来自 `core/log.js` 环形缓冲（最多 400 条），记录 UI 初始化/重建、位置异常、配置读取/迁移失败等诊断，以及 X 点击判定记录；普通信息只入缓冲，只有 warn/error 会输出到控制台，不会刷屏。

## 十三、版本与分支

| 分支 | 用途 |
| --- | --- |
| `main` | 集成分支 |
| `release/browser` | 浏览器扩展正式版 |
| `release/userscript` | 油猴脚本正式版 |
| `beta/userscript` | 油猴脚本测试版 |

版本号以 `src/core/version.json` 为唯一来源；当前发布版本 `1.2.0`（`1.2.0-20261226`），标签 `v1.2.0-20261226`，与三条发行分支均指向同一提交。

## 十四、已知限制

- 「跟随 Chrome 浏览器颜色」已在 1.2.0 移除（Chrome 未向扩展开放主题颜色接口）。
- Google 搜索 / 图片灯箱等站点级交互仍建议在真实浏览器抽查一次；X 的点击行为在登录态真实站点上也建议按版本回归。
- 油猴版自动获取站点标题依赖 `GM_xmlhttpRequest`，跨域失败时回退为域名。
- 油猴版不提供浏览器云同步；请用导入/导出在设备间搬运来源名单。

## 十五、许可证

本项目基于 **MIT License** 发布，版权归 `BadFileSama` 所有。完整条款见 [LICENSE](LICENSE)：

```text
MIT License

Copyright (c) 2026 BadFileSama

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions: ...
```

- 浏览器扩展包 `dist/opentabpilot-browser-<build>.zip` 内附 `LICENSE` 文件。
- 油猴脚本头部声明 `@license MIT`，关于页许可信息显示 `MIT`。
