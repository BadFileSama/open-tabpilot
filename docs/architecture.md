# OpenTabPilot 架构说明

## 1. 分层目标

一套内核，两个平台适配层。内核不允许出现任何平台 API，也不允许出现任何平台专属 UI。

```text
             ┌───────────────────────────────────────────────┐
             │  共享内核（单一来源，两个平台逐字节相同）        │
             │                                               │
             │  core/policy.js   拦截判定                     │
             │  core/dom.js      DOM 读取助手                  │
             │  core/config.js   配置结构 + 迁移               │
             │  i18n/*.json      全部用户可见文案               │
             │  design/*.css     MD3 Token + 组件              │
             │  about/about.js   关于页渲染                    │
             │  core/version.json 版本与项目事实               │
             │  assets/branding/logo.svg  唯一 Logo            │
             └───────────────┬───────────────┬───────────────┘
                             │               │
             ┌───────────────▼──────┐ ┌──────▼────────────────┐
             │ browser/content.js   │ │ userscript/main.js     │
             │  事件捕获 → 判定 →   │ │  事件捕获 → 判定 →     │
             │  runtime.sendMessage │ │  GM_openInTab          │
             │ browser/popup.*      │ │ userscript/panel.css   │
             └──────────┬───────────┘ └────────────────────────┘
                        │
             ┌──────────▼───────────┐
             │ browser/background.js│  chrome.tabs.create(active)
             └──────────────────────┘
```

## 2. 为什么内核必须无 DOM

`core/policy.js` 只接收已解析的数据：`sourceHref`、`targetHref`、`settings`、`anchor` 提示、`selectedText`、`mode`。它返回：

```js
{ intercept: boolean, url: string|null, reason: string }
```

`reason` 是稳定字符串（`whitelist` / `google-result` / `google-pagination` / `same-tweet` / `x-media` / `same-youtube-video` / `source-not-allowed` / `disabled` …），测试直接断言它，避免"行为对了但理由是错的"。

`tests/policy.test.js` 有一条用例直接扫描源码，确认 `policy.js` 里不存在 `document.` / `window.` / `chrome.` / `GM_`。

DOM 相关但同样与平台无关的部分（Shadow DOM 穿透查找、修饰键与下载链接的忽略规则、X 媒体识别、Gemini 数据属性取链）在 `core/dom.js`，由两个平台共同引用。

## 3. 数据流

### 浏览器扩展

```text
click / auxclick（document 捕获阶段）
  → core/dom.js 找 anchor、判忽略
  → core/policy.js shouldIntercept   （settings 来自 chrome.storage.local 缓存）
  → event.preventDefault()
  → chrome.runtime.sendMessage({type:"OPEN_TABPILOT_TAB", url})
  → background.js 再次校验协议
  → chrome.tabs.create({active:true})
```

`window.open` 由 MAIN world 的 `main-world.js` 打补丁：它只读 `url`、派发一个可取消的 `CustomEvent`，**不读配置、不调扩展 API**。判定仍然发生在隔离世界。这是有意为之：页面无法通过篡改 MAIN world 逃过策略。

### 油猴脚本

```text
click / auxclick（document 捕获阶段）
  → 若事件来自自身 Shadow DOM（composedPath 含 host）直接返回
  → core/dom.js + core/policy.js
  → GM_openInTab(url, { active: true })
```

`window.open` 由 `main.js` 直接包装，判定后调用 `GM_openInTab`。

## 4. 配置

单一结构，两个平台各自适配存储 API：

| 平台 | 键 | API |
| --- | --- | --- |
| 扩展 | `settings` | `chrome.storage.local` |
| 油猴 | `otp_config` | `GM_getValue` / `GM_setValue` |

扩散逻辑集中在 `core/config.js`：

```text
migrateConfig(raw, legacy, { platform })
  ├─ 新结构优先
  ├─ 旧油猴 fnt_* 键兜底
  ├─ 旧扩展字段名（googleSearchEnabled / googlePaginationNewTab / darkMode）兜底
  └─ 形状规范化（字符串白名单 → 对象、非法域名丢弃、空白名单回退默认）
```

迁移完成后 `serializeConfig` 只写回新结构；旧的 `fnt_*` 键保持原样不删，便于回滚。

## 5. 文案与品牌

- 所有用户可见字符串来自 `i18n/*.json`，键结构由测试强制一致，占位符（`{count}`、`{domain}`）也必须一致。
- 浏览器 Popup 的 HTML 不含任何硬编码文案，全部由 `data-i18n` / `data-i18n-aria` / `data-i18n-tip` 注入；测试会扫 HTML 文本节点。
- 文案不一致、缺键、空值都会让构建失败。
- Logo：`assets/branding/logo.svg` 是唯一源。PNG 由 `scripts/make_icons.py` 用无头 Chromium 从该 SVG 渲染；关于页、Popup 品牌区、悬浮按钮都读同一个 SVG。测试校验 `assets/branding/logo.svg` 与工作区主文件的 SHA-256 相同，且品牌目录中不存在第二个 SVG。

## 6. 构建

`scripts/build.py` 做两件事：

1. **扩展**：把 `src/browser/*`、`src/core/{policy,config,dom}.js`、`src/about/about.js`、生成的 `i18n.js` 拷进 `extension/`；把 `design/md3.css + design/about.css + browser/popup.css` 拼成单文件 `popup.css`；拷贝 Logo 与图标；打 zip。
2. **油猴**：读 `src/userscript/userscript.template.js`，把模板里的标记替换成 JSON/文本（i18n、元数据、Logo SVG、三段 CSS、四个共享模块、`main.js`），输出单文件 bundle。

油猴是单文件交付，靠模板内联而非打包器，好处是零依赖、无 source map、结果可 diff。

## 7. 已知的结构性重复（如实记录）

`browser/content.js` 与 `userscript/main.js` 各自保留了一份**事件胶水**（约 90 行）：`handleEvent` / `handleGemini` / `handleTweetText`。

重复的原因：两平台的"开新标签页"原语不同（`runtime.sendMessage` vs `GM_openInTab`），且扩展侧不允许在页面里构造 DOM。判定逻辑、DOM 读取、Gemini 数据属性提取、X 媒体识别**都在共享层**，胶水只负责"事件 → 调用内核 → 交给平台原语"。

后续若要消重，可行的方向是把胶水抽成 `core/adapter.js`，由平台注入 `openTab(url)`。当前保留两份是为了保持两个平台各自可独立阅读与调试。

## 8. 边界约束

- `content.js` 只做读取：不 `createElement`、不 `attachShadow`、不向页面 `appendChild`。`tests/build.test.js` 直接扫描构建产物断言这一点。
- `background.js` 不信任消息内容，重新解析并校验协议后才建标签页。
- 油猴面板全部位于 Shadow DOM，页面 CSS 无法影响它，它也无法影响页面。
