// ==UserScript==
// @name         OpenTabPilot
// @name:zh-CN   OpenTabPilot · 标签页行为控制器
// @version      1.1.2
// @namespace    https://badfile.cn
// @description  Force links on source-list sites into a new foreground tab, with MD3 UI, four languages, three-colour themes and list import/export.
// @description:zh-CN  来源名单内强制新标签页打开链接，MD3 界面、四种语言、多色主题与来源名单导入导出。
// @author       BadFile
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgZmlsbD0ibm9uZSI+CiAgPHRpdGxlPk9wZW5UYWJQaWxvdDwvdGl0bGU+CiAgPGRlc2M+RmxhdCBicm93c2VyLXdpbmRvdyBtYXJrIHdpdGggYW4gb3V0d2FyZCBuYXZpZ2F0aW9uIGFycm93LjwvZGVzYz4KICA8IS0tIEJyYW5kIHRpbGUgLS0+CiAgPHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjEyMCIgaGVpZ2h0PSIxMjAiIHJ4PSIyOSIgZmlsbD0iIzY3NTBBNCIvPgoKICA8IS0tIEJyb3dzZXIgd2luZG93IC0tPgogIDxyZWN0IHg9IjIwIiB5PSIyNyIgd2lkdGg9Ijg4IiBoZWlnaHQ9Ijc2IiByeD0iMTIiIGZpbGw9IiNGRkZGRkYiLz4KICA8cGF0aCBkPSJNMjAgNDAuNUMyMCAzMy4wNDQgMjYuMDQ0IDI3IDMzLjUgMjdoNjFDMTAxLjk1NiAyNyAxMDggMzMuMDQ0IDEwOCA0MC41VjQ3SDIwdi02LjVaIiBmaWxsPSIjRUFEREZGIi8+CiAgPGNpcmNsZSBjeD0iMzMiIGN5PSIzNyIgcj0iMy41IiBmaWxsPSIjNjc1MEE0Ii8+CiAgPGNpcmNsZSBjeD0iNDUiIGN5PSIzNyIgcj0iMy41IiBmaWxsPSIjNjc1MEE0IiBvcGFjaXR5PSIuNzIiLz4KICA8Y2lyY2xlIGN4PSI1NyIgY3k9IjM3IiByPSIzLjUiIGZpbGw9IiM2NzUwQTQiIG9wYWNpdHk9Ii40OCIvPgoKICA8IS0tIE5ldy10YWIgLyBuYXZpZ2F0aW9uIGFycm93IC0tPgogIDxwYXRoIGQ9Ik00OCA4My41IDgzLjUgNDgiIHN0cm9rZT0iIzY3NTBBNCIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTTY0IDQ4aDE5LjV2MTkuNSIgc3Ryb2tlPSIjNjc1MEE0IiBzdHJva2Utd2lkdGg9IjEwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KICA8cGF0aCBkPSJNNDggODMuNWgxOCIgc3Ryb2tlPSIjNjc1MEE0IiBzdHJva2Utd2lkdGg9IjEwIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8cGF0aCBkPSJNNDggODMuNXYtMTgiIHN0cm9rZT0iIzY3NTBBNCIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+Cjwvc3ZnPgo=
// @downloadURL  https://raw.githubusercontent.com/BadFileSama/open-tabpilot/main/dist/opentabpilot.user.js
// @updateURL    https://raw.githubusercontent.com/BadFileSama/open-tabpilot/main/dist/opentabpilot.user.js
// @homepageURL  https://github.com/BadFileSama/open-tabpilot
// @match        *://*/*
// @grant        GM_openInTab
// @grant        GM_registerMenuCommand
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @connect      *
// @run-at       document-start
// @noframes
// ==/UserScript==

// Built 1.1.2-20261226 from https://github.com/BadFileSama/open-tabpilot

