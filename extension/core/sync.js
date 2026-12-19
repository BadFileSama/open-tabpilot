/**
 * OpenTabPilot browser cloud sync (Chromium / Firefox `storage.sync`).
 *
 * chrome.storage.sync enforces ~8 KB per item and ~100 KB total, so the list
 * is stored as a small meta record plus numbered chunks. Only the source list
 * is synchronised — never settings, never page data, no third-party endpoint.
 *
 * The client only wraps the browser-provided storage area: if `storage.sync`
 * is missing or the browser is signed out, Chrome keeps the data locally and
 * syncs later; callers must report that honestly rather than claiming success.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotSync = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const PREFIX = "otp_sync_";
  const META_KEY = PREFIX + "meta";
  const CHUNK_PREFIX = PREFIX + "c";
  const CHUNK_SIZE = 6000; // chars per chunk, safely below the 8192-byte per-item quota
  const TOTAL_BUDGET = 90 * 1024; // leave headroom under the 100 KB QUOTA_BYTES

  function isSyncKey(key) {
    return typeof key === "string" && key.indexOf(PREFIX) === 0;
  }

  function utf8Length(text) {
    let bytes = 0;
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xd800 && code <= 0xdbff) {
        bytes += 4;
        i += 1;
      } else bytes += 3;
    }
    return bytes;
  }

  function chunkList(list) {
    const json = JSON.stringify(list || []);
    const chunks = [];
    for (let offset = 0; offset < json.length; offset += CHUNK_SIZE) {
      chunks.push(json.slice(offset, offset + CHUNK_SIZE));
    }
    if (!chunks.length) chunks.push("[]");
    return { chunks: chunks, json: json };
  }

  function estimateBytes(meta, chunks) {
    let total = utf8Length(META_KEY) + utf8Length(JSON.stringify(meta));
    chunks.forEach(function (chunk, index) {
      total += utf8Length(CHUNK_PREFIX + index) + utf8Length(JSON.stringify(chunk));
    });
    return total;
  }

  function assemble(meta, chunkValues) {
    if (!meta || typeof meta !== "object") return null;
    const count = Number(meta.chunks);
    if (!Number.isFinite(count) || count < 1) return null;
    let json = "";
    for (let i = 0; i < count; i += 1) {
      const piece = chunkValues[i];
      if (typeof piece !== "string") return null;
      json += piece;
    }
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  function available(scope) {
    const globalScope = scope || (typeof globalThis !== "undefined" ? globalThis : null);
    const chromeApi = globalScope && globalScope.chrome;
    const area = chromeApi && chromeApi.storage && chromeApi.storage.sync;
    return Boolean(area && typeof area.get === "function" && typeof area.set === "function");
  }

  function createClient(area) {
    function readKeys(keys) {
      return new Promise(function (resolve, reject) {
        let settled = false;
        const done = function (value) {
          if (settled) return;
          settled = true;
          resolve(value);
        };
        const failWith = function (error) {
          if (settled) return;
          settled = true;
          reject(error);
        };
        try {
          const maybePromise = area.get(keys, function (result) {
            const lastError = (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError) || null;
            if (lastError) failWith(new Error(lastError.message || "storage read failed"));
            else done(result || {});
          });
          if (maybePromise && typeof maybePromise.then === "function") {
            maybePromise.then(done, failWith);
          }
        } catch (error) {
          failWith(error);
        }
      });
    }

    function setItems(items) {
      return new Promise(function (resolve, reject) {
        let settled = false;
        const done = function () {
          if (settled) return;
          settled = true;
          resolve();
        };
        const failWith = function (error) {
          if (settled) return;
          settled = true;
          reject(error);
        };
        try {
          const maybePromise = area.set(items, function () {
            const lastError = (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError) || null;
            if (lastError) failWith(new Error(lastError.message || "storage write failed"));
            else done();
          });
          if (maybePromise && typeof maybePromise.then === "function") {
            maybePromise.then(done, failWith);
          }
        } catch (error) {
          failWith(error);
        }
      });
    }

    function removeItems(keys) {
      if (!keys.length) return Promise.resolve();
      return new Promise(function (resolve) {
        try {
          const maybePromise = area.remove(keys, function () {
            resolve();
          });
          if (maybePromise && typeof maybePromise.then === "function") maybePromise.then(resolve, resolve);
        } catch (error) {
          resolve();
        }
      });
    }

    /** @returns {Promise<{list:Array, updatedAt:number, count:number}|null>} */
    async function read() {
      const metaResult = await readKeys([META_KEY]);
      const meta = metaResult[META_KEY];
      if (!meta) return null;

      const count = Number(meta.chunks) || 0;
      const keys = [];
      for (let i = 0; i < count; i += 1) keys.push(CHUNK_PREFIX + i);
      const chunkResult = keys.length ? await readKeys(keys) : {};
      const values = keys.map(function (key) {
        return chunkResult[key];
      });
      const list = assemble(meta, values);
      if (!list) return null;
      return { list: list, updatedAt: Number(meta.updatedAt) || 0, count: list.length };
    }

    /** @returns {Promise<{updatedAt:number, chunks:number}>} */
    async function write(list) {
      const previousMeta = (await readKeys([META_KEY]))[META_KEY];
      const previousChunks = previousMeta ? Number(previousMeta.chunks) || 0 : 0;

      const packed = chunkList(list);
      const updatedAt = Date.now();
      const meta = { v: 1, chunks: packed.chunks.length, count: (list || []).length, updatedAt };

      if (estimateBytes(meta, packed.chunks) > TOTAL_BUDGET) {
        const error = new Error("sync quota exceeded");
        error.code = "quota";
        throw error;
      }

      const items = { [META_KEY]: meta };
      packed.chunks.forEach(function (chunk, index) {
        items[CHUNK_PREFIX + index] = chunk;
      });
      await setItems(items);

      const stale = [];
      for (let i = packed.chunks.length; i < previousChunks; i += 1) stale.push(CHUNK_PREFIX + i);
      await removeItems(stale);

      return { updatedAt: updatedAt, chunks: packed.chunks.length };
    }

    return { read: read, write: write };
  }

  return {
    PREFIX: PREFIX,
    META_KEY: META_KEY,
    CHUNK_SIZE: CHUNK_SIZE,
    TOTAL_BUDGET: TOTAL_BUDGET,
    isSyncKey: isSyncKey,
    utf8Length: utf8Length,
    chunkList: chunkList,
    assemble: assemble,
    available: available,
    createClient: createClient
  };
});
