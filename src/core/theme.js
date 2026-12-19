/**
 * OpenTabPilot accent / theme engine.
 *
 * Turns a three-colour palette (primary, secondary, tertiary) into the MD3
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

  const DEFAULT_COLORS = { primary: "#526B83", secondary: "#A9BCCE", tertiary: "#18232E" };

  const PRESETS = [
    { id: "default", colors: DEFAULT_COLORS },
    { id: "ocean", colors: { primary: "#3B5BA9", secondary: "#9FB3D9", tertiary: "#131C33" } },
    { id: "forest", colors: { primary: "#3F6B52", secondary: "#A6C1B2", tertiary: "#12231A" } },
    { id: "amber", colors: { primary: "#8A6218", secondary: "#D8C299", tertiary: "#241B0D" } },
    { id: "rose", colors: { primary: "#8E4358", secondary: "#D3ABB6", tertiary: "#29121A" } },
    { id: "violet", colors: { primary: "#5B4B9E", secondary: "#B7AEDB", tertiary: "#18132E" } }
  ];

  const DEFAULT_ACCENT = Object.freeze({
    preset: "default",
    custom: DEFAULT_COLORS,
    followBrowser: false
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
      tertiary: normalizeHex(source.tertiary) || DEFAULT_COLORS.tertiary
    };
  }

  function normalizeAccent(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    const preset = source.preset === "custom" || isPresetId(source.preset) ? source.preset : "default";
    return {
      preset: preset,
      custom: normalizeColors(source.custom),
      followBrowser: source.followBrowser === true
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

  /* --------------------------------------------------- browser theme handoff */

  /**
   * Feature-detects a browser theme API. Chromium does not expose the active
   * theme's colours to ordinary extensions (there is no chrome.theme.getCurrent
   * in Chrome); Firefox's browser.theme.getCurrent does. We only report what
   * actually exists — the UI disables the option when this returns null.
   */
  function detectBrowserThemeApi(scope) {
    const globalScope = scope || (typeof globalThis !== "undefined" ? globalThis : null);
    if (!globalScope) return null;
    const candidates = [globalScope.browser, globalScope.chrome];
    for (const candidate of candidates) {
      if (candidate && candidate.theme && typeof candidate.theme.getCurrent === "function") {
        return candidate.theme;
      }
    }
    return null;
  }

  /** Maps a WebExtension theme object into our three brand colours. */
  function paletteFromBrowserTheme(theme) {
    const colors = theme && theme.colors;
    if (!colors) return null;
    const primary = normalizeHex(colors.frame || colors.toolbar || colors.tab_selected || "");
    if (!primary) return null;
    const secondary =
      normalizeHex(colors.tab_line || colors.toolbar_field || colors.ntp_background || "") ||
      hsl(primary, 40, 72);
    const tertiary =
      normalizeHex(colors.tab_text || colors.toolbar_text || colors.sidebar || "") ||
      hsl(primary, 24, 18);
    return { primary: primary, secondary: secondary, tertiary: tertiary };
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
    detectBrowserThemeApi: detectBrowserThemeApi,
    paletteFromBrowserTheme: paletteFromBrowserTheme,
    resolveScheme: resolveScheme
  };
});