(function () {
  "use strict";

  /* ---------------------------------------------------------------- i18n */
  const OTP_I18N = {"zh-CN": {"app.name": "OpenTabPilot", "app.tagline": "标签页行为控制器", "app.taglineAbout": "跨平台标签页行为控制器", "app.intro": "OpenTabPilot 在来源名单生效时，把链接强制在新的前台标签页打开，并针对 Google 搜索、X / Twitter、YouTube 与 Gemini 提供专门适配。浏览器扩展与油猴脚本共享同一套配置、规则与视觉语言。", "app.openPanel": "打开 OpenTabPilot 设置面板", "nav.back": "返回", "nav.settings": "设置", "nav.about": "关于", "common.add": "添加", "common.remove": "移除", "common.rename": "重命名", "common.reset": "恢复默认", "common.cancel": "取消", "common.confirm": "确定", "common.close": "关闭", "common.none": "暂无", "common.expand": "展开", "common.collapse": "收起", "status.on": "保护已开启", "status.off": "保护已暂停", "main.global.kicker": "全局控制", "main.global.on": "已开启", "main.global.off": "已关闭", "main.global.hintOn": "来源名单规则正在生效", "main.global.hintOff": "来源名单规则已暂停", "main.global.switchAria": "启用 OpenTabPilot", "main.behavior.kicker": "智能规则", "main.behavior.title": "网站行为", "main.behavior.google.title": "Google 搜索结果", "main.behavior.google.hint": "仅作用于 google 搜索结果页与重定向链接", "main.behavior.google.aria": "控制 Google 搜索结果", "main.behavior.paging.title": "Google 翻页新标签", "main.behavior.paging.hint": "关闭时在当前标签页翻页", "main.behavior.paging.aria": "Google 翻页在新标签页打开", "main.sources.kicker": "自定义规则", "main.sources.title": "来源名单", "main.sources.count": "{count} 个网站", "main.sources.hint": "名单内来源网站的链接会被强制在新标签页打开。", "main.sources.empty": "来源名单还是空的。添加来源网站后，该站点的链接才会被接管。", "main.sources.currentLabel": "当前网页", "main.sources.addCurrent": "添加当前网页", "main.sources.removeCurrent": "移除当前网页", "main.sources.alreadyListed": "已在名单中", "main.sources.notListed": "未加入名单", "main.sources.searchAria": "搜索来源名单", "main.sources.searchPlaceholder": "搜索名称、域名或网址", "main.sources.noMatch": "没有匹配「{query}」的来源", "main.sources.expandAria": "展开来源名单", "main.sources.collapseAria": "收起来源名单", "main.sources.renameAria": "重命名 {domain}", "main.sources.removeAria": "从来源名单移除 {domain}", "main.sources.matchesSubdomains": "同时匹配所有子域名", "main.sources.matchesWildcard": "匹配该域名及其子域名", "main.footer.about": "关于", "settings.title": "设置", "settings.appearance.kicker": "外观", "settings.appearance.title": "外观", "settings.theme.label": "主题模式", "settings.theme.system": "跟随系统", "settings.theme.light": "浅色", "settings.theme.dark": "深色", "settings.palette.label": "主体颜色", "settings.palette.appliedAria": "使用配色：{name}", "settings.palette.default": "晨雾蓝", "settings.palette.ocean": "深海靛", "settings.palette.forest": "松林绿", "settings.palette.amber": "琥珀棕", "settings.palette.rose": "干枯玫瑰", "settings.palette.violet": "暮光紫", "settings.palette.custom": "自定义", "settings.custom.title": "自定义颜色", "settings.custom.primary": "主色", "settings.custom.secondary": "辅助色", "settings.custom.tertiary": "第三色", "settings.custom.quaternary": "强调色", "settings.custom.hexAria": "{label}的 HEX 颜色值", "settings.custom.pickerAria": "选择{label}", "settings.custom.invalid": "请输入有效的 HEX 颜色，例如 #526B83", "settings.custom.reset": "恢复此配色的默认值", "settings.language.title": "语言", "settings.language.label": "显示语言", "settings.language.system": "跟随系统", "settings.language.zhCN": "简体中文", "settings.language.zhTW": "繁體中文", "settings.language.en": "English", "settings.language.ja": "日本語", "settings.data.kicker": "数据与同步", "settings.data.title": "数据与同步", "settings.sync.title": "浏览器云同步", "settings.sync.hint": "通过浏览器账号在设备间同步来源名单", "settings.sync.status.off": "未开启", "settings.sync.status.idle": "已开启，等待同步", "settings.sync.status.ok": "已写入浏览器同步存储", "settings.sync.status.error": "同步失败：{reason}", "settings.sync.note": "只同步来源名单，数据写入浏览器自带的同步存储；需要浏览器已登录账号并开启同步才会跨设备生效。", "settings.sync.aria": "启用浏览器云同步", "settings.import.title": "导入来源名单", "settings.import.hint": "从 JSON 文件导入，可选择合并或替换", "settings.import.button": "选择文件", "settings.import.dialogTitle": "如何导入这份名单？", "settings.import.dialogBody": "文件包含 {total} 个来源，其中 {duplicate} 个已在当前名单中。合并会保留现有名单，替换会丢弃当前名单。", "settings.import.merge": "合并导入", "settings.import.replace": "替换导入", "settings.import.doneMerge": "已合并：新增 {added} 个，更新 {updated} 个", "settings.import.doneReplace": "已替换为 {count} 个来源", "settings.export.title": "导出来源名单", "settings.export.hint": "导出为可读 JSON，可用于备份或在其他设备导入", "settings.export.button": "导出 JSON", "settings.export.done": "已导出 {count} 个来源", "settings.export.failed": "导出失败，请重试", "settings.reset.kicker": "数据恢复", "settings.reset.title": "恢复默认", "settings.reset.action": "重置", "settings.reset.appearance": "恢复默认外观", "settings.reset.appearanceHint": "重置主题模式、主体颜色和语言", "settings.reset.all": "恢复全部设置", "settings.reset.allHint": "重置所有选项，包括来源名单", "settings.reset.appearanceTitle": "恢复默认外观？", "settings.reset.appearanceBody": "主题模式、主体颜色和语言将恢复默认；来源名单不受影响。", "settings.reset.allTitle": "恢复全部设置？", "settings.reset.allBody": "所有选项将恢复默认，来源名单会重置为 6 个默认网站，自定义名称一并清除。此操作无法撤销。", "settings.reset.doneAppearance": "已恢复默认外观", "settings.reset.doneAll": "已恢复全部设置", "settings.about.kicker": "关于", "settings.about.title": "关于 OpenTabPilot", "settings.about.hint": "版本信息、项目资料与许可", "settings.about.aria": "打开关于 OpenTabPilot 页面", "dialog.removeTitle": "移除这个来源？", "dialog.removeBody": "移除后，「{domain}」的链接将不再被强制在新标签页打开。", "dialog.removeCurrentTitle": "移除当前网页？", "dialog.removeCurrentBody": "「{domain}」将不再受 OpenTabPilot 控制。", "toast.saved": "设置已保存", "toast.saveFailed": "保存失败，请检查存储权限", "toast.added": "已添加到来源名单", "toast.removed": "已从来源名单移除", "toast.duplicate": "这个域名已经在来源名单中", "toast.invalid": "请输入有效域名，例如 example.com", "toast.enabled": "已启用链接控制", "toast.disabled": "已暂停链接控制", "toast.theme": "主题已更新", "toast.language": "语言已更新", "toast.palette": "主体颜色已更新", "toast.loadFailed": "读取设置失败，当前显示默认配置", "toast.fetchFailed": "未能自动获取站点名称，已使用域名", "toast.syncOn": "浏览器云同步已开启", "toast.syncOff": "浏览器云同步已关闭", "transfer.error.invalidJson": "文件不是有效的 JSON", "transfer.error.wrongFormat": "这不是 OpenTabPilot 导出的来源名单文件", "transfer.error.unsupportedVersion": "文件版本过新，当前版本无法读取", "transfer.error.noSources": "文件里没有可导入的来源", "transfer.error.tooMany": "来源数量超过上限（最多 {count} 条）", "transfer.error.readFailed": "读取文件失败，请重试", "menu.open": "打开设置面板", "menu.toggleEnabled": "切换启用状态", "menu.toggleGoogle": "切换 Google 搜索结果控制", "menu.togglePaging": "切换 Google 翻页新标签", "menu.addCurrent": "把当前站点加入来源名单", "about.intro": "跨平台的标签页行为控制器。浏览器扩展与油猴脚本使用同一套设计语言、品牌资产、配置结构与拦截规则。", "about.project.title": "项目信息", "about.project.name": "项目名称", "about.project.author": "作者", "about.project.repo": "GitHub 仓库", "about.project.version": "当前版本", "about.project.platform": "运行平台", "about.project.channel": "发行渠道", "about.project.build": "构建标识", "about.platform.browser": "浏览器扩展 · Chromium MV3", "about.platform.userscript": "油猴脚本 · Userscript", "about.release.title": "版本信息", "about.release.date": "更新日期", "about.release.notes": "本版更新", "about.release.highlights": "重要功能变更", "about.release.known": "已知问题", "about.license.title": "版权与许可", "about.license.copyright": "版权", "about.license.name": "许可证", "about.license.deps": "第三方依赖", "about.license.none": "未指定（待补充）", "about.license.depsNone": "无第三方运行时依赖", "about.licenseNote": "仓库尚未添加 LICENSE 文件，因此许可证状态如实标注为待补充。", "about.openRepo": "打开 GitHub 仓库", "settings.logs.title": "运行日志", "settings.logs.hint": "导出最近的操作与诊断记录，便于排查问题", "settings.logs.button": "导出日志", "settings.logs.done": "已导出 {count} 条日志", "settings.logs.failed": "日志导出失败"}, "zh-TW": {"app.name": "OpenTabPilot", "app.tagline": "分頁行為控制器", "app.taglineAbout": "跨平台分頁行為控制器", "app.intro": "OpenTabPilot 在來源名單生效時，把連結強制在新的前景分頁開啟，並針對 Google 搜尋、X / Twitter、YouTube 與 Gemini 提供專門調整。瀏覽器擴充功能與油猴腳本共用同一套設定、規則與視覺語彙。", "app.openPanel": "開啟 OpenTabPilot 設定面板", "nav.back": "返回", "nav.settings": "設定", "nav.about": "關於", "common.add": "新增", "common.remove": "移除", "common.rename": "重新命名", "common.reset": "重設", "common.cancel": "取消", "common.confirm": "確定", "common.close": "關閉", "common.none": "無", "common.expand": "展開", "common.collapse": "收合", "status.on": "保護已開啟", "status.off": "保護已暫停", "main.global.kicker": "全域控制", "main.global.on": "已開啟", "main.global.off": "已關閉", "main.global.hintOn": "來源名單規則正在生效", "main.global.hintOff": "來源名單規則已暫停", "main.global.switchAria": "啟用 OpenTabPilot", "main.behavior.kicker": "智慧規則", "main.behavior.title": "網站行為", "main.behavior.google.title": "Google 搜尋結果", "main.behavior.google.hint": "僅作用於 google 搜尋結果頁與重新導向連結", "main.behavior.google.aria": "控制 Google 搜尋結果", "main.behavior.paging.title": "Google 翻頁開新分頁", "main.behavior.paging.hint": "關閉時在目前分頁翻頁", "main.behavior.paging.aria": "Google 翻頁在新分頁開啟", "main.sources.kicker": "自訂規則", "main.sources.title": "來源名單", "main.sources.count": "{count} 個網站", "main.sources.hint": "名單內來源網站的連結會被強制在新分頁開啟。", "main.sources.empty": "來源名單還是空的。新增來源網站後，該網站的連結才會被接手。", "main.sources.currentLabel": "目前網頁", "main.sources.addCurrent": "新增目前網頁", "main.sources.removeCurrent": "移除目前網頁", "main.sources.alreadyListed": "已在名單中", "main.sources.notListed": "未加入名單", "main.sources.searchAria": "搜尋來源名單", "main.sources.searchPlaceholder": "搜尋名稱、網域或網址", "main.sources.noMatch": "找不到符合「{query}」的來源", "main.sources.expandAria": "展開來源名單", "main.sources.collapseAria": "收合來源名單", "main.sources.renameAria": "重新命名 {domain}", "main.sources.removeAria": "從來源名單移除 {domain}", "main.sources.matchesSubdomains": "同時比對所有子網域", "main.sources.matchesWildcard": "比對該網域及其子網域", "main.footer.about": "關於", "settings.title": "設定", "settings.appearance.kicker": "外觀", "settings.appearance.title": "外觀", "settings.theme.label": "主題模式", "settings.theme.system": "跟隨系統", "settings.theme.light": "淺色", "settings.theme.dark": "深色", "settings.palette.label": "主題色", "settings.palette.appliedAria": "使用配色：{name}", "settings.palette.default": "晨霧藍", "settings.palette.ocean": "深海靛", "settings.palette.forest": "松林綠", "settings.palette.amber": "琥珀棕", "settings.palette.rose": "乾燥玫瑰", "settings.palette.violet": "暮光紫", "settings.palette.custom": "自訂", "settings.custom.title": "自訂顏色", "settings.custom.primary": "主色", "settings.custom.secondary": "輔助色", "settings.custom.tertiary": "第三色", "settings.custom.quaternary": "強調色", "settings.custom.hexAria": "{label}的 HEX 顏色值", "settings.custom.pickerAria": "選擇{label}", "settings.custom.invalid": "請輸入有效的 HEX 顏色，例如 #526B83", "settings.custom.reset": "還原此配色的預設值", "settings.language.title": "語言", "settings.language.label": "顯示語言", "settings.language.system": "跟隨系統", "settings.language.zhCN": "简体中文", "settings.language.zhTW": "繁體中文", "settings.language.en": "English", "settings.language.ja": "日本語", "settings.data.kicker": "資料與同步", "settings.data.title": "資料與同步", "settings.sync.title": "瀏覽器雲端同步", "settings.sync.hint": "透過瀏覽器帳號在裝置間同步來源名單", "settings.sync.status.off": "未開啟", "settings.sync.status.idle": "已開啟，等待同步", "settings.sync.status.ok": "已寫入瀏覽器同步儲存空間", "settings.sync.status.error": "同步失敗：{reason}", "settings.sync.note": "只同步來源名單，資料寫入瀏覽器內建的同步儲存空間；需要瀏覽器已登入帳號並開啟同步才會跨裝置生效。", "settings.sync.aria": "啟用瀏覽器雲端同步", "settings.import.title": "匯入來源名單", "settings.import.hint": "從 JSON 檔案匯入，可選擇合併或取代", "settings.import.button": "選擇檔案", "settings.import.dialogTitle": "要如何匯入這份名單？", "settings.import.dialogBody": "檔案包含 {total} 個來源，其中 {duplicate} 個已在目前名單中。合併會保留現有名單，取代會捨棄目前名單。", "settings.import.merge": "合併匯入", "settings.import.replace": "取代匯入", "settings.import.doneMerge": "已合併：新增 {added} 個，更新 {updated} 個", "settings.import.doneReplace": "已取代為 {count} 個來源", "settings.export.title": "匯出來源名單", "settings.export.hint": "匯出為可讀 JSON，可用於備份或在其他裝置匯入", "settings.export.button": "匯出 JSON", "settings.export.done": "已匯出 {count} 個來源", "settings.export.failed": "匯出失敗，請重試", "settings.reset.kicker": "資料還原", "settings.reset.title": "重設", "settings.reset.action": "重設", "settings.reset.appearance": "還原預設外觀", "settings.reset.appearanceHint": "重設主題模式、主題色和語言", "settings.reset.all": "還原所有設定", "settings.reset.allHint": "重設所有選項，包括來源名單", "settings.reset.appearanceTitle": "還原預設外觀？", "settings.reset.appearanceBody": "主題模式、主題色和語言將還原為預設；來源名單不受影響。", "settings.reset.allTitle": "還原所有設定？", "settings.reset.allBody": "所有選項將還原為預設，來源名單會重設為 6 個預設網站，自訂名稱一併清除。此操作無法復原。", "settings.reset.doneAppearance": "已還原預設外觀", "settings.reset.doneAll": "已還原所有設定", "settings.about.kicker": "關於", "settings.about.title": "關於 OpenTabPilot", "settings.about.hint": "版本資訊、專案資料與授權", "settings.about.aria": "開啟關於 OpenTabPilot 頁面", "dialog.removeTitle": "移除這個來源？", "dialog.removeBody": "移除後，「{domain}」的連結將不再被強制在新分頁開啟。", "dialog.removeCurrentTitle": "移除目前網頁？", "dialog.removeCurrentBody": "「{domain}」將不再受 OpenTabPilot 控制。", "toast.saved": "設定已儲存", "toast.saveFailed": "儲存失敗，請檢查儲存空間權限", "toast.added": "已新增至來源名單", "toast.removed": "已從來源名單移除", "toast.duplicate": "這個網域已經在來源名單中", "toast.invalid": "請輸入有效網域，例如 example.com", "toast.enabled": "已啟用連結控制", "toast.disabled": "已暫停連結控制", "toast.theme": "主題已更新", "toast.language": "語言已更新", "toast.palette": "主題色已更新", "toast.loadFailed": "讀取設定失敗，目前顯示預設設定", "toast.fetchFailed": "無法自動取得網站名稱，已使用網域", "toast.syncOn": "瀏覽器雲端同步已開啟", "toast.syncOff": "瀏覽器雲端同步已關閉", "transfer.error.invalidJson": "檔案不是有效的 JSON", "transfer.error.wrongFormat": "這不是 OpenTabPilot 匯出的來源名單檔案", "transfer.error.unsupportedVersion": "檔案版本過新，目前版本無法讀取", "transfer.error.noSources": "檔案裡沒有可匯入的來源", "transfer.error.tooMany": "來源數量超過上限（最多 {count} 筆）", "transfer.error.readFailed": "讀取檔案失敗，請重試", "menu.open": "開啟設定面板", "menu.toggleEnabled": "切換啟用狀態", "menu.toggleGoogle": "切換 Google 搜尋結果控制", "menu.togglePaging": "切換 Google 翻頁開新分頁", "menu.addCurrent": "把目前網站加入來源名單", "about.intro": "跨平台的分頁行為控制器。瀏覽器擴充功能與油猴腳本使用同一套設計語言、品牌資產、設定結構與攔截規則。", "about.project.title": "專案資訊", "about.project.name": "專案名稱", "about.project.author": "作者", "about.project.repo": "GitHub 儲存庫", "about.project.version": "目前版本", "about.project.platform": "執行平台", "about.project.channel": "發行管道", "about.project.build": "建置識別", "about.platform.browser": "瀏覽器擴充功能 · Chromium MV3", "about.platform.userscript": "油猴腳本 · Userscript", "about.release.title": "版本資訊", "about.release.date": "更新日期", "about.release.notes": "本版更新", "about.release.highlights": "重要功能變更", "about.release.known": "已知問題", "about.license.title": "版權與授權", "about.license.copyright": "版權", "about.license.name": "授權條款", "about.license.deps": "第三方相依元件", "about.license.none": "未指定（待補充）", "about.license.depsNone": "無第三方執行期相依", "about.licenseNote": "儲存庫尚未加入 LICENSE 檔案，因此授權狀態如實標示為待補充。", "about.openRepo": "開啟 GitHub 儲存庫", "settings.logs.title": "執行日誌", "settings.logs.hint": "匯出最近的操作與診斷記錄，便於排查問題", "settings.logs.button": "匯出日誌", "settings.logs.done": "已匯出 {count} 筆日誌", "settings.logs.failed": "日誌匯出失敗"}, "en-US": {"app.name": "OpenTabPilot", "app.tagline": "Tab behaviour controller", "app.taglineAbout": "Cross-platform tab behaviour controller", "app.intro": "OpenTabPilot forces links into a new foreground tab whenever the source site is on your source list, with dedicated handling for Google Search, X / Twitter, YouTube and Gemini. The extension and the userscript share one config, one rule engine and one visual language.", "app.openPanel": "Open OpenTabPilot settings", "nav.back": "Back", "nav.settings": "Settings", "nav.about": "About", "common.add": "Add", "common.remove": "Remove", "common.rename": "Rename", "common.reset": "Reset", "common.cancel": "Cancel", "common.confirm": "Confirm", "common.close": "Close", "common.none": "None", "common.expand": "Expand", "common.collapse": "Collapse", "status.on": "Protection on", "status.off": "Protection paused", "main.global.kicker": "Global control", "main.global.on": "On", "main.global.off": "Off", "main.global.hintOn": "Source list rules are active", "main.global.hintOff": "Source list rules are paused", "main.global.switchAria": "Enable OpenTabPilot", "main.behavior.kicker": "Smart rules", "main.behavior.title": "Site behaviour", "main.behavior.google.title": "Google search results", "main.behavior.google.hint": "Only affects Google result pages and redirect links", "main.behavior.google.aria": "Control Google search results", "main.behavior.paging.title": "Google pagination in new tab", "main.behavior.paging.hint": "When off, pagination stays in this tab", "main.behavior.paging.aria": "Open Google pagination in a new tab", "main.sources.kicker": "Custom rules", "main.sources.title": "Source list", "main.sources.count": "{count} sites", "main.sources.hint": "Links on sites in this list are forced into a new tab.", "main.sources.empty": "The source list is empty. Add a source site and its links will be handled.", "main.sources.currentLabel": "Current page", "main.sources.addCurrent": "Add current page", "main.sources.removeCurrent": "Remove current page", "main.sources.alreadyListed": "Already listed", "main.sources.notListed": "Not listed", "main.sources.searchAria": "Search the source list", "main.sources.searchPlaceholder": "Search name, domain or URL", "main.sources.noMatch": "No source matches “{query}”", "main.sources.expandAria": "Expand the source list", "main.sources.collapseAria": "Collapse the source list", "main.sources.renameAria": "Rename {domain}", "main.sources.removeAria": "Remove {domain} from the source list", "main.sources.matchesSubdomains": "Also matches all subdomains", "main.sources.matchesWildcard": "Matches this domain and its subdomains", "main.footer.about": "About", "settings.title": "Settings", "settings.appearance.kicker": "Appearance", "settings.appearance.title": "Appearance", "settings.theme.label": "Theme mode", "settings.theme.system": "Follow system", "settings.theme.light": "Light", "settings.theme.dark": "Dark", "settings.palette.label": "Accent colour", "settings.palette.appliedAria": "Use palette: {name}", "settings.palette.default": "Morning Mist", "settings.palette.ocean": "Deep Ocean", "settings.palette.forest": "Pine Forest", "settings.palette.amber": "Amber", "settings.palette.rose": "Dusty Rose", "settings.palette.violet": "Twilight Violet", "settings.palette.custom": "Custom", "settings.custom.title": "Custom colours", "settings.custom.primary": "Primary", "settings.custom.secondary": "Secondary", "settings.custom.tertiary": "Tertiary", "settings.custom.quaternary": "Accent", "settings.custom.hexAria": "HEX value for {label}", "settings.custom.pickerAria": "Pick {label}", "settings.custom.invalid": "Enter a valid HEX colour, e.g. #526B83", "settings.custom.reset": "Restore this palette’s defaults", "settings.language.title": "Language", "settings.language.label": "Display language", "settings.language.system": "Follow system", "settings.language.zhCN": "简体中文", "settings.language.zhTW": "繁體中文", "settings.language.en": "English", "settings.language.ja": "日本語", "settings.data.kicker": "Data & sync", "settings.data.title": "Data & sync", "settings.sync.title": "Browser cloud sync", "settings.sync.hint": "Sync the source list across devices through your browser account", "settings.sync.status.off": "Off", "settings.sync.status.idle": "On, waiting to sync", "settings.sync.status.ok": "Written to browser sync storage", "settings.sync.status.error": "Sync failed: {reason}", "settings.sync.note": "Only the source list is synced, into the browser’s own sync storage. It reaches other devices when the browser is signed in with sync enabled.", "settings.sync.aria": "Enable browser cloud sync", "settings.import.title": "Import source list", "settings.import.hint": "Import from a JSON file, merging or replacing", "settings.import.button": "Choose file", "settings.import.dialogTitle": "How should this list be imported?", "settings.import.dialogBody": "The file has {total} sources, {duplicate} of which are already in your list. Merge keeps your current list; replace discards it.", "settings.import.merge": "Merge", "settings.import.replace": "Replace", "settings.import.doneMerge": "Merged: {added} added, {updated} updated", "settings.import.doneReplace": "Replaced with {count} sources", "settings.export.title": "Export source list", "settings.export.hint": "Export readable JSON for backup or import on another device", "settings.export.button": "Export JSON", "settings.export.done": "Exported {count} sources", "settings.export.failed": "Export failed, please try again", "settings.reset.kicker": "Recovery", "settings.reset.title": "Reset", "settings.reset.action": "Reset", "settings.reset.appearance": "Reset appearance", "settings.reset.appearanceHint": "Reset theme mode, accent colours and language", "settings.reset.all": "Reset all settings", "settings.reset.allHint": "Reset every option, including the source list", "settings.reset.appearanceTitle": "Reset appearance?", "settings.reset.appearanceBody": "Theme mode, accent colours and language return to defaults; the source list is untouched.", "settings.reset.allTitle": "Reset all settings?", "settings.reset.allBody": "Every option returns to defaults, the source list is reset to the six default sites and custom names are cleared. This cannot be undone.", "settings.reset.doneAppearance": "Appearance reset", "settings.reset.doneAll": "All settings reset", "settings.about.kicker": "About", "settings.about.title": "About OpenTabPilot", "settings.about.hint": "Version, project facts and licensing", "settings.about.aria": "Open the About OpenTabPilot page", "dialog.removeTitle": "Remove this source?", "dialog.removeBody": "After removal, links on “{domain}” will no longer be forced into a new tab.", "dialog.removeCurrentTitle": "Remove the current page?", "dialog.removeCurrentBody": "“{domain}” will no longer be controlled by OpenTabPilot.", "toast.saved": "Settings saved", "toast.saveFailed": "Could not save settings — check storage permission", "toast.added": "Added to the source list", "toast.removed": "Removed from the source list", "toast.duplicate": "This domain is already on the source list", "toast.invalid": "Enter a valid domain, e.g. example.com", "toast.enabled": "Link control enabled", "toast.disabled": "Link control paused", "toast.theme": "Theme updated", "toast.language": "Language updated", "toast.palette": "Accent colour updated", "toast.loadFailed": "Could not read settings — showing defaults", "toast.fetchFailed": "Could not fetch the site title, using the domain", "toast.syncOn": "Browser cloud sync turned on", "toast.syncOff": "Browser cloud sync turned off", "transfer.error.invalidJson": "The file is not valid JSON", "transfer.error.wrongFormat": "This is not an OpenTabPilot source-list export", "transfer.error.unsupportedVersion": "The file version is newer than this build can read", "transfer.error.noSources": "The file has no importable sources", "transfer.error.tooMany": "Too many sources (limit {count})", "transfer.error.readFailed": "Could not read the file, please try again", "menu.open": "Open settings panel", "menu.toggleEnabled": "Toggle enabled state", "menu.toggleGoogle": "Toggle Google search control", "menu.togglePaging": "Toggle Google pagination in new tab", "menu.addCurrent": "Add current site to the source list", "about.intro": "A cross-platform tab behaviour controller. The extension and the userscript share the same design language, brand assets, config schema and interception rules.", "about.project.title": "Project", "about.project.name": "Name", "about.project.author": "Author", "about.project.repo": "GitHub repository", "about.project.version": "Version", "about.project.platform": "Platform", "about.project.channel": "Channel", "about.project.build": "Build", "about.platform.browser": "Browser extension · Chromium MV3", "about.platform.userscript": "Userscript", "about.release.title": "Release", "about.release.date": "Released", "about.release.notes": "What changed", "about.release.highlights": "Highlights", "about.release.known": "Known issues", "about.license.title": "Copyright & license", "about.license.copyright": "Copyright", "about.license.name": "License", "about.license.deps": "Third-party dependencies", "about.license.none": "Not specified (pending)", "about.license.depsNone": "No third-party runtime dependencies", "about.licenseNote": "The repository has no LICENSE file yet, so the license is reported as pending rather than invented.", "about.openRepo": "Open GitHub repository", "settings.logs.title": "Activity log", "settings.logs.hint": "Export recent actions and diagnostics for troubleshooting", "settings.logs.button": "Export log", "settings.logs.done": "Exported {count} log entries", "settings.logs.failed": "Log export failed"}, "ja": {"app.name": "OpenTabPilot", "app.tagline": "タブ動作コントローラー", "app.taglineAbout": "クロスプラットフォームのタブ動作コントローラー", "app.intro": "OpenTabPilot は、閲覧中のサイトがソースリストに入っているとき、リンクを新しい前面タブで開くよう強制します。Google 検索、X / Twitter、YouTube、Gemini には専用の調整があります。ブラウザ拡張機能とユーザースクリプトは、設定・ルール・見た目の設計を共有しています。", "app.openPanel": "OpenTabPilot の設定パネルを開く", "nav.back": "戻る", "nav.settings": "設定", "nav.about": "このアプリについて", "common.add": "追加", "common.remove": "削除", "common.rename": "名前を変更", "common.reset": "初期化", "common.cancel": "キャンセル", "common.confirm": "OK", "common.close": "閉じる", "common.none": "なし", "common.expand": "展開", "common.collapse": "折りたたむ", "status.on": "保護はオン", "status.off": "保護は一時停止中", "main.global.kicker": "全体コントロール", "main.global.on": "オン", "main.global.off": "オフ", "main.global.hintOn": "ソースリストのルールが有効です", "main.global.hintOff": "ソースリストのルールは停止中です", "main.global.switchAria": "OpenTabPilot を有効にする", "main.behavior.kicker": "スマートルール", "main.behavior.title": "サイト別の動作", "main.behavior.google.title": "Google 検索結果", "main.behavior.google.hint": "Google の検索結果ページとリダイレクトリンクだけに適用されます", "main.behavior.google.aria": "Google 検索結果の制御", "main.behavior.paging.title": "Google のページ送りを新しいタブで開く", "main.behavior.paging.hint": "オフのときは現在のタブのままページ送りします", "main.behavior.paging.aria": "Google のページ送りを新しいタブで開く", "main.sources.kicker": "カスタムルール", "main.sources.title": "ソースリスト", "main.sources.count": "{count} 件のサイト", "main.sources.hint": "このリストにあるサイトのリンクは、新しいタブで開くようになります。", "main.sources.empty": "ソースリストは空です。サイトを追加すると、そのサイトのリンクが対象になります。", "main.sources.currentLabel": "現在のページ", "main.sources.addCurrent": "現在のページを追加", "main.sources.removeCurrent": "現在のページを削除", "main.sources.alreadyListed": "リストに登録済み", "main.sources.notListed": "未登録", "main.sources.searchAria": "ソースリストを検索", "main.sources.searchPlaceholder": "名前・ドメイン・URL で検索", "main.sources.noMatch": "「{query}」に一致するソースはありません", "main.sources.expandAria": "ソースリストを展開", "main.sources.collapseAria": "ソースリストを折りたたむ", "main.sources.renameAria": "{domain} の名前を変更", "main.sources.removeAria": "{domain} をソースリストから削除", "main.sources.matchesSubdomains": "すべてのサブドメインにも一致", "main.sources.matchesWildcard": "このドメインとサブドメインに一致", "main.footer.about": "このアプリについて", "settings.title": "設定", "settings.appearance.kicker": "外観", "settings.appearance.title": "外観", "settings.theme.label": "テーマモード", "settings.theme.system": "システムに合わせる", "settings.theme.light": "ライト", "settings.theme.dark": "ダーク", "settings.palette.label": "テーマカラー", "settings.palette.appliedAria": "カラーパレットを使用：{name}", "settings.palette.default": "モーニングミスト", "settings.palette.ocean": "ディープオーシャン", "settings.palette.forest": "パインフォレスト", "settings.palette.amber": "アンバー", "settings.palette.rose": "ダスティローズ", "settings.palette.violet": "トワイライトバイオレット", "settings.palette.custom": "カスタム", "settings.custom.title": "カスタムカラー", "settings.custom.primary": "メインカラー", "settings.custom.secondary": "サブカラー", "settings.custom.tertiary": "第 3 カラー", "settings.custom.quaternary": "アクセント", "settings.custom.hexAria": "{label}の HEX 値", "settings.custom.pickerAria": "{label}を選択", "settings.custom.invalid": "有効な HEX カラーを入力してください（例：#526B83）", "settings.custom.reset": "このパレットの初期値に戻す", "settings.language.title": "言語", "settings.language.label": "表示言語", "settings.language.system": "システムに合わせる", "settings.language.zhCN": "简体中文", "settings.language.zhTW": "繁體中文", "settings.language.en": "English", "settings.language.ja": "日本語", "settings.data.kicker": "データと同期", "settings.data.title": "データと同期", "settings.sync.title": "ブラウザのクラウド同期", "settings.sync.hint": "ブラウザのアカウントでソースリストを端末間で同期します", "settings.sync.status.off": "オフ", "settings.sync.status.idle": "オン（同期待ち）", "settings.sync.status.ok": "ブラウザの同期ストレージに書き込みました", "settings.sync.status.error": "同期に失敗しました：{reason}", "settings.sync.note": "同期するのはソースリストだけで、保存先はブラウザ標準の同期ストレージです。端末間で反映されるには、ブラウザにログインして同期が有効になっている必要があります。", "settings.sync.aria": "ブラウザのクラウド同期を有効にする", "settings.import.title": "ソースリストをインポート", "settings.import.hint": "JSON ファイルから読み込み、マージまたは置き換えを選べます", "settings.import.button": "ファイルを選択", "settings.import.dialogTitle": "このリストをどう取り込みますか？", "settings.import.dialogBody": "ファイルには {total} 件のソースがあり、うち {duplicate} 件は現在のリストにあります。マージは現在のリストを残し、置き換えは現在のリストを破棄します。", "settings.import.merge": "マージしてインポート", "settings.import.replace": "置き換えてインポート", "settings.import.doneMerge": "マージしました：追加 {added} 件、更新 {updated} 件", "settings.import.doneReplace": "{count} 件のソースに置き換えました", "settings.export.title": "ソースリストをエクスポート", "settings.export.hint": "バックアップや別端末での読み込み用に、読みやすい JSON で書き出します", "settings.export.button": "JSON を書き出す", "settings.export.done": "{count} 件のソースを書き出しました", "settings.export.failed": "書き出しに失敗しました。もう一度お試しください", "settings.reset.kicker": "データの復元", "settings.reset.title": "初期化", "settings.reset.action": "初期化", "settings.reset.appearance": "外観を初期設定に戻す", "settings.reset.appearanceHint": "テーマモード、テーマカラー、言語を初期値に戻します", "settings.reset.all": "すべての設定を初期化", "settings.reset.allHint": "ソースリストを含むすべての項目を初期値に戻します", "settings.reset.appearanceTitle": "外観を初期設定に戻しますか？", "settings.reset.appearanceBody": "テーマモード、テーマカラー、言語が初期値に戻ります。ソースリストはそのままです。", "settings.reset.allTitle": "すべての設定を初期化しますか？", "settings.reset.allBody": "すべての項目が初期値に戻り、ソースリストは既定の 6 サイトに戻り、カスタム名も消去されます。この操作は取り消せません。", "settings.reset.doneAppearance": "外観を初期設定に戻しました", "settings.reset.doneAll": "すべての設定を初期化しました", "settings.about.kicker": "このアプリについて", "settings.about.title": "OpenTabPilot について", "settings.about.hint": "バージョン情報、プロジェクト情報、ライセンス", "settings.about.aria": "OpenTabPilot についてのページを開く", "dialog.removeTitle": "このソースを削除しますか？", "dialog.removeBody": "削除すると、「{domain}」のリンクは新しいタブで開かれなくなります。", "dialog.removeCurrentTitle": "現在のページを削除しますか？", "dialog.removeCurrentBody": "「{domain}」は OpenTabPilot の制御対象から外れます。", "toast.saved": "設定を保存しました", "toast.saveFailed": "保存できませんでした。ストレージの権限を確認してください", "toast.added": "ソースリストに追加しました", "toast.removed": "ソースリストから削除しました", "toast.duplicate": "このドメインはすでにソースリストにあります", "toast.invalid": "有効なドメインを入力してください（例：example.com）", "toast.enabled": "リンク制御を有効にしました", "toast.disabled": "リンク制御を一時停止しました", "toast.theme": "テーマを更新しました", "toast.language": "言語を更新しました", "toast.palette": "テーマカラーを更新しました", "toast.loadFailed": "設定を読み込めませんでした。既定値を表示しています", "toast.fetchFailed": "サイト名を取得できなかったため、ドメイン名を使用します", "toast.syncOn": "ブラウザのクラウド同期をオンにしました", "toast.syncOff": "ブラウザのクラウド同期をオフにしました", "transfer.error.invalidJson": "ファイルが有効な JSON ではありません", "transfer.error.wrongFormat": "OpenTabPilot が書き出したソースリストのファイルではありません", "transfer.error.unsupportedVersion": "ファイルのバージョンが新しすぎるため読み込めません", "transfer.error.noSources": "読み込めるソースがファイルにありません", "transfer.error.tooMany": "ソースが多すぎます（上限 {count} 件）", "transfer.error.readFailed": "ファイルを読み込めませんでした。もう一度お試しください", "menu.open": "設定パネルを開く", "menu.toggleEnabled": "有効状態を切り替える", "menu.toggleGoogle": "Google 検索結果の制御を切り替える", "menu.togglePaging": "Google のページ送りを新しいタブで開くかを切り替える", "menu.addCurrent": "現在のサイトをソースリストに追加", "about.intro": "クロスプラットフォームのタブ動作コントローラー。ブラウザ拡張機能とユーザースクリプトは、同じデザイン言語、ブランド資産、設定構造、ブロック判定ルールを共有しています。", "about.project.title": "プロジェクト情報", "about.project.name": "プロジェクト名", "about.project.author": "作者", "about.project.repo": "GitHub リポジトリ", "about.project.version": "現在のバージョン", "about.project.platform": "動作プラットフォーム", "about.project.channel": "リリースチャネル", "about.project.build": "ビルド識別子", "about.platform.browser": "ブラウザ拡張機能 · Chromium MV3", "about.platform.userscript": "ユーザースクリプト · Userscript", "about.release.title": "バージョン情報", "about.release.date": "更新日", "about.release.notes": "今回の変更", "about.release.highlights": "主な変更点", "about.release.known": "既知の問題", "about.license.title": "著作権とライセンス", "about.license.copyright": "著作権", "about.license.name": "ライセンス", "about.license.deps": "サードパーティ依存", "about.license.none": "未指定（後日記載）", "about.license.depsNone": "実行時のサードパーティ依存はありません", "about.licenseNote": "リポジトリにはまだ LICENSE ファイルがないため、ライセンスは推測せず「未指定」として表示しています。", "about.openRepo": "GitHub リポジトリを開く", "settings.logs.title": "実行ログ", "settings.logs.hint": "最近の操作と診断記録を書き出して問題を調査します", "settings.logs.button": "ログを書き出す", "settings.logs.done": "{count} 件のログを書き出しました", "settings.logs.failed": "ログの書き出しに失敗しました"}};
  const OTP_META = {"name": "OpenTabPilot", "author": "BadFile", "repo": "https://github.com/BadFileSama/open-tabpilot", "license": null, "copyright": "© BadFile", "copyrightYear": null, "buildDate": "2026-12-26", "dependencies": [], "platforms": {"browser": {"version": "1.1.1", "build": "1.1.1-20261226", "channel": "stable"}, "userscript": {"version": "1.1.2", "build": "1.1.2-20261226", "channel": "stable"}}, "release": {"date": "2026-12-26", "notes": {"zh-CN": ["主界面重构：全局控制卡片成为唯一视觉主体，大尺寸开关配明确的开启/关闭状态。", "新增独立设置页（左上角齿轮进入）：外观、语言、数据与同步、恢复默认、关于。", "新增三色主体配色：6 套预设三色 + 自定义三色（实时预览、HEX 校验、恢复默认值）。", "新增「跟随 Chrome 浏览器颜色」选项；浏览器未提供主题颜色接口时明确禁用并说明原因。", "来源名单支持折叠/展开、搜索（名称/域名/网址）、内层独立滚动，数量徽标居中显示。", "「添加当前网页 / 移除当前网页」移至来源名单顶部；界面名称统一为「来源名单」。", "浏览器扩展版新增基于 chrome.storage.sync 的云同步（分块存储、合并策略、失败不清空本地）；油猴版不提供也不伪造。", "新增来源名单 JSON 导入/导出，支持合并或替换，兼容旧的纯数组格式。", "恢复默认拆分为「外观」与「全部设置」，均需二次确认。", "新增繁体中文与日本語，共支持四种语言。"], "en-US": ["Main view rebuilt: the global control card is now the single visual focus, with a large switch and explicit on/off states.", "Added a dedicated settings page (gear icon, top-left): appearance, language, data & sync, reset, about.", "Added three-colour accent palettes: six presets plus custom three-colour editing with live preview, HEX validation and reset.", "Added a \"Follow Chrome browser colours\" option; it is disabled with an explanation when the browser exposes no theme-colour API.", "The source list collapses/expands, has live search (name, domain, URL) and its own bounded inner scroll; the count badge is centred.", "Add/remove current page moved to the top of the source list area; UI wording unified as \"Source list\".", "Browser edition adds chrome.storage.sync cloud sync (chunked storage, merge rules, failures never clear local data); the userscript does not fake it.", "Added JSON import/export for the source list with merge or replace, compatible with the old plain-array format.", "Reset is split into appearance and all settings, both behind a confirmation dialog.", "Added Traditional Chinese and Japanese — four languages in total."]}, "highlights": {"zh-CN": ["新增共享 UI 应用层 src/ui/app.js：扩展与油猴渲染同一套主界面、设置页与关于页。", "新增 src/core/theme.js：由一组三色生成完整的 MD3 浅色/深色调色 Token。", "新增 src/core/transfer.js（导入导出与合并规则）与 src/core/sync.js（浏览器同步分块读写）。", "配置结构升级为 configVersion 2，旧配置自动迁移，旧字段与 fnt_* 键继续兼容。"], "en-US": ["New shared UI layer src/ui/app.js renders the same main view, settings page and about page on both platforms.", "New src/core/theme.js derives the full MD3 light/dark token set from a three-colour palette.", "New src/core/transfer.js (import/export and merge rules) and src/core/sync.js (chunked browser sync).", "Config schema is now configVersion 2 with automatic migration; legacy fields and fnt_* keys keep working."]}, "known": {"zh-CN": ["「跟随 Chrome 浏览器颜色」在 Chrome 不可用：Chrome 未向扩展开放主题颜色接口（仅 Firefox 系提供 browser.theme.getCurrent），该开关在 Chrome 内禁用并显示说明。", "本轮未执行真实浏览器 / 油猴环境的人工回归，验证范围为静态检查、单元测试与无头 Chromium 渲染。", "仓库尚未声明 LICENSE，信息页如实显示为「待补充」。"], "en-US": ["\"Follow Chrome browser colours\" is unavailable in Chrome: Chrome exposes no theme-colour API to extensions (only Firefox-family browsers provide browser.theme.getCurrent), so the switch stays disabled there with a note.", "No manual regression run in a real browser or userscript manager was performed this round; verification is limited to static checks, unit tests and headless Chromium rendering.", "The repository declares no LICENSE yet; the About page states this honestly."]}}};
  const OTP_LOGO_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\" width=\"128\" height=\"128\" fill=\"none\">\n  <title>OpenTabPilot</title>\n  <desc>Flat browser-window mark with an outward navigation arrow.</desc>\n  <!-- Brand tile -->\n  <rect x=\"4\" y=\"4\" width=\"120\" height=\"120\" rx=\"29\" fill=\"#6750A4\"/>\n\n  <!-- Browser window -->\n  <rect x=\"20\" y=\"27\" width=\"88\" height=\"76\" rx=\"12\" fill=\"#FFFFFF\"/>\n  <path d=\"M20 40.5C20 33.044 26.044 27 33.5 27h61C101.956 27 108 33.044 108 40.5V47H20v-6.5Z\" fill=\"#EADDFF\"/>\n  <circle cx=\"33\" cy=\"37\" r=\"3.5\" fill=\"#6750A4\"/>\n  <circle cx=\"45\" cy=\"37\" r=\"3.5\" fill=\"#6750A4\" opacity=\".72\"/>\n  <circle cx=\"57\" cy=\"37\" r=\"3.5\" fill=\"#6750A4\" opacity=\".48\"/>\n\n  <!-- New-tab / navigation arrow -->\n  <path d=\"M48 83.5 83.5 48\" stroke=\"#6750A4\" stroke-width=\"10\" stroke-linecap=\"round\"/>\n  <path d=\"M64 48h19.5v19.5\" stroke=\"#6750A4\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n  <path d=\"M48 83.5h18\" stroke=\"#6750A4\" stroke-width=\"10\" stroke-linecap=\"round\"/>\n  <path d=\"M48 83.5v-18\" stroke=\"#6750A4\" stroke-width=\"10\" stroke-linecap=\"round\"/>\n</svg>\n";
  const OTP_CHANNEL = "stable";

  /* ------------------------------------------------------------- styles */
  const OTP_MD3_CSS = "/* ==========================================================================\n   OpenTabPilot — Material Design 3 design system (shared by both platforms)\n   Scope: every selector lives under .otp so the same file can be injected as\n   an extension stylesheet or inlined into a Shadow DOM <style> element.\n   ========================================================================== */\n\n.otp {\n  /* --- primary ------------------------------------------------------- */\n  --md-primary: #6750a4;\n  --md-on-primary: #ffffff;\n  --md-primary-container: #eaddff;\n  --md-on-primary-container: #21005d;\n  --md-primary-fixed-dim: #d0bcff;\n\n  /* --- secondary ----------------------------------------------------- */\n  --md-secondary: #625b71;\n  --md-on-secondary: #ffffff;\n  --md-secondary-container: #e8def8;\n  --md-on-secondary-container: #1d192b;\n\n  /* --- tertiary ------------------------------------------------------ */\n  --md-tertiary: #7d5260;\n  --md-on-tertiary: #ffffff;\n  --md-tertiary-container: #ffd8e4;\n  --md-on-tertiary-container: #31111d;\n\n  /* --- error --------------------------------------------------------- */\n  --md-error: #b3261e;\n  --md-on-error: #ffffff;\n  --md-error-container: #f9dedc;\n  --md-on-error-container: #410e0b;\n\n  /* --- surfaces ------------------------------------------------------ */\n  --md-surface: #fef7ff;\n  --md-surface-dim: #ded8e1;\n  --md-surface-container-lowest: #ffffff;\n  --md-surface-container-low: #f7f2fa;\n  --md-surface-container: #f3edf7;\n  --md-surface-container-high: #ece6f0;\n  --md-surface-container-highest: #e6e0e9;\n  --md-on-surface: #1d1b20;\n  --md-on-surface-variant: #49454f;\n  --md-outline: #79747e;\n  --md-outline-variant: #cac4d0;\n  --md-inverse-surface: #322f35;\n  --md-inverse-on-surface: #f5eff7;\n  --md-inverse-primary: #d0bcff;\n  --md-scrim: #000000;\n\n  /* --- shape --------------------------------------------------------- */\n  --md-radius-xs: 4px;\n  --md-radius-sm: 8px;\n  --md-radius-md: 12px;\n  --md-radius-lg: 16px;\n  --md-radius-xl: 28px;\n  --md-radius-full: 999px;\n\n  /* --- elevation (MD3 tonal + shadow) -------------------------------- */\n  --md-elevation-1: 0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15);\n  --md-elevation-2: 0 1px 2px rgba(0, 0, 0, 0.3), 0 2px 6px 2px rgba(0, 0, 0, 0.15);\n  --md-elevation-3: 0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3);\n\n  /* --- motion -------------------------------------------------------- */\n  --md-ease: cubic-bezier(0.2, 0, 0, 1);\n  --md-dur: 200ms;\n\n  /* --- type ---------------------------------------------------------- */\n  --md-font: \"Roboto\", \"Google Sans\", -apple-system, \"Segoe UI\", \"PingFang SC\",\n    \"Hiragino Sans GB\", \"Microsoft YaHei\", system-ui, sans-serif;\n  --md-mono: \"Roboto Mono\", ui-monospace, \"SFMono-Regular\", Consolas, monospace;\n\n  color-scheme: light;\n  font-family: var(--md-font);\n  color: var(--md-on-surface);\n  background: var(--md-surface);\n}\n\n.otp.otp-dark {\n  --md-primary: #d0bcff;\n  --md-on-primary: #381e72;\n  --md-primary-container: #4f378b;\n  --md-on-primary-container: #eaddff;\n  --md-primary-fixed-dim: #d0bcff;\n\n  --md-secondary: #ccc2dc;\n  --md-on-secondary: #332d41;\n  --md-secondary-container: #4a4458;\n  --md-on-secondary-container: #e8def8;\n\n  --md-tertiary: #efb8c8;\n  --md-on-tertiary: #492532;\n  --md-tertiary-container: #633b48;\n  --md-on-tertiary-container: #ffd8e4;\n\n  --md-error: #f2b8b5;\n  --md-on-error: #601410;\n  --md-error-container: #8c1d18;\n  --md-on-error-container: #f9dedc;\n\n  --md-surface: #141218;\n  --md-surface-dim: #141218;\n  --md-surface-container-lowest: #0f0d13;\n  --md-surface-container-low: #1d1b20;\n  --md-surface-container: #211f26;\n  --md-surface-container-high: #2b2930;\n  --md-surface-container-highest: #36343b;\n  --md-on-surface: #e6e0e9;\n  --md-on-surface-variant: #cac4d0;\n  --md-outline: #938f99;\n  --md-outline-variant: #49454f;\n  --md-inverse-surface: #e6e0e9;\n  --md-inverse-on-surface: #322f35;\n  --md-inverse-primary: #6750a4;\n\n  color-scheme: dark;\n}\n\n/* --------------------------------------------------------------------------\n   Reset / base\n   -------------------------------------------------------------------------- */\n\n.otp,\n.otp *,\n.otp *::before,\n.otp *::after {\n  box-sizing: border-box;\n}\n\n.otp * {\n  margin: 0;\n  padding: 0;\n}\n\n.otp button,\n.otp input,\n.otp select,\n.otp textarea {\n  font: inherit;\n  color: inherit;\n}\n\n.otp :focus-visible {\n  outline: 2px solid var(--md-primary);\n  outline-offset: 2px;\n}\n\n.otp ::-webkit-scrollbar {\n  width: 8px;\n  height: 8px;\n}\n\n.otp ::-webkit-scrollbar-thumb {\n  background: var(--md-outline-variant);\n  border-radius: var(--md-radius-full);\n}\n\n.otp ::-webkit-scrollbar-track {\n  background: transparent;\n}\n\n/* --------------------------------------------------------------------------\n   Typography\n   -------------------------------------------------------------------------- */\n\n.otp .md-display-small {\n  font-size: 36px;\n  line-height: 44px;\n  font-weight: 400;\n  letter-spacing: 0;\n}\n\n.otp .md-headline-small {\n  font-size: 24px;\n  line-height: 32px;\n  font-weight: 400;\n  letter-spacing: 0;\n}\n\n.otp .md-title-large {\n  font-size: 22px;\n  line-height: 28px;\n  font-weight: 400;\n  letter-spacing: 0;\n}\n\n.otp .md-title-medium {\n  font-size: 16px;\n  line-height: 24px;\n  font-weight: 500;\n  letter-spacing: 0.15px;\n}\n\n.otp .md-title-small {\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 500;\n  letter-spacing: 0.1px;\n}\n\n.otp .md-body-large {\n  font-size: 16px;\n  line-height: 24px;\n  font-weight: 400;\n  letter-spacing: 0.5px;\n}\n\n.otp .md-body-medium {\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 400;\n  letter-spacing: 0.25px;\n}\n\n.otp .md-body-small {\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 400;\n  letter-spacing: 0.4px;\n}\n\n.otp .md-label-large {\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 500;\n  letter-spacing: 0.1px;\n}\n\n.otp .md-label-medium {\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 500;\n  letter-spacing: 0.5px;\n}\n\n.otp .md-label-small {\n  font-size: 11px;\n  line-height: 16px;\n  font-weight: 500;\n  letter-spacing: 0.5px;\n}\n\n.otp .md-supporting {\n  font-size: 12px;\n  line-height: 16px;\n  color: var(--md-on-surface-variant);\n  letter-spacing: 0.4px;\n}\n\n.otp .md-mono {\n  font-family: var(--md-mono);\n  font-variant-numeric: tabular-nums;\n}\n\n.otp .md-eyebrow {\n  font-size: 11px;\n  line-height: 16px;\n  font-weight: 600;\n  letter-spacing: 0.8px;\n  text-transform: uppercase;\n  color: var(--md-primary);\n}\n\n/* --------------------------------------------------------------------------\n   Top app bar + icon buttons\n   -------------------------------------------------------------------------- */\n\n.otp .md-top-app-bar {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 12px 16px;\n  min-height: 64px;\n  background: var(--md-surface-container);\n  border-bottom: 1px solid var(--md-outline-variant);\n}\n\n.otp .md-top-app-bar-title {\n  font-size: 22px;\n  line-height: 28px;\n  font-weight: 400;\n  letter-spacing: 0;\n  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.otp .md-icon-button {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  border: 0;\n  border-radius: var(--md-radius-full);\n  background: transparent;\n  color: var(--md-on-surface-variant);\n  cursor: pointer;\n  transition: background var(--md-dur) var(--md-ease), color var(--md-dur) var(--md-ease);\n}\n\n.otp .md-icon-button:hover {\n  background: color-mix(in srgb, var(--md-on-surface) 8%, transparent);\n  color: var(--md-on-surface);\n}\n\n.otp .md-icon-button:active {\n  background: color-mix(in srgb, var(--md-on-surface) 12%, transparent);\n}\n\n.otp .md-icon-button svg {\n  width: 22px;\n  height: 22px;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.8;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.otp .md-icon-label {\n  font-size: 11px;\n  line-height: 14px;\n}\n\n/* --------------------------------------------------------------------------\n   Cards / sections\n   -------------------------------------------------------------------------- */\n\n.otp .md-card {\n  background: var(--md-surface-container);\n  border-radius: var(--md-radius-lg);\n  padding: 4px 16px;\n}\n\n.otp .md-card-hero {\n  background: var(--md-primary-container);\n  color: var(--md-on-primary-container);\n  border-radius: var(--md-radius-lg);\n  padding: 16px;\n}\n\n.otp .md-card-hero .md-supporting {\n  color: color-mix(in srgb, var(--md-on-primary-container) 76%, transparent);\n}\n\n.otp .md-section {\n  padding: 0 16px;\n  margin-top: 20px;\n}\n\n.otp .md-section-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-bottom: 8px;\n}\n\n.otp .md-section-head h2 {\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 600;\n  letter-spacing: 0.1px;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .md-divider {\n  height: 1px;\n  background: var(--md-outline-variant);\n  border: 0;\n  margin: 0;\n}\n\n/* --------------------------------------------------------------------------\n   Rows\n   -------------------------------------------------------------------------- */\n\n.otp .md-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  min-height: 56px;\n  padding: 8px 0;\n}\n\n.otp .md-row-text {\n  min-width: 0;\n  flex: 1 1 auto;\n}\n\n.otp .md-row-title {\n  font-size: 15px;\n  line-height: 20px;\n  font-weight: 500;\n  letter-spacing: 0.1px;\n  color: var(--md-on-surface);\n}\n\n.otp .md-row-hint {\n  display: block;\n  margin-top: 2px;\n  font-size: 12px;\n  line-height: 16px;\n  letter-spacing: 0.3px;\n  color: var(--md-on-surface-variant);\n}\n\n/* --------------------------------------------------------------------------\n   Switch (MD3)\n   -------------------------------------------------------------------------- */\n\n.otp .md-switch {\n  position: relative;\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  width: 52px;\n  height: 32px;\n  cursor: pointer;\n}\n\n.otp .md-switch input {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  margin: 0;\n  opacity: 0;\n  cursor: pointer;\n}\n\n.otp .md-switch-track {\n  position: absolute;\n  inset: 0;\n  border-radius: var(--md-radius-full);\n  border: 2px solid var(--md-outline);\n  background: var(--md-surface-container-highest);\n  transition: background var(--md-dur) var(--md-ease), border-color var(--md-dur) var(--md-ease);\n}\n\n.otp .md-switch-thumb {\n  position: absolute;\n  top: 50%;\n  left: 6px;\n  width: 16px;\n  height: 16px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-outline);\n  transform: translateY(-50%);\n  transition: width var(--md-dur) var(--md-ease), height var(--md-dur) var(--md-ease),\n    left var(--md-dur) var(--md-ease), background var(--md-dur) var(--md-ease);\n}\n\n.otp .md-switch input:checked ~ .md-switch-track {\n  background: var(--md-primary);\n  border-color: var(--md-primary);\n}\n\n.otp .md-switch input:checked ~ .md-switch-thumb {\n  left: 22px;\n  width: 24px;\n  height: 24px;\n  background: var(--md-on-primary);\n}\n\n.otp .md-switch input:disabled ~ .md-switch-track {\n  opacity: 0.38;\n}\n\n.otp .md-switch input:disabled ~ .md-switch-thumb {\n  opacity: 0.5;\n}\n\n.otp .md-switch input:focus-visible ~ .md-switch-track {\n  outline: 2px solid var(--md-primary);\n  outline-offset: 2px;\n}\n\n/* --------------------------------------------------------------------------\n   Buttons\n   -------------------------------------------------------------------------- */\n\n.otp .md-button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  min-height: 40px;\n  padding: 0 20px;\n  border: 0;\n  border-radius: var(--md-radius-full);\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 500;\n  letter-spacing: 0.1px;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background var(--md-dur) var(--md-ease), box-shadow var(--md-dur) var(--md-ease),\n    opacity var(--md-dur) var(--md-ease);\n}\n\n.otp .md-button svg {\n  width: 18px;\n  height: 18px;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 2;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.otp .md-button-filled {\n  background: var(--md-primary);\n  color: var(--md-on-primary);\n}\n\n.otp .md-button-filled:hover {\n  box-shadow: var(--md-elevation-1);\n  background: color-mix(in srgb, var(--md-primary) 92%, var(--md-on-primary));\n}\n\n.otp .md-button-tonal {\n  background: var(--md-secondary-container);\n  color: var(--md-on-secondary-container);\n}\n\n.otp .md-button-tonal:hover {\n  box-shadow: var(--md-elevation-1);\n}\n\n.otp .md-button-outlined {\n  background: transparent;\n  color: var(--md-primary);\n  border: 1px solid var(--md-outline);\n}\n\n.otp .md-button-outlined:hover {\n  background: color-mix(in srgb, var(--md-primary) 8%, transparent);\n}\n\n.otp .md-button-text {\n  background: transparent;\n  color: var(--md-primary);\n  padding: 0 12px;\n}\n\n.otp .md-button-text:hover {\n  background: color-mix(in srgb, var(--md-primary) 8%, transparent);\n}\n\n.otp .md-button-danger {\n  background: transparent;\n  color: var(--md-error);\n  padding: 0 12px;\n}\n\n.otp .md-button-danger:hover {\n  background: color-mix(in srgb, var(--md-error) 8%, transparent);\n}\n\n.otp .md-button:disabled {\n  opacity: 0.38;\n  cursor: not-allowed;\n  box-shadow: none;\n}\n\n/* --------------------------------------------------------------------------\n   Outlined text field\n   -------------------------------------------------------------------------- */\n\n.otp .md-field {\n  position: relative;\n  display: block;\n  flex: 1 1 auto;\n  min-width: 0;\n}\n\n.otp .md-field input,\n.otp .md-field select {\n  width: 100%;\n  height: 52px;\n  padding: 0 16px;\n  border: 1px solid var(--md-outline);\n  border-radius: var(--md-radius-xs);\n  background: transparent;\n  color: var(--md-on-surface);\n  font-size: 15px;\n  line-height: 20px;\n  letter-spacing: 0.25px;\n  outline: none;\n  transition: border-color var(--md-dur) var(--md-ease);\n}\n\n.otp .md-field input::placeholder {\n  color: transparent;\n}\n\n.otp .md-field label {\n  position: absolute;\n  left: 12px;\n  top: 16px;\n  padding: 0 4px;\n  font-size: 15px;\n  line-height: 20px;\n  color: var(--md-on-surface-variant);\n  pointer-events: none;\n  background: var(--md-surface);\n  transition: transform var(--md-dur) var(--md-ease), color var(--md-dur) var(--md-ease),\n    font-size var(--md-dur) var(--md-ease);\n  transform-origin: left center;\n}\n\n.otp .md-field input:focus {\n  border-color: var(--md-primary);\n  border-width: 2px;\n  padding: 0 15px;\n}\n\n.otp .md-field input:focus ~ label,\n.otp .md-field input:not(:placeholder-shown) ~ label {\n  transform: translateY(-26px) scale(0.78);\n  color: var(--md-primary);\n}\n\n.otp .md-field input:not(:focus):not(:placeholder-shown) ~ label {\n  color: var(--md-on-surface-variant);\n}\n\n/* --------------------------------------------------------------------------\n   Outlined select\n   -------------------------------------------------------------------------- */\n\n.otp .md-select {\n  position: relative;\n  display: block;\n  flex: none;\n  width: 148px;\n  max-width: 48%;\n}\n\n.otp .md-select select {\n  width: 100%;\n  height: 48px;\n  padding: 0 40px 0 14px;\n  border: 1px solid var(--md-outline);\n  border-radius: var(--md-radius-xs);\n  background: transparent;\n  color: var(--md-on-surface);\n  font-size: 14px;\n  line-height: 20px;\n  appearance: none;\n  cursor: pointer;\n  outline: none;\n  text-overflow: ellipsis;\n}\n\n.otp .md-select select:focus {\n  border-color: var(--md-primary);\n  border-width: 2px;\n  padding-left: 13px;\n}\n\n.otp .md-select::after {\n  content: \"\";\n  position: absolute;\n  right: 14px;\n  top: 50%;\n  width: 8px;\n  height: 8px;\n  border-right: 2px solid var(--md-on-surface-variant);\n  border-bottom: 2px solid var(--md-on-surface-variant);\n  transform: translateY(-70%) rotate(45deg);\n  pointer-events: none;\n}\n\n.otp .md-select select option {\n  background: var(--md-surface-container-high);\n  color: var(--md-on-surface);\n}\n\n/* --------------------------------------------------------------------------\n   List items\n   -------------------------------------------------------------------------- */\n\n.otp .md-list-item {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 10px 8px;\n  border-radius: var(--md-radius-md);\n  transition: background var(--md-dur) var(--md-ease);\n}\n\n.otp .md-list-item:hover {\n  background: var(--md-surface-container-high);\n}\n\n.otp .md-list-item-icon {\n  flex: none;\n  width: 32px;\n  height: 32px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  border-radius: var(--md-radius-full);\n  background: var(--md-secondary-container);\n  color: var(--md-on-secondary-container);\n  font-size: 12px;\n  font-weight: 700;\n  letter-spacing: 0;\n  text-transform: uppercase;\n}\n\n.otp .md-list-item-body {\n  min-width: 0;\n  flex: 1 1 auto;\n}\n\n.otp .md-list-item-title {\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 500;\n  letter-spacing: 0.1px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.otp .md-list-item-subtitle {\n  font-size: 12px;\n  line-height: 16px;\n  color: var(--md-on-surface-variant);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.otp .md-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n/* --------------------------------------------------------------------------\n   Badges / chips / empty states\n   -------------------------------------------------------------------------- */\n\n.otp .md-badge {\n  display: inline-flex;\n  align-items: center;\n  height: 20px;\n  min-width: 20px;\n  padding: 0 6px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-secondary-container);\n  color: var(--md-on-secondary-container);\n  font-size: 11px;\n  font-weight: 600;\n  letter-spacing: 0.3px;\n}\n\n.otp .md-status {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 10px 0 8px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-surface-container-high);\n  color: var(--md-on-surface-variant);\n  font-size: 11px;\n  font-weight: 600;\n  letter-spacing: 0.4px;\n}\n\n.otp .md-status-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-outline);\n}\n\n.otp .md-status.is-on {\n  background: var(--md-primary-container);\n  color: var(--md-on-primary-container);\n}\n\n.otp .md-status.is-on .md-status-dot {\n  background: var(--md-primary);\n}\n\n.otp .md-empty {\n  padding: 20px 16px;\n  text-align: center;\n  border-radius: var(--md-radius-md);\n  border: 1px dashed var(--md-outline-variant);\n  color: var(--md-on-surface-variant);\n  font-size: 12px;\n  line-height: 18px;\n}\n\n/* --------------------------------------------------------------------------\n   Snackbar\n   -------------------------------------------------------------------------- */\n\n.otp-snackbar {\n  position: fixed;\n  left: 50%;\n  bottom: 16px;\n  z-index: 2147483000;\n  max-width: min(400px, calc(100vw - 32px));\n  padding: 14px 16px;\n  border-radius: var(--md-radius-xs);\n  background: var(--md-inverse-surface);\n  color: var(--md-inverse-on-surface);\n  font-size: 14px;\n  line-height: 20px;\n  letter-spacing: 0.2px;\n  box-shadow: var(--md-elevation-3);\n  transform: translate(-50%, 24px);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity var(--md-dur) var(--md-ease), transform var(--md-dur) var(--md-ease);\n}\n\n.otp-snackbar.is-open {\n  opacity: 1;\n  transform: translate(-50%, 0);\n}\n\n/* --------------------------------------------------------------------------\n   Dialog\n   -------------------------------------------------------------------------- */\n\n.otp-dialog-scrim {\n  position: fixed;\n  inset: 0;\n  z-index: 2147483100;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 24px;\n  background: color-mix(in srgb, var(--md-scrim) 40%, transparent);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity var(--md-dur) var(--md-ease);\n}\n\n.otp-dialog-scrim.is-open {\n  opacity: 1;\n  pointer-events: auto;\n}\n\n.otp-dialog {\n  width: min(344px, 100%);\n  padding: 24px;\n  border-radius: var(--md-radius-xl);\n  background: var(--md-surface-container-high);\n  color: var(--md-on-surface);\n  box-shadow: var(--md-elevation-3);\n  transform: scale(0.94);\n  transition: transform var(--md-dur) var(--md-ease);\n}\n\n.otp-dialog-scrim.is-open .otp-dialog {\n  transform: scale(1);\n}\n\n.otp-dialog-icon {\n  display: flex;\n  justify-content: center;\n  margin-bottom: 16px;\n  color: var(--md-secondary);\n}\n\n.otp-dialog-icon svg {\n  width: 24px;\n  height: 24px;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.8;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.otp-dialog-headline {\n  font-size: 24px;\n  line-height: 32px;\n  font-weight: 400;\n  text-align: center;\n}\n\n.otp-dialog-body {\n  margin-top: 16px;\n  font-size: 14px;\n  line-height: 20px;\n  color: var(--md-on-surface-variant);\n  text-align: center;\n}\n\n.otp-dialog-actions {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 24px;\n}\n\n/* --------------------------------------------------------------------------\n   Tooltip\n   -------------------------------------------------------------------------- */\n\n.otp [data-tip] {\n  position: relative;\n}\n\n.otp [data-tip]::after {\n  content: attr(data-tip);\n  position: absolute;\n  left: 50%;\n  bottom: calc(100% + 8px);\n  z-index: 20;\n  padding: 6px 10px;\n  border-radius: var(--md-radius-xs);\n  background: var(--md-inverse-surface);\n  color: var(--md-inverse-on-surface);\n  font-size: 11px;\n  line-height: 14px;\n  font-weight: 500;\n  letter-spacing: 0.2px;\n  white-space: nowrap;\n  transform: translate(-50%, 4px);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 120ms var(--md-ease), transform 120ms var(--md-ease);\n}\n\n.otp [data-tip]:hover::after,\n.otp [data-tip]:focus-visible::after {\n  opacity: 1;\n  transform: translate(-50%, 0);\n}\n\n/* --------------------------------------------------------------------------\n   Reduced motion\n   -------------------------------------------------------------------------- */\n\n@media (prefers-reduced-motion: reduce) {\n  .otp *,\n  .otp-snackbar,\n  .otp-dialog,\n  .otp-dialog-scrim {\n    transition: none !important;\n    animation: none !important;\n  }\n}\n";
  const OTP_ABOUT_CSS = "/* ==========================================================================\n   OpenTabPilot — About page (shared)\n   Used by the extension popup view and the userscript panel view.\n   ========================================================================== */\n\n.otp .otp-about {\n  /* No padding here on purpose: the popup uses .otp-about-scroll and the\n     userscript panel uses .otp-panel-about, and either would be overridden. */\n  display: block;\n}\n\n.otp .otp-about-hero {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  padding: 16px;\n  border-radius: var(--md-radius-lg);\n  background: var(--md-primary-container);\n  color: var(--md-on-primary-container);\n}\n\n.otp .otp-about-logo {\n  flex: none;\n  width: 56px;\n  height: 56px;\n  border-radius: var(--md-radius-md);\n  overflow: hidden;\n}\n\n.otp .otp-about-logo svg,\n.otp .otp-about-logo img {\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n\n.otp .otp-about-brand {\n  min-width: 0;\n}\n\n.otp .otp-about-name {\n  font-size: 22px;\n  line-height: 28px;\n  font-weight: 600;\n  letter-spacing: 0;\n}\n\n.otp .otp-about-tagline {\n  margin-top: 2px;\n  font-size: 12px;\n  line-height: 16px;\n  letter-spacing: 0.3px;\n  color: color-mix(in srgb, var(--md-on-primary-container) 78%, transparent);\n}\n\n.otp .otp-about-chips {\n  display: flex;\n  gap: 6px;\n  margin-top: 8px;\n  flex-wrap: wrap;\n}\n\n.otp .otp-about-chip {\n  display: inline-flex;\n  align-items: center;\n  height: 20px;\n  padding: 0 8px;\n  border-radius: var(--md-radius-full);\n  background: color-mix(in srgb, var(--md-on-primary-container) 16%, transparent);\n  font-size: 11px;\n  font-weight: 600;\n  letter-spacing: 0.4px;\n  font-variant-numeric: tabular-nums;\n}\n\n.otp .otp-about-chip-tonal {\n  background: color-mix(in srgb, var(--md-on-primary-container) 10%, transparent);\n  text-transform: capitalize;\n}\n\n.otp .otp-about-intro {\n  margin: 14px 0 2px;\n  font-size: 13px;\n  line-height: 20px;\n  letter-spacing: 0.2px;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-about-section {\n  margin-top: 18px;\n  padding-top: 14px;\n  border-top: 1px solid var(--md-outline-variant);\n}\n\n.otp .otp-about-section-title {\n  margin-bottom: 8px;\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 700;\n  letter-spacing: 0.8px;\n  text-transform: uppercase;\n  color: var(--md-primary);\n}\n\n.otp .otp-about-row {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 7px 0;\n  border-bottom: 1px solid color-mix(in srgb, var(--md-outline-variant) 55%, transparent);\n}\n\n.otp .otp-about-row:last-of-type {\n  border-bottom: 0;\n}\n\n.otp .otp-about-key {\n  flex: none;\n  font-size: 12px;\n  line-height: 18px;\n  letter-spacing: 0.3px;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-about-value {\n  min-width: 0;\n  text-align: right;\n  font-size: 13px;\n  line-height: 18px;\n  font-weight: 500;\n  letter-spacing: 0.1px;\n  overflow-wrap: anywhere;\n  font-variant-numeric: tabular-nums;\n}\n\n.otp .otp-about-link {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  color: var(--md-primary);\n  text-decoration: none;\n  border-bottom: 1px solid color-mix(in srgb, var(--md-primary) 40%, transparent);\n  padding-bottom: 1px;\n}\n\n.otp .otp-about-link:hover {\n  border-bottom-color: var(--md-primary);\n}\n\n.otp .otp-about-link-icon {\n  display: inline-flex;\n  width: 12px;\n  height: 12px;\n}\n\n.otp .otp-about-link-icon svg {\n  width: 12px;\n  height: 12px;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 2;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.otp .otp-about-block {\n  margin-top: 12px;\n}\n\n.otp .otp-about-block-title {\n  margin-bottom: 6px;\n  font-size: 13px;\n  line-height: 18px;\n  font-weight: 600;\n  letter-spacing: 0.1px;\n}\n\n.otp .otp-about-list {\n  list-style: none;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.otp .otp-about-list li {\n  position: relative;\n  padding-left: 14px;\n  font-size: 12px;\n  line-height: 18px;\n  letter-spacing: 0.2px;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-about-list li::before {\n  content: \"\";\n  position: absolute;\n  left: 3px;\n  top: 7px;\n  width: 4px;\n  height: 4px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-primary);\n}\n\n.otp .otp-about-note {\n  margin-top: 10px;\n  padding: 8px 10px;\n  border-radius: var(--md-radius-sm);\n  background: var(--md-surface-container-high);\n  font-size: 11px;\n  line-height: 16px;\n  letter-spacing: 0.2px;\n  color: var(--md-on-surface-variant);\n}\n";
  const OTP_APP_CSS = "/* ==========================================================================\n   OpenTabPilot — shared application layout & components (round 2)\n   Used by the extension popup and the userscript panel through OpenTabPilotApp.\n   Depends on design/md3.css tokens/components.\n   ========================================================================== */\n\n.otp .otp-app {\n  display: flex;\n  flex-direction: column;\n  flex: 1 1 auto;\n  min-height: 0;\n}\n\n.otp .otp-view {\n  display: flex;\n  flex-direction: column;\n  flex: 1 1 auto;\n  min-height: 0;\n  animation: otp-view-in 180ms var(--md-ease);\n}\n\n@keyframes otp-view-in {\n  from {\n    opacity: 0;\n    transform: translateX(6px);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n.otp .otp-scroll {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  padding-bottom: 8px;\n}\n\n/* ---------------------------------------------------------------- top bar */\n\n.otp .otp-topbar {\n  flex: none;\n  gap: 8px;\n  padding: 10px 10px 10px 12px;\n}\n\n.otp .otp-topbar-brand {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: 1 1 auto;\n  min-width: 0;\n}\n\n.otp .otp-topbar-logo {\n  flex: none;\n  width: 26px;\n  height: 26px;\n  border-radius: 8px;\n  overflow: hidden;\n}\n\n.otp .otp-topbar-logo svg,\n.otp .otp-topbar-logo img {\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n\n.otp .otp-topbar-name {\n  font-size: 15px;\n  line-height: 20px;\n  font-weight: 600;\n  letter-spacing: 0.1px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.otp .otp-topbar .md-status {\n  flex: none;\n}\n\n.otp .otp-topbar .md-top-app-bar-title {\n  flex: 1 1 auto;\n  font-size: 18px;\n  line-height: 24px;\n  font-weight: 600;\n}\n\n/* ------------------------------------------------------------------- hero */\n\n.otp .otp-hero {\n  margin: 14px 16px 0;\n  padding: 18px 16px 16px;\n  border-radius: var(--md-radius-xl);\n  background: var(--md-primary-container);\n  color: var(--md-on-primary-container);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 4px;\n  text-align: center;\n}\n\n.otp .otp-hero-kicker {\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 600;\n  letter-spacing: 0.6px;\n  opacity: 0.78;\n}\n\n.otp .otp-hero-state {\n  font-size: 27px;\n  line-height: 34px;\n  font-weight: 700;\n  letter-spacing: 0.2px;\n}\n\n.otp .otp-hero-hint {\n  font-size: 12px;\n  line-height: 16px;\n  letter-spacing: 0.2px;\n  opacity: 0.78;\n}\n\n/* large MD3-style switch used as the primary control */\n\n.otp .otp-switch-xl {\n  position: relative;\n  display: inline-flex;\n  width: 88px;\n  height: 48px;\n  margin: 10px 0 6px;\n  cursor: pointer;\n  flex: none;\n}\n\n.otp .otp-switch-xl input {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  margin: 0;\n  opacity: 0;\n  cursor: pointer;\n}\n\n.otp .otp-switch-xl-track {\n  position: absolute;\n  inset: 0;\n  border-radius: var(--md-radius-full);\n  border: 2px solid color-mix(in srgb, var(--md-on-primary-container) 26%, transparent);\n  background: color-mix(in srgb, var(--md-on-primary-container) 10%, transparent);\n  transition: background var(--md-dur) var(--md-ease), border-color var(--md-dur) var(--md-ease);\n}\n\n.otp .otp-switch-xl-thumb {\n  position: absolute;\n  top: 50%;\n  left: 8px;\n  width: 28px;\n  height: 28px;\n  border-radius: var(--md-radius-full);\n  background: color-mix(in srgb, var(--md-on-primary-container) 46%, transparent);\n  transform: translateY(-50%);\n  transition: left var(--md-dur) var(--md-ease), width var(--md-dur) var(--md-ease),\n    height var(--md-dur) var(--md-ease), background var(--md-dur) var(--md-ease);\n}\n\n.otp .otp-switch-xl input:checked ~ .otp-switch-xl-track {\n  background: var(--md-primary);\n  border-color: var(--md-primary);\n}\n\n.otp .otp-switch-xl input:checked ~ .otp-switch-xl-track .otp-switch-xl-thumb {\n  left: 45px;\n  width: 36px;\n  height: 36px;\n  background: var(--md-on-primary);\n}\n\n.otp .otp-switch-xl input:focus-visible ~ .otp-switch-xl-track {\n  outline: 2px solid var(--md-primary);\n  outline-offset: 3px;\n}\n\n/* ------------------------------------------------------------ source list */\n\n.otp .otp-sources {\n  margin-top: 14px;\n}\n\n.otp .otp-source-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  padding: 10px 6px;\n  border: 0;\n  border-radius: var(--md-radius-md);\n  background: transparent;\n  color: var(--md-on-surface);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n  transition: background var(--md-dur) var(--md-ease);\n}\n\n.otp .otp-source-head:hover {\n  background: color-mix(in srgb, var(--md-on-surface) 6%, transparent);\n}\n\n.otp .otp-source-head:focus-visible {\n  outline: 2px solid var(--md-primary);\n  outline-offset: 1px;\n}\n\n.otp .otp-source-title {\n  font-size: 14px;\n  line-height: 20px;\n  font-weight: 600;\n  letter-spacing: 0.1px;\n  white-space: nowrap;\n}\n\n/* Count badge: centred purely with flex, independent of digit count. */\n\n.otp .otp-count-badge {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex: none;\n  min-width: 22px;\n  height: 22px;\n  padding: 0 7px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-secondary-container);\n  color: var(--md-on-secondary-container);\n  font-size: 12px;\n  font-weight: 600;\n  line-height: 1;\n  letter-spacing: 0;\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n\n.otp .otp-source-spacer {\n  flex: 1 1 auto;\n}\n\n.otp .otp-source-summary {\n  font-size: 12px;\n  line-height: 16px;\n  letter-spacing: 0.2px;\n  color: var(--md-on-surface-variant);\n  white-space: nowrap;\n}\n\n.otp .otp-chevron {\n  display: inline-flex;\n  flex: none;\n  width: 20px;\n  height: 20px;\n  color: var(--md-on-surface-variant);\n  transition: transform var(--md-dur) var(--md-ease);\n}\n\n.otp .otp-chevron svg {\n  width: 100%;\n  height: 100%;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 2;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.otp .otp-chevron.is-open {\n  transform: rotate(180deg);\n}\n\n.otp .otp-chevron-static {\n  transform: rotate(-90deg);\n}\n\n.otp .otp-source-body {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  margin-top: 6px;\n}\n\n/* current page bar (add / remove current page, always above the list) */\n\n.otp .otp-current-bar {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 10px 12px 12px;\n  border-radius: var(--md-radius-md);\n  background: var(--md-surface-container);\n}\n\n.otp .otp-current-info {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n\n.otp .otp-current-label {\n  flex: none;\n  font-size: 11px;\n  line-height: 16px;\n  font-weight: 600;\n  letter-spacing: 0.5px;\n  text-transform: uppercase;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-current-domain {\n  min-width: 0;\n  font-size: 13px;\n  line-height: 18px;\n  font-weight: 600;\n  letter-spacing: 0.1px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.otp .otp-chip {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  height: 20px;\n  padding: 0 8px;\n  border-radius: var(--md-radius-full);\n  font-size: 11px;\n  line-height: 1;\n  font-weight: 600;\n  letter-spacing: 0.2px;\n  white-space: nowrap;\n}\n\n.otp .otp-chip.is-listed {\n  background: var(--md-primary-container);\n  color: var(--md-on-primary-container);\n}\n\n.otp .otp-chip.is-new {\n  background: var(--md-surface-container-highest);\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-current-actions {\n  display: flex;\n  gap: 8px;\n}\n\n.otp .otp-current-actions .md-button {\n  flex: 1 1 0;\n  min-width: 0;\n}\n\n.otp .otp-btn-sm {\n  min-height: 34px;\n  padding: 0 12px;\n  font-size: 12.5px;\n  letter-spacing: 0.2px;\n}\n\n.otp .otp-btn-xs {\n  min-height: 30px;\n  padding: 0 8px;\n  font-size: 12px;\n}\n\n/* search */\n\n.otp .otp-search {\n  position: relative;\n  display: flex;\n  align-items: center;\n}\n\n.otp .otp-search-icon {\n  position: absolute;\n  left: 12px;\n  width: 18px;\n  height: 18px;\n  display: inline-flex;\n  color: var(--md-on-surface-variant);\n  pointer-events: none;\n}\n\n.otp .otp-search-icon svg {\n  width: 100%;\n  height: 100%;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 2;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.otp .otp-search-input {\n  width: 100%;\n  height: 40px;\n  padding: 0 12px 0 38px;\n  border: 1px solid var(--md-outline);\n  border-radius: var(--md-radius-full);\n  background: transparent;\n  color: var(--md-on-surface);\n  font-size: 13px;\n  line-height: 18px;\n  letter-spacing: 0.2px;\n  outline: none;\n  appearance: none;\n}\n\n.otp .otp-search-input::placeholder {\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-search-input:focus {\n  border-color: var(--md-primary);\n  box-shadow: inset 0 0 0 1px var(--md-primary);\n}\n\n/* Bounded inner scroll: the list never grows the page with its item count. */\n\n.otp .otp-source-list {\n  max-height: 212px;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  padding: 4px;\n  border-radius: var(--md-radius-md);\n  background: var(--md-surface-container-lowest);\n  border: 1px solid color-mix(in srgb, var(--md-outline-variant) 70%, transparent);\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  scrollbar-width: thin;\n  scrollbar-color: var(--md-outline-variant) transparent;\n}\n\n.otp .otp-source-item {\n  padding: 7px 6px 7px 8px;\n  gap: 10px;\n}\n\n.otp .otp-source-name {\n  cursor: text;\n  border-radius: var(--md-radius-xs);\n}\n\n.otp .otp-source-name:hover {\n  text-decoration: underline dotted color-mix(in srgb, var(--md-on-surface) 45%, transparent);\n  text-underline-offset: 3px;\n}\n\n.otp .otp-rename-input {\n  width: 100%;\n  height: 26px;\n  padding: 0 6px;\n  border: 1px solid var(--md-primary);\n  border-radius: var(--md-radius-xs);\n  background: var(--md-surface-container-lowest);\n  color: var(--md-on-surface);\n  font: inherit;\n  font-size: 14px;\n  font-weight: 500;\n  outline: none;\n}\n\n.otp .otp-source-remove {\n  flex: none;\n  width: 32px;\n  height: 32px;\n  opacity: 0;\n  transition: opacity var(--md-dur) var(--md-ease), background var(--md-dur) var(--md-ease),\n    color var(--md-dur) var(--md-ease);\n}\n\n.otp .otp-source-item:hover .otp-source-remove,\n.otp .otp-source-remove:focus-visible {\n  opacity: 1;\n}\n\n.otp .otp-source-remove:hover {\n  background: color-mix(in srgb, var(--md-error) 12%, transparent);\n  color: var(--md-error);\n}\n\n.otp .otp-source-list .md-empty {\n  border: 0;\n  padding: 16px 10px;\n}\n\n/* ----------------------------------------------------------------- footer */\n\n.otp .otp-footer {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 16px 20px 12px;\n  font-size: 11px;\n  line-height: 16px;\n  letter-spacing: 0.3px;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-footer-link {\n  min-height: 30px;\n  padding: 0 10px;\n  font-size: 12px;\n}\n\n/* --------------------------------------------------------------- settings */\n\n.otp .otp-select-wide {\n  width: 164px;\n  max-width: 58%;\n}\n\n.otp .md-row.is-disabled .md-row-title,\n.otp .md-row.is-disabled .md-row-hint {\n  opacity: 0.72;\n}\n\n.otp .otp-palette-card-wrap {\n  padding: 14px 14px 14px;\n  margin-top: 10px;\n}\n\n.otp .otp-palette-block {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.otp .otp-block-label {\n  font-size: 12px;\n  line-height: 16px;\n  font-weight: 600;\n  letter-spacing: 0.4px;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-palette-grid {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 10px;\n}\n\n.otp .otp-palette-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 6px;\n  padding: 12px 6px 10px;\n  border: 1.5px solid var(--md-outline-variant);\n  border-radius: var(--md-radius-lg);\n  background: var(--md-surface-container-low);\n  color: var(--md-on-surface);\n  font: inherit;\n  cursor: pointer;\n  transition: border-color var(--md-dur) var(--md-ease), background var(--md-dur) var(--md-ease);\n}\n\n.otp .otp-palette-card:hover {\n  background: var(--md-surface-container-high);\n}\n\n.otp .otp-palette-card.is-selected {\n  border-color: var(--md-primary);\n  background: var(--md-primary-container);\n  color: var(--md-on-primary-container);\n}\n\n.otp .otp-palette-swatch {\n  width: 40px;\n  height: 40px;\n  border-radius: var(--md-radius-full);\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--md-outline) 30%, transparent),\n    0 1px 2px rgba(0, 0, 0, 0.18);\n}\n\n.otp .otp-palette-name {\n  font-size: 11.5px;\n  line-height: 14px;\n  font-weight: 600;\n  letter-spacing: 0.2px;\n  text-align: center;\n}\n\n.otp .otp-palette-check {\n  position: absolute;\n  top: 6px;\n  right: 6px;\n  width: 16px;\n  height: 16px;\n  display: inline-flex;\n  color: var(--md-primary);\n}\n\n.otp .otp-palette-check svg {\n  width: 100%;\n  height: 100%;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 2.6;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.otp .otp-custom-colors {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  margin-top: 12px;\n  padding-top: 12px;\n  border-top: 1px solid var(--md-outline-variant);\n}\n\n.otp .otp-custom-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.otp .otp-color-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.otp .otp-color-label {\n  flex: none;\n  width: 56px;\n  font-size: 12.5px;\n  line-height: 18px;\n  font-weight: 500;\n  color: var(--md-on-surface-variant);\n}\n\n.otp .otp-color-picker {\n  flex: none;\n  width: 36px;\n  height: 36px;\n  padding: 2px;\n  border: 1px solid var(--md-outline);\n  border-radius: 10px;\n  background: transparent;\n  cursor: pointer;\n}\n\n.otp .otp-color-picker::-webkit-color-swatch-wrapper {\n  padding: 0;\n}\n\n.otp .otp-color-picker::-webkit-color-swatch {\n  border: none;\n  border-radius: 7px;\n}\n\n.otp .otp-hex-input {\n  flex: 1 1 auto;\n  min-width: 0;\n  height: 36px;\n  padding: 0 10px;\n  border: 1px solid var(--md-outline);\n  border-radius: 8px;\n  background: transparent;\n  color: var(--md-on-surface);\n  font-family: var(--md-mono);\n  font-size: 13px;\n  letter-spacing: 0.4px;\n  text-transform: uppercase;\n  outline: none;\n}\n\n.otp .otp-hex-input:focus {\n  border-color: var(--md-primary);\n  box-shadow: inset 0 0 0 1px var(--md-primary);\n}\n\n.otp .otp-hex-input.is-invalid {\n  border-color: var(--md-error);\n  box-shadow: inset 0 0 0 1px var(--md-error);\n}\n\n.otp .otp-inline-error {\n  display: none;\n  font-size: 12px;\n  line-height: 16px;\n  color: var(--md-error);\n}\n\n.otp .otp-inline-error.is-visible {\n  display: block;\n}\n\n.otp .otp-status-line {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 0 0 10px;\n}\n\n.otp .otp-status-dot {\n  flex: none;\n  width: 8px;\n  height: 8px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-outline-variant);\n}\n\n.otp .otp-status-ok {\n  background: var(--md-primary);\n}\n\n.otp .otp-status-error {\n  background: var(--md-error);\n}\n\n.otp .otp-status-idle {\n  background: var(--md-outline);\n}\n\n.otp .otp-status-off {\n  background: var(--md-outline-variant);\n}\n\n.otp .otp-status-text {\n  font-size: 12px;\n  line-height: 16px;\n  color: var(--md-on-surface-variant);\n  overflow-wrap: anywhere;\n}\n\n.otp .otp-note {\n  padding: 0 0 10px;\n  font-size: 11.5px;\n  line-height: 16px;\n  letter-spacing: 0.2px;\n  color: var(--md-on-surface-variant);\n}\n\n/* about entry (settings) */\n\n.otp .otp-about-entry {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  padding: 12px;\n  border: 0;\n  border-radius: var(--md-radius-lg);\n  background: var(--md-surface-container);\n  color: var(--md-on-surface);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n  transition: background var(--md-dur) var(--md-ease);\n}\n\n.otp .otp-about-entry:hover {\n  background: var(--md-surface-container-high);\n}\n\n.otp .otp-about-entry-icon {\n  flex: none;\n  width: 36px;\n  height: 36px;\n  border-radius: 10px;\n  overflow: hidden;\n}\n\n.otp .otp-about-entry-icon svg,\n.otp .otp-about-entry-icon img {\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n\n.otp .md-list-item-body {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n\n.otp .otp-dialog-danger {\n  color: var(--md-error);\n}\n";
  const OTP_PANEL_CSS = "/* ==========================================================================\n   OpenTabPilot — userscript floating entry + panel shell\n   Loaded after design/md3.css, design/about.css and design/app.css inside the\n   same Shadow DOM. Panel contents are rendered by the shared OpenTabPilotApp.\n   ========================================================================== */\n\n.otp-fab {\n  position: relative;\n  width: 56px;\n  height: 56px;\n  padding: 0;\n  border: 0;\n  border-radius: 18px;\n  background: transparent;\n  cursor: grab;\n  touch-action: none;\n  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.28));\n  transition: transform 160ms var(--md-ease), filter 160ms var(--md-ease);\n}\n\n.otp-fab:hover {\n  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.34));\n}\n\n.otp-fab:active {\n  cursor: grabbing;\n  transform: scale(0.95);\n}\n\n.otp-fab img,\n.otp-fab svg {\n  display: block;\n  width: 100%;\n  height: 100%;\n  border-radius: 18px;\n  pointer-events: none;\n}\n\n.otp-fab-dot {\n  position: absolute;\n  right: 3px;\n  bottom: 3px;\n  width: 10px;\n  height: 10px;\n  border-radius: var(--md-radius-full);\n  background: var(--md-primary);\n  border: 2px solid var(--md-surface);\n  opacity: 0;\n  transition: opacity 160ms var(--md-ease);\n}\n\n.otp-fab.is-off .otp-fab-dot {\n  opacity: 1;\n  background: var(--md-outline);\n}\n\n/* ------------------------------------------------------------------ panel */\n\n.otp-panel {\n  position: absolute;\n  bottom: 68px;\n  right: 0;\n  width: min(384px, calc(100vw - 24px));\n  max-height: min(720px, calc(100vh - 120px));\n  display: none;\n  flex-direction: column;\n  overflow: hidden;\n  border-radius: var(--md-radius-xl);\n  background: var(--md-surface-container-low);\n  color: var(--md-on-surface);\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.18);\n  font-family: var(--md-font);\n  font-size: 14px;\n  line-height: 1.45;\n  text-align: left;\n}\n\n.otp-panel.is-open {\n  display: flex;\n  animation: otp-panel-in 180ms var(--md-ease);\n}\n\n@keyframes otp-panel-in {\n  from {\n    opacity: 0;\n    transform: translateY(8px) scale(0.98);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n";

  /* ------------------------------------------------- shared core modules */
  /**
 * OpenTabPilot shared link policy.
 *
 * This module is DOM-free and platform-free so that the browser extension and
 * the userscript make byte-for-byte identical interception decisions.
 *
 * The behavioural baseline is the original userscript v2.7.2:
 * an allowlist of SOURCE sites. When the page you are on is allowlisted, every
 * eligible link is forced into a new foreground tab.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotPolicy = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_WHITELIST = [
    { domain: "github.com", name: "GitHub", auto: true },
    { domain: "stackoverflow.com", name: "Stack Overflow", auto: true },
    { domain: "zhihu.com", name: "知乎", auto: true },
    { domain: "bilibili.com", name: "哔哩哔哩", auto: true },
    { domain: "x.com", name: "X", auto: true },
    { domain: "twitter.com", name: "Twitter", auto: true }
  ];

  const GOOGLE_HOST_RE = /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2,3})?$/i;
  const GOOGLE_SEARCH_HOST_RE = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2,3})?$/i;
  const GOOGLE_REDIRECT_PATHS = ["/url", "/goto", "/interstitial"];
  const GEMINI_HOSTS = ["gemini.google.com", "aistudio.google.com"];
  const X_DOMAINS = ["x.com", "twitter.com"];
  const YOUTUBE_HOST_RE = /(^|\.)youtube\.com$/i;

  // Google properties where target="_blank" links must be normalised so that
  // SPA navigation keeps working (v2.7.2 "Google family" behaviour).
  const GOOGLE_FAMILY = [
    "youtube.com",
    "gmail.com",
    "mail.google.com",
    "drive.google.com",
    "docs.google.com",
    "maps.google.com",
    "photos.google.com"
  ];

  function ok(url, reason) {
    return { intercept: true, url: url, reason: reason };
  }

  function no(reason) {
    return { intercept: false, url: null, reason: reason };
  }

  function entryDomain(entry) {
    if (typeof entry === "string") return entry;
    if (entry && typeof entry === "object" && typeof entry.domain === "string") return entry.domain;
    return "";
  }

  function normalizeHost(value) {
    let host = String(value || "").trim().toLowerCase();
    if (!host) return "";
    host = host.replace(/^https?:\/\//, "").split(/[/?#]/, 1)[0];
    host = host.replace(/^\.+|\.+$/g, "");
    if (host.startsWith("*.")) {
      const base = host.slice(2);
      return /^[a-z0-9.-]+$/.test(base) && base.includes(".") ? "*." + base : "";
    }
    return /^[a-z0-9.-]+$/.test(host) && host.includes(".") ? host : "";
  }

  function hostMatches(hostname, entry) {
    const entryHost = normalizeHost(entryDomain(entry));
    if (!entryHost) return false;
    const host = String(hostname || "").toLowerCase();
    if (entryHost.startsWith("*.")) {
      const base = entryHost.slice(2);
      return host === base || host.endsWith("." + base);
    }
    return host === entryHost || host.endsWith("." + entryHost);
  }

  function isSourceAllowlisted(hostname, whitelist) {
    const list = Array.isArray(whitelist) ? whitelist : DEFAULT_WHITELIST;
    return list.some(function (entry) {
      return hostMatches(hostname, entry);
    });
  }

  function isGoogleHost(hostname) {
    return GOOGLE_HOST_RE.test(String(hostname || ""));
  }

  function isGoogleSearchHost(hostname) {
    return GOOGLE_SEARCH_HOST_RE.test(String(hostname || ""));
  }

  function isGeminiHost(hostname) {
    const host = String(hostname || "").toLowerCase();
    return GEMINI_HOSTS.some(function (item) {
      return host === item || host.endsWith("." + item);
    });
  }

  function isXHost(hostname) {
    const host = String(hostname || "").toLowerCase();
    return X_DOMAINS.some(function (item) {
      return host === item || host.endsWith("." + item);
    });
  }

  function isYouTubeHost(hostname) {
    return YOUTUBE_HOST_RE.test(String(hostname || ""));
  }

  function isGoogleFamilyHost(hostname) {
    const host = String(hostname || "").toLowerCase();
    if (isGoogleHost(host)) return true;
    return GOOGLE_FAMILY.some(function (item) {
      return host === item || host.endsWith("." + item);
    });
  }

  function safeDecode(value) {
    try {
      return decodeURIComponent(value);
    } catch (error) {
      return value;
    }
  }

  function parseHttpUrl(value, base) {
    if (value === undefined || value === null) return null;
    const raw = String(value);
    if (!raw.trim()) return null;
    if (/^\s*(?:javascript:|mailto:|tel:|data:|blob:|#)/i.test(raw)) return null;
    try {
      const url = new URL(raw, base || undefined);
      if (url.protocol !== "http:" && url.protocol !== "https:") return null;
      return url;
    } catch (error) {
      return null;
    }
  }

  function isSameDocumentFragment(sourceUrl, targetUrl) {
    if (sourceUrl.href === targetUrl.href) return true;
    return (
      sourceUrl.origin === targetUrl.origin &&
      sourceUrl.pathname === targetUrl.pathname &&
      sourceUrl.search === targetUrl.search &&
      Boolean(targetUrl.hash)
    );
  }

  /** Unwraps google.com/url?q=... into the real destination. */
  function resolveGoogleRedirect(href, base) {
    const url = parseHttpUrl(href, base);
    if (!url) return null;
    if (!isGoogleSearchHost(url.hostname)) return null;
    if (GOOGLE_REDIRECT_PATHS.indexOf(url.pathname) === -1) return null;

    let target = url.searchParams.get("q") || url.searchParams.get("url") || url.searchParams.get("u");
    if (!target) return null;

    target = target.trim();
    if (!/^https?:\/\//i.test(target)) {
      const decoded = safeDecode(target);
      if (/^https?:\/\//i.test(decoded)) target = decoded;
      else return null;
    }

    const resolved = parseHttpUrl(target);
    if (!resolved) return null;
    if (isGoogleSearchHost(resolved.hostname) && GOOGLE_REDIRECT_PATHS.indexOf(resolved.pathname) !== -1) {
      return null;
    }
    return resolved.href;
  }

  /** Google result pagination, matching the v2.7.2 anchor heuristics. */
  function isGooglePagingLink(targetUrl, sourceUrl, hints) {
    if (!targetUrl || !isGoogleSearchHost(targetUrl.hostname)) return false;
    if (targetUrl.pathname !== "/search") return false;

    const info = hints || {};
    const id = String(info.id || "").toLowerCase();
    if (id === "pnnext" || id === "pnprev") return true;
    if (targetUrl.searchParams.has("start")) return true;

    if (info.inNav) {
      const text = String(info.text || "").trim();
      if (/^\d+$/.test(text)) return true;
      if (/下一页|上一页|下一頁|next|previous|more\s*results?/i.test(text)) return true;
    }

    return false;
  }

  function getTweetId(url) {
    if (!url) return "";
    const match = url.pathname.match(/\/status\/(\d+)/);
    return match ? match[1] : "";
  }

  function isXMediaUrl(href) {
    if (!href) return false;
    const url = parseHttpUrl(href);
    if (!url || !isXHost(url.hostname)) return false;
    return /\/status\/\d+\/(photo|video)\/\d+/.test(url.pathname);
  }

  function isSameTweetPage(sourceUrl, targetUrl) {
    const source = getTweetId(sourceUrl);
    const target = getTweetId(targetUrl);
    return Boolean(source) && source === target;
  }

  function isYouTubeSameVideoTimestamp(sourceUrl, targetUrl) {
    if (!sourceUrl || !targetUrl) return false;
    if (!isYouTubeHost(sourceUrl.hostname) || !isYouTubeHost(targetUrl.hostname)) return false;
    if (sourceUrl.pathname !== "/watch") return false;
    if (targetUrl.pathname !== "/watch") return false;

    const currentVideo = sourceUrl.searchParams.get("v");
    if (!currentVideo) return false;
    if (targetUrl.searchParams.get("v") !== currentVideo) return false;

    return targetUrl.searchParams.has("t") || targetUrl.searchParams.has("start");
  }

  function normalizeSettings(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      enabled: source.enabled !== false,
      whitelist: Array.isArray(source.whitelist) && source.whitelist.length ? source.whitelist : DEFAULT_WHITELIST,
      googleEnabled: source.googleEnabled !== false,
      googlePagingNewTab: source.googlePagingNewTab === true
    };
  }

  function isSourceAllowed(sourceUrl, settings) {
    if (isGeminiHost(sourceUrl.hostname)) return true;

    if (settings.googleEnabled && isGoogleSearchHost(sourceUrl.hostname)) {
      if (sourceUrl.pathname === "/search") return true;
      if (GOOGLE_REDIRECT_PATHS.indexOf(sourceUrl.pathname) !== -1) return true;
    }

    return isSourceAllowlisted(sourceUrl.hostname, settings.whitelist);
  }

  /**
   * @param {object} input
   * @param {string} input.sourceHref   current page URL
   * @param {string} input.targetHref   link / window.open target
   * @param {object} input.settings     unified config
   * @param {string} [input.mode]       "link" | "x-tweet-text" | "window-open"
   * @param {object} [input.anchor]     { id, text, inNav } pagination hints
   * @param {string} [input.selectedText]
   */
  function shouldIntercept(input) {
    const data = input || {};
    const settings = normalizeSettings(data.settings);
    const mode = data.mode || "link";

    if (!settings.enabled) return no("disabled");
    if (mode === "x-tweet-text" && String(data.selectedText || "").trim()) return no("text-selected");

    const sourceUrl = parseHttpUrl(data.sourceHref);
    if (!sourceUrl) return no("unsupported-source");

    const targetUrl = parseHttpUrl(data.targetHref, sourceUrl.href);
    if (!targetUrl) return no("unsupported-url");

    if (isSameDocumentFragment(sourceUrl, targetUrl)) return no("same-document-fragment");
    if (!isSourceAllowed(sourceUrl, settings)) return no("source-not-allowed");

    if (isXHost(sourceUrl.hostname) && isXHost(targetUrl.hostname)) {
      if (isXMediaUrl(targetUrl.href)) return no("x-media");

      if (mode === "x-tweet-text") {
        if (!getTweetId(targetUrl)) return no("x-no-status");
        if (isSameTweetPage(sourceUrl, targetUrl)) return no("same-tweet");
      } else if (isSameTweetPage(sourceUrl, targetUrl)) {
        return no("same-tweet");
      }
    }

    if (isYouTubeSameVideoTimestamp(sourceUrl, targetUrl)) return no("same-youtube-video");

    if (settings.googleEnabled && isGoogleSearchHost(sourceUrl.hostname)) {
      if (isGooglePagingLink(targetUrl, sourceUrl, data.anchor)) {
        return settings.googlePagingNewTab
          ? ok(targetUrl.href, "google-pagination")
          : no("google-pagination-same-tab");
      }

      return ok(resolveGoogleRedirect(data.targetHref, sourceUrl.href) || targetUrl.href, "google-result");
    }

    return ok(targetUrl.href, "whitelist");
  }

  return {
    DEFAULT_WHITELIST: DEFAULT_WHITELIST,
    GOOGLE_REDIRECT_PATHS: GOOGLE_REDIRECT_PATHS,
    GEMINI_HOSTS: GEMINI_HOSTS,
    X_DOMAINS: X_DOMAINS,
    entryDomain: entryDomain,
    normalizeHost: normalizeHost,
    hostMatches: hostMatches,
    isSourceAllowlisted: isSourceAllowlisted,
    isGoogleHost: isGoogleHost,
    isGoogleSearchHost: isGoogleSearchHost,
    isGeminiHost: isGeminiHost,
    isXHost: isXHost,
    isYouTubeHost: isYouTubeHost,
    isGoogleFamilyHost: isGoogleFamilyHost,
    parseHttpUrl: parseHttpUrl,
    isSameDocumentFragment: isSameDocumentFragment,
    resolveGoogleRedirect: resolveGoogleRedirect,
    isGooglePagingLink: isGooglePagingLink,
    getTweetId: getTweetId,
    isXMediaUrl: isXMediaUrl,
    isSameTweetPage: isSameTweetPage,
    isYouTubeSameVideoTimestamp: isYouTubeSameVideoTimestamp,
    normalizeSettings: normalizeSettings,
    isSourceAllowed: isSourceAllowed,
    shouldIntercept: shouldIntercept
  };
});


