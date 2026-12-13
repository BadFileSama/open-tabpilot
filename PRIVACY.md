# Privacy note

OpenTabPilot processes clicked link URLs locally in the browser to decide whether a link should open in a new foreground tab. It stores only the user's extension settings (enabled state, Google behavior toggles, theme, and whitelist) in `chrome.storage.local`.

This build does not collect browsing history, send page content to a server, use analytics, or load remote code. The `<all_urls>` host permission is required because the extension must observe clicks on arbitrary websites in order to apply destination-domain whitelist rules.
