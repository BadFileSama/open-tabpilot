# OpenTabPilot 安装引导

> 两个平台：**油猴脚本（Tampermonkey / Violentmonkey）** 与 **浏览器扩展（Chrome / Edge 等 Chromium，Manifest V3）**。
> 功能、配置与界面语言一致，差异仅在入口形态（网页悬浮面板 / 工具栏 Popup）。

## 一、油猴脚本（推荐先装这个）

[![安装油猴脚本](badges/install-userscript.svg)](https://raw.githubusercontent.com/BadFileSama/open-tabpilot/main/dist/opentabpilot.user.js)

点击上方按钮会打开 `dist/opentabpilot.user.js`。浏览器里装了 Tampermonkey 或 Violentmonkey 时，会直接弹出安装页；点「安装」即可。

### 还没装油猴管理器？

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Edge / Firefox）或 [Violentmonkey](https://violentmonkey.github.io/)。
2. 回到本页，再点上面的「安装油猴脚本」按钮。
3. 安装页确认脚本名称是 **OpenTabPilot**、版本号为最新后点击「安装」。

### 点按钮没有弹出安装页，而是显示了源码？

说明当前浏览器还没有可用的油猴管理器。任选其一：

- 安装 Tampermonkey 后重新点按钮；
- 或在 Tampermonkey 面板里「添加新脚本」，把打开的 `opentabpilot.user.js` 全文粘贴进去保存。

### 安装后怎么确认生效

1. 打开任意网站，右下角会出现 **OpenTabPilot 悬浮图标**（可拖动，位置会记住）。
2. 点开面板：顶部是「全局控制」大开关，下面是网站行为、来源名单、关于。
3. 左上角齿轮进入独立设置页：外观（主题 / 三色配色）、语言（简中 / 繁中 / English / 日本語）、数据与同步（导入 / 导出）、恢复默认。

### 更新

脚本头部带有 `@updateURL` / `@downloadURL`，只要仓库 `main` 分支的 `dist/opentabpilot.user.js` 更新，Tampermonkey 会在定期检查时提示升级；也可以手动点「检查更新」。

## 二、浏览器扩展

[![安装浏览器扩展](badges/install-extension.svg)](https://github.com/BadFileSama/open-tabpilot/releases/latest)

1. 打开 [Releases](https://github.com/BadFileSama/open-tabpilot/releases/latest)，下载 `opentabpilot-browser-<版本>.zip` 并解压。
2. 打开 `chrome://extensions`（Chrome）或 `edge://extensions`（Edge），右上角开启「开发者模式」。
3. 点「加载已解压的扩展程序」，选择解压后包含 `manifest.json` 的目录。
4. 把 OpenTabPilot 固定到工具栏，点击图标打开 Popup。

也可以直接从源码构建：`python scripts/build.py`，然后加载仓库里的 `extension/` 目录。

## 三、常见问题

**Q：面板里没有「浏览器云同步」？**
A：云同步只存在于浏览器扩展版，基于 `chrome.storage.sync`，需要浏览器已登录账号并开启同步才会跨设备生效。油猴版不提供、也不会伪造该能力；油猴版请用「导出 JSON / 导入」在设备间搬运来源名单。

**Q：设置里的「跟随 Chrome 浏览器颜色」是灰的？**
A：Chrome 目前没有向普通扩展开放读取当前主题颜色的接口（`chrome.theme.getCurrent` 不存在，只有 Firefox 系的 `browser.theme.getCurrent`）。扩展在这种环境下会禁用该开关并写明原因，不会假装可用。你仍可选 6 套预设三色或自定义三色。

**Q：点「安装油猴脚本」只显示一堆代码？**
A：见上文「点按钮没有弹出安装页」，是浏览器未安装/未启用油猴管理器。

**Q：导入来源名单会覆盖现有数据吗？**
A：不会自动覆盖。选择文件后会弹出确认框，明确让你选「合并导入」（保留现有名单）或「替换导入」（丢弃当前名单）；取消或关闭文件不做任何修改。

**Q：恢复默认会清掉我的来源名单吗？**
A：「恢复默认外观」只重置主题、配色与语言，不动名单；「恢复全部设置」会重置所有选项并把来源名单恢复为 6 个默认网站，且需要二次确认。

**Q：升级后配置还在吗？**
A：在。旧版油猴的 `fnt_*` 键、扩展旧版 `settings` 字段都会自动迁移到新结构，白名单、重命名、主题、语言都会保留。唯一需要手动处理的是早期把油猴脚本写成 2.x 版本的用户：版本号已统一为 1.x，不会判定为升级，请从上面的按钮重装一次。
