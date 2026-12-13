"use strict";

/**
 * Opens the requested URL in a new foreground tab.
 *
 * The URL is re-validated here: the content script already ran the shared
 * policy, but a message can arrive from anywhere in the extension origin.
 */
chrome.runtime.onMessage.addListener((message, sender) => {
  if (!message || message.type !== "OPEN_TABPILOT_TAB") return undefined;
  if (!sender || sender.id !== chrome.runtime.id) return undefined;

  let target;
  try {
    target = new URL(String(message.url || ""));
  } catch (error) {
    return undefined;
  }

  if (target.protocol !== "http:" && target.protocol !== "https:") return undefined;

  chrome.tabs.create({ url: target.href, active: true });
  return undefined;
});
