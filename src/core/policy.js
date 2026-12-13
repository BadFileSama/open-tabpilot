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