/**
 * OpenTabPilot unified configuration schema + migration.
 *
 * One config shape for both platforms:
 *   enabled, whitelist[{domain,name,auto}], language, theme,
 *   accent{preset,custom{primary,secondary,tertiary,quaternary}},
 *   googleEnabled, googlePagingNewTab, sync{enabled} (browser), panelPosition (userscript)
 *
 * `configVersion` marks the schema generation; absent means generation 1.
 *
 * Legacy shapes that must keep working:
 *   userscript v2.7.x : fnt_enabled / fnt_whitelist / fnt_dark / fnt_language /
 *                       fnt_theme / fnt_pos / fnt_all_google / fnt_google_paging
 *   browser v0.1.0    : { enabled, googleSearchEnabled, googlePaginationNewTab,
 *                         darkMode, whitelist: [string] }
 *   round 1 (v1.0.0)  : same as current minus accent / sync / configVersion
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotConfig = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CONFIG_VERSION = 2;

  const DEFAULT_WHITELIST = [
    { domain: "github.com", name: "GitHub", auto: true },
    { domain: "stackoverflow.com", name: "Stack Overflow", auto: true },
    { domain: "zhihu.com", name: "知乎", auto: true },
    { domain: "bilibili.com", name: "哔哩哔哩", auto: true },
    { domain: "x.com", name: "X", auto: true },
    { domain: "twitter.com", name: "Twitter", auto: true }
  ];

  const DEFAULT_PANEL_POSITION = { right: 16, bottom: 80 };

  const DEFAULT_ACCENT = Object.freeze({
    preset: "default",
    custom: Object.freeze({ primary: "#526B83", secondary: "#A9BCCE", tertiary: "#18232E", quaternary: "#B5654A" }),
  });

  const THEMES = ["system", "light", "dark"];
  const LANGUAGES = ["system", "zh-CN", "zh-TW", "en-US", "ja"];
  const PRESET_IDS = ["default", "ocean", "forest", "amber", "rose", "violet"];

  const DEFAULTS = Object.freeze({
    enabled: true,
    whitelist: DEFAULT_WHITELIST,
    language: "system",
    theme: "system",
    accent: DEFAULT_ACCENT,
    googleEnabled: true,
    googlePagingNewTab: false,
    sync: Object.freeze({ enabled: false }),
    panelPosition: DEFAULT_PANEL_POSITION
  });

  function cloneWhitelist(list) {
    return list.map(function (item) {
      return { domain: item.domain, name: item.name, auto: item.auto };
    });
  }

  function normalizeHost(value) {
    let host = String(value || "").trim().toLowerCase();
    if (!host) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(host)) host = host.replace(/^\/\//, "");
    host = host.replace(/^https?:\/\//, "").split(/[/?#]/, 1)[0];
    host = host.replace(/:\d+$/, "");
    host = host.replace(/^\.+|\.+$/g, "");
    if (host.startsWith("*.")) {
      const base = host.slice(2);
      return /^[a-z0-9.-]+$/.test(base) && base.includes(".") ? "*." + base : "";
    }
    return /^[a-z0-9.-]+$/.test(host) && host.includes(".") ? host : "";
  }

  /** Accepts ["a.com", {domain:"b.com",name:"B"}] and returns the object form. */
  function normalizeWhitelist(raw, fallback) {
    if (!Array.isArray(raw)) return cloneWhitelist(fallback || DEFAULT_WHITELIST);

    const seen = Object.create(null);
    const result = [];

    raw.forEach(function (entry) {
      const domain = normalizeHost(typeof entry === "string" ? entry : entry && entry.domain);
      if (!domain || seen[domain]) return;
      seen[domain] = true;

      const name =
        entry && typeof entry === "object" && typeof entry.name === "string" && entry.name.trim()
          ? entry.name.trim()
          : domain;

      result.push({
        domain: domain,
        name: name,
        auto: entry && typeof entry === "object" ? entry.auto !== false : true
      });
    });

    return result.length ? result : cloneWhitelist(fallback || DEFAULT_WHITELIST);
  }

  function normalizeTheme(value) {
    return THEMES.indexOf(value) === -1 ? "system" : value;
  }

  function normalizeLanguage(value) {
    if (LANGUAGES.indexOf(value) === -1) return "system";
    return value;
  }

  function normalizeHexColor(value, fallback) {
    if (typeof value !== "string") return fallback;
    let text = value.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(text)) {
      text = text
        .split("")
        .map(function (ch) {
          return ch + ch;
        })
        .join("");
    }
    return /^[0-9a-fA-F]{6}$/.test(text) ? "#" + text.toUpperCase() : fallback;
  }

  function normalizeAccent(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    const custom = source.custom && typeof source.custom === "object" ? source.custom : {};
    const preset =
      source.preset === "custom" || PRESET_IDS.indexOf(source.preset) !== -1 ? source.preset : "default";

    return {
      preset: preset,
      custom: {
        primary: normalizeHexColor(custom.primary, DEFAULT_ACCENT.custom.primary),
        secondary: normalizeHexColor(custom.secondary, DEFAULT_ACCENT.custom.secondary),
        tertiary: normalizeHexColor(custom.tertiary, DEFAULT_ACCENT.custom.tertiary),
        quaternary: normalizeHexColor(custom.quaternary, DEFAULT_ACCENT.custom.quaternary)
      },
    };
  }

  function normalizeSync(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return { enabled: source.enabled === true };
  }

  function firstDefined() {
    for (let i = 0; i < arguments.length; i += 1) {
      if (arguments[i] !== undefined && arguments[i] !== null) return arguments[i];
    }
    return undefined;
  }

  function normalizePanelPosition(value) {
    if (!value || typeof value !== "object") return { right: 16, bottom: 80 };
    const right = Number(value.right);
    const bottom = Number(value.bottom);
    return {
      right: Number.isFinite(right) ? Math.max(0, right) : 16,
      bottom: Number.isFinite(bottom) ? Math.max(0, bottom) : 80
    };
  }

  /**
   * @param {object} raw      stored unified config (may be legacy-shaped)
   * @param {object} [legacy] separate legacy key/value pairs
   * @param {object} [options] { platform: "browser" | "userscript" }
   */
  function migrateConfig(raw, legacy, options) {
    const source = raw && typeof raw === "object" ? raw : {};
    const old = legacy && typeof legacy === "object" ? legacy : {};
    const platform = (options && options.platform) || "browser";

    let theme = firstDefined(source.theme, old.fnt_theme);
    if (theme === undefined) {
      const darkFlag = firstDefined(source.darkMode, old.fnt_dark);
      theme = typeof darkFlag === "boolean" ? (darkFlag ? "dark" : "light") : "system";
    }

    const config = {
      configVersion: CONFIG_VERSION,
      enabled: firstDefined(source.enabled, old.fnt_enabled) !== false,
      whitelist: normalizeWhitelist(firstDefined(source.whitelist, old.fnt_whitelist)),
      language: normalizeLanguage(firstDefined(source.language, old.fnt_language)),
      theme: normalizeTheme(theme),
      accent: normalizeAccent(source.accent),
      googleEnabled: firstDefined(source.googleEnabled, source.googleSearchEnabled, old.fnt_all_google) !== false,
      googlePagingNewTab:
        firstDefined(source.googlePagingNewTab, source.googlePaginationNewTab, old.fnt_google_paging) === true
    };

    if (platform === "browser") {
      config.sync = normalizeSync(source.sync);
    } else {
      config.panelPosition = normalizePanelPosition(firstDefined(source.panelPosition, old.fnt_pos));
    }

    return config;
  }

  function defaultConfig(options) {
    const platform = (options && options.platform) || "browser";
    const config = {
      configVersion: CONFIG_VERSION,
      enabled: true,
      whitelist: cloneWhitelist(DEFAULT_WHITELIST),
      language: "system",
      theme: "system",
      accent: normalizeAccent(DEFAULT_ACCENT),
      googleEnabled: true,
      googlePagingNewTab: false
    };
    if (platform === "browser") config.sync = { enabled: false };
    else config.panelPosition = normalizePanelPosition(DEFAULT_PANEL_POSITION);
    return config;
  }

  /** Strips runtime-only fields before persisting. */
  function serializeConfig(config) {
    const out = {
      configVersion: CONFIG_VERSION,
      enabled: config.enabled !== false,
      whitelist: normalizeWhitelist(config.whitelist),
      language: normalizeLanguage(config.language),
      theme: normalizeTheme(config.theme),
      accent: normalizeAccent(config.accent),
      googleEnabled: config.googleEnabled !== false,
      googlePagingNewTab: config.googlePagingNewTab === true
    };
    if (config.sync) out.sync = normalizeSync(config.sync);
    if (config.panelPosition) out.panelPosition = normalizePanelPosition(config.panelPosition);
    return out;
  }

  /**
   * Resolves the effective interface language.
   * "system" maps to the platform locale: zh-TW/HK/MO -> zh-TW, other zh -> zh-CN,
   * ja -> ja, everything else -> en-US.
   */
  function resolveLanguage(configLanguage, systemLanguage) {
    if (configLanguage && configLanguage !== "system" && LANGUAGES.indexOf(configLanguage) !== -1) {
      return configLanguage;
    }
    const system = String(systemLanguage || "").toLowerCase().replace("_", "-");
    if (system.indexOf("zh") === 0) {
      if (/(^|-)tw($|-)|(^|-)hk($|-)|(^|-)mo($|-)|hant/.test(system)) return "zh-TW";
      return "zh-CN";
    }
    if (system.indexOf("ja") === 0) return "ja";
    return "en-US";
  }

  return {
    CONFIG_VERSION: CONFIG_VERSION,
    DEFAULTS: DEFAULTS,
    DEFAULT_WHITELIST: DEFAULT_WHITELIST,
    DEFAULT_PANEL_POSITION: DEFAULT_PANEL_POSITION,
    DEFAULT_ACCENT: DEFAULT_ACCENT,
    THEMES: THEMES,
    LANGUAGES: LANGUAGES,
    PRESET_IDS: PRESET_IDS,
    normalizeHost: normalizeHost,
    normalizeWhitelist: normalizeWhitelist,
    normalizeTheme: normalizeTheme,
    normalizeLanguage: normalizeLanguage,
    normalizeHexColor: normalizeHexColor,
    normalizeAccent: normalizeAccent,
    normalizeSync: normalizeSync,
    normalizePanelPosition: normalizePanelPosition,
    migrateConfig: migrateConfig,
    defaultConfig: defaultConfig,
    serializeConfig: serializeConfig,
    resolveLanguage: resolveLanguage
  };
});


