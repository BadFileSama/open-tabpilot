"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const transfer = require("../src/core/transfer.js");
const config = require("../src/core/config.js");

const sample = () => [
  { domain: "github.com", name: "GitHub", auto: true },
  { domain: "example.org", name: "My Example", auto: false },
  { domain: "*.wild.test", name: "Wild", auto: false }
];

test("export payload is versioned, readable and complete", () => {
  const payload = transfer.buildExport(
    { whitelist: sample() },
    { name: "OpenTabPilot", platforms: { browser: { build: "1.1.0-20261219" } } },
    new Date("2026-12-19T08:00:00.000Z")
  );

  assert.equal(payload.format, "opentabpilot.source-list");
  assert.equal(payload.version, 1);
  assert.equal(payload.exportedAt, "2026-12-19T08:00:00.000Z");
  assert.equal(payload.app.name, "OpenTabPilot");
  assert.equal(payload.app.version, "1.1.0-20261219");

  assert.deepEqual(payload.sources[0], {
    domain: "github.com",
    name: "GitHub",
    auto: true,
    url: "https://github.com"
  });
  assert.equal(payload.sources[1].name, "My Example", "custom name kept");
  assert.equal(payload.sources[1].auto, false, "custom flag kept");
  assert.equal(payload.sources[2].url, "https://wild.test", "wildcard url is human readable");
});

test("export → parse round-trips without loss", () => {
  const payload = transfer.buildExport({ whitelist: sample() }, { name: "OpenTabPilot" });
  const text = transfer.serializeExport(payload);
  assert.ok(text.includes("\n"), "export is pretty-printed JSON");

  const parsed = transfer.parseImport(text);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.version, 1);
  assert.deepEqual(parsed.entries, sample());
});

test("the legacy plain-array format still imports", () => {
  const strings = transfer.parseImport(JSON.stringify(["github.com", "Example.COM", "bad host", "github.com"]));
  assert.equal(strings.ok, true);
  assert.deepEqual(strings.entries.map((entry) => entry.domain), ["github.com", "example.com"]);

  const objects = transfer.parseImport(
    JSON.stringify([{ domain: "https://News.Example.org/path", name: "News", auto: false }, { domain: "no-name.test" }])
  );
  assert.equal(objects.ok, true);
  assert.deepEqual(objects.entries, [
    { domain: "news.example.org", name: "News", auto: false },
    { domain: "no-name.test", name: "no-name.test", auto: true }
  ]);
});

test("invalid files are rejected with a specific reason and never throw", () => {
  assert.equal(transfer.parseImport("").error, "transfer.error.invalidJson");
  assert.equal(transfer.parseImport("{not json").error, "transfer.error.invalidJson");
  assert.equal(transfer.parseImport('"just a string"').error, "transfer.error.wrongFormat");
  assert.equal(transfer.parseImport('{"hello":1}').error, "transfer.error.wrongFormat");
  assert.equal(
    transfer.parseImport(JSON.stringify({ format: transfer.FORMAT, version: 99, sources: ["a.test"] })).error,
    "transfer.error.unsupportedVersion"
  );
  assert.equal(
    transfer.parseImport(JSON.stringify({ format: transfer.FORMAT, version: 1, sources: [] })).error,
    "transfer.error.noSources"
  );
  assert.equal(
    transfer.parseImport(JSON.stringify({ format: transfer.FORMAT, version: 1, sources: ["not a domain", ""] })).error,
    "transfer.error.noSources"
  );
  assert.equal(transfer.parseImport(JSON.stringify(["a.test", "b.test"]), { max: 1 }).error, "transfer.error.tooMany");
});

test("merge keeps existing entries and counts what changed", () => {
  const existing = [
    { domain: "github.com", name: "GitHub", auto: true },
    { domain: "keep.test", name: "Mine", auto: false }
  ];
  const incoming = [
    { domain: "github.com", name: "GitHub Inc", auto: false }, // auto-named existing adopts custom name
    { domain: "keep.test", name: "Other", auto: false }, // custom existing wins
    { domain: "new.test", name: "New", auto: false }
  ];

  const result = transfer.mergeLists(existing, incoming);
  assert.equal(result.added, 1);
  assert.equal(result.updated, 1);
  assert.equal(result.skipped, 1);
  assert.deepEqual(
    result.list.map((entry) => [entry.domain, entry.name, entry.auto]),
    [
      ["github.com", "GitHub Inc", false],
      ["keep.test", "Mine", false],
      ["new.test", "New", false]
    ]
  );
});

test("replace swaps the whole list and normalises it", () => {
  const replaced = transfer.replaceList([
    { domain: "Example.COM", name: "Example", auto: true },
    { domain: "example.com", name: "dup", auto: true },
    { domain: "bad entry" }
  ]);
  assert.deepEqual(replaced, [{ domain: "example.com", name: "Example", auto: true }]);
});

test("previewImport reports totals and overlaps without mutating anything", () => {
  const existing = [{ domain: "github.com", name: "GitHub", auto: true }];
  const before = JSON.stringify(existing);
  const preview = transfer.previewImport(existing, ["github.com", "new.test", "other.test"]);
  assert.deepEqual(preview, { total: 3, duplicate: 1, fresh: 2 });
  assert.equal(JSON.stringify(existing), before, "preview must not mutate the existing list");
});

test("a re-import of an exported merge result is idempotent", () => {
  const first = transfer.mergeLists(config.DEFAULT_WHITELIST, sample());
  const second = transfer.mergeLists(first.list, sample());
  assert.equal(second.added, 0);
  assert.equal(second.updated, 0);
  assert.deepEqual(second.list, first.list);
});
