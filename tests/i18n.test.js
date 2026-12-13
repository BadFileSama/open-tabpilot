"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");

const zh = JSON.parse(fs.readFileSync(path.join(SRC, "i18n", "zh-CN.json"), "utf8"));
const en = JSON.parse(fs.readFileSync(path.join(SRC, "i18n", "en-US.json"), "utf8"));

const PREFIXES = ["app", "nav", "common", "status", "settings", "about", "toast", "dialog", "menu"];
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

test("both locales expose an identical key set", () => {
  const missingEn = Object.keys(zh).filter((key) => !(key in en));
  const missingZh = Object.keys(en).filter((key) => !(key in zh));

  assert.deepEqual(missingEn, [], "keys missing from en-US.json");
  assert.deepEqual(missingZh, [], "keys missing from zh-CN.json");
});

test("no locale leaves a value empty", () => {
  for (const [locale, table] of [["zh-CN", zh], ["en-US", en]]) {
    const blanks = Object.keys(table).filter((key) => !String(table[key]).trim());
    assert.deepEqual(blanks, [], `${locale} has empty values`);
  }
});

test("both locales use the same placeholders per key", () => {
  for (const key of Object.keys(zh)) {
    const a = [...placeholders(zh[key])].sort();
    const b = [...placeholders(en[key])].sort();
    assert.deepEqual(a, b, `placeholder mismatch for "${key}"`);
  }
});

test("every translation key referenced anywhere in src exists in both locales", () => {
  const used = [...referencedKeys()].sort();
  assert.ok(used.length > 50, "the scan should find a substantial number of keys");

  const missing = used.filter((key) => !(key in zh) || !(key in en));
  assert.deepEqual(missing, [], "referenced keys missing from the dictionaries");
});

test("no user-visible Chinese copy leaks into the browser HTML or JS", () => {
  const offenders = [];
  for (const file of sourceFiles(path.join(SRC, "browser"))) {
    if (file.endsWith("_locales") || file.includes("_locales")) continue;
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

test("the browser popup HTML carries no hard-coded copy outside data-i18n", () => {
  const html = fs.readFileSync(path.join(SRC, "browser", "popup.html"), "utf8");
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "");

  // The brand name and neutral placeholders are language-independent by design.
  const allowed = /^(OpenTabPilot|0|—|-)$/;

  const texts = body
    .replace(/<[^>]+>/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !allowed.test(line));

  assert.deepEqual(texts, [], "popup.html must be filled by the i18n layer");
});