/**
 * OpenTabPilot shared DOM helpers.
 *
 * Both platforms read clicks through these helpers so that the small but
 * behaviour-defining details (shadow-DOM traversal, modifier keys, download
 * links, inline editors) stay identical.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotDom = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const IGNORED_HREF_RE = /^(?:javascript|mailto|tel|data|blob):/i;

  function getDeepTarget(event) {
    if (event && typeof event.composedPath === "function") {
      const path = event.composedPath();
      if (path && path.length) return path[0];
    }
    return event ? event.target : null;
  }

  function closestDeep(element, selector) {
    let node = element;
    let guard = 0;

    while (node && guard < 64) {
      guard += 1;
      if (typeof node.closest === "function") {
        const found = node.closest(selector);
        if (found) return found;
      }
      if (node.parentElement) {
        node = node.parentElement;
        continue;
      }
      const parentRoot = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      node = parentRoot && parentRoot.host ? parentRoot.host : null;
    }

    return null;
  }

  /** Resolves the anchor a click should be attributed to. */
  function findAnchor(element, selector) {
    return closestDeep(element, selector || "a[href]");
  }

  function hasTextSelection() {
    try {
      const selection = window.getSelection();
      return Boolean(selection && String(selection).trim().length);
    } catch (error) {
      return false;
    }
  }

  /**
   * Selected text, but only when the selection actually overlaps `element`.
   *
   * The X tweet-text shortcut must stay out of the way while the user is
   * selecting/copying that tweet, yet a leftover selection elsewhere on the
   * page (another tweet, the composer, a stray character from a drag) must
   * not disable the shortcut for every tweet afterwards.
   */
  function selectedTextWithin(element) {
    try {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.rangeCount) return "";
      const text = String(selection).trim();
      if (!text) return "";
      if (!element || typeof selection.getRangeAt !== "function") return text;
      const range = selection.getRangeAt(0);
      if (typeof range.intersectsNode === "function") {
        return range.intersectsNode(element) ? text : "";
      }
      if (typeof range.commonAncestorContainer !== "undefined" && element.contains) {
        return element.contains(range.commonAncestorContainer) ? text : "";
      }
      return "";
    } catch (error) {
      return "";
    }
  }

  /**
   * Returns a reason string when the click must be left to the page.
   * Returns "" when the click is eligible for interception.
   */
  function ignoreReason(event, anchor) {
    if (!event || !anchor) return "no-anchor";
    if (typeof event.button === "number" && event.button !== 0 && event.button !== 1) return "unsupported-button";
    if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return "modifier-key";
    if (event.defaultPrevented) return "already-handled";

    if (anchor.hasAttribute("download")) return "download";
    if (anchor.hasAttribute("data-no-tabpilot")) return "opted-out";
    if (anchor.getAttribute("aria-disabled") === "true") return "aria-disabled";

    const raw = anchor.getAttribute("href");
    if (raw === null || raw === "" || raw === "#" || raw.startsWith("#")) return "empty-href";
    if (IGNORED_HREF_RE.test(raw)) return "unsupported-protocol";

    const interactive = anchor.closest(
      "button, input, textarea, select, summary, label, [contenteditable='true'], [role='button'], [role='menuitem']"
    );
    if (interactive && interactive !== anchor) return "nested-control";

    return "";
  }

  /**
   * Builds static, trusted SVG markup (our own icons) with createElementNS.
   * No HTML parsing sink is used: innerHTML and DOMParser both throw on
   * pages that enforce Trusted Types.
   */
  function setMarkup(node, markup) {
    if (!node) return;
    const text = String(markup === undefined || markup === null ? "" : markup)
      .replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>/g, "");
    const token = /<(\/)?([A-Za-z][\w:-]*)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/)?>|([^<]+)/g;
    const roots = [];
    const stack = [];
    let match;
    while ((match = token.exec(text))) {
      const parent = stack[stack.length - 1];
      if (match[5] !== undefined) {
        if (parent && match[5].trim()) parent.appendChild(document.createTextNode(match[5]));
        continue;
      }
      if (match[1]) {
        stack.pop();
        continue;
      }
      const element = document.createElementNS("http://www.w3.org/2000/svg", match[2]);
      const attribute = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
      let pair;
      while ((pair = attribute.exec(match[3] || ""))) {
        if (pair[1] === "xmlns" || pair[1].indexOf("xmlns:") === 0 || /^on/i.test(pair[1])) continue;
        element.setAttribute(pair[1], pair[2] !== undefined ? pair[2] : pair[3]);
      }
      if (parent) parent.appendChild(element);
      else roots.push(element);
      if (!match[4]) stack.push(element);
    }
    if (roots.length) node.replaceChildren.apply(node, roots);
  }

  /** True when the pointer is on X/Twitter media that must keep its native lightbox. */
  function isXMediaClick(element) {
    if (!element || typeof element.closest !== "function") return false;
    return Boolean(
      element.closest('[data-testid="tweetPhoto"]') ||
        element.closest('[data-testid="videoPlayer"]') ||
        element.closest('[data-testid="videoComponent"]') ||
        element.closest('[data-testid="previewInterstitial"]') ||
        element.closest('[data-testid="card.layoutLarge.media"]') ||
        element.closest('[data-testid="card.layoutSmall.media"]') ||
        (element.tagName === "IMG" && element.closest('a[href*="/photo/"]'))
    );
  }


  /* ------------------------------------------------------------- X / Twitter */

  const X_STATUS_PATH_RE = /^\/[^/]+\/status\/(\d+)\/?$/;
  // Sub-pages of a tweet from which its permalink can be derived.
  const X_STATUS_SUB_RE = /^(\/[^/]+\/status\/\d+)\/(?:analytics|photo\/\d+|video\/\d+|likes|retweets|quotes)\/?$/;
  const X_REPLY_LABEL_RE = /^(reply|回复|回覆|返信|responder|répondre)/i;
  const X_BLOCKED_SELECTOR = [
    '[data-testid="like"]', '[data-testid="unlike"]', '[data-testid="retweet"]', '[data-testid="unretweet"]',
    '[data-testid="bookmark"]', '[data-testid="removeBookmark"]', '[data-testid="share"]', '[data-testid="caret"]',
    "button", "input", "textarea", "select", "summary", "label", '[contenteditable="true"]',
    '[role="button"]', '[role="menuitem"]', '[role="slider"]', '[role="tab"]', '[role="checkbox"]'
  ].join(", ");

  /** Parses a tweet permalink; rejects media/analytics/photo sub-paths. */
  function parseXStatusUrl(href, origin) {
    if (!href) return null;
    let url;
    try {
      url = new URL(String(href), origin || undefined);
    } catch (error) {
      return null;
    }
    const host = String(url.hostname || "").toLowerCase();
    if (!/(^|\.)(x\.com|twitter\.com)$/.test(host)) return null;
    const match = X_STATUS_PATH_RE.exec(url.pathname);
    if (!match) return null;
    return { id: match[1], url: url.href };
  }

  const X_REPLY_WORD_RE = /(reply|replies|回复|回覆|返信|답글|responder|répondre|antworten|ответ)/i;
  const X_OTHER_ACTION_RE = /(like|repost|retweet|bookmark|share|view|喜欢|喜歡|转帖|轉發|书签|書籤|分享|いいね|リポスト|ブックマーク|共有)/i;

  /**
   * The comment control. X does not always render data-testid, so fall back to
   * its label, then to its place: first button of the tweet's action bar.
   */
  function isXReplyTarget(element) {
    if (!element || typeof element.closest !== "function") return false;
    if (element.closest('[data-testid="reply"]')) return true;
    const control = element.closest('button, [role="button"]');
    if (!control || typeof control.getAttribute !== "function") return false;
    if (control.getAttribute("data-testid")) return false;
    const label = (control.getAttribute("aria-label") || "").trim();
    if (X_REPLY_WORD_RE.test(label)) return true;
    if (label && X_OTHER_ACTION_RE.test(label)) return false;
    const group = control.closest('[role="group"]');
    if (!group || !group.closest("article") || typeof group.querySelectorAll !== "function") return false;
    const buttons = group.querySelectorAll('button, [role="button"]');
    return buttons.length >= 3 && buttons[0] === control;
  }

  /** A video player is a region that holds <video> but not the tweet's timestamp. */
  function isXVideoRegion(element, article) {
    for (let node = element; node && node !== article; node = node.parentElement) {
      if (node.tagName === "VIDEO") return true;
      if (node.querySelector("time")) return false;
      if (node.querySelector("video")) return true;
    }
    return false;
  }

  function isXBlockedControl(element) {
    if (!element || typeof element.closest !== "function") return false;
    return Boolean(element.closest(X_BLOCKED_SELECTOR));
  }

  function xNodesContain(scope, node) {
    if (!scope || !node) return false;
    if (scope === node) return true;
    return typeof scope.contains === "function" && scope.contains(node);
  }

  function xAncestorDistance(a, b) {
    const chain = [];
    let node = a;
    let guard = 0;
    while (node && guard < 200) {
      chain.push(node);
      node = node.parentElement || null;
      guard += 1;
    }
    let other = b;
    let steps = 0;
    guard = 0;
    while (other && guard < 200) {
      const idx = chain.indexOf(other);
      if (idx !== -1) return idx + steps;
      other = other.parentElement || null;
      steps += 1;
      guard += 1;
    }
    return 999;
  }

  /**
   * Resolves the tweet URL for whatever was actually clicked.
   *
   * Candidates are status links inside the clicked tweet scope; links that
   * belong to a nested quote container (deeper scope containing the target)
   * win, then time-stamped timestamp anchors, then the closest link in DOM.
   */
  function resolveXTweetUrl(target, root, origin) {
    if (!root || typeof root.querySelectorAll !== "function") return null;
    const candidates = [];
    root.querySelectorAll('a[href*="/status/"]').forEach((anchor) => {
      const href = anchor.getAttribute && anchor.getAttribute("href");
      let info = parseXStatusUrl(href, origin);
      let derived = false;
      if (!info) {
        // e.g. /user/status/1/analytics: used only when no permalink exists.
        const sub = X_STATUS_SUB_RE.exec(String(href || "").replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0]);
        info = sub ? parseXStatusUrl(sub[1], origin) : null;
        derived = Boolean(info);
      }
      if (!info) return;
      const scope =
        (anchor.closest && anchor.closest('[role="group"], article, [data-testid="cellInnerDiv"]')) || root;
      if (!derived && scope !== root && !xNodesContain(scope, target)) return;
      // A status link inside a quote card belongs to the quote, not to this tweet.
      const quote = anchor.parentElement && anchor.parentElement.closest('div[role="link"]');
      if (quote && quote !== root && xNodesContain(root, quote) && !xNodesContain(quote, target)) return;
      let depth = 0;
      let node = scope;
      while (node && node !== root && depth < 50) {
        node = node.parentElement || null;
        depth += 1;
      }
      candidates.push({
        info: info,
        derived: derived,
        scope: scope,
        depth: depth,
        hasTime: Boolean(anchor.querySelector && anchor.querySelector("time")),
        distance: xAncestorDistance(target, anchor)
      });
    });
    if (!candidates.length) return null;
    candidates.sort((a, b) => {
      if (a.derived !== b.derived) return a.derived ? 1 : -1;
      if (a.depth !== b.depth) return b.depth - a.depth;
      if (a.hasTime !== b.hasTime) return a.hasTime ? -1 : 1;
      return a.distance - b.distance;
    });
    return candidates[0].info;
  }

  /**
   * Classifies an X click before interception:
   *   media   – keep native lightbox/video
   *   reply   – comment button/count → open current tweet detail
   *   anchor  – regular anchor → generic link path
   *   native  – like/retweet/bookmark/share/inputs/controls → leave to X
   *   tweet   – tweet body, timestamp-less text, surrounding click area
   *   none    – not related to a tweet
   */
  function classifyXClick(deepTarget, origin) {
    if (!deepTarget) return { action: "none" };
    const element = deepTarget.nodeType === 1 ? deepTarget : deepTarget.parentElement || null;
    if (!element || typeof element.closest !== "function") return { action: "none" };

    if (isXMediaClick(element)) return { action: "media" };

    if (isXReplyTarget(element)) {
      const root = element.closest("article") || element.closest('[data-testid="cellInnerDiv"]');
      const resolved = resolveXTweetUrl(element, root, origin);
      return resolved ? { action: "reply", url: resolved.url, id: resolved.id } : { action: "native" };
    }

    const anchor = element.closest("a[href]");
    if (anchor) return { action: "anchor" };

    const owner = element.closest("article");
    if (owner && isXVideoRegion(element, owner)) return { action: "media" };

    if (isXBlockedControl(element)) return { action: "native" };

    const textEl = element.closest('[data-testid="tweetText"]');
    const article = element.closest("article");

    // Anything with its own role or card id inside the tweet is not "the tweet".
    for (let node = element; article && node && node !== article; node = node.parentElement) {
      const role = node.getAttribute("role") || "";
      const testId = node.getAttribute("data-testid") || "";
      if (testId.indexOf("card") === 0) return { action: "native" };
      if (!role || role === "group" || role === "presentation" || role === "none") continue;
      if (role !== "link") return { action: "native" };
      // Quoted tweet: only ever open its own permalink, never the outer one.
      const own = resolveXTweetUrl(element, node, origin);
      return own ? { action: "tweet", url: own.url, id: own.id } : { action: "native" };
    }

    const cell = element.closest('[data-testid="cellInnerDiv"]');
    if (!textEl && !article) return { action: "none" };
    const root = article || cell;
    const resolved = resolveXTweetUrl(element, root, origin);
    if (!resolved) return { action: "native" };
    return { action: "tweet", url: resolved.url, id: resolved.id, selectionScope: textEl || article };
  }

  /** Gemini / AI Studio keep URLs in data attributes rather than href. */
  function extractDataUrl(element) {
    if (!element || typeof element.getAttribute !== "function") return "";
    const attributes = ["href", "data-href", "data-url", "data-link", "data-target-url"];
    for (let i = 0; i < attributes.length; i += 1) {
      const value = element.getAttribute(attributes[i]);
      if (!value) continue;
      if (IGNORED_HREF_RE.test(value) || value.startsWith("#")) continue;
      try {
        return new URL(value, document.baseURI).href;
      } catch (error) {
        /* keep looking */
      }
    }
    return "";
  }

  function findGeminiLink(element) {
    return closestDeep(
      element,
      'a[href], a[data-href], a[data-url], [role="link"], [data-href], [data-url], ' +
        '[data-test-id="conversation"], [data-test-id="history-item"]'
    );
  }

  /** Pagination hints consumed by the shared policy. */
  function googleAnchorHints(anchor) {
    if (!anchor) return { id: "", text: "", inNav: false };
    const inNav = Boolean(anchor.closest && (anchor.closest("#botstuff") || anchor.closest('[role="navigation"]')));
    return {
      id: anchor.id || "",
      text: (anchor.textContent || "").trim().slice(0, 64),
      inNav: inNav
    };
  }

  return {
    getDeepTarget: getDeepTarget,
    closestDeep: closestDeep,
    findAnchor: findAnchor,
    hasTextSelection: hasTextSelection,
    selectedTextWithin: selectedTextWithin,
    ignoreReason: ignoreReason,
    setMarkup: setMarkup,
    isXMediaClick: isXMediaClick,
    parseXStatusUrl: parseXStatusUrl,
    isXReplyTarget: isXReplyTarget,
    isXBlockedControl: isXBlockedControl,
    resolveXTweetUrl: resolveXTweetUrl,
    classifyXClick: classifyXClick,
    extractDataUrl: extractDataUrl,
    findGeminiLink: findGeminiLink,
    googleAnchorHints: googleAnchorHints
  };
});


