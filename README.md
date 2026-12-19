# OpenTabPilot

> 跨平台标签页行为控制器。一套拦截内核、一套 Material Design 3 设计系统、一套配置与文案，同时驱动**浏览器扩展**与**油猴脚本**两个正式版。

[![安装油猴脚本](docs/badges/install-userscript.svg)](https://raw.githubusercontent.com/BadFileSama/open-tabpilot/main/dist/opentabpilot.user.js)
[![油猴安装引导](docs/badges/install-guide.svg)](docs/install.md)
[![安装浏览器扩展](docs/badges/install-extension.svg)](https://github.com/BadFileSama/open-tabpilot/releases/latest)

- 浏览器扩展：`v1.1.0`（`1.1.0-20261219`，Chromium Manifest V3）
- 油猴脚本：`v1.1.0`（`1.1.0-20261219`）
- 业务基准：原油猴脚本 v2.7.2
- 仓库：<https://github.com/BadFileSama/open-tabpilot>
- 安装与常见问题：[docs/install.md](docs/install.md)

两个平台不是"看起来像"，而是**共用同一份代码**：拦截判定、配置结构、来源名单管理、文案字典、设计 Token、品牌资产、关于页全部是单一来源；本轮起主界面、独立设置页与关于页也由同一个共享 UI 层渲染。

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
| X / Twitter | 点击推文正文 → 打开该推文；点媒体 → 保留原生灯箱；当前推文不重复开标签页 |
| YouTube | 指向当前视频的时间戳链接留在当前页 |
| `window.open` | 浏览器版经 MAIN world 桥接 + 隔离世界判定；油猴版直接包装 |

## 二、界面（第二轮重构）

- **主界面**：顶部导航栏（左：设置齿轮，中：品牌，右：保护状态）；**全局控制卡片**是第一视觉重点——大尺寸开关 + 明确的「已开启 / 已关闭」状态；其下依次是「网站行为」「来源名单」与页脚（版本 + 关于入口）。
- **来源名单**：默认折叠为「名称 + 数量徽标 + 数量摘要」；展开后在顶部提供「添加当前网页 / 移除当前网页」（含「已在名单中 / 未加入名单」状态），其下是即时搜索（名称、域名、URL，不区分大小写，支持模糊匹配与空状态），列表是**限定高度、内部独立滚动**的区域，不会随条目数撑长页面。
- **独立设置页**（左上角齿轮进入）：外观（主题模式 / 6 套三色预设 + 自定义三色 / 跟随浏览器颜色）、语言（简中 / 繁中 / English / 日本語）、数据与同步（云同步、导入、导出）、恢复默认（外观 / 全部设置，均需二次确认）、关于入口。
- **关于页**：项目事实、版本与构建标识、更新记录、许可状态，四语言一致。

## 三、三轮主题与配色

- 三种主题模式：跟随系统 / 浅色 / 深色，监听系统外观变化并持久化。
- **三色主体配色**：每套配色由 主色 / 辅助色 / 第三色 组成，配色卡片以圆形三色分区展示；默认「晨雾蓝」取自设计参考（`#526B83` / `#A9BCCE` / `#18232E`）。
- 由一组三色实时推导整套 MD3 语义 Token（浅色 / 深色两套），保证文字对比度与深色 Surface 层级。
- **自定义三色**：标准取色器 + HEX 输入，实时预览，非法 HEX 明确报错且不写入数据，可一键恢复该配色默认值；自定义颜色独立保存，切换主题或预设不会丢失。
- **跟随 Chrome 浏览器颜色**：Chrome **没有**向普通扩展开放主题颜色接口（`chrome.theme.getCurrent` 只在 Firefox 系存在），扩展内该开关为禁用状态并显示原因；油猴版不显示该选项。绝不伪造读取。

## 四、平台形态差异（有意为之）

| | 浏览器扩展 | 油猴脚本 |
| --- | --- | --- |
| 入口 | 工具栏图标 → 独立 Popup | 网页悬浮按钮 → 悬浮面板 |
| 网页内注入 UI | **不注入任何 UI** | 保留悬浮入口、拖动、位置记忆 |
| 样式隔离 | 扩展页面作用域 | Shadow DOM |
| 存储 | `chrome.storage.local` | `GM_setValue` / `GM_getValue` |
| 浏览器云同步 | `chrome.storage.sync`（分块 + 合并） | **无**，不伪造；用 JSON 导入导出搬运 |
| 跟随浏览器颜色 | 能力检测后决定（Chrome 中禁用并说明） | 隐藏 |
| 站点标题自动获取 | 不支持 | 支持（`GM_xmlhttpRequest`，失败回退域名） |
| 打开标签页 | `chrome.tabs.create`（经 service worker） | `GM_openInTab` |

## 五、目录结构

```text
assets/branding/          唯一主 Logo + 由其导出的 PNG 图标
  logo.svg                ← 唯一品牌源文件（不得二次绘制）
  icon-16/32/48/128.png   ← 由 logo.svg 经无头 Chromium 导出

docs/
  install.md              安装引导（油猴 / 扩展 / FAQ）
  badges/*.svg            README 安装按钮（仓库内自带，不依赖外部服务）
  architecture.md         架构说明
  test-report.md          测试记录

src/
  core/
    policy.js             ← 拦截判定内核（无 DOM、无平台 API）
    dom.js                ← 共享 DOM 读取助手
    config.js             ← 统一配置结构 + 迁移（configVersion 2）
    theme.js              ← 三色 → MD3 Token 推导、配色预设、浏览器主题能力检测
    transfer.js           ← 来源名单 JSON 导出 / 导入校验 / 合并与替换
    sync.js               ← chrome.storage.sync 客户端（分块、配额、失败处理）
    version.json          ← 版本、作者、仓库、更新记录、许可状态
  i18n/                   ← zh-CN / zh-TW / en-US / ja（四份键集必须一致）
  design/                 ← md3.css / about.css / app.css（两平台共用）
  ui/app.js               ← 共享应用层：主界面 / 设置页 / 关于页渲染与交互
  about/about.js          ← 关于页渲染
  browser/                ← 扩展适配：manifest / popup / content / background / main-world
  userscript/             ← 油猴适配：main.js / panel.css / 打包模板

scripts/
  build.py                ← 一次产出两个平台并校验 i18n / 版本 / 品牌一致性
  make_icons.py           ← 从 logo.svg 渲染 PNG 图标
  publish.sh              ← 推送 main / 三条发行分支 / 标签

tests/                    ← node:test 单测与构建测试（93 条）

extension/                ← 构建产物：可直接「加载已解压的扩展程序」
dist/                     ← 扩展 zip + 单文件油猴脚本（opentabpilot.user.js 入库供一键安装）+ 品牌资源
```

## 六、构建

需要 Node.js ≥ 18 与 Python ≥ 3.9，无第三方依赖。

```bash
python scripts/build.py     # 生成 extension/、dist/*.zip、dist/opentabpilot.user.js
npm test                    # 单测 + 配置迁移 + i18n + 品牌 + 构建校验
python scripts/make_icons.py --force   # 需要 Chromium，重渲染 PNG 图标
```

`build.py` 的硬校验（不通过直接退出）：四个语言文件的键集与占位符一致且无空值；`manifest.json` 的 `version` / `version_name` 必须等于 `version.json`；品牌目录必须存在主 Logo 与四个尺寸 PNG；构建产物清单完整。

## 七、安装

见 [docs/install.md](docs/install.md)。最省事：点 README 顶部「安装油猴脚本」按钮（Tampermonkey 会直接弹出安装页），或下载 Releases 里的扩展 zip 解压后「加载已解压的扩展程序」。

脚本头部带 `@downloadURL` / `@updateURL` 指向 `main` 分支的 `dist/opentabpilot.user.js`，后续版本由管理器自动提示更新。

## 八、配置与迁移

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
    "custom": { "primary": "#526B83", "secondary": "#A9BCCE", "tertiary": "#18232E" },
    "followBrowser": false
  },
  "googleEnabled": true,
  "googlePagingNewTab": false,
  "sync": { "enabled": false },
  "panelPosition": { "right": 16, "bottom": 80 }
}
```

（`sync` 仅浏览器版；`panelPosition` 仅油猴版。内部键名仍叫 `whitelist`，界面与文档统一称「来源名单」。）

升级不会清空数据。旧键自动迁移：

- 油猴 v2.7.x：`fnt_enabled` / `fnt_whitelist` / `fnt_dark` / `fnt_language` / `fnt_theme` / `fnt_pos` / `fnt_all_google` / `fnt_google_paging`
- 扩展 v0.1.0：`googleSearchEnabled` → `googleEnabled`，`googlePaginationNewTab` → `googlePagingNewTab`，`darkMode` 布尔 → `theme`，字符串白名单 → 对象白名单
- 第一轮 v1.0.0：缺 `accent` / `sync` / `configVersion` 时补默认值，其余原样保留

## 九、来源名单导入 / 导出

设置页「数据与同步」→「导出 JSON」生成可读文件，「选择文件」导入后弹出确认，可选 **合并** 或 **替换**（取消不做任何修改；非法文件不触碰现有数据）。

```json
{
  "format": "opentabpilot.source-list",
  "version": 1,
  "exportedAt": "2026-12-19T00:00:00.000Z",
  "app": { "name": "OpenTabPilot", "version": "1.1.0-20261219" },
  "sources": [{ "domain": "github.com", "name": "GitHub", "auto": true, "url": "https://github.com" }]
}
```

- 也接受旧的纯数组格式（`["github.com", { "domain": "a.com", "name": "A" }]`）。
- 合并规则：新域名加入；已存在且尚未自定义名称的条目可采用导入的自定义名称；已有自定义名称保持不动；重复导入幂等。
- 替换：整表换成文件内容（自动去重、规范化），有明确二次确认。

## 十、浏览器云同步（仅扩展）

- 基于 `chrome.storage.sync`，只同步来源名单，不写入任何第三方服务。
- 受单条 ~8 KB / 总计 ~100 KB 配额限制，`core/sync.js` 将名单切成多块存储并记录 meta（`otp_sync_meta` + `otp_sync_c*`）；超出总预算时直接拒绝并保留原有数据。
- 开启时与云端做并集合并，写入浏览器同步存储；其他设备写入时通过 `storage.onChanged` 合并进本地。
- 同步失败（配额、浏览器报错）只更新状态行，**绝不会清空本地数据**；关闭只停止同步，不删除云端数据。
- 需要浏览器已登录账号并开启同步才会跨设备生效。

## 十一、版本与分支

| 分支 | 用途 |
| --- | --- |
| `main` | 集成分支 |
| `release/browser` | 浏览器扩展正式版 |
| `release/userscript` | 油猴脚本正式版 |
| `beta/userscript` | 油猴脚本测试版 |

版本号以 `src/core/version.json` 为唯一来源，两个平台可各自递增；`1.1.0` 为第二轮发布版本。

## 十二、已知限制

- **跟随 Chrome 浏览器颜色**在 Chrome 中不可用（无 API），开关禁用并说明；仅在提供 `theme.getCurrent` 的浏览器（Firefox 系）会生效。
- 本轮验证为静态检查、93 条单测、81 条无头交互断言与多语言截图核对；**未执行**真实浏览器 / 油猴管理器的人工回归，详见 `docs/test-report.md`。
- 油猴版自动获取站点标题依赖 `GM_xmlhttpRequest`，跨域失败时回退为域名。
- 仓库尚未声明 `LICENSE`，关于页如实显示「待补充」。
