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
   * Trusted Types safe: parse markup with DOMParser and adopt it with
   * importNode instead of assigning innerHTML. Pages that enforce
   * TrustedHTML (YouTube, Google properties) throw on string assignment.
   */
  function setMarkup(node, markup) {
    if (!node) return;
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

  function isXReplyTarget(element) {
    if (!element || typeof element.closest !== "function") return false;
    if (element.closest('[data-testid="reply"]')) return true;
    const control = element.closest('button, [role="button"]');
    if (!control || typeof control.getAttribute !== "function") return false;
    const testId = control.getAttribute("data-testid") || "";
    if (testId && testId !== "reply") return false;
    const label = (control.getAttribute("aria-label") || "").trim();
    return X_REPLY_LABEL_RE.test(label);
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
      const info = parseXStatusUrl(anchor.getAttribute && anchor.getAttribute("href"), origin);
      if (!info) return;
      const scope =
        (anchor.closest && anchor.closest('[role="group"], article[data-testid="tweet"], [data-testid="cellInnerDiv"]')) || root;
      if (scope !== root && !xNodesContain(scope, target)) return;
      let depth = 0;
      let node = scope;
      while (node && node !== root && depth < 50) {
        node = node.parentElement || null;
        depth += 1;
      }
      candidates.push({
        info: info,
        scope: scope,
        depth: depth,
        hasTime: Boolean(anchor.querySelector && anchor.querySelector("time")),
        distance: xAncestorDistance(target, anchor)
      });
    });
    if (!candidates.length) return null;
    candidates.sort((a, b) => {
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
      const root = element.closest('article[data-testid="tweet"]') || element.closest('[data-testid="cellInnerDiv"]');
      const resolved = resolveXTweetUrl(element, root, origin);
      return resolved ? { action: "reply", url: resolved.url, id: resolved.id } : { action: "native" };
    }

    const anchor = element.closest("a[href]");
    if (anchor) return { action: "anchor" };

    if (isXBlockedControl(element)) return { action: "native" };

    const textEl = element.closest('[data-testid="tweetText"]');
    const article = element.closest('article[data-testid="tweet"]');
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
