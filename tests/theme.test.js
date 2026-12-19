"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const theme = require("../src/core/theme.js");
const config = require("../src/core/config.js");

function channel(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const rgb = theme.hexToRgb(hex);
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

test("hex normalisation accepts short and long forms and rejects junk", () => {
  assert.equal(theme.normalizeHex("#abc"), "#AABBCC");
  assert.equal(theme.normalizeHex(" 526b83 "), "#526B83");
  assert.equal(theme.normalizeHex("abc"), "#AABBCC");
  assert.equal(theme.normalizeHex("#12345"), "");
  assert.equal(theme.normalizeHex("zzzzzz"), "");
  assert.equal(theme.normalizeHex(""), "");
  assert.equal(theme.normalizeHex(null), "");
});

test("the default palette matches the design reference (blue / light grey-blue / deep ink)", () => {
  assert.deepEqual(theme.DEFAULT_COLORS, { primary: "#526B83", secondary: "#A9BCCE", tertiary: "#18232E" });
  const preset = theme.getPreset("default");
  assert.deepEqual(preset.colors, theme.DEFAULT_COLORS);
  assert.equal(config.DEFAULT_ACCENT.custom.primary, theme.DEFAULT_COLORS.primary);
});

test("presets are unique, valid hex triples and share the config id list", () => {
  assert.equal(theme.PRESETS.length, 6);
  const ids = theme.PRESETS.map((preset) => preset.id);
  assert.deepEqual(ids, config.PRESET_IDS);
  assert.equal(new Set(ids).size, ids.length);

  for (const preset of theme.PRESETS) {
    for (const key of ["primary", "secondary", "tertiary"]) {
      assert.equal(theme.normalizeHex(preset.colors[key]), preset.colors[key], `${preset.id}.${key} must be uppercase hex`);
    }
  }
});

test("resolveColors prefers the custom set only when the custom preset is active", () => {
  const custom = { primary: "#112233", secondary: "#445566", tertiary: "#778899" };
  assert.deepEqual(theme.resolveColors({ preset: "custom", custom: custom }), custom);
  assert.deepEqual(theme.resolveColors({ preset: "ocean", custom: custom }), theme.getPreset("ocean").colors);
  assert.deepEqual(theme.resolveColors(null), theme.DEFAULT_COLORS);
  assert.deepEqual(
    theme.resolveColors({ preset: "nope", custom: custom }),
    theme.DEFAULT_COLORS,
    "unknown preset collapses to default colours"
  );
});

test("normalizeAccent keeps persisted custom colours even while a preset is active", () => {
  const accent = theme.normalizeAccent({
    preset: "forest",
    custom: { primary: "#abc", secondary: "#445566", tertiary: "#12345" },
    followBrowser: true
  });
  assert.equal(accent.preset, "forest");
  assert.deepEqual(accent.custom, {
    primary: "#AABBCC",
    secondary: "#445566",
    tertiary: theme.DEFAULT_COLORS.tertiary
  });
  assert.equal(accent.followBrowser, true);
});

test("buildTokens derives a complete light and dark token set for every preset", () => {
  const required = [
    "--md-primary",
    "--md-on-primary",
    "--md-primary-container",
    "--md-on-primary-container",
    "--md-secondary",
    "--md-on-secondary",
    "--md-secondary-container",
    "--md-on-secondary-container",
    "--md-tertiary",
    "--md-on-tertiary",
    "--md-on-surface",
    "--md-on-surface-variant",
    "--md-surface",
    "--md-surface-container-low",
    "--md-surface-container",
    "--md-surface-container-high",
    "--md-surface-container-highest",
    "--md-outline",
    "--md-outline-variant",
    "--md-error"
  ];

  for (const preset of theme.PRESETS) {
    for (const scheme of ["light", "dark"]) {
      const tokens = theme.buildTokens(preset.colors, scheme);
      for (const key of required) {
        assert.match(tokens[key], /^#[0-9A-F]{6}$/, `${preset.id}/${scheme} missing ${key}`);
      }
    }
  }
});

test("contrast stays readable for text roles across all presets and both schemes", () => {
  for (const preset of theme.PRESETS) {
    for (const scheme of ["light", "dark"]) {
      const t = theme.buildTokens(preset.colors, scheme);
      const label = `${preset.id}/${scheme}`;

      assert.ok(contrast(t["--md-on-surface"], t["--md-surface"]) >= 7, `${label} onSurface/surface`);
      assert.ok(contrast(t["--md-on-surface"], t["--md-surface-container-high"]) >= 7, `${label} onSurface/containerHigh`);
      assert.ok(contrast(t["--md-on-surface-variant"], t["--md-surface"]) >= 4.5, `${label} onSurfaceVariant/surface`);
      assert.ok(contrast(t["--md-on-primary"], t["--md-primary"]) >= 4.5, `${label} onPrimary/primary`);
      assert.ok(
        contrast(t["--md-on-primary-container"], t["--md-primary-container"]) >= 4.5,
        `${label} onPrimaryContainer/primaryContainer`
      );
      assert.ok(contrast(t["--md-primary"], t["--md-surface"]) >= 4.5, `${label} primary on surface`);
      assert.ok(
        contrast(t["--md-on-secondary-container"], t["--md-secondary-container"]) >= 4.5,
        `${label} secondary container text`
      );
    }
  }
});

test("surface hierarchy has clear steps in both schemes (no flat dark mode)", () => {
  const light = theme.buildTokens(theme.DEFAULT_COLORS, "light");
  const stepsLight = [
    light["--md-surface"],
    light["--md-surface-container-low"],
    light["--md-surface-container"],
    light["--md-surface-container-high"],
    light["--md-surface-container-highest"]
  ].map(luminance);
  for (let i = 1; i < stepsLight.length; i += 1) {
    assert.ok(stepsLight[i] < stepsLight[i - 1], "light surfaces must get progressively darker");
  }

  const dark = theme.buildTokens(theme.DEFAULT_COLORS, "dark");
  const stepsDark = [
    dark["--md-surface"],
    dark["--md-surface-container-low"],
    dark["--md-surface-container"],
    dark["--md-surface-container-high"],
    dark["--md-surface-container-highest"]
  ].map(luminance);
  for (let i = 1; i < stepsDark.length; i += 1) {
    assert.ok(stepsDark[i] > stepsDark[i - 1], "dark surfaces must get progressively lighter");
  }
  assert.ok(contrast(dark["--md-surface"], dark["--md-surface-container-highest"]) > 1.2, "dark hierarchy must be visible");
});

test("scheme resolution honours the mode and the system signal", () => {
  assert.equal(theme.resolveScheme("dark", false), "dark");
  assert.equal(theme.resolveScheme("light", true), "light");
  assert.equal(theme.resolveScheme("system", true), "dark");
  assert.equal(theme.resolveScheme("system", false), "light");
  assert.equal(theme.resolveScheme("bogus", true), "dark");
});

test("browser theme API detection only reports an API that actually exists", () => {
  assert.equal(theme.detectBrowserThemeApi({}), null);
  assert.equal(theme.detectBrowserThemeApi({ chrome: {} }), null);
  assert.equal(theme.detectBrowserThemeApi({ chrome: { theme: {} } }), null);

  const fakeFirefoxTheme = { getCurrent() {}, onUpdated: { addListener() {} } };
  const scope = { browser: { theme: fakeFirefoxTheme } };
  assert.equal(theme.detectBrowserThemeApi(scope), fakeFirefoxTheme);
});

test("browser theme colours map to a three-colour palette only when usable", () => {
  assert.equal(theme.paletteFromBrowserTheme(null), null);
  assert.equal(theme.paletteFromBrowserTheme({ colors: {} }), null);

  const palette = theme.paletteFromBrowserTheme({
    colors: { frame: "#123456", toolbar: "#999999", tab_line: "#abcdef", tab_text: "#111111", ntp_background: "#ffffff" }
  });
  assert.equal(palette.primary, "#123456");
  assert.equal(palette.secondary, "#ABCDEF");
  assert.equal(palette.tertiary, "#111111");
});

test("theme maths is pure (no DOM or platform calls)", () => {
  const source = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "src", "core", "theme.js"), "utf8");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.equal(/document\.|window\./.test(code), false);
});

