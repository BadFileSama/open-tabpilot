"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const config = require("../src/core/config.js");
const policy = require("../src/core/policy.js");

test("defaults stay in sync with the policy baseline", () => {
  assert.deepEqual(
    config.DEFAULT_WHITELIST.map((entry) => entry.domain),
    policy.DEFAULT_WHITELIST.map((entry) => entry.domain)
  );
  assert.equal(config.DEFAULTS.googlePagingNewTab, false, "Google pagination is off by default");
  assert.equal(config.DEFAULTS.language, "system");
  assert.equal(config.DEFAULTS.theme, "system");
});

test("migrates the original userscript v2.7.x keys without losing data", () => {
  const legacy = {
    fnt_enabled: false,
    fnt_whitelist: [
      { domain: "example.org", name: "Example", auto: false },
      { domain: "news.example.net", name: "News", auto: true }
    ],
    fnt_language: "en-US",
    fnt_theme: "dark",
    fnt_pos: { right: 30, bottom: 120 },
    fnt_all_google: false,
    fnt_google_paging: true
  };

  const migrated = config.migrateConfig(null, legacy, { platform: "userscript" });

  assert.equal(migrated.enabled, false);
  assert.deepEqual(
    migrated.whitelist.map((entry) => [entry.domain, entry.name, entry.auto]),
    [
      ["example.org", "Example", false],
      ["news.example.net", "News", true]
    ]
  );
  assert.equal(migrated.language, "en-US");
  assert.equal(migrated.theme, "dark");
  assert.equal(migrated.googleEnabled, false);
  assert.equal(migrated.googlePagingNewTab, true);
  assert.deepEqual(migrated.panelPosition, { right: 30, bottom: 120 });
});

test("migrates the browser v0.1.0 settings shape", () => {
  const legacyBrowser = {
    enabled: true,
    googleSearchEnabled: false,
    googlePaginationNewTab: true,
    darkMode: false,
    whitelist: ["github.com", "Example.COM", "bad entry"]
  };

  const migrated = config.migrateConfig(legacyBrowser, null, { platform: "browser" });

  assert.equal(migrated.enabled, true);
  assert.equal(migrated.googleEnabled, false);
  assert.equal(migrated.googlePagingNewTab, true);
  assert.equal(migrated.theme, "light", "darkMode:false must map to the light theme");
  assert.deepEqual(
    migrated.whitelist.map((entry) => entry.domain),
    ["github.com", "example.com"],
    "string entries migrate to the object form and invalids are dropped"
  );
  assert.equal(migrated.panelPosition, undefined, "browser config has no panel position");
});

test("a stored unified config wins over legacy keys", () => {
  const stored = { enabled: false, theme: "light", whitelist: [{ domain: "kept.example" }] };
  const legacy = { fnt_enabled: true, fnt_theme: "dark", fnt_whitelist: ["legacy.example"] };

  const migrated = config.migrateConfig(stored, legacy, { platform: "userscript" });

  assert.equal(migrated.enabled, false);
  assert.equal(migrated.theme, "light");
  assert.deepEqual(migrated.whitelist.map((entry) => entry.domain), ["kept.example"]);
});

test("an empty migrated allowlist falls back to the defaults instead of locking the user out", () => {
  const migrated = config.migrateConfig({ whitelist: [] }, null, { platform: "browser" });
  assert.equal(migrated.whitelist.length, config.DEFAULT_WHITELIST.length);
});

test("invalid theme and language values collapse to safe defaults", () => {
  assert.equal(config.normalizeTheme("neon"), "system");
  assert.equal(config.normalizeLanguage("fr-FR"), "system");
  assert.equal(config.normalizeTheme("dark"), "dark");
  assert.equal(config.normalizeLanguage("zh-CN"), "zh-CN");
});

test("host normalisation accepts pasted URLs and rejects junk", () => {
  assert.equal(config.normalizeHost(" HTTPS://Example.COM/path?q=1 "), "example.com");
  assert.equal(config.normalizeHost("*.example.com"), "*.example.com");
  assert.equal(config.normalizeHost("localhost"), "");
  assert.equal(config.normalizeHost("not a domain"), "");
});

test("serializeConfig produces a stable round-trip payload", () => {
  const original = config.migrateConfig(null, { fnt_whitelist: ["a.test"] }, { platform: "userscript" });
  const serialized = config.serializeConfig(original);
  const again = config.migrateConfig(serialized, null, { platform: "userscript" });

  assert.deepEqual(again, original);
  assert.equal(serialized.whitelist[0].name, "a.test");
});

test("system language resolution follows the platform locale", () => {
  assert.equal(config.resolveLanguage("system", "zh-CN"), "zh-CN");
  assert.equal(config.resolveLanguage("system", "zh-TW"), "zh-CN");
  assert.equal(config.resolveLanguage("system", "en-GB"), "en-US");
  assert.equal(config.resolveLanguage("system", "de-DE"), "en-US");
  assert.equal(config.resolveLanguage("zh-CN", "en-US"), "zh-CN", "an explicit choice always wins");
});
