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

test("selected-text helper is exported and never throws without a DOM", () => {
  assert.equal(typeof dom.selectedTextWithin, "function");
  assert.equal(dom.selectedTextWithin(null), "");
  assert.equal(dom.selectedTextWithin({ contains() { return true; } }), "");
});

test("selected-text helper is exported and never throws without a DOM", () => {
  assert.equal(typeof dom.selectedTextWithin, "function");
  assert.equal(dom.selectedTextWithin(null), "");
  assert.equal(dom.selectedTextWithin({ contains() { return true; } }), "");
});

/* ------------------------------------------------------------------ X clicks */

function fx(tag, map, opts = {}) {
  const node = {
    nodeType: 1, tagName: tag.toUpperCase(), parentElement: opts.parent || null,
    children: [], href: opts.href || null,
    closest(selector) {
      const tokens = String(selector).split(",").map((x) => x.trim());
      let me = node;
      const self = (tok) => {
        const mm = me.__map || {};
        const oo = me.__opts || {};
        if (mm[tok]) return mm[tok] === true ? me : mm[tok];
        if (tok === String(me.tagName).toLowerCase()) return me;
        if (tok === "a[href]" && oo.href) return me;
        let m = /^([a-z]+)\[data-testid="([^"]+)"\]$/.exec(tok);
        if (m && String(me.tagName).toLowerCase() === m[1] && oo.testid === m[2]) return me;
        m = /^\[data-testid="([^"]+)"\]$/.exec(tok);
        if (m && oo.testid === m[1]) return me;
        m = /^\[role="([^"]+)"\]$/.exec(tok);
        if (m && oo.role === m[1]) return me;
        if (tok === '[contenteditable="true"]' && oo.editable) return me;
        return null;
      };
      while (me) {
        for (const tok of tokens) { const hit = self(tok); if (hit) return hit; }
        me = me.parentElement;
      }
      return null;
    },
    getAttribute(name) {
      if (name === "href") return opts.href || null;
      if (name === "data-testid") return opts.testid || null;
      if (name === "aria-label") return opts.label || null;
      return null;
    },
    contains(other) {
      let n = other;
      while (n) { if (n === node) return true; n = n.parentElement; }
      return false;
    },
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        if (sel.includes("/status/") && n.href && n.href.includes("/status/")) out.push(n);
        n.children.forEach(walk);
      };
      walk(node);
      return out;
    },
    querySelector(sel) { return sel === "time" ? (opts.time || null) : null; }
  };
  node.__map = map || {};
  node.__opts = opts;
  if (opts.parent) opts.parent.children.push(node);
  return node;
}

function xLink(href, parent, withTime = true) {
  return fx("a", {}, { href, parent, time: withTime ? {} : null });
}

test("parseXStatusUrl accepts x.com and twitter.com permalinks and rejects media paths", () => {
  for (const root of [" https://x.com", "https://twitter.com"]) {
    const a = dom.parseXStatusUrl("/alice/status/123456789", root.trim());
    assert.equal(a.id, "123456789");
  }
  assert.equal(dom.parseXStatusUrl("https://x.com/alice/status/1/photo/1"), null);
  assert.equal(dom.parseXStatusUrl("https://x.com/alice/status/1/video/2"), null);
  assert.equal(dom.parseXStatusUrl("https://x.com/alice/status/1/analytics"), null);
  assert.equal(dom.parseXStatusUrl("https://example.com/alice/status/1"), null);
});

test("classifyXClick: body text and surrounding area open the clicked tweet only", () => {
  const article = fx("article", {}, { testid: "tweet" });
  const timestamp = xLink("/alice/status/111", article);
  const media = xLink("/alice/status/111/photo/1", article, false);
  const text = fx("div", {}, { parent: article, testid: "tweetText" });
  const span = fx("span", {}, { parent: text });
  const plan = dom.classifyXClick(span, "https://x.com");
  assert.equal(plan.action, "tweet");
  assert.equal(plan.url, "https://x.com/alice/status/111");
  assert.equal(plan.selectionScope, text);
  // blank area of the article also resolves the timestamp link, not media/analytics
  const blank = fx("div", {}, { parent: article });
  const plan2 = dom.classifyXClick(blank, "https://x.com");
  assert.equal(plan2.action, "tweet");
  assert.equal(plan2.id, "111");
  // clicking the timestamp anchor stays on the generic anchor path
  assert.equal(dom.classifyXClick(timestamp, "https://x.com").action, "anchor");
});

test("classifyXClick: reply button/count opens the tweet; like/retweet/bookmark/share stay native", () => {
  const article = fx("article", {}, { testid: "tweet" });
  xLink("/alice/status/222", article);
  const reply = fx("div", { '[data-testid="reply"]': true, '[role="button"]': true }, { parent: article });
  const replyCount = fx("span", {}, { parent: reply });
  const r1 = dom.classifyXClick(replyCount, "https://x.com");
  assert.equal(r1.action, "reply");
  assert.equal(r1.url, "https://x.com/alice/status/222");
  assert.equal(dom.classifyXClick(fx("div", { '[data-testid="reply"]': true }, { parent: article }), "https://x.com").action, "reply");

  for (const id of ["like", "retweet", "bookmark", "share"]) {
    const btn = fx("div", { [`[data-testid="${id}"]`]: true, '[role="button"]': true }, { parent: article });
    assert.equal(dom.classifyXClick(btn, "https://x.com").action, "native", id);
    const inner = fx("span", {}, { parent: btn });
    assert.equal(dom.classifyXClick(inner, "https://x.com").action, "native", id + " inner");
  }
});

test("classifyXClick: media/video stay native, nested quote resolves the quoted tweet", () => {
  const article = fx("article", {}, { testid: "tweet" });
  xLink("/alice/status/333", article);
  const photo = fx("div", { '[data-testid="tweetPhoto"]': true }, { parent: article });
  assert.equal(dom.classifyXClick(fx("img", {}, { parent: photo }), "https://x.com").action, "media");
  const video = fx("div", { '[data-testid="videoPlayer"]': true }, { parent: article });
  assert.equal(dom.classifyXClick(video, "https://x.com").action, "media");

  // quote card inside the article with its own role=group scope + status link
  const group = fx("div", { '[role="group"]': true }, { parent: article });
  const quotedLink = xLink("/bob/status/999", group);
  const quotedText = fx("div", {}, { parent: group, testid: "tweetText" });
  const qs = fx("span", {}, { parent: quotedText });
  const plan = dom.classifyXClick(qs, "https://x.com");
  assert.equal(plan.action, "tweet");
  assert.equal(plan.id, "999", "quoted tweet id wins over the outer article's status link");
});

test("classifyXClick: non-tweet areas and plain inputs are left alone", () => {
  const body = fx("div", {}, {});
  assert.equal(dom.classifyXClick(fx("span", {}, { parent: body }), "https://x.com").action, "none");
  const article = fx("article", {}, { testid: "tweet" });
  xLink("/alice/status/444", article);
  const input = fx("textarea", {}, { parent: article });
  assert.equal(dom.classifyXClick(input, "https://x.com").action, "native");
});