test("dark surfaces inherit the palette hue instead of turning neutral or red", () => {
  const dark = theme.buildTokens(theme.DEFAULT_COLORS, "dark");
  const surface = theme.hexToRgb(dark["--md-surface"]);
  assert.ok(surface[2] > surface[0], "slate-blue palette must yield a cool dark surface (blue channel > red)");

  const ocean = theme.hexToRgb(theme.buildTokens(theme.getPreset("ocean").colors, "dark")["--md-surface"]);
  assert.ok(ocean[2] > ocean[0], "indigo palette must also yield a cool dark surface");
});

test("custom colours survive a light/dark round trip unchanged", () => {
  const custom = { primary: "#112233", secondary: "#AABBCC", tertiary: "#445566" };
  const light = theme.buildTokens(custom, "light");
  const dark = theme.buildTokens(custom, "dark");
  assert.equal(light["--md-primary"], "#112233");
  assert.notEqual(dark["--md-primary"], "#112233", "dark uses a lighter primary, not the raw seed");
  assert.deepEqual(theme.resolveColors({ preset: "custom", custom: custom }), custom);
});

test("dark surfaces inherit the palette hue instead of turning neutral or red", () => {
  const dark = theme.buildTokens(theme.DEFAULT_COLORS, "dark");
  const surface = theme.hexToRgb(dark["--md-surface"]);
  assert.ok(surface[2] > surface[0], "slate-blue palette must yield a cool dark surface (blue channel > red)");

  const ocean = theme.hexToRgb(theme.buildTokens(theme.getPreset("ocean").colors, "dark")["--md-surface"]);
  assert.ok(ocean[2] > ocean[0], "indigo palette must also yield a cool dark surface");
});

test("custom colours survive a light/dark round trip unchanged", () => {
  const custom = { primary: "#112233", secondary: "#AABBCC", tertiary: "#445566" };
  const light = theme.buildTokens(custom, "light");
  const dark = theme.buildTokens(custom, "dark");
  assert.equal(light["--md-primary"], "#112233");
  assert.notEqual(dark["--md-primary"], "#112233", "dark uses a lighter primary, not the raw seed");
  assert.deepEqual(theme.resolveColors({ preset: "custom", custom: custom }), custom);
});
