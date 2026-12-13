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
    ignoreReason: ignoreReason,
    isXMediaClick: isXMediaClick,
    extractDataUrl: extractDataUrl,
    findGeminiLink: findGeminiLink,
    googleAnchorHints: googleAnchorHints
  };
});
