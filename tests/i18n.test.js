"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");

const LOCALES = ["zh-CN", "zh-TW", "en-US", "ja"];
const dictionaries = {};
for (const locale of LOCALES) {
  dictionaries[locale] = JSON.parse(fs.readFileSync(path.join(SRC, "i18n", `${locale}.json`), "utf8"));
}

const PREFIXES = [
  "app",
  "nav",
  "common",
  "status",
  "main",
  "settings",
  "about",
  "toast",
  "dialog",
  "transfer",
  "menu"
];
const KEY_RE = new RegExp('"(?:' + PREFIXES.join("|") + ')(?:\\.[A-Za-z][A-Za-z0-9]*)+"', "g");

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(js|html)$/.test(entry.name) ? [full] : [];
  });
}

function referencedKeys() {
  const found = new Set();
  // "about.js" style file names would otherwise look like a translation key.
  const fileExtension = /\.(js|css|html|json|png|svg|md)$/;

  for (const file of sourceFiles(SRC)) {
    if (file.includes(`${path.sep}userscript${path.sep}userscript.template.js`)) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const match of text.matchAll(KEY_RE)) {
      const key = match[0].slice(1, -1);
      if (!fileExtension.test(key)) found.add(key);
    }
  }
  return found;
}

function placeholders(value) {
  return new Set([...String(value).matchAll(/\{([a-zA-Z]+)\}/g)].map((m) => m[1]));
}

test("all four locales expose an identical key set", () => {
  const base = new Set(Object.keys(dictionaries["zh-CN"]));
  for (const locale of LOCALES.slice(1)) {
    const other = new Set(Object.keys(dictionaries[locale]));
    assert.deepEqual(
      [...base].filter((key) => !other.has(key)),
      [],
      `keys missing from ${locale}.json`
    );
    assert.deepEqual(
      [...other].filter((key) => !base.has(key)),
      [],
      `extra keys in ${locale}.json`
    );
  }
});

test("no locale leaves a value empty", () => {
  for (const locale of LOCALES) {
    const blanks = Object.keys(dictionaries[locale]).filter((key) => !String(dictionaries[locale][key]).trim());
    assert.deepEqual(blanks, [], `${locale} has empty values`);
  }
});

test("every locale uses the same placeholders per key", () => {
  for (const key of Object.keys(dictionaries["zh-CN"])) {
    const reference = [...placeholders(dictionaries["zh-CN"][key])].sort();
    for (const locale of LOCALES.slice(1)) {
      const actual = [...placeholders(dictionaries[locale][key])].sort();
      assert.deepEqual(actual, reference, `placeholder mismatch for "${key}" in ${locale}`);
    }
  }
});

test("every translation key referenced anywhere in src exists in all locales", () => {
  const used = [...referencedKeys()].sort();
  assert.ok(used.length > 80, `the scan should find a substantial number of keys, found ${used.length}`);

  for (const locale of LOCALES) {
    const missing = used.filter((key) => !(key in dictionaries[locale]));
    assert.deepEqual(missing, [], `referenced keys missing from ${locale}.json`);
  }
});

test("dynamic sections are covered: palette names and language names exist", () => {
  const Config = require("../src/core/config.js");
  const Theme = require("../src/core/theme.js");
  const keys = [
    ...Theme.PRESETS.map((preset) => `settings.palette.${preset.id}`),
    "settings.palette.custom",
    ...Config.LANGUAGES.filter((code) => code !== "system").map((code) => {
      return "settings.language." + ({ "zh-CN": "zhCN", "zh-TW": "zhTW", "en-US": "en", ja: "ja" }[code] || code);
    })
  ];
  for (const locale of LOCALES) {
    const missing = keys.filter((key) => !(key in dictionaries[locale]));
    assert.deepEqual(missing, [], `${locale}.json misses dynamic keys`);
  }
});

test("no locale still calls the list a whitelist", () => {
  const legacyTerms = {
    "zh-CN": /白名单/,
    "zh-TW": /白名單/,
    "en-US": /whitelist|allowlist/i,
    ja: /ホワイトリスト|許可リスト/
  };
  for (const locale of LOCALES) {
    const offenders = Object.entries(dictionaries[locale])
      .filter(([, value]) => legacyTerms[locale].test(String(value)))
      .map(([key]) => key);
    assert.deepEqual(offenders, [], `${locale}.json still uses legacy list wording`);
  }
});

test("no user-visible Chinese copy leaks into the browser HTML or JS", () => {
  const offenders = [];
  for (const file of sourceFiles(path.join(SRC, "browser"))) {
    if (file.includes("_locales")) continue;
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    lines.forEach((line, index) => {
      if (/[\u4e00-\u9fff]/.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line)) {
        offenders.push(`${path.relative(ROOT, file)}:${index + 1}  ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(offenders, [], "hard-coded Chinese copy must live in i18n JSON");
});

test("the browser popup HTML carries no hard-coded copy", () => {
  const html = fs.readFileSync(path.join(SRC, "browser", "popup.html"), "utf8");
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "");

  // The brand name and neutral placeholders are language-independent by design.
  const allowed = /^(OpenTabPilot|0|—|-)$/;

  const texts = body
    .replace(/<[^>]+>/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !allowed.test(line));

  assert.deepEqual(texts, [], "popup.html must be filled by the shared app");
});

test("no CJK copy is hard-coded in the shared app or userscript runtime", () => {
  const offenders = [];
  for (const file of [path.join(SRC, "ui", "app.js"), path.join(SRC, "userscript", "main.js")]) {
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
      if (/[\u4e00-\u9fff]/.test(line)) offenders.push(`${path.basename(file)}:${index + 1}  ${line.trim()}`);
    });
  }
  assert.deepEqual(offenders, [], "visible CJK text belongs in i18n JSON, not in JS");
});