/**
 * OpenTabPilot accent / theme engine.
 *
 * Turns a four-colour palette (primary, secondary, tertiary, quaternary) into the MD3
 * token set used by design/md3.css, for light and dark schemes. Pure and
 * DOM-free so both platforms and the unit tests share one implementation.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotTheme = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_COLORS = { primary: "#526B83", secondary: "#A9BCCE", tertiary: "#18232E", quaternary: "#B5654A" };

  const PRESETS = [
    { id: "default", colors: DEFAULT_COLORS },
    { id: "ocean", colors: { primary: "#3B5BA9", secondary: "#9FB3D9", tertiary: "#131C33", quaternary: "#D08A3E" } },
    { id: "forest", colors: { primary: "#3F6B52", secondary: "#A6C1B2", tertiary: "#12231A", quaternary: "#C9A227" } },
    { id: "amber", colors: { primary: "#8A6218", secondary: "#D8C299", tertiary: "#241B0D", quaternary: "#3F7CAC" } },
    { id: "rose", colors: { primary: "#8E4358", secondary: "#D3ABB6", tertiary: "#29121A", quaternary: "#3E8E8A" } },
    { id: "violet", colors: { primary: "#5B4B9E", secondary: "#B7AEDB", tertiary: "#18132E", quaternary: "#C98A3C" } }
  ];

  const DEFAULT_ACCENT = Object.freeze({
    preset: "default",
    custom: DEFAULT_COLORS
  });

  const THEMES = ["system", "light", "dark"];

  /* ------------------------------------------------------------- colour math */

  function normalizeHex(value) {
    if (typeof value !== "string") return "";
    let text = value.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(text)) {
      text = text
        .split("")
        .map(function (ch) {
          return ch + ch;
        })
        .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(text)) return "";
    return "#" + text.toUpperCase();
  }

  function hexToRgb(hex) {
    const clean = normalizeHex(hex);
    if (!clean) return null;
    return [
      parseInt(clean.slice(1, 3), 16),
      parseInt(clean.slice(3, 5), 16),
      parseInt(clean.slice(5, 7), 16)
    ];
  }

  function rgbToHsl(rgb) {
    const r = rgb[0] / 255;
    const g = rgb[1] / 255;
    const b = rgb[2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (max !== min) {
      const delta = max - min;
      s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
      if (max === r) h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / delta + 2) / 6;
      else h = ((r - g) / delta + 4) / 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  function hslToHex(h, s, l) {
    const hue = ((h % 360) + 360) % 360 / 360;
    const sat = Math.min(100, Math.max(0, s)) / 100;
    const lig = Math.min(100, Math.max(0, l)) / 100;

    function channel(p, q, t) {
      let value = t;
      if (value < 0) value += 1;
      if (value > 1) value -= 1;
      if (value < 1 / 6) return p + (q - p) * 6 * value;
      if (value < 1 / 2) return q;
      if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
      return p;
    }

    let r;
    let g;
    let b;
    if (sat === 0) {
      r = g = b = lig;
    } else {
      const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
      const p = 2 * lig - q;
      r = channel(p, q, hue + 1 / 3);
      g = channel(p, q, hue);
      b = channel(p, q, hue - 1 / 3);
    }

    function toHex(v) {
      return Math.round(v * 255)
        .toString(16)
        .padStart(2, "0");
    }

    return ("#" + toHex(r) + toHex(g) + toHex(b)).toUpperCase();
  }

  function srgbChannel(value) {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function luminance(hex) {
    const rgb = hexToRgb(hex) || [0, 0, 0];
    return 0.2126 * srgbChannel(rgb[0]) + 0.7152 * srgbChannel(rgb[1]) + 0.0722 * srgbChannel(rgb[2]);
  }

  /** Picks a legible foreground for a background colour. */
  function pickOn(background, darkInk, lightInk) {
    const lum = luminance(background);
    return lum > 0.42 ? darkInk || "#111820" : lightInk || "#FFFFFF";
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function hsl(seed, sat, light) {
    const base = rgbToHsl(hexToRgb(seed) || [0, 0, 0]);
    return hslToHex(base.h, clamp(sat, 0, 100), clamp(light, 0, 100));
  }

  /* ------------------------------------------------------------------ presets */

  function isPresetId(id) {
    return PRESETS.some(function (item) {
      return item.id === id;
    });
  }

  function getPreset(id) {
    return (
      PRESETS.find(function (item) {
        return item.id === id;
      }) || PRESETS[0]
    );
  }

  function normalizeColors(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      primary: normalizeHex(source.primary) || DEFAULT_COLORS.primary,
      secondary: normalizeHex(source.secondary) || DEFAULT_COLORS.secondary,
      tertiary: normalizeHex(source.tertiary) || DEFAULT_COLORS.tertiary,
      quaternary: normalizeHex(source.quaternary) || DEFAULT_COLORS.quaternary
    };
  }

  function normalizeAccent(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    const preset = source.preset === "custom" || isPresetId(source.preset) ? source.preset : "default";
    return {
      preset: preset,
      custom: normalizeColors(source.custom)
    };
  }

  function resolveColors(accent) {
    const config = normalizeAccent(accent);
    if (config.preset === "custom") return config.custom;
    return getPreset(config.preset).colors;
  }

  /* ------------------------------------------------------------------- tokens */

  function buildTokens(rawColors, scheme) {
    const colors = normalizeColors(rawColors);
    const dark = scheme === "dark";
    const p = rgbToHsl(hexToRgb(colors.primary));
    const s = rgbToHsl(hexToRgb(colors.secondary));
    const t = rgbToHsl(hexToRgb(colors.tertiary));
    const q = rgbToHsl(hexToRgb(colors.quaternary));
    const hue = p.h;

    const tokens = {};

    if (!dark) {
      tokens["--md-primary"] = colors.primary;
      tokens["--md-on-primary"] = pickOn(colors.primary, "#0E1419");
      tokens["--md-primary-container"] = hsl(colors.primary, clamp(p.s, 18, 55), 91);
      tokens["--md-on-primary-container"] = hsl(colors.primary, clamp(p.s, 24, 70), 14);
      tokens["--md-primary-fixed-dim"] = hsl(colors.primary, clamp(p.s, 24, 60), 78);

      tokens["--md-secondary"] = colors.secondary;
      tokens["--md-on-secondary"] = pickOn(colors.secondary, "#0E1419");
      tokens["--md-secondary-container"] = hsl(colors.secondary, clamp(s.s, 14, 46), 88);
      tokens["--md-on-secondary-container"] = hsl(colors.secondary, clamp(s.s, 18, 55), 15);

      tokens["--md-tertiary"] = colors.tertiary;
      tokens["--md-on-tertiary"] = pickOn(colors.tertiary, "#0E1419");
      tokens["--md-tertiary-container"] = hsl(colors.tertiary, clamp(t.s, 8, 34), 86);
      tokens["--md-on-tertiary-container"] = hsl(colors.tertiary, clamp(t.s, 10, 40), 13);

      tokens["--md-quaternary"] = colors.quaternary;
      tokens["--md-on-quaternary"] = pickOn(colors.quaternary, "#0E1419");
      tokens["--md-quaternary-container"] = hsl(colors.quaternary, clamp(q.s, 20, 60), 90);
      tokens["--md-on-quaternary-container"] = hsl(colors.quaternary, clamp(q.s, 24, 70), 14);

      tokens["--md-surface"] = hsl(colors.primary, 22, 98.6);
      tokens["--md-surface-dim"] = hsl(colors.primary, 16, 86);
      tokens["--md-surface-container-lowest"] = hsl(colors.primary, 30, 100);
      tokens["--md-surface-container-low"] = hsl(colors.primary, 22, 96.6);
      tokens["--md-surface-container"] = hsl(colors.primary, 20, 94.6);
      tokens["--md-surface-container-high"] = hsl(colors.primary, 18, 92);
      tokens["--md-surface-container-highest"] = hsl(colors.primary, 16, 89);
      tokens["--md-on-surface"] = hsl(colors.primary, 24, 11);
      tokens["--md-on-surface-variant"] = hsl(colors.primary, 10, 31);
      tokens["--md-outline"] = hsl(colors.primary, 8, 52);
      tokens["--md-outline-variant"] = hsl(colors.primary, 12, 83);
      tokens["--md-inverse-surface"] = hsl(colors.primary, 16, 18);
      tokens["--md-inverse-on-surface"] = hsl(colors.primary, 20, 95);
      tokens["--md-inverse-primary"] = hsl(colors.primary, clamp(p.s, 24, 62), 80);

      tokens["--md-error"] = "#B3261E";
      tokens["--md-on-error"] = "#FFFFFF";
      tokens["--md-error-container"] = "#F9DEDC";
      tokens["--md-on-error-container"] = "#410E0B";
    } else {
      tokens["--md-primary"] = hsl(colors.primary, clamp(p.s, 28, 70), 78);
      tokens["--md-on-primary"] = hsl(colors.primary, clamp(p.s, 34, 64), 16);
      tokens["--md-primary-container"] = hsl(colors.primary, clamp(p.s, 22, 46), 30);
      tokens["--md-on-primary-container"] = hsl(colors.primary, clamp(p.s, 34, 76), 90);
      tokens["--md-primary-fixed-dim"] = hsl(colors.primary, clamp(p.s, 26, 60), 70);

      tokens["--md-secondary"] = hsl(colors.secondary, clamp(s.s, 16, 46), 80);
      tokens["--md-on-secondary"] = hsl(colors.secondary, 18, 18);
      tokens["--md-secondary-container"] = hsl(colors.secondary, clamp(s.s, 12, 38), 30);
      tokens["--md-on-secondary-container"] = hsl(colors.secondary, 24, 91);

      tokens["--md-tertiary"] = hsl(colors.tertiary, 10, 82);
      tokens["--md-on-tertiary"] = hsl(colors.tertiary, 10, 18);
      tokens["--md-tertiary-container"] = hsl(colors.tertiary, 12, 30);
      tokens["--md-on-tertiary-container"] = hsl(colors.tertiary, 12, 90);

      tokens["--md-quaternary"] = hsl(colors.quaternary, clamp(q.s, 26, 68), 76);
      tokens["--md-on-quaternary"] = hsl(colors.quaternary, 28, 16);
      tokens["--md-quaternary-container"] = hsl(colors.quaternary, clamp(q.s, 18, 40), 30);
      tokens["--md-on-quaternary-container"] = hsl(colors.quaternary, 30, 90);

      tokens["--md-surface"] = hslToHex(hue, 20, 8.5);
      tokens["--md-surface-dim"] = hslToHex(hue, 18, 7);
      tokens["--md-surface-container-lowest"] = hslToHex(hue, 22, 6.5);
      tokens["--md-surface-container-low"] = hslToHex(hue, 18, 11);
      tokens["--md-surface-container"] = hslToHex(hue, 16, 13.2);
      tokens["--md-surface-container-high"] = hslToHex(hue, 15, 16.8);
      tokens["--md-surface-container-highest"] = hslToHex(hue, 14, 21);
      tokens["--md-on-surface"] = hslToHex(hue, 16, 90);
      tokens["--md-on-surface-variant"] = hslToHex(hue, 10, 76);
      tokens["--md-outline"] = hslToHex(hue, 8, 60);
      tokens["--md-outline-variant"] = hslToHex(hue, 12, 30);
      tokens["--md-inverse-surface"] = hslToHex(hue, 14, 90);
      tokens["--md-inverse-on-surface"] = hslToHex(hue, 16, 16);
      tokens["--md-inverse-primary"] = colors.primary;

      tokens["--md-error"] = "#F2B8B5";
      tokens["--md-on-error"] = "#601410";
      tokens["--md-error-container"] = "#8C1D18";
      tokens["--md-on-error-container"] = "#F9DEDC";
    }

    return tokens;
  }

  function resolveScheme(themeMode, systemPrefersDark) {
    if (themeMode === "dark") return "dark";
    if (themeMode === "light") return "light";
    return systemPrefersDark ? "dark" : "light";
  }

  return {
    DEFAULT_COLORS: DEFAULT_COLORS,
    DEFAULT_ACCENT: DEFAULT_ACCENT,
    PRESETS: PRESETS,
    THEMES: THEMES,
    normalizeHex: normalizeHex,
    hexToRgb: hexToRgb,
    rgbToHsl: rgbToHsl,
    hslToHex: hslToHex,
    luminance: luminance,
    pickOn: pickOn,
    isPresetId: isPresetId,
    getPreset: getPreset,
    normalizeColors: normalizeColors,
    normalizeAccent: normalizeAccent,
    resolveColors: resolveColors,
    buildTokens: buildTokens,
    resolveScheme: resolveScheme
  };
});


/**
 * OpenTabPilot diagnostic log ring buffer (shared by both platforms).
 *
 * Keeps the last MAX entries in memory for export; only warnings and errors
 * are echoed to the console so routine UI recovery never spams DevTools.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotLog = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX = 400;
  const PREFIX = "[OpenTabPilot]";
  const entries = [];
  const listeners = [];

  function safeDetail(detail) {
    if (detail === undefined) return "";
    try {
      if (detail instanceof Error) return detail.name + ": " + detail.message;
      if (typeof detail === "string") return detail.slice(0, 500);
      return JSON.stringify(detail).slice(0, 500);
    } catch (error) {
      return String(detail).slice(0, 500);
    }
  }

  function stamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return (
      d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " +
      pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds())
    );
  }

  function push(level, scope, event, detail) {
    const entry = { time: Date.now(), level: level, scope: scope || "app", event: event || "", detail: safeDetail(detail) };
    entries.push(entry);
    if (entries.length > MAX) entries.splice(0, entries.length - MAX);
    if (listeners.length) {
      listeners.forEach((fn) => { try { fn(entry); } catch (e) {} });
    }
    return entry;
  }

  function info(scope, event, detail) {
    return push("info", scope, event, detail);
  }

  function warn(scope, event, detail) {
    try { console.warn(PREFIX + " " + scope + " " + event + (detail === undefined ? "" : " " + safeDetail(detail))); } catch (e) {}
    return push("warn", scope, event, detail);
  }

  function error(scope, event, detail) {
    try { console.error(PREFIX + " " + scope + " " + event + (detail === undefined ? "" : " " + safeDetail(detail))); } catch (e) {}
    return push("error", scope, event, detail);
  }

  function clear() {
    entries.length = 0;
  }

  function list() {
    return entries.slice();
  }

  function exportText(header) {
    const out = [];
    out.push("# OpenTabPilot diagnostic log");
    if (header) out.push("# " + String(header).slice(0, 300));
    out.push("# entries: " + entries.length);
    entries.forEach((e) => {
      out.push(stampFrom(e.time) + " [" + e.level + "] " + e.scope + " :: " + e.event + (e.detail ? " :: " + e.detail : ""));
    });
    return out.join("\n") + "\n";
  }

  function stampFrom(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, "0");
    return (
      d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " +
      pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds())
    );
  }

  return {
    PREFIX: PREFIX,
    MAX: MAX,
    info: info,
    warn: warn,
    error: error,
    clear: clear,
    list: list,
    exportText: exportText
  };
});


/**
 * OpenTabPilot source-list import / export.
 *
 * One versioned JSON format used by both platforms and by the round-1 plain
 * array form (so existing exports / hand-written lists still import).
 *
 * {
 *   "format": "opentabpilot.source-list",
 *   "version": 1,
 *   "exportedAt": "2026-12-19T00:00:00.000Z",
 *   "app": { "name": "OpenTabPilot", "version": "1.0.0" },
 *   "sources": [ { "domain": "github.com", "name": "GitHub", "auto": true, "url": "https://github.com" } ]
 * }
 */
(function (root, factory) {
  "use strict";

  let Config = null;
  if (typeof module === "object" && module !== null && typeof require === "function") {
    try {
      Config = require("./config.js");
    } catch (error) {
      Config = null;
    }
  }
  if (!Config && root) Config = root.OpenTabPilotConfig;

  const api = factory(Config);

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotTransfer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (Config) {
  "use strict";

  const FORMAT = "opentabpilot.source-list";
  const FORMAT_VERSION = 1;
  const MAX_ENTRIES = 2000;

  function fail(error) {
    return { ok: false, error: error };
  }

  function makeUrl(domain) {
    return "https://" + String(domain || "").replace(/^\*\./, "");
  }

  function buildExport(config, meta, now) {
    const list = (config && Array.isArray(config.whitelist) ? config.whitelist : []).map(function (entry) {
      return {
        domain: entry.domain,
        name: entry.name,
        auto: entry.auto !== false,
        url: makeUrl(entry.domain)
      };
    });

    return {
      format: FORMAT,
      version: FORMAT_VERSION,
      exportedAt: (now || new Date()).toISOString(),
      app: {
        name: (meta && meta.name) || "OpenTabPilot",
        version: (meta && meta.platforms
          ? (meta.platforms.browser || meta.platforms.userscript || {}).build
          : "") || ""
      },
      sources: list
    };
  }

  function serializeExport(payload) {
    return JSON.stringify(payload, null, 2) + "\n";
  }

  function entryFromRaw(entry) {
    if (typeof entry === "string") {
      return { domain: entry, name: entry, auto: true };
    }
    if (!entry || typeof entry !== "object") return null;
    const domain = entry.domain || entry.host || entry.url || entry.href || "";
    const name = typeof entry.name === "string" && entry.name.trim() ? entry.name.trim() : "";
    const autoValue = entry.auto === undefined ? !name : entry.auto !== false;
    return { domain: domain, name: name || domain, auto: autoValue };
  }

  /**
   * @param {string} text raw file contents
   * @returns {{ok:true, entries:Array, version:number} | {ok:false, error:string}}
   */
  function parseImport(text, options) {
    const opts = options || {};
    if (typeof text !== "string" || !text.trim()) return fail("transfer.error.invalidJson");

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      return fail("transfer.error.invalidJson");
    }

    let rawList = null;
    let version = 0;

    if (Array.isArray(parsed)) {
      rawList = parsed; // round-1 / hand-written array of strings or objects
    } else if (parsed && typeof parsed === "object") {
      if (parsed.format !== FORMAT) return fail("transfer.error.wrongFormat");
      version = Number(parsed.version);
      if (!Number.isFinite(version) || version < 1) return fail("transfer.error.unsupportedVersion");
      if (version > FORMAT_VERSION) return fail("transfer.error.unsupportedVersion");
      if (!Array.isArray(parsed.sources)) return fail("transfer.error.noSources");
      rawList = parsed.sources;
    } else {
      return fail("transfer.error.wrongFormat");
    }

    const seen = Object.create(null);
    const entries = [];

    rawList.forEach(function (item) {
      const mapped = entryFromRaw(item);
      if (!mapped) return;
      const domain = Config.normalizeHost(mapped.domain);
      if (!domain || seen[domain]) return;
      seen[domain] = true;
      entries.push({ domain: domain, name: mapped.name || domain, auto: mapped.auto });
    });

    if (!entries.length) return fail("transfer.error.noSources");
    if (entries.length > (opts.max || MAX_ENTRIES)) return fail("transfer.error.tooMany");

    return { ok: true, entries: entries, version: version };
  }

  /**
   * Union merge: existing entries win, except an auto-named existing entry
   * adopts a custom name brought in by the import.
   */
  function mergeLists(existing, incoming) {
    const base = Config.normalizeWhitelist(existing);
    const list = base.map(function (entry) {
      return { domain: entry.domain, name: entry.name, auto: entry.auto };
    });
    const index = Object.create(null);
    list.forEach(function (entry, position) {
      index[entry.domain] = position;
    });

    let added = 0;
    let updated = 0;
    let skipped = 0;

    Config.normalizeWhitelist(incoming, []).forEach(function (entry) {
      if (entry.domain in index) {
        const current = list[index[entry.domain]];
        const incomingHasName = entry.name && entry.name !== entry.domain;
        if (current.auto && incomingHasName && entry.auto === false) {
          current.name = entry.name;
          current.auto = false;
          updated += 1;
        } else {
          skipped += 1;
        }
        return;
      }
      index[entry.domain] = list.length;
      list.push({ domain: entry.domain, name: entry.name, auto: entry.auto });
      added += 1;
    });

    return { list: list, added: added, updated: updated, skipped: skipped };
  }

  function replaceList(incoming) {
    return Config.normalizeWhitelist(incoming);
  }

  /** Counts duplicates/overlaps without mutating anything (for the import dialog). */
  function previewImport(existing, incoming) {
    const have = Object.create(null);
    Config.normalizeWhitelist(existing).forEach(function (entry) {
      have[entry.domain] = true;
    });
    const entries = Config.normalizeWhitelist(incoming, []);
    const duplicate = entries.filter(function (entry) {
      return Boolean(have[entry.domain]);
    }).length;
    return { total: entries.length, duplicate: duplicate, fresh: entries.length - duplicate };
  }

  return {
    FORMAT: FORMAT,
    FORMAT_VERSION: FORMAT_VERSION,
    MAX_ENTRIES: MAX_ENTRIES,
    buildExport: buildExport,
    serializeExport: serializeExport,
    parseImport: parseImport,
    mergeLists: mergeLists,
    replaceList: replaceList,
    previewImport: previewImport
  };
});


/**
 * OpenTabPilot shared About page.
 *
 * Renders the same information architecture into the extension popup and the
 * userscript floating panel. All copy, version numbers, release notes and
 * license facts come from i18n + version.json, never from hard-coded strings.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotAbout = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const ICONS = {
    repo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.5-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 1.9 5.4 2.2 5.4 2.2a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 8.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    external: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-8.5 8.5M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>'
  };

  /**
   * Trusted Types safe: parse markup with DOMParser and adopt the node with
   * importNode instead of assigning innerHTML (YouTube and other Google
   * properties enforce TrustedHTML and would throw on string assignment).
   */
  function setMarkup(node, markup) {
    if (!node) return;
    const shared = typeof globalThis !== "undefined" && globalThis.OpenTabPilotDom;
    if (shared && shared.setMarkup) {
      shared.setMarkup(node, markup);
      return;
    }
    const text = String(markup === undefined || markup === null ? "" : markup).trim();
    if (!text) return;
    try {
      const doc = new DOMParser().parseFromString(text, "text/html");
      const source = doc.body && doc.body.firstElementChild;
      if (!source) return;
      node.replaceChildren(document.importNode(source, true));
    } catch (error) {
      /* never throw on Trusted Types pages */
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function section(titleKey, t) {
    const wrap = el("section", "otp-about-section");
    wrap.appendChild(el("h3", "otp-about-section-title", t(titleKey)));
    return wrap;
  }

  function infoRow(labelKey, valueNode, t) {
    const row = el("div", "otp-about-row");
    row.appendChild(el("span", "otp-about-key", t(labelKey)));
    const value = el("span", "otp-about-value");
    if (typeof valueNode === "string") value.textContent = valueNode;
    else if (valueNode) value.appendChild(valueNode);
    row.appendChild(value);
    return row;
  }

  function bulletList(items) {
    const list = el("ul", "otp-about-list");
    (items || []).forEach(function (item) {
      list.appendChild(el("li", null, item));
    });
    return list;
  }

  /**
   * @param {HTMLElement} container
   * @param {object} options
   * @param {function} options.t          translation function
   * @param {object} options.meta         parsed version.json
   * @param {string} options.platform     "browser" | "userscript"
   * @param {string} options.logoMarkup   trusted inline SVG or <img> markup
   * @param {string} options.language     resolved language code
   */
  function render(container, options) {
    const t = options.t;
    const meta = options.meta;
    const platform = options.platform === "userscript" ? "userscript" : "browser";
    const language = options.language === "zh-CN" ? "zh-CN" : "en-US";
    const info = meta.platforms[platform];
    const release = meta.release;

    container.replaceChildren();
    container.classList.add("otp-about");

    /* ---- brand hero -------------------------------------------------- */
    const hero = el("header", "otp-about-hero");

    const logo = el("div", "otp-about-logo");
    setMarkup(logo, options.logoMarkup || "");
    logo.setAttribute("aria-hidden", "true");

    const brand = el("div", "otp-about-brand");
    brand.appendChild(el("h2", "otp-about-name", meta.name));
    brand.appendChild(el("p", "otp-about-tagline", t("app.taglineAbout")));

    const chips = el("div", "otp-about-chips");
    chips.appendChild(el("span", "otp-about-chip", "v" + info.version));
    chips.appendChild(el("span", "otp-about-chip otp-about-chip-tonal", info.channel));
    brand.appendChild(chips);

    hero.appendChild(logo);
    hero.appendChild(brand);
    container.appendChild(hero);

    container.appendChild(el("p", "otp-about-intro", t("about.intro")));

    /* ---- project ----------------------------------------------------- */
    const project = section("about.project.title", t);

    const repoLink = el("a", "otp-about-link");
    repoLink.href = meta.repo;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.title = t("about.openRepo");
    repoLink.appendChild(el("span", null, meta.repo.replace(/^https?:\/\//, "")));
    const repoIcon = el("span", "otp-about-link-icon");
    setMarkup(repoIcon, ICONS.external);
    repoLink.appendChild(repoIcon);

    project.appendChild(infoRow("about.project.name", meta.name, t));
    project.appendChild(infoRow("about.project.author", meta.author, t));
    project.appendChild(infoRow("about.project.repo", repoLink, t));
    project.appendChild(infoRow("about.project.version", "v" + info.version, t));
    project.appendChild(
      infoRow("about.project.platform", t(platform === "userscript" ? "about.platform.userscript" : "about.platform.browser"), t)
    );
    project.appendChild(infoRow("about.project.channel", info.channel, t));
    project.appendChild(infoRow("about.project.build", info.build, t));
    container.appendChild(project);

    /* ---- release ----------------------------------------------------- */
    const releaseSection = section("about.release.title", t);
    releaseSection.appendChild(infoRow("about.release.date", release.date, t));

    const notesBlock = el("div", "otp-about-block");
    notesBlock.appendChild(el("h4", "otp-about-block-title", t("about.release.notes")));
    notesBlock.appendChild(bulletList(release.notes[language]));
    releaseSection.appendChild(notesBlock);

    const highlightBlock = el("div", "otp-about-block");
    highlightBlock.appendChild(el("h4", "otp-about-block-title", t("about.release.highlights")));
    highlightBlock.appendChild(bulletList(release.highlights[language]));
    releaseSection.appendChild(highlightBlock);

    const knownBlock = el("div", "otp-about-block");
    knownBlock.appendChild(el("h4", "otp-about-block-title", t("about.release.known")));
    knownBlock.appendChild(bulletList(release.known[language]));
    releaseSection.appendChild(knownBlock);
    container.appendChild(releaseSection);

    /* ---- license ----------------------------------------------------- */
    const licenseSection = section("about.license.title", t);
    licenseSection.appendChild(infoRow("about.license.copyright", meta.copyright, t));
    licenseSection.appendChild(
      infoRow("about.license.name", meta.license ? meta.license : t("about.license.none"), t)
    );
    const deps = Array.isArray(meta.dependencies) ? meta.dependencies : [];
    licenseSection.appendChild(
      infoRow("about.license.deps", deps.length ? deps.join(", ") : t("about.license.depsNone"), t)
    );

    if (!meta.license) {
      licenseSection.appendChild(el("p", "otp-about-note", t("about.licenseNote")));
    }

    container.appendChild(licenseSection);
    return container;
  }

  return { render: render, ICONS: ICONS };
});


/**
 * OpenTabPilot shared application UI.
 *
 * Renders the main view (global control + site behaviour + source list),
 * the dedicated settings view (appearance / language / data & sync / reset /
 * about entry) and the about view on top of the shared modules. The browser
 * popup and the userscript floating panel both mount this exact app; only the
 * host adapter differs (storage, tab opening, cloud sync, theme colour API).
 */
(function (root, factory) {
  "use strict";

  const api = factory(root);

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotApp = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  const ICONS = {
    gear:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"/><path d="M19.4 13.5a7.7 7.7 0 0 0 0-3l1.7-1.3-1.8-3.1-2 .8a7.6 7.6 0 0 0-2.6-1.5L14.4 3h-4.8l-.3 2.4A7.6 7.6 0 0 0 6.7 6.9l-2-.8-1.8 3.1 1.7 1.3a7.7 7.7 0 0 0 0 3l-1.7 1.3 1.8 3.1 2-.8a7.6 7.6 0 0 0 2.6 1.5l.3 2.4h4.8l.3-2.4a7.6 7.6 0 0 0 2.6-1.5l2 .8 1.8-3.1-1.7-1.3Z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 11v6m4-6v6M7 7l1 13h8l1-13M9 7V4h6v3"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.2"/></svg>',
    warn:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4m0 3h.01M10.3 3.9 2.5 17.4A1.8 1.8 0 0 0 4 20h16a1.8 1.8 0 0 0 1.5-2.6L13.7 3.9a1.8 1.8 0 0 0-3.4 0Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };

  /* ------------------------------------------------------------ tiny helpers */

  /**
   * Trusted Types safe: parse markup with DOMParser and adopt the node with
   * importNode instead of assigning innerHTML (YouTube and other Google
   * properties enforce TrustedHTML and would throw on string assignment).
   */
  function setMarkup(node, markup) {
    if (!node) return;
    const shared = typeof globalThis !== "undefined" && globalThis.OpenTabPilotDom;
    if (shared && shared.setMarkup) {
      shared.setMarkup(node, markup);
      return;
    }
    const text = String(markup === undefined || markup === null ? "" : markup).trim();
    if (!text) return;
    try {
      const doc = new DOMParser().parseFromString(text, "text/html");
      const source = doc.body && doc.body.firstElementChild;
      if (!source) return;
      node.replaceChildren(document.importNode(source, true));
    } catch (error) {
      /* never throw on Trusted Types pages */
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function iconButton(name, label, onClick, className) {
    const button = el("button", "md-icon-button" + (className ? " " + className : ""));
    button.type = "button";
    button.setAttribute("aria-label", label);
    setMarkup(button, ICONS[name] || "");
    button.addEventListener("click", onClick);
    return button;
  }

  function switchControl(options) {
    const label = el("label", "md-switch" + (options.className ? " " + options.className : ""));
    label.setAttribute("aria-label", options.ariaLabel);
    if (options.id) label.htmlFor = options.id;
    const input = document.createElement("input");
    input.type = "checkbox";
    if (options.id) input.id = options.id;
    input.checked = Boolean(options.checked);
    input.disabled = Boolean(options.disabled);
    input.addEventListener("change", () => options.onChange(input.checked));
    label.append(input, el("span", "md-switch-track"), el("span", "md-switch-thumb"));
    return label;
  }

  function selectControl(options) {
    const select = document.createElement("select");
    select.setAttribute("aria-label", options.ariaLabel);
    options.options.forEach((option) => {
      const node = document.createElement("option");
      node.value = option[0];
      node.textContent = option[1];
      select.appendChild(node);
    });
    select.value = options.value;
    select.addEventListener("change", () => options.onChange(select.value));
    return select;
  }

  function row(title, hint, trailing) {
    const wrap = el("div", "md-row");
    const text = el("div", "md-row-text");
    text.appendChild(el("div", "md-row-title", title));
    if (hint) text.appendChild(el("span", "md-row-hint", hint));
    wrap.appendChild(text);
    if (trailing) wrap.appendChild(trailing);
    return wrap;
  }

  function sectionHead(titleKey, kickerKey, t, trailing) {
    const head = el("div", "md-section-head");
    head.appendChild(el("h2", null, t(titleKey)));
    if (trailing) head.appendChild(trailing);
    else if (kickerKey) head.appendChild(el("span", "md-eyebrow", t(kickerKey)));
    return head;
  }

  function fuzzyMatch(haystack, needle) {
    const text = String(haystack || "").toLowerCase();
    const query = String(needle || "").toLowerCase();
    if (!query) return true;
    if (text.indexOf(query) !== -1) return true;
    // ordered-subsequence fuzzy match so "gh" finds "github.com"
    let index = 0;
    for (let i = 0; i < query.length; i += 1) {
      index = text.indexOf(query[i], index);
      if (index === -1) return false;
      index += 1;
    }
    return true;
  }

  /* --------------------------------------------------------------- the app */

  function create(host) {
    const Config = root.OpenTabPilotConfig;
    const Theme = root.OpenTabPilotTheme;
    const Transfer = root.OpenTabPilotTransfer;
    const Policy = root.OpenTabPilotPolicy;
    const About = root.OpenTabPilotAbout;
    const I18N = host.i18n || {};
    const META = host.meta || {};
    const PLATFORM = host.platform || "browser";
    const capabilities = host.capabilities || {};
    const hooks = host.hooks || {};
    const config = host.config;
    const container = host.container;
    const overlay = host.overlayContainer || container;

    const state = {
      view: "main",
      aboutFrom: "main",
      sourcesOpen: host.sourcesOpenDefault === true,
      search: "",
      language: "en-US",
      cloud: { state: config.sync && config.sync.enabled ? "idle" : "off", reason: "" }
    };

    let tokens = {};
    let dark = false;
    let snackbar = null;
    let toastTimer = 0;
    let dialogOpen = null;
    let currentHost = host.currentHost || "";
    let paletteRefs = null;

    /* ------------------------------------------------------------- i18n */

    function t(key, vars) {
      const table = I18N[state.language] || I18N["en-US"] || {};
      let value = table[key];
      if (value === undefined) value = (I18N["en-US"] || {})[key];
      if (value === undefined) return key;
      if (vars) {
        Object.keys(vars).forEach((name) => {
          value = value.split("{" + name + "}").join(String(vars[name]));
        });
      }
      return value;
    }

    function resolveLanguageNow() {
      const systemLanguage = host.systemLanguage || (typeof navigator !== "undefined" ? navigator.language : "en-US");
      state.language = Config.resolveLanguage(config.language, systemLanguage);
      return state.language;
    }

    /* ------------------------------------------------------------ theming */

    function systemPrefersDark() {
      return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    }

    function styleElement(node) {
      if (!node) return;
      node.classList.add("otp");
      node.classList.toggle("otp-dark", dark);
      node.style.colorScheme = dark ? "dark" : "light";
      Object.keys(tokens).forEach((name) => node.style.setProperty(name, tokens[name]));
    }

    function applyThemeNow() {
      dark = Theme.resolveScheme(config.theme, systemPrefersDark()) === "dark";

      const colors = Theme.resolveColors(config.accent);
      tokens = Theme.buildTokens(colors, dark ? "dark" : "light");

      if (hooks.applyTheme) hooks.applyTheme(tokens, dark);
      styleElement(snackbar);
      if (dialogOpen && dialogOpen.scrim) styleElement(dialogOpen.scrim);
    }


    /* ---------------------------------------------------------- persistence */

    async function persist(toastKey) {
      try {
        await hooks.persist(Config.serializeConfig(config));
        if (toastKey) showToast(t(toastKey));
        return true;
      } catch (error) {
        console.error("[OpenTabPilot] persist failed", error);
        showToast(t("toast.saveFailed"));
        return false;
      }
    }

    /* ------------------------------------------------------------- snackbar */

    function showToast(message) {
      if (!snackbar) return;
      snackbar.textContent = message;
      snackbar.classList.add("is-open");
      clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => snackbar.classList.remove("is-open"), 2400);
    }

    /* --------------------------------------------------------------- dialog */

    function closeDialog(value) {
      const active = dialogOpen;
      if (!active) return;
      dialogOpen = null;
      active.scrim.classList.remove("is-open");
      window.setTimeout(() => active.scrim.remove(), 180);
      if (active.keyHandler) document.removeEventListener("keydown", active.keyHandler, true);
      active.resolve(value);
    }

    /**
     * @param {{title:string, body?:string, icon?:string, actions:Array<{label:string, value:string, tone?:string}>}} options
     * @returns {Promise<string|null>} selected action value or null when cancelled
     */
    function openDialog(options) {
      return new Promise((resolve) => {
        const scrim = el("div", "otp-dialog-scrim otp");
        scrim.setAttribute("role", "dialog");
        scrim.setAttribute("aria-modal", "true");

        const dialog = el("div", "otp-dialog");
        const iconWrap = el("div", "otp-dialog-icon");
        setMarkup(iconWrap, ICONS[options.icon || "warn"] || ICONS.warn);

        const headline = el("h2", "otp-dialog-headline", options.title);
        headline.id = "otpDialogHeadline";
        scrim.setAttribute("aria-labelledby", headline.id);
        const body = el("p", "otp-dialog-body", options.body || "");

        const actions = el("div", "otp-dialog-actions");
        const cancel = el("button", "md-button md-button-text", t("common.cancel"));
        cancel.type = "button";
        cancel.addEventListener("click", () => closeDialog(null));
        actions.appendChild(cancel);

        options.actions.forEach((action) => {
          const button = el(
            "button",
            "md-button md-button-text" + (action.tone === "danger" ? " otp-dialog-danger" : ""),
            action.label
          );
          button.type = "button";
          button.addEventListener("click", () => closeDialog(action.value));
          actions.appendChild(button);
        });

        dialog.append(iconWrap, headline, body, actions);
        scrim.appendChild(dialog);
        overlay.appendChild(scrim);
        styleElement(scrim);
        window.requestAnimationFrame(() => scrim.classList.add("is-open"));

        const keyHandler = (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeDialog(null);
          }
        };
        document.addEventListener("keydown", keyHandler, true);

        dialogOpen = {
          scrim: scrim,
          keyHandler: keyHandler,
          resolve: resolve
        };
        (actions.querySelectorAll("button")[1] || cancel).focus();
      });
    }

    /* ----------------------------------------------------- source list logic */

    function matchingEntry(hostName) {
      if (!hostName) return null;
      return (
        config.whitelist.find((entry) => {
          return Policy.hostMatches(hostName, entry);
        }) || null
      );
    }

    function entryMatchesQuery(entry, query) {
      if (!query) return true;
      const name = entry.name || "";
      const domain = entry.domain || "";
      const url = "https://" + domain.replace(/^\*\./, "");
      const bare = domain.replace(/^\*\./, "");
      return (
        fuzzyMatch(name, query) ||
        fuzzyMatch(domain, query) ||
        fuzzyMatch(bare, query) ||
        fuzzyMatch(url, query)
      );
    }

    async function addSource(rawDomain, customName) {
      const domain = Config.normalizeHost(rawDomain);
      if (!domain) {
        showToast(t("toast.invalid"));
        return;
      }
      if (config.whitelist.some((entry) => entry.domain === domain)) {
        showToast(t("toast.duplicate"));
        return;
      }

      config.whitelist = config.whitelist.concat([{ domain: domain, name: customName || domain, auto: !customName }]);
      await persist("toast.added");
      if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
      render();

      if (!customName && capabilities.fetchTitle && typeof hooks.fetchSiteName === "function") {
        const resolved = await hooks.fetchSiteName(domain);
        const entry = config.whitelist.find((item) => item.domain === domain);
        if (!entry || !entry.auto) return;
        if (!resolved || resolved === domain) {
          showToast(t("toast.fetchFailed"));
          return;
        }
        entry.name = resolved;
        await persist();
        if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        render();
      }
    }

    async function removeSource(domain, isCurrent) {
      const choice = await openDialog({
        title: isCurrent ? t("dialog.removeCurrentTitle") : t("dialog.removeTitle"),
        body: isCurrent ? t("dialog.removeCurrentBody", { domain: domain }) : t("dialog.removeBody", { domain: domain }),
        icon: "trash",
        actions: [{ label: t("common.remove"), value: "confirm", tone: "danger" }]
      });
      if (choice !== "confirm") return;

      config.whitelist = config.whitelist.filter((entry) => entry.domain !== domain);
      await persist("toast.removed");
      if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
      render();
    }

    function startRename(itemNode, entry) {
      const titleNode = itemNode.querySelector(".md-list-item-title");
      if (!titleNode) return;

      const input = document.createElement("input");
      input.type = "text";
      input.className = "otp-rename-input";
      input.value = entry.name || entry.domain;
      input.setAttribute("aria-label", t("main.sources.renameAria", { domain: entry.domain }));
      titleNode.replaceWith(input);
      input.focus();
      input.select();

      let done = false;
      const commit = async () => {
        if (done) return;
        done = true;
        const next = input.value.trim();
        if (next && next !== entry.domain && next !== entry.name) {
          entry.name = next;
          entry.auto = false;
          await persist("toast.saved");
          if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        }
        render();
      };

      input.addEventListener("blur", commit);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") input.blur();
        if (event.key === "Escape") {
          done = true;
          render();
        }
      });
    }

    function buildSourceItem(entry) {
      const item = el("div", "md-list-item otp-source-item");
      item.setAttribute("role", "listitem");

      const initial = String(entry.name || entry.domain).trim().slice(0, 2) || "?";
      const badge = el("span", "md-list-item-icon", initial);
      badge.setAttribute("aria-hidden", "true");

      const body = el("div", "md-list-item-body");
      const title = el("div", "md-list-item-title otp-source-name", entry.name || entry.domain);
      title.title = t("common.rename");
      title.addEventListener("click", () => startRename(item, entry));

      const custom = entry.name && entry.name !== entry.domain;
      const hint = entry.domain.startsWith("*.")
        ? t("main.sources.matchesWildcard")
        : t("main.sources.matchesSubdomains");
      const subtitle = el("div", "md-list-item-subtitle", custom ? entry.domain + " · " + hint : hint);
      body.append(title, subtitle);

      const removeLabel = t("main.sources.removeAria", { domain: entry.domain });
      const remove = iconButton("trash", removeLabel, () => removeSource(entry.domain, false), "otp-source-remove");

      item.append(badge, body, remove);
      return item;
    }

    function renderSourceItems(listNode, query) {
      listNode.replaceChildren();
      const sorted = config.whitelist.slice().sort((a, b) => {
        return (a.name || a.domain).toLowerCase().localeCompare((b.name || b.domain).toLowerCase());
      });
      const filtered = sorted.filter((entry) => entryMatchesQuery(entry, query));

      if (!config.whitelist.length) {
        listNode.appendChild(el("div", "md-empty", t("main.sources.empty")));
        return;
      }
      if (!filtered.length) {
        listNode.appendChild(el("div", "md-empty", t("main.sources.noMatch", { query: query })));
        return;
      }
      filtered.forEach((entry) => listNode.appendChild(buildSourceItem(entry)));
    }

    /* ----------------------------------------------------------- view builders */

    function buildTopBar(kind, titleKey) {
      const bar = el("header", "md-top-app-bar otp-topbar");

      if (kind === "main") {
        bar.appendChild(
          iconButton("gear", t("nav.settings"), () => {
            state.view = "settings";
            render();
          }, "otp-topbar-gear")
        );

        const brand = el("div", "otp-topbar-brand");
        const logo = el("span", "otp-topbar-logo");
        setMarkup(logo, host.logoMarkup || "");
        logo.setAttribute("aria-hidden", "true");
        brand.append(logo, el("span", "otp-topbar-name", META.name || "OpenTabPilot"));
        bar.appendChild(brand);

        if (host.chromeStyle === "panel" && capabilities.hasPanelClose) {
          bar.appendChild(iconButton("close", t("common.close"), () => hooks.onClose && hooks.onClose()));
        } else {
          const status = el("span", "md-status" + (config.enabled ? " is-on" : ""));
          status.appendChild(el("span", "md-status-dot"));
          status.appendChild(el("span", null, config.enabled ? t("status.on") : t("status.off")));
          bar.appendChild(status);
        }
        return bar;
      }

      bar.appendChild(
        iconButton("back", t("nav.back"), () => {
          if (kind === "about") state.view = state.aboutFrom === "settings" ? "settings" : "main";
          else state.view = "main";
          render();
        })
      );
      bar.appendChild(el("div", "md-top-app-bar-title", t(titleKey)));

      if (host.chromeStyle === "panel" && capabilities.hasPanelClose) {
        bar.appendChild(iconButton("close", t("common.close"), () => hooks.onClose && hooks.onClose()));
      }
      return bar;
    }

    function buildHero() {
      const hero = el("section", "otp-hero otp-hero-" + (config.enabled ? "on" : "off"));

      hero.appendChild(el("span", "otp-hero-kicker", t("main.global.kicker")));
      hero.appendChild(el("div", "otp-hero-state", config.enabled ? t("main.global.on") : t("main.global.off")));

      const label = el("label", "otp-switch-xl");
      label.setAttribute("aria-label", t("main.global.switchAria"));
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = "otpEnabled";
      input.checked = config.enabled !== false;
      input.addEventListener("change", async () => {
        config.enabled = input.checked;
        await persist(config.enabled ? "toast.enabled" : "toast.disabled");
        render();
      });
      const track = el("span", "otp-switch-xl-track");
      track.appendChild(el("span", "otp-switch-xl-thumb"));
      label.append(input, track);

      hero.append(label, el("p", "otp-hero-hint", config.enabled ? t("main.global.hintOn") : t("main.global.hintOff")));
      return hero;
    }

    function buildBehaviorSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("main.behavior.title", "main.behavior.kicker", t));

      const card = el("div", "md-card");
      card.appendChild(
        row(
          t("main.behavior.google.title"),
          t("main.behavior.google.hint"),
          switchControl({
            ariaLabel: t("main.behavior.google.aria"),
            checked: config.googleEnabled !== false,
            onChange: async (checked) => {
              config.googleEnabled = checked;
              await persist("toast.saved");
              render();
            }
          })
        )
      );
      card.appendChild(el("hr", "md-divider"));
      card.appendChild(
        row(
          t("main.behavior.paging.title"),
          t("main.behavior.paging.hint"),
          switchControl({
            ariaLabel: t("main.behavior.paging.aria"),
            checked: config.googlePagingNewTab === true,
            disabled: config.googleEnabled === false,
            onChange: async (checked) => {
              config.googlePagingNewTab = checked;
              await persist("toast.saved");
              render();
            }
          })
        )
      );
      section.appendChild(card);
      return section;
    }

    function buildSourcesSection() {
      const section = el("section", "md-section otp-sources");

      const head = el("button", "otp-source-head");
      head.type = "button";
      head.setAttribute("aria-expanded", String(state.sourcesOpen));
      head.setAttribute("aria-controls", "otpSourceBody");
      head.setAttribute("aria-label", state.sourcesOpen ? t("main.sources.collapseAria") : t("main.sources.expandAria"));

      head.appendChild(el("span", "otp-source-title", t("main.sources.title")));
      head.appendChild(el("span", "otp-count-badge", String(config.whitelist.length)));

      const spacer = el("span", "otp-source-spacer");
      head.appendChild(spacer);
      head.appendChild(el("span", "otp-source-summary", t("main.sources.count", { count: config.whitelist.length })));
      const chevron = el("span", "otp-chevron" + (state.sourcesOpen ? " is-open" : ""));
      setMarkup(chevron, ICONS.chevron);
      head.appendChild(chevron);

      head.addEventListener("click", () => {
        state.sourcesOpen = !state.sourcesOpen;
        render();
      });
      section.appendChild(head);

      if (!state.sourcesOpen) return section;

      const body = el("div", "otp-source-body");
      body.id = "otpSourceBody";

      const hostName = currentHost;
      const listed = matchingEntry(hostName);
      const bar = el("div", "otp-current-bar");

      const info = el("div", "otp-current-info");
      info.appendChild(el("span", "otp-current-label", t("main.sources.currentLabel")));
      info.appendChild(el("span", "otp-current-domain", hostName || t("common.none")));
      const chip = el("span", "otp-chip " + (listed ? "is-listed" : "is-new"), listed ? t("main.sources.alreadyListed") : t("main.sources.notListed"));
      info.appendChild(chip);
      bar.appendChild(info);

      const actions = el("div", "otp-current-actions");
      const addButton = el("button", "md-button md-button-tonal otp-btn-sm", t("main.sources.addCurrent"));
      addButton.type = "button";
      addButton.disabled = !hostName || Boolean(listed);
      addButton.addEventListener("click", () => addSource(hostName, null));

      const removeButton = el("button", "md-button md-button-danger otp-btn-sm", t("main.sources.removeCurrent"));
      removeButton.type = "button";
      removeButton.disabled = !listed;
      removeButton.addEventListener("click", () => {
        if (listed) removeSource(listed.domain, true);
      });

      actions.append(addButton, removeButton);
      bar.appendChild(actions);
      body.appendChild(bar);

      const search = el("label", "otp-search");
      const icon = el("span", "otp-search-icon");
      setMarkup(icon, ICONS.search);
      const input = document.createElement("input");
      input.type = "search";
      input.className = "otp-search-input";
      input.placeholder = t("main.sources.searchPlaceholder");
      input.setAttribute("aria-label", t("main.sources.searchAria"));
      input.value = state.search;
      input.autocomplete = "off";
      search.append(icon, input);
      body.appendChild(search);

      const list = el("div", "otp-source-list md-list");
      list.setAttribute("role", "list");
      renderSourceItems(list, state.search);
      input.addEventListener("input", () => {
        state.search = input.value;
        renderSourceItems(list, input.value);
      });
      body.appendChild(list);

      section.appendChild(body);
      return section;
    }

    function buildFooter() {
      const footer = el("footer", "otp-footer");
      const build = META.platforms && META.platforms[PLATFORM] ? META.platforms[PLATFORM].build : "";
      footer.appendChild(el("span", "otp-footer-brand", (META.name || "OpenTabPilot") + " · v" + build));

      const about = el("button", "md-button md-button-text otp-footer-link", t("main.footer.about"));
      about.type = "button";
      about.addEventListener("click", () => {
        state.view = "about";
        state.aboutFrom = "main";
        render();
      });
      footer.appendChild(about);
      return footer;
    }

    function buildMainView() {
      const view = el("section", "otp-view otp-view-main");
      view.appendChild(buildTopBar("main"));
      const scroll = el("div", "otp-scroll");
      scroll.append(buildHero(), buildBehaviorSection(), buildSourcesSection(), buildFooter());
      view.appendChild(scroll);
      return view;
    }

    /* ------------------------------------------------------- settings view */

    function paletteSwatch(colors) {
      const swatch = el("span", "otp-palette-swatch");
      swatch.style.background =
        "conic-gradient(from 200deg, " +
        colors.primary +
        " 0 25%, " +
        colors.secondary +
        " 25% 50%, " +
        colors.tertiary +
        " 50% 75%, " +
        colors.quaternary +
        " 75% 100%)";
      return swatch;
    }

    function buildPaletteSection() {
      const wrap = el("div", "otp-palette-block");
      wrap.appendChild(el("div", "otp-block-label", t("settings.palette.label")));

      const grid = el("div", "otp-palette-grid");
      grid.setAttribute("role", "group");
      grid.setAttribute("aria-label", t("settings.palette.label"));
      paletteRefs = { presets: [], customCard: null, customSwatch: null };

      const activePreset = config.accent.preset;

      Theme.PRESETS.forEach((preset) => {
        const card = el("button", "otp-palette-card" + (activePreset === preset.id ? " is-selected" : ""));
        card.type = "button";
        card.setAttribute("aria-pressed", String(activePreset === preset.id));
        card.setAttribute("aria-label", t("settings.palette.appliedAria", { name: t("settings.palette." + preset.id) }));
        card.appendChild(paletteSwatch(preset.colors));
        card.appendChild(el("span", "otp-palette-name", t("settings.palette." + preset.id)));
        if (activePreset === preset.id) {
          const mark = el("span", "otp-palette-check");
          setMarkup(mark, ICONS.check);
          card.appendChild(mark);
        }
        card.addEventListener("click", async () => {
          if (config.accent.preset === preset.id) return;
          config.accent.preset = preset.id;
          await persist("toast.palette");
          applyThemeNow();
          render();
        });
        paletteRefs.presets.push({ id: preset.id, node: card });
        grid.appendChild(card);
      });

      const customSelected = activePreset === "custom";
      const customCard = el("button", "otp-palette-card" + (customSelected ? " is-selected" : ""));
      customCard.type = "button";
      customCard.setAttribute("aria-pressed", String(customSelected));
      customCard.setAttribute(
        "aria-label",
        t("settings.palette.appliedAria", { name: t("settings.palette.custom") })
      );
      customCard.appendChild(paletteSwatch(config.accent.custom));
      customCard.appendChild(el("span", "otp-palette-name", t("settings.palette.custom")));
      if (customSelected) {
        const mark = el("span", "otp-palette-check");
        setMarkup(mark, ICONS.check);
        customCard.appendChild(mark);
      }
      customCard.addEventListener("click", async () => {
        if (config.accent.preset === "custom") return;
        config.accent.preset = "custom";
        await persist("toast.palette");
        applyThemeNow();
        render();
      });
      paletteRefs.customCard = customCard;
      paletteRefs.customSwatch = customCard.querySelector(".otp-palette-swatch");
      grid.appendChild(customCard);
      wrap.appendChild(grid);

      /* custom colour editor */
      const custom = el("div", "otp-custom-colors");
      const head = el("div", "otp-custom-head");
      head.appendChild(el("div", "otp-block-label", t("settings.custom.title")));
      const reset = el("button", "md-button md-button-text otp-btn-xs", t("settings.custom.reset"));
      reset.type = "button";
      reset.addEventListener("click", async () => {
        config.accent.custom = {
          primary: Theme.DEFAULT_COLORS.primary,
          secondary: Theme.DEFAULT_COLORS.secondary,
          tertiary: Theme.DEFAULT_COLORS.tertiary,
          quaternary: Theme.DEFAULT_COLORS.quaternary
        };
        if (config.accent.preset === "custom") config.accent.preset = "default";
        await persist("toast.palette");
        applyThemeNow();
        render();
      });
      head.appendChild(reset);
      custom.appendChild(head);

      const colors = ["primary", "secondary", "tertiary", "quaternary"];
      let errorNode = null;

      colors.forEach((key) => {
        const labelText = t("settings.custom." + key);
        const line = el("div", "otp-color-row");

        const picker = document.createElement("input");
        picker.type = "color";
        picker.className = "otp-color-picker";
        picker.value = config.accent.custom[key].toLowerCase();
        picker.setAttribute("aria-label", t("settings.custom.pickerAria", { label: labelText }));

        const hex = document.createElement("input");
        hex.type = "text";
        hex.className = "otp-hex-input";
        hex.value = config.accent.custom[key];
        hex.spellcheck = false;
        hex.autocomplete = "off";
        hex.maxLength = 7;
        hex.setAttribute("aria-label", t("settings.custom.hexAria", { label: labelText }));

        line.append(el("span", "otp-color-label", labelText), picker, hex);
        custom.appendChild(line);

        let persistTimer = 0;

        const applyLive = () => {
          const merged = {
            primary: config.accent.custom.primary,
            secondary: config.accent.custom.secondary,
            tertiary: config.accent.custom.tertiary,
            quaternary: config.accent.custom.quaternary
          };
          config.accent.preset = "custom";
          config.accent.custom = merged;
          applyThemeNow();
          refreshSelectedCard();
        };

        const commit = async () => {
          clearTimeout(persistTimer);
          await persist("toast.palette");
          if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        };

        const onColor = (value, source) => {
          const normalized = Theme.normalizeHex(value);
          if (!normalized) {
            if (errorNode) {
              errorNode.textContent = t("settings.custom.invalid");
              errorNode.classList.add("is-visible");
              hex.classList.add("is-invalid");
            }
            return;
          }
          if (errorNode) {
            errorNode.textContent = "";
            errorNode.classList.remove("is-visible");
            hex.classList.remove("is-invalid");
          }
          config.accent.custom[key] = normalized;
          if (source !== "hex") hex.value = normalized;
          if (source !== "picker") picker.value = normalized.toLowerCase();
          applyLive();
          clearTimeout(persistTimer);
          persistTimer = window.setTimeout(commit, 500);
        };

        picker.addEventListener("input", () => onColor(picker.value, "picker"));
        picker.addEventListener("change", commit);
        hex.addEventListener("input", () => onColor(hex.value, "hex"));
        hex.addEventListener("blur", () => {
          const normalized = Theme.normalizeHex(hex.value);
          if (normalized) {
            hex.value = normalized;
            commit();
          } else {
            hex.value = config.accent.custom[key];
            if (errorNode) {
              errorNode.textContent = "";
              errorNode.classList.remove("is-visible");
              hex.classList.remove("is-invalid");
            }
          }
        });
      });

      errorNode = el("div", "otp-inline-error");
      errorNode.setAttribute("role", "alert");
      custom.appendChild(errorNode);
      wrap.appendChild(custom);

      return wrap;
    }

    function setPaletteSelected(refs, target, selected) {
      if (!refs) return;
      refs.forEach((entry) => {
        entry.node.classList.toggle("is-selected", selected && entry === target);
        entry.node.setAttribute("aria-pressed", String(selected && entry === target));
        const old = entry.node.querySelector(".otp-palette-check");
        if (old) old.remove();
        if (selected && entry === target) {
          const mark = el("span", "otp-palette-check");
          setMarkup(mark, ICONS.check);
          entry.node.appendChild(mark);
        }
      });
    }

    function refreshSelectedCard() {
      if (!paletteRefs) return;
      const customActive = config.accent.preset === "custom";
      setPaletteSelected(paletteRefs.presets, paletteRefs.presets.find((e) => e.id === config.accent.preset), !customActive);
      if (paletteRefs.customCard) {
        paletteRefs.customCard.classList.toggle("is-selected", customActive);
        paletteRefs.customCard.setAttribute("aria-pressed", String(customActive));
        const old = paletteRefs.customCard.querySelector(".otp-palette-check");
        if (old) old.remove();
        if (customActive) {
          const mark = el("span", "otp-palette-check");
          setMarkup(mark, ICONS.check);
          paletteRefs.customCard.appendChild(mark);
        }
      }
      if (paletteRefs.customSwatch) {
        paletteRefs.customSwatch.style.background =
          "conic-gradient(from 200deg, " +
          config.accent.custom.primary +
          " 0 33.333%, " +
          config.accent.custom.secondary +
          " 33.333% 66.666%, " +
          config.accent.custom.tertiary +
          " 66.666% 100%)";
      }
    }

    function buildAppearanceSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.appearance.title", null, t));

      const card = el("div", "md-card");
      const selectWrap = el("span", "md-select otp-select-wide");
      selectWrap.appendChild(
        selectControl({
          ariaLabel: t("settings.theme.label"),
          value: config.theme,
          options: [
            ["system", t("settings.theme.system")],
            ["light", t("settings.theme.light")],
            ["dark", t("settings.theme.dark")]
          ],
          onChange: async (value) => {
            config.theme = Config.normalizeTheme(value);
            await persist("toast.theme");
            applyThemeNow();
            render();
          }
        })
      );
      card.appendChild(row(t("settings.theme.label"), "", selectWrap));
      section.appendChild(card);

      const paletteCard = el("div", "md-card otp-palette-card-wrap");
      paletteCard.appendChild(buildPaletteSection());
      section.appendChild(paletteCard);

      return section;
    }

    function buildLanguageSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.language.title", null, t));

      const card = el("div", "md-card");
      const selectWrap = el("span", "md-select otp-select-wide");
      selectWrap.appendChild(
        selectControl({
          ariaLabel: t("settings.language.label"),
          value: config.language,
          options: [
            ["system", t("settings.language.system")],
            ["zh-CN", t("settings.language.zhCN")],
            ["zh-TW", t("settings.language.zhTW")],
            ["en-US", t("settings.language.en")],
            ["ja", t("settings.language.ja")]
          ],
          onChange: async (value) => {
            config.language = Config.normalizeLanguage(value);
            resolveLanguageNow();
            await persist("toast.language");
            if (hooks.onLanguageChanged) hooks.onLanguageChanged(state.language);
            render();
          }
        })
      );
      card.appendChild(row(t("settings.language.label"), "", selectWrap));
      section.appendChild(card);
      return section;
    }

    function cloudStatusText() {
      if (!config.sync || !config.sync.enabled) return t("settings.sync.status.off");
      if (state.cloud.state === "ok") return t("settings.sync.status.ok");
      if (state.cloud.state === "error") return t("settings.sync.status.error", { reason: state.cloud.reason || "?" });
      return t("settings.sync.status.idle");
    }

    function buildDataSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.data.title", null, t));

      if (capabilities.cloudSync && hooks.cloud) {
        const card = el("div", "md-card");
        card.appendChild(
          row(
            t("settings.sync.title"),
            t("settings.sync.hint"),
            switchControl({
              ariaLabel: t("settings.sync.aria"),
              checked: Boolean(config.sync && config.sync.enabled),
              onChange: async (checked) => {
                config.sync = { enabled: checked };
                await persist(checked ? "toast.syncOn" : "toast.syncOff");
                try {
                  const result = await hooks.cloud.setEnabled(checked);
                  if (result && Array.isArray(result.whitelist)) {
                    config.whitelist = result.whitelist;
                    await persist();
                  }
                  state.cloud = result && result.status ? result.status : { state: checked ? "ok" : "off", reason: "" };
                } catch (error) {
                  state.cloud = { state: "error", reason: (error && error.message) || "error" };
                  showToast(t("settings.sync.status.error", { reason: state.cloud.reason }));
                }
                render();
              }
            })
          )
        );
        const statusLine = el("div", "otp-status-line");
        statusLine.appendChild(el("span", "otp-status-dot otp-status-" + (state.cloud.state || "idle")));
        statusLine.appendChild(el("span", "otp-status-text", cloudStatusText()));
        card.appendChild(statusLine);
        card.appendChild(el("p", "otp-note", t("settings.sync.note")));
        section.appendChild(card);
      }

      const ioCard = el("div", "md-card");
      const importButton = el("button", "md-button md-button-tonal otp-btn-sm", t("settings.import.button"));
      importButton.type = "button";
      importButton.addEventListener("click", () => runImport());
      ioCard.appendChild(row(t("settings.import.title"), t("settings.import.hint"), importButton));
      ioCard.appendChild(el("hr", "md-divider"));

      const exportButton = el("button", "md-button md-button-outlined otp-btn-sm", t("settings.export.button"));
      exportButton.type = "button";
      exportButton.addEventListener("click", () => runExport());
      ioCard.appendChild(row(t("settings.export.title"), t("settings.export.hint"), exportButton));
      section.appendChild(ioCard);

      const logsCard = el("div", "md-card");
      const logsButton = el("button", "md-button md-button-text otp-btn-sm", t("settings.logs.button"));
      logsButton.type = "button";
      logsButton.addEventListener("click", async () => {
        try {
          const Log = globalThis.OpenTabPilotLog;
          const text = Log ? Log.exportText("OpenTabPilot " + (META.version || "") + " (" + (META.build || META.buildDate || "") + ")") : "";
          const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
          await hooks.exportLogs(text, "opentabpilot-log-" + stamp + ".log");
          showToast(t("settings.logs.done", { count: Log ? Log.list().length : 0 }));
        } catch (error) {
          showToast(t("settings.logs.failed"));
        }
      });
      logsCard.appendChild(row(t("settings.logs.title"), t("settings.logs.hint"), logsButton));
      section.appendChild(logsCard);

      return section;
    }

    async function runExport() {
      try {
        const payload = Transfer.buildExport(config, META);
        const text = Transfer.serializeExport(payload);
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        await hooks.exportList(text, "opentabpilot-sources-" + stamp + ".json");
        showToast(t("settings.export.done", { count: payload.sources.length }));
      } catch (error) {
        console.error("[OpenTabPilot] export failed", error);
        showToast(t("settings.export.failed"));
      }
    }

    async function runImport() {
      let text = null;
      try {
        text = await hooks.importList();
      } catch (error) {
        showToast(t("transfer.error.readFailed"));
        return;
      }
      if (text === null || text === undefined) return;

      const parsed = Transfer.parseImport(text);
      if (!parsed.ok) {
        showToast(t(parsed.error, { count: Transfer.MAX_ENTRIES }));
        return;
      }

      const preview = Transfer.previewImport(config.whitelist, parsed.entries);
      const choice = await openDialog({
        title: t("settings.import.dialogTitle"),
        body: t("settings.import.dialogBody", { total: preview.total, duplicate: preview.duplicate }),
        icon: "info",
        actions: [
          { label: t("settings.import.merge"), value: "merge" },
          { label: t("settings.import.replace"), value: "replace", tone: "danger" }
        ]
      });
      if (!choice) return;

      if (choice === "merge") {
        const merged = Transfer.mergeLists(config.whitelist, parsed.entries);
        config.whitelist = merged.list;
        await persist();
        if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        showToast(t("settings.import.doneMerge", { added: merged.added, updated: merged.updated }));
      } else {
        config.whitelist = Transfer.replaceList(parsed.entries);
        await persist();
        if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        showToast(t("settings.import.doneReplace", { count: config.whitelist.length }));
      }
      render();
    }

    function buildResetSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.reset.title", "settings.reset.kicker", t));

      const card = el("div", "md-card");

      const appearanceButton = el("button", "md-button md-button-text otp-btn-sm", t("settings.reset.action"));
      appearanceButton.type = "button";
      appearanceButton.addEventListener("click", async () => {
        const choice = await openDialog({
          title: t("settings.reset.appearanceTitle"),
          body: t("settings.reset.appearanceBody"),
          icon: "warn",
          actions: [{ label: t("common.reset"), value: "confirm", tone: "danger" }]
        });
        if (choice !== "confirm") return;
        config.theme = "system";
        config.accent = Config.normalizeAccent(Config.DEFAULT_ACCENT);
        config.language = "system";
        resolveLanguageNow();
        await persist("settings.reset.doneAppearance");
        applyThemeNow();
        render();
      });
      card.appendChild(row(t("settings.reset.appearance"), t("settings.reset.appearanceHint"), appearanceButton));
      card.appendChild(el("hr", "md-divider"));

      const allButton = el("button", "md-button md-button-danger otp-btn-sm", t("settings.reset.action"));
      allButton.type = "button";
      allButton.addEventListener("click", async () => {
        const choice = await openDialog({
          title: t("settings.reset.allTitle"),
          body: t("settings.reset.allBody"),
          icon: "warn",
          actions: [{ label: t("common.reset"), value: "confirm", tone: "danger" }]
        });
        if (choice !== "confirm") return;

        const wasSyncing = Boolean(config.sync && config.sync.enabled);
        const position = config.panelPosition;
        const fresh = Config.defaultConfig({ platform: PLATFORM });
        if (position) fresh.panelPosition = position;
        Object.keys(fresh).forEach((key) => {
          config[key] = fresh[key];
        });
        resolveLanguageNow();
        await persist("settings.reset.doneAll");
        if (wasSyncing && hooks.cloud) {
          try {
            const result = await hooks.cloud.setEnabled(false);
            if (result && result.status) state.cloud = result.status;
          } catch (error) {
            /* disabling sync must never block the local reset */
          }
        }
        state.cloud = { state: "off", reason: "" };
        applyThemeNow();
        render();
      });
      card.appendChild(row(t("settings.reset.all"), t("settings.reset.allHint"), allButton));
      section.appendChild(card);
      return section;
    }

    function buildAboutEntrySection() {
      const section = el("section", "md-section");
      const button = el("button", "md-list-item otp-about-entry");
      button.type = "button";
      button.setAttribute("aria-label", t("settings.about.aria"));

      const iconWrap = el("span", "otp-about-entry-icon");
      setMarkup(iconWrap, host.logoMarkup || "");
      iconWrap.setAttribute("aria-hidden", "true");

      const body = el("span", "md-list-item-body");
      body.appendChild(el("span", "md-list-item-title", t("settings.about.title")));
      body.appendChild(el("span", "md-list-item-subtitle", t("settings.about.hint")));

      const chevron = el("span", "otp-chevron otp-chevron-static");
      setMarkup(chevron, ICONS.chevron);

      button.append(iconWrap, body, chevron);
      button.addEventListener("click", () => {
        state.view = "about";
        state.aboutFrom = "settings";
        render();
      });
      section.appendChild(button);
      return section;
    }

    function buildSettingsView() {
      const view = el("section", "otp-view otp-view-settings");
      view.appendChild(buildTopBar("settings", "settings.title"));

      const scroll = el("div", "otp-scroll otp-settings-scroll");
      scroll.append(
        buildAppearanceSection(),
        buildLanguageSection(),
        buildDataSection(),
        buildResetSection(),
        buildAboutEntrySection()
      );
      view.appendChild(scroll);
      return view;
    }

    function buildAboutView() {
      const view = el("section", "otp-view otp-view-about");
      view.appendChild(buildTopBar("about", "nav.about"));

      const scroll = el("div", "otp-scroll otp-about-scroll");
      const inner = el("div");
      scroll.appendChild(inner);
      About.render(inner, {
        t: t,
        meta: META,
        platform: PLATFORM,
        language: state.language === "zh-CN" ? "zh-CN" : state.language === "zh-TW" ? "zh-TW" : state.language === "ja" ? "ja" : "en-US",
        logoMarkup: host.logoMarkup || ""
      });
      view.appendChild(scroll);
      return view;
    }

    /* --------------------------------------------------------------- render */

    function render() {
      resolveLanguageNow();
      applyThemeNow();

      container.replaceChildren();
      const app = el("div", "otp-app");
      if (state.view === "settings") app.appendChild(buildSettingsView());
      else if (state.view === "about") app.appendChild(buildAboutView());
      else app.appendChild(buildMainView());
      container.appendChild(app);
    }

    function setCloudStatus(status) {
      state.cloud = status || { state: "off", reason: "" };
      if (state.view === "settings") render();
    }

    /* ----------------------------------------------------------------- boot */

    resolveLanguageNow();

    snackbar = el("div", "otp-snackbar otp");
    snackbar.setAttribute("role", "status");
    snackbar.setAttribute("aria-live", "polite");
    overlay.appendChild(snackbar);
    styleElement(snackbar);

    if (window.matchMedia) {
      const query = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = () => {
        if (config.theme === "system") {
          applyThemeNow();
          render();
        }
      };
      try {
        query.addEventListener("change", onChange);
      } catch (error) {
        if (typeof query.addListener === "function") query.addListener(onChange);
      }
    }

    render();

    return {
      render: render,
      refresh: render,
      setCloudStatus: setCloudStatus,
      showToast: showToast,
      openDialog: openDialog,
      addSource: addSource,
      t: t,
      getLanguage: () => state.language,
      setCurrentHost: (value) => {
        currentHost = value || "";
        if (state.view === "main") render();
      }
    };
  }

  return { create: create };
});


  /* ---------------------------------------------------------- platform */
  /* global GM_getValue, GM_setValue, GM_openInTab, GM_registerMenuCommand, GM_xmlhttpRequest */

