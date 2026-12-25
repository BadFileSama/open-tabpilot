/**
 * OpenTabPilot diagnostic log ring buffer (shared by both platforms).
 *
 * Keeps the last MAX entries in memory for export; only warnings and errors
 * are echoed to the console so routine UI recovery never spams DevTools.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotLog = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX = 400;
  const PREFIX = "[OpenTabPilot]";
  const entries = [];
  const listeners = [];

  function safeDetail(detail) {
    if (detail === undefined) return "";
    try {
      if (detail instanceof Error) return detail.name + ": " + detail.message;
      if (typeof detail === "string") return detail.slice(0, 500);
      return JSON.stringify(detail).slice(0, 500);
    } catch (error) {
      return String(detail).slice(0, 500);
    }
  }

  function stamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return (
      d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " +
      pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds())
    );
  }

  function push(level, scope, event, detail) {
    const entry = { time: Date.now(), level: level, scope: scope || "app", event: event || "", detail: safeDetail(detail) };
    entries.push(entry);
    if (entries.length > MAX) entries.splice(0, entries.length - MAX);
    if (listeners.length) {
      listeners.forEach((fn) => { try { fn(entry); } catch (e) {} });
    }
    return entry;
  }

  function info(scope, event, detail) {
    return push("info", scope, event, detail);
  }

  function warn(scope, event, detail) {
    try { console.warn(PREFIX + " " + scope + " " + event + (detail === undefined ? "" : " " + safeDetail(detail))); } catch (e) {}
    return push("warn", scope, event, detail);
  }

  function error(scope, event, detail) {
    try { console.error(PREFIX + " " + scope + " " + event + (detail === undefined ? "" : " " + safeDetail(detail))); } catch (e) {}
    return push("error", scope, event, detail);
  }

  function clear() {
    entries.length = 0;
  }

  function list() {
    return entries.slice();
  }

  function exportText(header) {
    const out = [];
    out.push("# OpenTabPilot diagnostic log");
    if (header) out.push("# " + String(header).slice(0, 300));
    out.push("# entries: " + entries.length);
    entries.forEach((e) => {
      out.push(stampFrom(e.time) + " [" + e.level + "] " + e.scope + " :: " + e.event + (e.detail ? " :: " + e.detail : ""));
    });
    return out.join("\n") + "\n";
  }

  function stampFrom(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, "0");
    return (
      d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " +
      pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds())
    );
  }

  return {
    PREFIX: PREFIX,
    MAX: MAX,
    info: info,
    warn: warn,
    error: error,
    clear: clear,
    list: list,
    exportText: exportText
  };
});
