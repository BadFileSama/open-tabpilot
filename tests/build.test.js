"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { ZipFile } = require("node:zlib");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const EXT = path.join(ROOT, "extension");

function resolvePython() {
  const candidates = [process.env.OTP_PYTHON, "python", "python3", "py"].filter(Boolean);
  for (const candidate of candidates) {
    const probe = spawnSync(candidate, ["--version"], { encoding: "utf8" });
    if (probe.status === 0) return candidate;
  }
  return null;
}

const python = resolvePython();

test("both platform builds are produced by scripts/build.py", { skip: python ? false : "no python interpreter found" }, () => {
  const result = spawnSync(python, [path.join(ROOT, "scripts", "build.py")], {
    cwd: ROOT,
    encoding: "utf8"
  });

  assert.equal(result.status, 0, `build failed:\n${result.stdout}\n${result.stderr}`);

  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "core", "version.json"), "utf8"));

  const extensionFiles = [
    "manifest.json",
    "popup.html",
    "popup.css",
    "popup.js",
    "i18n.js",
    "about.js",
    "app.js",
    "background.js",
    "content.js",
    "main-world.js",
    "core/policy.js",
    "core/config.js",
    "core/dom.js",
    "core/theme.js",
    "core/log.js",
    "core/transfer.js",
    "core/sync.js",
    "assets/logo.svg",
    "icons/icon16.png",
    "icons/icon32.png",
    "icons/icon48.png",
    "icons/icon128.png",
    "_locales/zh_CN/messages.json",
    "_locales/en/messages.json"
  ];

  for (const rel of extensionFiles) {
    assert.ok(fs.existsSync(path.join(EXT, rel)), `extension build is missing ${rel}`);
  }

  assert.ok(
    fs.existsSync(path.join(DIST, `opentabpilot-browser-${meta.platforms.browser.build}.zip`)),
    "the packaged extension zip is missing"
  );
  assert.ok(fs.existsSync(path.join(DIST, "opentabpilot.user.js")), "the userscript bundle is missing");
});

test("every generated JavaScript file is syntactically valid", { skip: python ? false : "no python interpreter found" }, () => {
  const targets = [];

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".js")) targets.push(full);
    }
  };

  walk(EXT);
  targets.push(path.join(DIST, "opentabpilot.user.js"));

  assert.ok(targets.length >= 7, "expected to check the whole extension plus the bundle");

  for (const file of targets) {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    assert.equal(result.status, 0, `syntax error in ${path.relative(ROOT, file)}:\n${result.stderr}`);
  }
});

test("the built manifest matches the version metadata", { skip: python ? false : "no python interpreter found" }, () => {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "core", "version.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(path.join(EXT, "manifest.json"), "utf8"));

  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, meta.platforms.browser.version);
  assert.equal(manifest.version_name, meta.platforms.browser.build);
  assert.equal(manifest.action.default_popup, "popup.html");
  assert.equal(manifest.default_locale, "zh_CN");
  assert.deepEqual(manifest.content_scripts[1].js, ["core/policy.js", "core/config.js", "core/dom.js", "content.js"]);
});

test("the browser build injects no page-level UI", { skip: python ? false : "no python interpreter found" }, () => {
  const content = fs.readFileSync(path.join(EXT, "content.js"), "utf8");
  assert.equal(/attachShadow/.test(content), false, "the extension must never mount a floating panel");
  assert.equal(/shadowRoot/.test(content), false);
  assert.equal(/documentElement\.appendChild|body\.appendChild/.test(content), false);
  assert.equal(/createElement/.test(content), false, "the content script touches the DOM read-only");
});

test("the built userscript carries a valid manager header", { skip: python ? false : "no python interpreter found" }, () => {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "core", "version.json"), "utf8"));
  const bundle = fs.readFileSync(path.join(DIST, "opentabpilot.user.js"), "utf8");

  assert.match(bundle, /^\/\/ ==UserScript==/);
  assert.match(bundle, new RegExp(`//\\s*@version\\s+${meta.platforms.userscript.version}`));
  assert.match(bundle, /@grant\s+GM_openInTab/);
  assert.match(bundle, /@grant\s+GM_setValue/);
  assert.match(bundle, /@grant\s+GM_xmlhttpRequest/);
  assert.match(bundle, /@run-at\s+document-start/);
  assert.match(bundle, /@icon\s+data:image\/svg\+xml;base64/);
  assert.match(bundle, /#6750A4/, "the master logo must be embedded in the bundle");
  assert.equal(bundle.includes("__OTP_"), false, "no build markers may survive");
});

test("the packaged zip contains the load-unpacked tree", { skip: python ? false : "no python interpreter found" }, () => {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "core", "version.json"), "utf8"));
  const zipPath = path.join(DIST, `opentabpilot-browser-${meta.platforms.browser.build}.zip`);
  const buffer = fs.readFileSync(zipPath);

  // Minimal central-directory scan: list entry names without a zip dependency.
  const names = [];
  for (let i = 0; i < buffer.length - 4; i += 1) {
    if (buffer.readUInt32LE(i) === 0x02014b50) {
      const nameLength = buffer.readUInt16LE(i + 28);
      names.push(buffer.subarray(i + 46, i + 46 + nameLength).toString("utf8"));
    }
  }

  for (const required of ["manifest.json", "popup.html", "popup.css", "i18n.js", "core/policy.js", "icons/icon128.png"]) {
    assert.ok(names.includes(required), `zip is missing ${required}`);
  }
  assert.ok(names.length > 10, `the zip should contain the full extension tree, found ${names.length} entries`);
});