/* ==========================================================================
   OpenTabPilot userscript runtime — platform adapter.
   Link interception, drag, GM storage, menus and the floating entry stay here;
   every view is rendered by the shared OpenTabPilotApp (same as the popup).
   ========================================================================== */

const Policy = window.OpenTabPilotPolicy;
const Dom = window.OpenTabPilotDom;
const ConfigAPI = window.OpenTabPilotConfig;
const AppAPI = window.OpenTabPilotApp;
const Log = window.OpenTabPilotLog;

const STORAGE_KEY = "otp_config";
const HOST_TAG = "opentabpilot-host";
const LEGACY_KEYS = [
  "fnt_enabled",
  "fnt_whitelist",
  "fnt_dark",
  "fnt_language",
  "fnt_theme",
  "fnt_pos",
  "fnt_all_google",
  "fnt_google_paging"
];

let config = ConfigAPI.defaultConfig({ platform: "userscript" });
let app = null;
let host = null;
let shadow = null;
let panelNode = null;
let fabNode = null;
let panelOpen = false;
let uiObserver = null;
let repairTimer = 0;
let buildingUI = false;

/* ------------------------------------------------------------------ storage */

function readLegacy() {
  const legacy = {};
  LEGACY_KEYS.forEach((key) => {
    try {
      legacy[key] = GM_getValue(key, undefined);
    } catch (error) {
      legacy[key] = undefined;
    }
  });
  return legacy;
}

