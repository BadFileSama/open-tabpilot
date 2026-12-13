# OpenTabPilot

> 跨平台标签页行为控制器。一套拦截内核、一套 Material Design 3 设计系统、一套配置与文案，同时驱动**浏览器扩展**与**油猴脚本**两个正式版。

- 浏览器扩展：`v1.0.0`（`1.0.0-20261213`，Chromium Manifest V3）
- 油猴脚本：`v1.0.0`（`1.0.0-20261213`）
- 业务基准：原油猴脚本 v2.7.2
- 仓库：<https://github.com/BadFileSama/open-tabpilot>

两个平台不是"看起来像"，而是**共用同一份代码**：拦截判定、配置结构、文案字典、设计 Token、品牌资产、关于页全部是单一来源。

---

## 一、它做什么

白名单记录的是**来源站点**。当你正在浏览的站点在名单里时，链接会被强制在新的前台标签页打开，而不是当前页跳走。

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

---

## 二、平台形态差异（有意为之）

| | 浏览器扩展 | 油猴脚本 |
| --- | --- | --- |
| 入口 | 工具栏图标 → 独立 Popup | 网页悬浮按钮 → 悬浮面板 |
| 网页内注入 UI | **不注入任何 UI** | 保留悬浮入口、拖动、位置记忆 |
| 样式隔离 | 扩展页面作用域 | Shadow DOM |
| 存储 | `chrome.storage.local` | `GM_setValue` / `GM_getValue` |
| 打开标签页 | `chrome.tabs.create`（经 service worker） | `GM_openInTab` |

两者的**布局**不同，但组件、颜色角色、圆角、字号、文案、Logo、关于页完全一致。

---

## 三、目录结构

```text
assets/branding/          唯一主 Logo + 由其导出的 PNG 图标
  logo.svg                ← 唯一品牌源文件（不得二次绘制）
  icon-16/32/48/128.png   ← 由 logo.svg 经无头 Chromium 导出

src/
  core/
    policy.js             ← 拦截判定内核（无 DOM、无平台 API，可单测）
    dom.js                ← 共享 DOM 读取助手（Shadow DOM 穿透、忽略规则）
    config.js             ← 统一配置结构 + 旧版迁移
    version.json          ← 版本、作者、仓库、更新记录、许可状态
  i18n/
    zh-CN.json            ← 文案唯一来源
    en-US.json            ← 与 zh-CN 键结构必须完全一致
  design/
    md3.css               ← MD3 Token + 组件（两平台共用同一文件）
    about.css             ← 关于页样式
  about/about.js          ← 关于页渲染（两平台共用）
  browser/                ← 扩展源：manifest / popup / content / background / main-world
  userscript/             ← 油猴源：main.js / panel.css / 打包模板

scripts/
  build.py                ← 一次性产出两个平台的构建
  make_icons.py           ← 从 logo.svg 渲染图标

tests/                    ← node:test 单元与构建测试
extension/                ← 构建产物：可直接"加载已解压的扩展程序"
dist/                     ← 构建产物：扩展 zip + 单文件油猴脚本 + 品牌资源
docs/                     ← 架构说明与测试报告
```

---

## 四、构建

需要 Node.js ≥ 18 与 Python ≥ 3.9，无第三方依赖。

```bash
python scripts/build.py     # 生成 extension/、dist/*.zip、dist/opentabpilot.user.js
npm test                    # 单元 + 配置迁移 + i18n + 品牌 + 构建校验
python scripts/make_icons.py --force   # 需要 Chromium，重渲染 PNG 图标
```

`build.py` 会做一致性校验并在不一致时报错退出：

- 两个语言文件的键集合、占位符必须一致；
- `manifest.json` 的 `version` / `version_name` 必须等于 `version.json`；
- 品牌目录必须存在主 Logo 与四个尺寸的 PNG。

---

## 五、安装

**浏览器扩展（Chrome / Edge）**

1. `python scripts/build.py`，或解压 `dist/opentabpilot-browser-1.0.0-20261213.zip`；
2. 打开 `chrome://extensions` / `edge://extensions`，启用「开发者模式」；
3. 「加载已解压的扩展程序」→ 选择含 `manifest.json` 的 `extension/` 目录；
4. 固定到工具栏，点击图标打开设置。

**油猴脚本**

1. 安装 Tampermonkey / Violentmonkey；
2. 新建脚本，粘贴 `dist/opentabpilot.user.js` 全部内容并保存；
3. 打开任意网页，右下角出现悬浮入口，点击展开设置面板。

---

## 六、配置与迁移

存储键 `otp_config`（油猴）/ `settings`（扩展），结构：

```json
{
  "enabled": true,
  "whitelist": [{ "domain": "github.com", "name": "GitHub", "auto": true }],
  "language": "system",
  "theme": "system",
  "googleEnabled": true,
  "googlePagingNewTab": false,
  "panelPosition": { "right": 16, "bottom": 80 }
}
```

升级不会清空数据。旧键自动迁移：

- 油猴 v2.7.x：`fnt_enabled` / `fnt_whitelist` / `fnt_dark` / `fnt_language` / `fnt_theme` / `fnt_pos` / `fnt_all_google` / `fnt_google_paging`
- 扩展 v0.1.0：`googleSearchEnabled` → `googleEnabled`，`googlePaginationNewTab` → `googlePagingNewTab`，`darkMode` 布尔 → `theme`，字符串白名单 → 对象白名单

---

## 七、版本与分支

| 分支 | 用途 |
| --- | --- |
| `main` | 集成分支 |
| `release/browser` | 浏览器扩展正式版 |
| `release/userscript` | 油猴脚本正式版 |
| `beta/userscript` | 油猴脚本测试版 |

版本号以 `src/core/version.json` 为唯一来源。两个平台可各自递增；本次正式版统一为 `1.0.0`，构建标识 `1.0.0-20261213`。

---

## 八、已知限制

- 本轮验证为静态检查、单元测试与构建校验；**未执行**真实浏览器/油猴管理器的人工回归。
- 油猴版自动获取站点标题依赖 `GM_xmlhttpRequest`，跨域失败时回退为域名。
- 仓库尚未声明 `LICENSE`，关于页如实显示"待补充"，未编造。
- 扩展需要 `<all_urls>` 主机权限：必须观察任意来源页面的点击才能判断是否命中白名单；不上传任何页面内容。
