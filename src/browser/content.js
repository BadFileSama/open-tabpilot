(() => {
  "use strict";

  const Policy = globalThis.OpenTabPilotPolicy;
  const Dom = globalThis.OpenTabPilotDom;
  const Config = globalThis.OpenTabPilotConfig;

  if (!Policy || !Dom || !Config) return;
  if (!globalThis.chrome || !chrome.runtime || !chrome.storage) return;

  const STORAGE_KEY = "settings";

  let config = Config.defaultConfig({ platform: "browser" });
  let ready = false;

  chrome.storage.local
    .get(STORAGE_KEY)
    .then((stored) => {
      config = Config.migrateConfig(stored ? stored[STORAGE_KEY] : null, null, { platform: "browser" });
      ready = true;
      patchGoogleFamilyLinks();
    })
    .catch(() => {
      ready = true;
    });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[STORAGE_KEY]) return;
    config = Config.migrateConfig(changes[STORAGE_KEY].newValue, null, { platform: "browser" });
    ready = true;
  });

  function openInNewTab(url) {
    try {
      const promise = chrome.runtime.sendMessage({ type: "OPEN_TABPILOT_TAB", url });
      if (promise && typeof promise.catch === "function") promise.catch(() => {});
    } catch (error) {
      /* the service worker may be asleep; nothing else to do here */
    }
  }

  function selectionText() {
    try {
      return Dom.hasTextSelection() ? String(window.getSelection()) : "";
    } catch (error) {
      return "";
    }
  }

  /** Gemini / AI Studio render links as data-attribute elements. */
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
    openInNewTab(decision.url);
    return true;
  }

  /** X/Twitter: clicking tweet body text opens the tweet permalink. */
  function handleTweetText(event, deepTarget) {
    const textElement = Dom.closestDeep(deepTarget, '[data-testid="tweetText"]');
    if (!textElement) return false;

    const innerLink = Dom.closestDeep(deepTarget, "a[href]");
    if (innerLink && textElement.contains(innerLink)) return false;

    const article =
      textElement.closest('article[data-testid="tweet"]') ||
      textElement.closest('[data-testid="cellInnerDiv"]');
    if (!article) return false;

    const links = article.querySelectorAll('a[href*="/status/"]');
    let statusHref = "";

    for (const link of links) {
      const href = link.getAttribute("href") || "";
      if (/\/analytics/.test(href)) continue;
      if (/\/(photo|video)\/\d+/.test(href)) continue;
      if (/\/status\/\d+/.test(href)) {
        statusHref = href;
        break;
      }
    }

    if (!statusHref) return false;

    let targetHref;
    try {
      targetHref = new URL(statusHref, location.origin).href;
    } catch (error) {
      return false;
    }

    const decision = Policy.shouldIntercept({
      sourceHref: location.href,
      targetHref: targetHref,
      settings: config,
      mode: "x-tweet-text",
      selectedText: selectionText()
    });

    if (!decision.intercept) return false;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    openInNewTab(decision.url);
    return true;
  }

  function decisionFor(anchor, event) {
    const sourceHost = location.hostname;
    const hints = Policy.isGoogleHost(sourceHost) ? Dom.googleAnchorHints(anchor) : null;

    return Policy.shouldIntercept({
      sourceHref: location.href,
      targetHref: anchor.href,
      settings: config,
      mode: "link",
      anchor: hints,
      selectedText: selectionText()
    });
  }

  function handleEvent(event) {
    if (!ready) return;
    if (event.type === "click" && event.button !== 0) return;
    if (event.type === "auxclick" && event.button !== 1) return;

    const deepTarget = Dom.getDeepTarget(event);
    if (!deepTarget) return;

    if (Policy.isGeminiHost(location.hostname) && handleGemini(event, deepTarget)) return;

    if (Policy.isXHost(location.hostname)) {
      if (Dom.isXMediaClick(deepTarget)) return;
      if (handleTweetText(event, deepTarget)) return;
    }

    const anchor = Dom.findAnchor(deepTarget, "a[href]");
    if (!anchor) return;
    if (Dom.ignoreReason(event, anchor)) return;

    const decision = decisionFor(anchor, event);
    if (!decision.intercept || !decision.url) return;

    event.preventDefault();
    event.stopPropagation();
    openInNewTab(decision.url);
  }

  /* -------------------------------------------------- Google family links */

  let observer = null;

  function patchGoogleFamilyLinks(root) {
    if (!ready || !Policy.isGoogleFamilyHost(location.hostname)) return;
    const scope = root || document;
    if (!scope.querySelectorAll) return;

    scope.querySelectorAll('a[target="_blank"]').forEach((anchor) => {
      if (anchor.dataset.otpPatched) return;
      anchor.dataset.otpPatched = "1";
      anchor.removeAttribute("target");
    });
  }

  function installGoogleFamilyObserver() {
    if (!config.enabled || !Policy.isGoogleFamilyHost(location.hostname)) return;
    if (observer) return;

    patchGoogleFamilyLinks(document);

    observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.tagName === "A") {
            if (node.target === "_blank") node.removeAttribute("target");
            node.dataset.otpPatched = "1";
          } else {
            patchGoogleFamilyLinks(node);
          }
        }
      }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  const originalReadyHandler = installGoogleFamilyObserver;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", originalReadyHandler, { once: true });
  } else {
    originalReadyHandler();
  }

  /* ------------------------------------------------- main-world window.open */

  window.addEventListener(
    "opentabpilot:before-window-open",
    (event) => {
      if (!ready) return;
      const detail = event.detail;
      const url = typeof detail === "string" ? detail : detail && detail.url;
      const target = typeof detail === "object" && detail ? detail.target : undefined;

      if (!url) return;
      if (target && String(target).toLowerCase() === "_self") return;

      const decision = Policy.shouldIntercept({
        sourceHref: location.href,
        targetHref: url,
        settings: config,
        mode: "window-open",
        selectedText: selectionText()
      });

      if (!decision.intercept || !decision.url) return;

      event.preventDefault();
      openInNewTab(decision.url);
    },
    true
  );

  document.addEventListener("click", handleEvent, true);
  document.addEventListener("auxclick", handleEvent, true);
})();