function loadConfig() {
  let raw = null;
  try {
    raw = GM_getValue(STORAGE_KEY, null);
  } catch (error) {
    raw = null;
    if (Log) Log.error("config", "read-failed", error);
  }
  try {
    return ConfigAPI.migrateConfig(raw, readLegacy(), { platform: "userscript" });
  } catch (error) {
    if (Log) Log.error("config", "migrate-failed", error);
    return ConfigAPI.defaultConfig({ platform: "userscript" });
  }
}

function saveConfig(serialized) {
  try {
    GM_setValue(STORAGE_KEY, serialized || ConfigAPI.serializeConfig(config));
  } catch (error) {
    console.warn("[OpenTabPilot] save failed", error);
  }
  updateFabState();
}

/* ---------------------------------------------------------------- theme glue */

function applyThemeToHost(tokens, dark) {
  [fabNode, panelNode].forEach((node) => {
    if (!node) return;
    node.classList.toggle("otp-dark", dark);
    node.style.colorScheme = dark ? "dark" : "light";
    Object.keys(tokens).forEach((name) => node.style.setProperty(name, tokens[name]));
  });
}

function updateFabState() {
  if (!fabNode || !app) return;
  fabNode.classList.toggle("is-off", config.enabled === false);
  const label = app.t("app.openPanel");
  fabNode.setAttribute("aria-label", label);
  fabNode.setAttribute("data-tip", label);
}

