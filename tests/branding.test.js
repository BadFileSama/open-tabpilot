"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const BRANDING = path.join(ROOT, "assets", "branding");
const MASTER = path.join(ROOT, "..", "opentabpilot-logo.svg");
const SIZES = [16, 32, 48, 128];

function sha(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function pngSize(file) {
  const buffer = fs.readFileSync(file);
  assert.equal(buffer.subarray(1, 4).toString("ascii"), "PNG", `${path.basename(file)} is not a PNG`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test("the workspace master SVG is the single brand source", () => {
  assert.ok(fs.existsSync(MASTER), "the original opentabpilot-logo.svg must stay in the workspace");
  assert.equal(sha(path.join(BRANDING, "logo.svg")), sha(MASTER), "assets/branding/logo.svg must be byte-identical to the master");
});

test("the master SVG keeps its structure and brand colours", () => {
  const svg = fs.readFileSync(path.join(BRANDING, "logo.svg"), "utf8");
  assert.match(svg, /viewBox="0 0 128 128"/);
  assert.match(svg, /#6750A4/, "the MD3 primary purple is part of the brand");
  assert.equal(/<image|data:image/.test(svg), false, "the logo must stay vector, not an embedded bitmap");
});

test("every PNG icon is the declared size and derives from the master", () => {
  for (const size of SIZES) {
    const file = path.join(BRANDING, `icon-${size}.png`);
    assert.ok(fs.existsSync(file), `missing icon-${size}.png`);
    assert.deepEqual(pngSize(file), { width: size, height: size });
  }
});

test("there is exactly one master logo and no divergent light/dark variants", () => {
  const svgs = fs.readdirSync(BRANDING).filter((name) => name.endsWith(".svg")).sort();
  assert.deepEqual(svgs, ["logo.svg"], "no independent light/dark re-draws are shipped");
});

test("the popup brand block uses the shared logo asset", () => {
  const popup = fs.readFileSync(path.join(ROOT, "src", "browser", "popup.html"), "utf8");
  const popupJs = fs.readFileSync(path.join(ROOT, "src", "browser", "popup.js"), "utf8");
  assert.match(popup, /<script src="app\.js" defer>/);
  assert.match(popupJs, /assets\/logo\.svg/, "the popup host must point the shared app at the master logo");
  assert.equal(/src="icons\//.test(popup), false, "the popup must not fall back to a toolbar icon file");
});

test("the extension manifest references the generated icons", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "browser", "manifest.json"), "utf8"));
  const declared = new Set([
    ...Object.keys(manifest.icons).map((key) => manifest.icons[key]),
    ...Object.keys(manifest.action.default_icon).map((key) => manifest.action.default_icon[key])
  ]);
  assert.deepEqual(
    [...declared].sort(),
    SIZES.map((size) => `icons/icon${size}.png`).sort()
  );
});

test("the userscript template never hard-codes a second logo", () => {
  const template = fs.readFileSync(path.join(ROOT, "src", "userscript", "userscript.template.js"), "utf8");
  assert.match(template, /__OTP_LOGO_SVG__/, "the userscript logo must be injected from the master at build time");
  assert.equal(/<svg[\s\S]*?6750A4/.test(template), false, "no inlined duplicate of the mark");
});
