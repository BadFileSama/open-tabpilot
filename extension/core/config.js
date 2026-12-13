/**
 * OpenTabPilot unified configuration schema + migration.
 *
 * One config shape for both platforms:
 *   enabled, whitelist[{domain,name,auto}], language, theme,
 *   googleEnabled, googlePagingNewTab, panelPosition (userscript only)
 *
 * Legacy shapes that must keep working:
 *   userscript v2.7.x : fnt_enabled / fnt_whitelist / fnt_dark / fnt_language /
 *                       fnt_theme / fnt_pos / fnt_all_google / fnt_google_paging
 *   browser v0.1.0    : { enabled, googleSearchEnabled, googlePaginationNewTab,
 *                         darkMode, whitelist: [string] }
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

  const DEFAULT_WHITELIST = [
    { domain: "github.com", name: "GitHub", auto: true },
    { domain: "stackoverflow.com", name: "Stack Overflow", auto: true },
    { domain: "zhihu.com", name: "知乎", auto: true },
    { domain: "bilibili.com", name: "哔哩哔哩", auto: true },
    { domain: "x.com", name: "X", auto: true },
    { domain: "twitter.com", name: "Twitter", auto: true }
  ];

  const DEFAULT_PANEL_POSITION = { right: 16, bottom: 80 };

  const THEMES = ["system", "light", "dark"];
  const LANGUAGES = ["system", "zh-CN", "en-US"];

  const DEFAULTS = Object.freeze({
    enabled: true,
    whitelist: DEFAULT_WHITELIST,
    language: "system",
    theme: "system",
    googleEnabled: true,
    googlePagingNewTab: false,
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
    host = host.replace(/^https?:\/\//, "").split(/[/?#]/, 1)[0];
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
      enabled: firstDefined(source.enabled, old.fnt_enabled) !== false,
      whitelist: normalizeWhitelist(firstDefined(source.whitelist, old.fnt_whitelist)),
      language: normalizeLanguage(firstDefined(source.language, old.fnt_language)),
      theme: normalizeTheme(theme),
      googleEnabled: firstDefined(source.googleEnabled, source.googleSearchEnabled, old.fnt_all_google) !== false,
      googlePagingNewTab:
        firstDefined(source.googlePagingNewTab, source.googlePaginationNewTab, old.fnt_google_paging) === true
    };

    if (platform === "userscript") {
      config.panelPosition = normalizePanelPosition(firstDefined(source.panelPosition, old.fnt_pos));
    }

    return config;
  }

  function defaultConfig(options) {
    const platform = (options && options.platform) || "browser";
    const config = {
      enabled: true,
      whitelist: cloneWhitelist(DEFAULT_WHITELIST),
      language: "system",
      theme: "system",
      googleEnabled: true,
      googlePagingNewTab: false
    };
    if (platform === "userscript") config.panelPosition = normalizePanelPosition(DEFAULT_PANEL_POSITION);
    return config;
  }

  /** Strips runtime-only fields before persisting. */
  function serializeConfig(config) {
    const out = {
      enabled: config.enabled !== false,
      whitelist: normalizeWhitelist(config.whitelist),
      language: normalizeLanguage(config.language),
      theme: normalizeTheme(config.theme),
      googleEnabled: config.googleEnabled !== false,
      googlePagingNewTab: config.googlePagingNewTab === true
    };
    if (config.panelPosition) out.panelPosition = normalizePanelPosition(config.panelPosition);
    return out;
  }

  /**
   * Resolves the effective interface language.
   * "system" maps to the platform locale, defaulting to English outside zh-*.
   */
  function resolveLanguage(configLanguage, systemLanguage) {
    if (configLanguage === "zh-CN" || configLanguage === "en-US") return configLanguage;
    const system = String(systemLanguage || "").toLowerCase();
    return system.indexOf("zh") === 0 ? "zh-CN" : "en-US";
  }

  return {
    DEFAULTS: DEFAULTS,
    DEFAULT_WHITELIST: DEFAULT_WHITELIST,
    DEFAULT_PANEL_POSITION: DEFAULT_PANEL_POSITION,
    THEMES: THEMES,
    LANGUAGES: LANGUAGES,
    normalizeHost: normalizeHost,
    normalizeWhitelist: normalizeWhitelist,
    normalizeTheme: normalizeTheme,
    normalizeLanguage: normalizeLanguage,
    normalizePanelPosition: normalizePanelPosition,
    migrateConfig: migrateConfig,
    defaultConfig: defaultConfig,
    serializeConfig: serializeConfig,
    resolveLanguage: resolveLanguage
  };
});
