/**
 * OpenTabPilot source-list import / export.
 *
 * One versioned JSON format used by both platforms and by the round-1 plain
 * array form (so existing exports / hand-written lists still import).
 *
 * {
 *   "format": "opentabpilot.source-list",
 *   "version": 1,
 *   "exportedAt": "2026-12-19T00:00:00.000Z",
 *   "app": { "name": "OpenTabPilot", "version": "1.0.0" },
 *   "sources": [ { "domain": "github.com", "name": "GitHub", "auto": true, "url": "https://github.com" } ]
 * }
 */
(function (root, factory) {
  "use strict";

  let Config = null;
  if (typeof module === "object" && module !== null && typeof require === "function") {
    try {
      Config = require("./config.js");
    } catch (error) {
      Config = null;
    }
  }
  if (!Config && root) Config = root.OpenTabPilotConfig;

  const api = factory(Config);

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotTransfer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (Config) {
  "use strict";

  const FORMAT = "opentabpilot.source-list";
  const FORMAT_VERSION = 1;
  const MAX_ENTRIES = 2000;

  function fail(error) {
    return { ok: false, error: error };
  }

  function makeUrl(domain) {
    return "https://" + String(domain || "").replace(/^\*\./, "");
  }

  function buildExport(config, meta, now) {
    const list = (config && Array.isArray(config.whitelist) ? config.whitelist : []).map(function (entry) {
      return {
        domain: entry.domain,
        name: entry.name,
        auto: entry.auto !== false,
        url: makeUrl(entry.domain)
      };
    });

    return {
      format: FORMAT,
      version: FORMAT_VERSION,
      exportedAt: (now || new Date()).toISOString(),
      app: {
        name: (meta && meta.name) || "OpenTabPilot",
        version: (meta && meta.platforms
          ? (meta.platforms.browser || meta.platforms.userscript || {}).build
          : "") || ""
      },
      sources: list
    };
  }

  function serializeExport(payload) {
    return JSON.stringify(payload, null, 2) + "\n";
  }

  function entryFromRaw(entry) {
    if (typeof entry === "string") {
      return { domain: entry, name: entry, auto: true };
    }
    if (!entry || typeof entry !== "object") return null;
    const domain = entry.domain || entry.host || entry.url || entry.href || "";
    const name = typeof entry.name === "string" && entry.name.trim() ? entry.name.trim() : "";
    const autoValue = entry.auto === undefined ? !name : entry.auto !== false;
    return { domain: domain, name: name || domain, auto: autoValue };
  }

  /**
   * @param {string} text raw file contents
   * @returns {{ok:true, entries:Array, version:number} | {ok:false, error:string}}
   */
  function parseImport(text, options) {
    const opts = options || {};
    if (typeof text !== "string" || !text.trim()) return fail("transfer.error.invalidJson");

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      return fail("transfer.error.invalidJson");
    }

    let rawList = null;
    let version = 0;

    if (Array.isArray(parsed)) {
      rawList = parsed; // round-1 / hand-written array of strings or objects
    } else if (parsed && typeof parsed === "object") {
      if (parsed.format !== FORMAT) return fail("transfer.error.wrongFormat");
      version = Number(parsed.version);
      if (!Number.isFinite(version) || version < 1) return fail("transfer.error.unsupportedVersion");
      if (version > FORMAT_VERSION) return fail("transfer.error.unsupportedVersion");
      if (!Array.isArray(parsed.sources)) return fail("transfer.error.noSources");
      rawList = parsed.sources;
    } else {
      return fail("transfer.error.wrongFormat");
    }

    const seen = Object.create(null);
    const entries = [];

    rawList.forEach(function (item) {
      const mapped = entryFromRaw(item);
      if (!mapped) return;
      const domain = Config.normalizeHost(mapped.domain);
      if (!domain || seen[domain]) return;
      seen[domain] = true;
      entries.push({ domain: domain, name: mapped.name || domain, auto: mapped.auto });
    });

    if (!entries.length) return fail("transfer.error.noSources");
    if (entries.length > (opts.max || MAX_ENTRIES)) return fail("transfer.error.tooMany");

    return { ok: true, entries: entries, version: version };
  }

  /**
   * Union merge: existing entries win, except an auto-named existing entry
   * adopts a custom name brought in by the import.
   */
  function mergeLists(existing, incoming) {
    const base = Config.normalizeWhitelist(existing);
    const list = base.map(function (entry) {
      return { domain: entry.domain, name: entry.name, auto: entry.auto };
    });
    const index = Object.create(null);
    list.forEach(function (entry, position) {
      index[entry.domain] = position;
    });

    let added = 0;
    let updated = 0;
    let skipped = 0;

    Config.normalizeWhitelist(incoming, []).forEach(function (entry) {
      if (entry.domain in index) {
        const current = list[index[entry.domain]];
        const incomingHasName = entry.name && entry.name !== entry.domain;
        if (current.auto && incomingHasName && entry.auto === false) {
          current.name = entry.name;
          current.auto = false;
          updated += 1;
        } else {
          skipped += 1;
        }
        return;
      }
      index[entry.domain] = list.length;
      list.push({ domain: entry.domain, name: entry.name, auto: entry.auto });
      added += 1;
    });

    return { list: list, added: added, updated: updated, skipped: skipped };
  }

  function replaceList(incoming) {
    return Config.normalizeWhitelist(incoming);
  }

  /** Counts duplicates/overlaps without mutating anything (for the import dialog). */
  function previewImport(existing, incoming) {
    const have = Object.create(null);
    Config.normalizeWhitelist(existing).forEach(function (entry) {
      have[entry.domain] = true;
    });
    const entries = Config.normalizeWhitelist(incoming, []);
    const duplicate = entries.filter(function (entry) {
      return Boolean(have[entry.domain]);
    }).length;
    return { total: entries.length, duplicate: duplicate, fresh: entries.length - duplicate };
  }

  return {
    FORMAT: FORMAT,
    FORMAT_VERSION: FORMAT_VERSION,
    MAX_ENTRIES: MAX_ENTRIES,
    buildExport: buildExport,
    serializeExport: serializeExport,
    parseImport: parseImport,
    mergeLists: mergeLists,
    replaceList: replaceList,
    previewImport: previewImport
  };
});
