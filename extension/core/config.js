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
