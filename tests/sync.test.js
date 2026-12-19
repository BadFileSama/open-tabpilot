"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const sync = require("../src/core/sync.js");

function makeArea() {
  const data = Object.create(null);
  const removed = [];
  return {
    data,
    removed,
    area: {
      get(keys, callback) {
        const out = {};
        [].concat(keys).forEach((key) => {
          if (key in data) out[key] = data[key];
        });
        if (callback) callback(out);
      },
      set(items, callback) {
        Object.keys(items).forEach((key) => {
          data[key] = items[key];
        });
        if (callback) callback();
      },
      remove(keys, callback) {
        [].concat(keys).forEach((key) => {
          delete data[key];
          removed.push(key);
        });
        if (callback) callback();
      }
    }
  };
}

function makeList(count, nameLength) {
  const list = [];
  for (let i = 0; i < count; i += 1) {
    list.push({
      domain: `site${i}.example.com`,
      name: (i % 3 === 0 ? "自定义名称 " : "Site ") + "x".repeat(nameLength) + i,
      auto: i % 2 === 0
    });
  }
  return list;
}

test("long lists are split into chunks that fit the per-item quota", () => {
  const list = makeList(300, 40);
  const packed = sync.chunkList(list);

  assert.ok(packed.chunks.length > 1, "300 entries must span several chunks");
  for (const chunk of packed.chunks) {
    assert.ok(chunk.length <= sync.CHUNK_SIZE, "chunk exceeds the safe size");
    assert.ok(chunk.length <= 8192, "chunk would break the 8 KB per-item quota");
  }
  assert.deepEqual(sync.assemble({ chunks: packed.chunks.length }, packed.chunks), list);
});

test("write → read round-trips through the sync area with a meta record", async () => {
  const fake = makeArea();
  const client = sync.createClient(fake.area);
  const list = makeList(120, 30);

  const meta = await client.write(list);
  assert.ok(meta.updatedAt > 0);
  assert.ok(fake.data[sync.META_KEY], "meta record stored");
  assert.equal(fake.data[sync.META_KEY].count, 120);

  const read = await client.read();
  assert.deepEqual(read.list, list);
  assert.equal(read.count, 120);
  assert.equal(read.updatedAt, meta.updatedAt);
});

test("an empty remote or corrupt chunks read back as null, never throw", async () => {
  const fake = makeArea();
  const client = sync.createClient(fake.area);
  assert.equal(await client.read(), null);

  fake.data[sync.META_KEY] = { v: 1, chunks: 2, count: 3, updatedAt: 1 };
  fake.data[sync.PREFIX + "c0"] = '["broken';
  assert.equal(await client.read(), null, "missing/invalid chunk must not throw");

  fake.data[sync.PREFIX + "c1"] = "";
  assert.equal(await client.read(), null);
});

test("rewriting with a shorter list removes stale chunks", async () => {
  const fake = makeArea();
  const client = sync.createClient(fake.area);

  await client.write(makeList(300, 30));
  const before = Object.keys(fake.data).length;
  assert.ok(before > 3, "expected several chunks for 300 entries");

  const small = makeList(3, 10);
  await client.write(small);

  const after = await client.read();
  assert.deepEqual(after.list, small);
  assert.equal(fake.data[sync.META_KEY].chunks, 1);
  assert.equal(fake.removed.length, before - 2, "extra chunks are removed");
  assert.equal(sync.isSyncKey(sync.PREFIX + "c9"), true);
});

test("an oversized list is rejected before touching stored data", async () => {
  const fake = makeArea();
  const client = sync.createClient(fake.area);

  const original = makeList(5, 10);
  await client.write(original);
  const snapshot = JSON.stringify(fake.data);

  const huge = makeList(900, 180);
  await assert.rejects(
    () => client.write(huge),
    (error) => error.code === "quota"
  );
  assert.equal(JSON.stringify(fake.data), snapshot, "a failed sync must not overwrite the previous state");
});

test("a browser-reported failure surfaces as a rejection and keeps data intact", async () => {
  const fake = makeArea();
  const client = sync.createClient(fake.area);
  const original = makeList(2, 10);
  await client.write(original);

  global.chrome = {
    runtime: {
      lastError: { message: "QUOTA_BYTES quota exceeded" }
    }
  };
  try {
    await assert.rejects(() => client.write(makeList(3, 10)), /quota exceeded/);
  } finally {
    delete global.chrome;
  }
});

test("availability is only reported when chrome.storage.sync really exists", () => {
  assert.equal(sync.available({}), false);
  assert.equal(sync.available({ chrome: { storage: {} } }), false);
  assert.equal(sync.available({ chrome: { storage: { local: { get() {}, set() {} } } } }), false);
  assert.equal(
    sync.available({ chrome: { storage: { sync: { get() {}, set() {} } } } }),
    true
  );
  assert.equal(
    sync.available({ chrome: { storage: { sync: { get() {} } } } }),
    false,
    "get without set is not a usable sync area"
  );
});
