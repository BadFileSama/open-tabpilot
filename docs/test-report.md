# 测试报告 · v0.2.0 / v2.9.0（2026-12-13）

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