/* -------------------------------------------------------------------- import/export */

function exportTextFile(text, filename) {
  return new Promise((resolve, reject) => {
    try {
      const blob = new Blob([text], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.style.display = "none";
      (document.body || document.documentElement).appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
}

function pickJsonFile() {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.style.display = "none";
    (document.body || document.documentElement).appendChild(input);

    let settled = false;
    const finish = (value, error) => {
      if (settled) return;
      settled = true;
      input.remove();
      if (error) reject(error);
      else resolve(value);
    };

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) {
        finish(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => finish(String(reader.result || ""));
      reader.onerror = () => finish(null, reader.error || new Error("read failed"));
      reader.readAsText(file);
    });
    input.addEventListener("cancel", () => finish(null));
    input.click();
  });
}

/* --------------------------------------------------------------------- title */

function decodeEntities(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function fetchSiteName(domain) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    try {
      GM_xmlhttpRequest({
        method: "GET",
        url: "https://" + domain + "/",
        timeout: 5000,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; OpenTabPilot/2.9)" },
        onload: (response) => {
          let name = "";
          if (response.status >= 200 && response.status < 400 && response.responseText) {
            const og = response.responseText.match(
              /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i
            );
            if (og && og[1]) name = og[1].trim();
            if (!name) {
              const title = response.responseText.match(/<title[^>]*>([^<]*)<\/title>/i);
              if (title && title[1]) name = decodeEntities(title[1]).trim();
            }
          }
          name = name.replace(/\s+/g, " ");
          if (name.length > 24) name = name.slice(0, 24) + "…";
          done(name || domain);
        },
        onerror: () => done(domain),
        ontimeout: () => done(domain)
      });
    } catch (error) {
      done(domain);
    }
  });
}

/* ------------------------------------------------------------------ positioning */

function clampPosition() {
  const pos = config.panelPosition || (config.panelPosition = { right: 16, bottom: 80 });
  const vw = Math.max(320, Number(window.innerWidth) || 0);
  const vh = Math.max(240, Number(window.innerHeight) || 0);
  const edge = 4;
  const maxRight = Math.max(edge, vw - 72);
  const maxBottom = Math.max(edge, vh - 72);
  const right = Number(pos.right);
  const bottom = Number(pos.bottom);
  pos.right = Number.isFinite(right) ? Math.min(Math.max(edge, Math.round(right)), maxRight) : 16;
  pos.bottom = Number.isFinite(bottom) ? Math.min(Math.max(edge, Math.round(bottom)), maxBottom) : 80;
  return pos;
}

/** Inline !important isolation so page/global CSS cannot move or hide the host. */
function styleHost() {
  if (!host) return;
  const pos = config.panelPosition;
  const props = {
    position: "fixed",
    right: pos.right + "px",
    bottom: pos.bottom + "px",
    left: "auto",
    top: "auto",
    width: "auto",
    height: "auto",
    "min-width": "0",
    "min-height": "0",
    "max-width": "none",
    "max-height": "none",
    margin: "0",
    padding: "0",
    border: "0",
    transform: "none",
    filter: "none",
    "clip-path": "none",
    opacity: "1",
    visibility: "visible",
    display: "block",
    overflow: "visible",
    background: "transparent",
    "box-sizing": "content-box",
    "pointer-events": "auto",
    "z-index": "2147483647"
  };
  Object.keys(props).forEach((name) => host.style.setProperty(name, props[name], "important"));
}

function applyPosition() {
  if (!host) return;
  clampPosition();
  host.style.setProperty("right", config.panelPosition.right + "px", "important");
  host.style.setProperty("bottom", config.panelPosition.bottom + "px", "important");
  layoutPanel();
}

/** Keeps the panel inside the viewport and anchored to the floating entry. */
function layoutPanel() {
  if (!panelNode) return;
  const vw = Math.max(320, Number(window.innerWidth) || 0);
  const vh = Math.max(240, Number(window.innerHeight) || 0);
  const panelWidth = Math.min(384, vw - 24);
  panelNode.style.maxHeight = Math.max(200, Math.min(720, vh - config.panelPosition.bottom - 80)) + "px";
  panelNode.style.width = panelWidth + "px";
  let shift = 0;
  if (fabNode) {
    try {
      const fabRect = fabNode.getBoundingClientRect();
      const hostRight = fabRect.right || vw - config.panelPosition.right;
      if (hostRight - panelWidth < 12) shift = hostRight - (12 + panelWidth);
      if (hostRight - shift > vw - 12) shift = hostRight - (vw - 12);
    } catch (error) {
      /* layout not available yet */
    }
  }
  panelNode.style.right = shift + "px";
}

function verifyPosition() {
  if (!fabNode) return false;
  try {
    const rect = fabNode.getBoundingClientRect();
    const vw = Number(window.innerWidth) || 0;
    const vh = Number(window.innerHeight) || 0;
    const finite = [rect.left, rect.top, rect.width, rect.height].every((v) => Number.isFinite(v));
    const inside = finite && rect.width >= 40 && rect.right > 0 && rect.bottom > 0 && rect.left < vw && rect.top < vh;
    if (!inside) {
      if (Log) Log.warn("ui", "position-anomaly", { rect: [rect.left, rect.top, rect.width, rect.height], vw, vh, pos: config.panelPosition });
      config.panelPosition = { right: 16, bottom: 80 };
      clampPosition();
      styleHost();
      layoutPanel();
      return false;
    }
    return true;
  } catch (error) {
    if (Log) Log.warn("ui", "position-check-failed", error);
    return false;
  }
}

function setPanelOpen(open) {
  if (!panelNode) return;
  panelOpen = open;
  if (open) ensureUI("panel-open");
  ["position", "left", "top", "bottom"].forEach((name) => panelNode.style.removeProperty(name));
  layoutPanel();
  panelNode.classList.toggle("is-open", open);
  if (open && app) {
    layoutPanel();
    app.render();
    window.setTimeout(keepPanelVisible, 220);
  }
}

function installDrag() {
  const drag = { active: false, moved: false, startX: 0, startY: 0, right: 0, bottom: 0 };

  fabNode.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();

    drag.active = true;
    drag.moved = false;
    drag.startX = event.clientX;
    drag.startY = event.clientY;
    drag.right = config.panelPosition.right;
    drag.bottom = config.panelPosition.bottom;

    const move = (moveEvent) => {
      if (!drag.active) return;
      const dx = moveEvent.clientX - drag.startX;
      const dy = moveEvent.clientY - drag.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;

      config.panelPosition.right = Math.max(4, drag.right - dx);
      config.panelPosition.bottom = Math.max(4, drag.bottom - dy);
      applyPosition();
    };

    const up = () => {
      if (!drag.active) return;
      drag.active = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      clampPosition();
      applyPosition();
      saveConfig();
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  });

  fabNode.addEventListener("click", () => {
    if (drag.moved) {
      drag.moved = false;
      return;
    }
    setPanelOpen(!panelOpen);
  });
}

/* ---------------------------------------------------------------------- link */

function openTab(url) {
  try {
    GM_openInTab(url, { active: true });
  } catch (error) {
    console.error("[OpenTabPilot] openTab failed", error, url);
  }
}

function selectionText() {
  try {
    return Dom.hasTextSelection() ? String(window.getSelection()) : "";
  } catch (error) {
    return "";
  }
}

/** X diagnostics go to the shared ring buffer (exportable), not the console. */
function xLog(stage, detail) {
  if (!Log || stage === "tweetText:decision") {
    if (Log && stage === "tweetText:decision") Log.info("x", "decision", detail);
    return;
  }
  Log.info("x", stage, detail);
}

function handleGemini(event, deepTarget) {
  const link = Dom.findGeminiLink(deepTarget);
  if (!link) return false;

  const url = Dom.extractDataUrl(link);
  if (!url) return false;

  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: url,
    settings: config,
    mode: "link"
  });
  if (!decision.intercept) return false;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  openTab(decision.url);
  return true;
}

/**
 * X/Twitter: tweet body, surrounding click area and the reply/comment control
 * open the clicked tweet's permalink in a new foreground tab. Media, likes,
 * retweets, bookmarks, share, inputs and regular anchors keep native/static
 * behaviour.
 */
function handleXClick(event, deepTarget) {
  const plan = Dom.classifyXClick(deepTarget, location.origin);
  if (plan.action === "none" || plan.action === "anchor") return "continue";
  if (plan.action === "media" || plan.action === "native") return "stop";
  if (plan.action !== "reply" && plan.action !== "tweet") return "continue";
  if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return "stop";

  const selectedText = plan.action === "tweet" && plan.selectionScope ? Dom.selectedTextWithin(plan.selectionScope) : "";
  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: plan.url,
    settings: config,
    mode: "x-tweet-text",
    selectedText: selectedText
  });
  xLog("tweetText:decision", { target: plan.url, action: plan.action, selected: selectedText.length, intercept: decision.intercept, reason: decision.reason });
  if (!decision.intercept || !decision.url) return "stop";
  xLog("tweetText:opened", decision.url);

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  openTab(decision.url);
  return "stop";
}

/* ------------------------------------------------------- X gesture guard */

/*
 * X may route before "click" is dispatched. For a left click that we are going
 * to take over, the whole press is hidden from the page, and the decision is
 * made from the URL as it was when the button went down.
 */
let xGesture = null;
const X_DRAG_PX = 6;

function describeXPath(node) {
  const parts = [];
  for (let i = 0; node && node.getAttribute && i < 8; i += 1, node = node.parentElement) {
    const id = node.getAttribute("data-testid");
    const role = node.getAttribute("role");
    parts.push(node.tagName.toLowerCase() + (id ? "[" + id + "]" : "") + (role ? "{" + role + "}" : ""));
    if (node.tagName === "ARTICLE") break;
  }
  return parts.join("<");
}

function hidePressFromPage(event) {
  event.stopPropagation();
  event.stopImmediatePropagation();
}

function startXGesture(event) {
  if (event.type === "mousedown") {
    if (xGesture && xGesture.take && event.button === 0) hidePressFromPage(event);
    return;
  }
  xGesture = null;
  if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
  if (host && event.composedPath().indexOf(host) !== -1) return;

  const target = Dom.getDeepTarget(event);
  const element = target && (target.nodeType === 1 ? target : target.parentElement);
  if (!element || !element.closest('article, [data-testid="cellInnerDiv"]')) return;

  const plan = Dom.classifyXClick(element, location.origin);
  let decision = null;
  if (plan.action === "tweet" || plan.action === "reply") {
    decision = Policy.shouldIntercept({
      sourceHref: location.href,
      targetHref: plan.url,
      settings: config,
      mode: "x-tweet-text",
      selectedText: ""
    });
  }
  xGesture = {
    take: Boolean(decision && decision.intercept),
    url: decision && decision.url,
    x: event.clientX,
    y: event.clientY,
    path: location.pathname,
    moved: false
  };
  const article = element.closest("article");
  xLog("press", {
    label: (element.closest("button") && element.closest("button").getAttribute("aria-label")) || "",
    links:
      plan.action === "native" && article
        ? Array.from(article.querySelectorAll('a[href*="/status/"]'), (a) => a.getAttribute("href")).slice(0, 4)
        : [],
    action: plan.action,
    reason: decision ? decision.reason : "",
    path: location.pathname,
    dom: describeXPath(element)
  });
  if (xGesture.take) hidePressFromPage(event);
}

function trackXGesture(event) {
  if (!xGesture) return;
  if (Math.abs(event.clientX - xGesture.x) > X_DRAG_PX || Math.abs(event.clientY - xGesture.y) > X_DRAG_PX) {
    xGesture.moved = true;
  }
}

function releaseXGesture(event) {
  if (!xGesture || event.button !== 0) return;
  trackXGesture(event);
  if (xGesture.take) hidePressFromPage(event);
}

function finishXGesture(event) {
  const gesture = xGesture;
  if (!gesture || event.button !== 0 || event.detail === 0) return;
  xGesture = null;
  if (!gesture.take) {
    window.setTimeout(() => {
      if (location.pathname !== gesture.path) xLog("page-navigated", { from: gesture.path, to: location.pathname });
    }, 600);
    return;
  }
  event.preventDefault();
  hidePressFromPage(event);
  // A drag is a text selection: open nothing, and keep the page where it is.
  if (gesture.moved || event.detail > 1) {
    xLog("press:selection", { moved: gesture.moved, detail: event.detail });
    return;
  }
  openTab(gesture.url);
  xLog("opened", gesture.url);
  window.setTimeout(() => {
    if (location.pathname !== gesture.path) xLog("navigated-anyway", { from: gesture.path, to: location.pathname });
  }, 600);
}

function installXGestureGuard() {
  if (!Policy.isXHost(location.hostname)) return;
  window.addEventListener("pointerdown", startXGesture, true);
  window.addEventListener("mousedown", startXGesture, true);
  window.addEventListener("pointermove", trackXGesture, true);
  window.addEventListener("pointerup", releaseXGesture, true);
  window.addEventListener("mouseup", releaseXGesture, true);
  window.addEventListener("click", finishXGesture, true);
}

function handleEvent(event) {
  if (event.type === "click" && event.button !== 0) return;
  if (event.type === "auxclick" && event.button !== 1) return;

  if (host && event.composedPath && event.composedPath().indexOf(host) !== -1) return;

  const deepTarget = Dom.getDeepTarget(event);
  if (!deepTarget) return;

  if (Policy.isGeminiHost(location.hostname) && handleGemini(event, deepTarget)) return;

  if (Policy.isXHost(location.hostname)) {
    if (handleXClick(event, deepTarget) === "stop") return;
  }

  const anchor = Dom.findAnchor(deepTarget, "a[href]");
  if (!anchor) {
    if (Policy.isXHost(location.hostname)) xLog("click:no-anchor", deepTarget && deepTarget.tagName);
    return;
  }
  if (Dom.ignoreReason(event, anchor)) {
    if (Policy.isXHost(location.hostname)) xLog("click:ignored", Dom.ignoreReason(event, anchor));
    return;
  }

  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: anchor.href,
    settings: config,
    mode: "link",
    anchor: Policy.isGoogleHost(location.hostname) ? Dom.googleAnchorHints(anchor) : null,
    selectedText: selectionText()
  });

  if (Policy.isXHost(location.hostname)) {
    xLog("link:decision", {
      target: anchor.href,
      intercept: decision.intercept,
      reason: decision.reason
    });
  }

  if (!decision.intercept || !decision.url) return;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  openTab(decision.url);
}

function installWindowOpenBridge() {
  const nativeOpen = window.open;
  if (typeof nativeOpen !== "function") return;

  window.open = function (url, target) {
    if (!url || String(url).trim() === "" || String(target || "").toLowerCase() === "_self") {
      return nativeOpen.apply(this, arguments);
    }

    let resolved;
    try {
      resolved = new URL(String(url), document.baseURI).href;
    } catch (error) {
      return nativeOpen.apply(this, arguments);
    }

    const decision = Policy.shouldIntercept({
      sourceHref: location.href,
      targetHref: resolved,
      settings: config,
      mode: "window-open",
      selectedText: selectionText()
    });

    if (!decision.intercept || !decision.url) return nativeOpen.apply(this, arguments);

    openTab(decision.url);
    return null;
  };
}

/* ---------------------------------------------------- Google family patching */

function patchGoogleFamilyLinks(root) {
  if (!Policy.isGoogleFamilyHost(location.hostname)) return;
  if (!config.enabled) return;
  if (!Policy.isSourceAllowed(Policy.parseHttpUrl(location.href), Policy.normalizeSettings(config))) return;

  const scope = root || document;
  if (!scope.querySelectorAll) return;

  scope.querySelectorAll('a[target="_blank"]').forEach((anchor) => {
    if (anchor.dataset.otpPatched) return;
    anchor.dataset.otpPatched = "1";
    anchor.removeAttribute("target");
  });
}

function installGoogleFamilyObserver() {
  if (!Policy.isGoogleFamilyHost(location.hostname)) return;

  patchGoogleFamilyLinks(document);

  const observer = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        patchGoogleFamilyLinks(node.tagName === "A" ? node.parentNode : node);
      });
    });
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
}

/* ----------------------------------------------------------------------- UI */

function buildStyleText() {
  return [OTP_MD3_CSS, OTP_ABOUT_CSS, OTP_APP_CSS, OTP_PANEL_CSS].join("\n");
}

let repairTimes = [];

function hostDamaged() {
  return (
    host.style.getPropertyValue("position") !== "fixed" ||
    host.style.getPropertyPriority("position") !== "important" ||
    host.style.getPropertyValue("right") !== config.panelPosition.right + "px" ||
    host.style.getPropertyValue("bottom") !== config.panelPosition.bottom + "px" ||
    host.style.getPropertyValue("display") !== "block" ||
    host.style.getPropertyValue("visibility") !== "visible"
  );
}

/** Re-attaches or restyles the existing UI. Cheap when nothing is wrong. */
function ensureUI(reason) {
  if (buildingUI || !host || !document.documentElement) return;
  const detached = host.parentNode !== document.documentElement;
  if (!detached && !hostDamaged()) return;

  const now = Date.now();
  repairTimes = repairTimes.filter((time) => now - time < 10000);
  if (repairTimes.length >= 20) return;
  repairTimes.push(now);

  if (detached) document.documentElement.appendChild(host);
  styleHost();
  layoutPanel();
  observeUI();
  if (Log) Log.warn("ui", "repaired", reason);
}

function scheduleRepair(reason) {
  if (repairTimer) return;
  repairTimer = window.setTimeout(() => {
    repairTimer = 0;
    ensureUI(reason);
  }, 80);
}

/** Watches the document root (it can be swapped), its children and our style. */
function observeUI() {
  if (typeof MutationObserver !== "function" || !host) return;
  if (uiObserver) uiObserver.disconnect();
  uiObserver = new MutationObserver(() => {
    if (host.parentNode !== document.documentElement || hostDamaged()) scheduleRepair("dom-changed");
  });
  uiObserver.observe(document, { childList: true });
  if (document.documentElement) uiObserver.observe(document.documentElement, { childList: true });
  uiObserver.observe(host, { attributes: true, attributeFilter: ["style"] });
}

/** Last line of defence: an open panel is never left outside the viewport. */
function keepPanelVisible() {
  if (!panelNode || !panelOpen) return;
  const rect = panelNode.getBoundingClientRect();
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.innerHeight;
  if (rect.left >= 0 && rect.top >= 0 && rect.right <= vw && rect.bottom <= vh + 8) return;
  panelNode.style.position = "fixed";
  panelNode.style.left = Math.max(8, vw - rect.width - 16) + "px";
  panelNode.style.right = "auto";
  panelNode.style.top = "8px";
  panelNode.style.bottom = "auto";
  panelNode.style.maxHeight = vh - 16 + "px";
  if (Log) Log.warn("ui", "panel-relocated", { left: rect.left, top: rect.top, vw: vw, vh: vh });
}

function createUI() {
  if (buildingUI) return false;
  buildingUI = true;
  try {
    if (uiObserver) {
      uiObserver.disconnect();
      uiObserver = null;
    }
    const stale = document.getElementById("opentabpilot-host");
    if (stale) stale.remove();
    host = null;
    shadow = null;
    fabNode = null;
    panelNode = null;
    panelOpen = false;

    try {
      host = document.createElement(HOST_TAG);
      host.id = "opentabpilot-host";
    } catch (error) {
      if (Log) Log.error("ui", "host-create-failed", error);
      throw error;
    }
    clampPosition();
    styleHost();

    let root = host;
    try {
      shadow = host.attachShadow({ mode: "open" });
      root = shadow;
    } catch (error) {
      shadow = null;
      if (Log) Log.warn("ui", "shadow-unavailable", error);
    }

    const style = document.createElement("style");
    style.textContent = buildStyleText();
    if (shadow) root.appendChild(style);
    else (document.head || document.documentElement).appendChild(style);

    try {
      fabNode = document.createElement("button");
      fabNode.type = "button";
      fabNode.className = "otp-fab otp";
      Dom.setMarkup(fabNode, OTP_LOGO_SVG);
      if (!fabNode.firstElementChild) throw new Error("logo markup missing");
      const dot = document.createElement("span");
      dot.className = "otp-fab-dot";
      fabNode.appendChild(dot);
      root.appendChild(fabNode);
    } catch (error) {
      if (Log) Log.error("ui", "fab-create-failed", error);
      throw error;
    }

    try {
      panelNode = document.createElement("section");
      panelNode.className = "otp-panel otp";
      panelNode.setAttribute("role", "dialog");
      root.appendChild(panelNode);
    } catch (error) {
      if (Log) Log.error("ui", "panel-create-failed", error);
      throw error;
    }

    const mountTarget = document.documentElement || document.body;
    if (!mountTarget) {
      if (Log) Log.error("ui", "host-mount-failed", "document not ready");
      throw new Error("document not ready");
    }
    mountTarget.appendChild(host);
    if (!host.isConnected) {
      if (Log) Log.error("ui", "host-mount-failed", "host not connected");
      throw new Error("host not connected");
    }

    app = AppAPI.create({
      container: panelNode,
      overlayContainer: shadow || host,
      platform: "userscript",
      chromeStyle: "panel",
      meta: OTP_META,
      i18n: OTP_I18N,
      config: config,
      currentHost: ConfigAPI.normalizeHost(location.hostname),
      systemLanguage: navigator.language,
      logoMarkup: OTP_LOGO_SVG,
      sourcesOpenDefault: false,
      capabilities: {
        cloudSync: false,
        fetchTitle: true,
        hasPanelClose: true
      },
      hooks: {
        persist: saveConfig,
        applyTheme: applyThemeToHost,
        exportList: exportTextFile,
        exportLogs: exportTextFile,
        importList: pickJsonFile,
        fetchSiteName: fetchSiteName,
        onClose: () => setPanelOpen(false)
      }
    });

    installDrag();
    layoutPanel();
    updateFabState();
    verifyPosition();
    observeUI();
    if (Log) Log.info("ui", "ready", { anchor: HOST_TAG, right: config.panelPosition.right, bottom: config.panelPosition.bottom });
    return true;
  } finally {
    buildingUI = false;
  }
}

/* -------------------------------------------------------------------- menus */

function registerMenus() {
  const register = (key, handler) => {
    try {
      GM_registerMenuCommand(app.t(key), handler);
    } catch (error) {
      /* menu API unavailable in this manager */
    }
  };

  register("menu.open", () => setPanelOpen(!panelOpen));

  register("menu.toggleEnabled", () => {
    config.enabled = !config.enabled;
    saveConfig();
    app.render();
    updateFabState();
    app.showToast(app.t(config.enabled ? "toast.enabled" : "toast.disabled"));
  });

  register("menu.toggleGoogle", () => {
    config.googleEnabled = !config.googleEnabled;
    saveConfig();
    app.render();
    app.showToast(app.t("toast.saved"));
  });

  register("menu.togglePaging", () => {
    config.googlePagingNewTab = !config.googlePagingNewTab;
    saveConfig();
    app.render();
    app.showToast(app.t("toast.saved"));
  });

  register("menu.addCurrent", () => {
    app.addSource(ConfigAPI.normalizeHost(location.hostname), null);
  });
}

/* --------------------------------------------------------------------- boot */

function boot() {
  config = loadConfig();

  installXGestureGuard();
  document.addEventListener("click", handleEvent, true);
  document.addEventListener("auxclick", handleEvent, true);
  installWindowOpenBridge();

  if (Policy.isGoogleFamilyHost(location.hostname)) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installGoogleFamilyObserver, { once: true });
    } else {
      installGoogleFamilyObserver();
    }
  }

  const startUI = () => {
    try {
      createUI();
      registerMenus();
    } catch (error) {
      if (Log) Log.error("ui", "init-failed", error);
      else console.error("[OpenTabPilot] UI failed to initialise", error);
    }
  };

  window.addEventListener("popstate", () => scheduleRepair("popstate"));
  document.addEventListener("visibilitychange", () => scheduleRepair("visibility"));

  window.addEventListener("resize", () => {
    try {
      clampPosition();
      applyPosition();
      layoutPanel();
      verifyPosition();
    } catch (error) {
      if (Log) Log.warn("ui", "resize-handle-failed", error);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startUI, { once: true });
  } else {
    startUI();
  }
}

boot();

})();
