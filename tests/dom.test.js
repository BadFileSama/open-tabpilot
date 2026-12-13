"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const dom = require("../src/core/dom.js");

function fakeAnchor(attributes, closestResult) {
  return {
    href: attributes.href || "",
    id: attributes.id || "",
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attributes, name);
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attributes, name) ? attributes[name] : null;
    },
    closest(selector) {
      if (typeof closestResult === "function") return closestResult(selector);
      return closestResult === undefined ? null : closestResult;
    }
  };
}

const plainEvent = { button: 0 };

test("ordinary left clicks on a normal link are eligible", () => {
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "https://example.org/a" })), "");
});

test("modifier and middle-button clicks are left to the browser", () => {
  const anchor = fakeAnchor({ href: "https://example.org/a" });
  assert.equal(dom.ignoreReason({ button: 0, ctrlKey: true }, anchor), "modifier-key");
  assert.equal(dom.ignoreReason({ button: 0, metaKey: true }, anchor), "modifier-key");
  assert.equal(dom.ignoreReason({ button: 2 }, anchor), "unsupported-button");
});

test("download, opt-out and disabled anchors are respected", () => {
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "https://a.test/f", download: "" })), "download");
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "https://a.test", "data-no-tabpilot": "" })), "opted-out");
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "https://a.test", "aria-disabled": "true" })), "aria-disabled");
});

test("empty, hash and non-http hrefs are skipped", () => {
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "" })), "empty-href");
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "#" })), "empty-href");
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "#section" })), "empty-href");
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "javascript:void(0)" })), "unsupported-protocol");
  assert.equal(dom.ignoreReason(plainEvent, fakeAnchor({ href: "mailto:a@b.test" })), "unsupported-protocol");
});

test("clicks inside an inline editor or nested control are ignored", () => {
  const button = { tagName: "BUTTON" };
  assert.equal(
    dom.ignoreReason(plainEvent, fakeAnchor({ href: "https://a.test" }, () => button)),
    "nested-control"
  );
});

test("a click the page already handled is never re-intercepted", () => {
  assert.equal(dom.ignoreReason({ button: 0, defaultPrevented: true }, fakeAnchor({ href: "https://a.test" })), "already-handled");
});

test("Google pagination hints describe the anchor faithfully", () => {
  const hints = dom.googleAnchorHints({
    id: "pnnext",
    textContent: "  Next  ",
    closest(selector) {
      return selector === '[role="navigation"]' ? { tagName: "DIV" } : null;
    }
  });

  assert.deepEqual(hints, { id: "pnnext", text: "Next", inNav: true });
});
