"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const policy = require("../src/core/policy.js");

const settings = (overrides) => ({
  enabled: true,
  googleEnabled: true,
  googlePagingNewTab: false,
  whitelist: policy.DEFAULT_WHITELIST,
  ...overrides
});

const decide = (sourceHref, targetHref, extra) =>
  policy.shouldIntercept({
    sourceHref,
    targetHref,
    settings: settings(extra && extra.settings),
    mode: extra && extra.mode,
    anchor: extra && extra.anchor,
    selectedText: extra && extra.selectedText
  });

test("default allowlist matches the v2.7.2 baseline of six source sites", () => {
  assert.equal(policy.DEFAULT_WHITELIST.length, 6);
  assert.deepEqual(
    policy.DEFAULT_WHITELIST.map((entry) => entry.domain),
    ["github.com", "stackoverflow.com", "zhihu.com", "bilibili.com", "x.com", "twitter.com"]
  );
});

test("allowlist is a SOURCE allowlist, not a destination allowlist", () => {
  const fromGithub = decide("https://github.com/octocat", "https://example.org/whatever");
  assert.equal(fromGithub.intercept, true);
  assert.equal(fromGithub.reason, "whitelist");
  assert.equal(fromGithub.url, "https://example.org/whatever");

  const toGithub = decide("https://news.example.org/article", "https://github.com/octocat");
  assert.equal(toGithub.intercept, false, "a non-allowlisted source must not be intercepted");
  assert.equal(toGithub.reason, "source-not-allowed");
});

test("subdomains of an allowlisted source are covered, lookalikes are not", () => {
  assert.equal(decide("https://gist.github.com/a", "https://example.org").intercept, true);
  assert.equal(decide("https://notgithub.com/a", "https://example.org").intercept, false);
});

test("wildcard allowlist entries behave like their base domain", () => {
  const wildcard = settings({ whitelist: [{ domain: "*.example.org", name: "Example", auto: true }] });
  assert.equal(decide("https://a.example.org/p", "https://target.test/", { settings: wildcard }).intercept, true);
  assert.equal(decide("https://example.org/p", "https://target.test/", { settings: wildcard }).intercept, true);
});

test("disabling the controller stops every interception", () => {
  const result = decide("https://github.com/a", "https://example.org/b", { settings: { enabled: false } });
  assert.equal(result.intercept, false);
  assert.equal(result.reason, "disabled");
});

test("Google search results open in a new tab and redirects are unwrapped", () => {
  const target = "https://stackoverflow.com/questions/1";
  const redirect = "https://www.google.com/url?q=" + encodeURIComponent(target);
  const result = decide("https://www.google.com/search?q=open-tab", redirect);
  assert.equal(result.intercept, true);
  assert.equal(result.reason, "google-result");
  assert.equal(result.url, target);
});

test("Google pagination stays in the current tab by default", () => {
  const result = decide("https://www.google.com/search?q=test", "https://www.google.com/search?q=test&start=10", {
    anchor: { id: "pnnext", text: "Next", inNav: true }
  });
  assert.equal(result.intercept, false);
  assert.equal(result.reason, "google-pagination-same-tab");
});

test("Google pagination can be opened in a new tab", () => {
  const result = decide(
    "https://www.google.com/search?q=test",
    "https://www.google.com/search?q=test&start=10",
    {
      settings: { googlePagingNewTab: true },
      anchor: { id: "pnnext", text: "Next", inNav: true }
    }
  );
  assert.equal(result.intercept, true);
  assert.equal(result.reason, "google-pagination");
});

test("turning Google rules off leaves Google pages fully native", () => {
  const result = decide("https://www.google.com/search?q=test", "https://github.com/openai", {
    settings: { googleEnabled: false }
  });
  assert.equal(result.intercept, false);
  assert.equal(result.reason, "source-not-allowed");
});

test("Gemini and AI Studio are always intercepted", () => {
  assert.equal(decide("https://gemini.google.com/app", "https://example.org/doc").intercept, true);
  assert.equal(decide("https://aistudio.google.com/prompts", "https://example.org/doc").intercept, true);
});

test("X media links keep their native lightbox behaviour", () => {
  const result = decide("https://x.com/user/status/123", "https://x.com/user/status/123/photo/1");
  assert.equal(result.intercept, false);
  assert.equal(result.reason, "x-media");
});

test("clicking the text of the tweet you are already viewing does not duplicate the tab", () => {
  const result = decide("https://x.com/user/status/123456", "https://x.com/user/status/123456?s=20", {
    mode: "x-tweet-text"
  });
  assert.equal(result.intercept, false);
  assert.equal(result.reason, "same-tweet");
});

test("selecting text suppresses the tweet-text interception only", () => {
  const withSelection = decide("https://x.com/a/status/1", "https://x.com/b/status/2", {
    mode: "x-tweet-text",
    selectedText: "copied words"
  });
  assert.equal(withSelection.intercept, false);
  assert.equal(withSelection.reason, "text-selected");

  const plainLink = decide("https://x.com/a/status/1", "https://x.com/b/status/2", { selectedText: "copied words" });
  assert.equal(plainLink.intercept, true);
});

test("YouTube timestamp links to the same video stay in the current tab", () => {
  const youtubeAllowed = settings({
    whitelist: policy.DEFAULT_WHITELIST.concat([{ domain: "youtube.com", name: "YouTube", auto: true }])
  });

  const same = decide(
    "https://www.youtube.com/watch?v=abc123",
    "https://www.youtube.com/watch?v=abc123&t=90s",
    { settings: youtubeAllowed }
  );
  assert.equal(same.intercept, false);
  assert.equal(same.reason, "same-youtube-video");

  const other = decide(
    "https://www.youtube.com/watch?v=abc123",
    "https://www.youtube.com/watch?v=zzz999&t=5",
    { settings: youtubeAllowed }
  );
  assert.equal(other.intercept, true);
});

test("YouTube guard only applies once the source site is allowlisted", () => {
  // v2.7.2 never intercepts on youtube.com unless the user adds it themselves.
  const result = decide("https://www.youtube.com/watch?v=abc123", "https://www.youtube.com/watch?v=abc123&t=90s");
  assert.equal(result.intercept, false);
  assert.equal(result.reason, "source-not-allowed");
});

test("same-document fragments and unsupported protocols are left alone", () => {
  assert.equal(decide("https://github.com/a", "https://github.com/a#readme").intercept, false);
  assert.equal(decide("https://github.com/a", "mailto:hi@example.org").reason, "unsupported-url");
  assert.equal(decide("https://github.com/a", "javascript:void(0)").reason, "unsupported-url");
});

test("window.open goes through the same decision engine", () => {
  const fromAllowed = decide("https://zhihu.com/question/1", "https://example.org/x", { mode: "window-open" });
  assert.equal(fromAllowed.intercept, true);

  const fromBlocked = decide("https://example.org/x", "https://example.org/y", { mode: "window-open" });
  assert.equal(fromBlocked.reason, "source-not-allowed");
});

test("Google redirect resolver rejects nested google redirects", () => {
  const nested = "https://www.google.com/url?q=" + encodeURIComponent("https://www.google.com/url?q=https://a.test");
  assert.equal(policy.resolveGoogleRedirect(nested, "https://www.google.com/search?q=x"), null);
});

test("policy module is platform agnostic", () => {
  const source = require("node:fs").readFileSync(path.join(__dirname, "..", "src", "core", "policy.js"), "utf8");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.equal(/document\.|window\.|chrome\.|GM_/.test(code), false, "policy.js must not touch platform APIs");
});
