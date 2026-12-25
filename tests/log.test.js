"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Log = require("../src/core/log.js");

test("log ring buffer keeps at most MAX entries and exports readable text", () => {
  Log.clear();
  for (let i = 0; i < Log.MAX + 25; i += 1) Log.info("ui", "tick", { i });
  assert.equal(Log.list().length, Log.MAX);
  assert.equal(Log.list()[0].detail, JSON.stringify({ i: 25 }));
  Log.warn("ui", "position-anomaly", { right: -5 });
  const text = Log.exportText("OpenTabPilot 1.1.1");
  assert.ok(text.includes("# OpenTabPilot diagnostic log"));
  assert.ok(text.includes("OpenTabPilot 1.1.1"));
  assert.ok(/\[warn\] ui :: position-anomaly/.test(text));
  assert.ok(text.trim().split("\n").length >= Log.MAX + 2);
});

test("log detail is serialised safely for errors and circular values", () => {
  Log.clear();
  Log.error("ui", "boom", new Error("kaboom"));
  assert.equal(Log.list()[0].detail, "Error: kaboom");
  const circular = {};
  circular.self = circular;
  Log.info("x", "circular", circular);
  assert.equal(typeof Log.list()[1].detail, "string");
});
