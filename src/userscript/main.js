/* global GM_getValue, GM_setValue, GM_openInTab, GM_registerMenuCommand, GM_xmlhttpRequest */

/* ==========================================================================
   OpenTabPilot userscript runtime — platform adapter.
   Link interception, drag, GM storage, menus and the floating entry stay here;
   every view is rendered by the shared OpenTabPilotApp (same as the popup).
   ========================================================================== */

const Policy = window.OpenTabPilotPolicy;
const Dom = window.OpenTabPilotDom;
const ConfigAPI = window.OpenTabPilotConfig;
const AppAPI = window.OpenTabPilotApp;
const Log = window.OpenTabPilotLog;

const STORAGE_KEY = "otp_config";
const HOST_TAG = "opentabpilot-host";
const LEGACY_KEYS = [
  "fnt_enabled",
  "fnt_whitelist",
  "fnt_dark",
  "fnt_language",
  "fnt_theme",
  "fnt_pos",
  "fnt_all_google",
  "fnt_google_paging"
];

let config = ConfigAPI.defaultConfig({ platform: "userscript" });
let app = null;
let host = null;
let shadow = null;
let panelNode = null;
let fabNode = null;
let panelOpen = false;
let uiObserver = null;
let repairTimer = 0;
let buildingUI = false;

/* ------------------------------------------------------------------ storage */

function readLegacy() {
  const legacy = {};
  LEGACY_KEYS.forEach((key) => {
    try {
      legacy[key] = GM_getValue(key, undefined);
    } catch (error) {
      legacy[key] = undefined;
    }
  });
  return legacy;
}

function loadConfig() {
  let raw = null;
  try {
    raw = GM_getValue(STORAGE_KEY, null);
  } catch (error) {
    raw = null;
    if (Log) Log.error("config", "read-failed", error);
  }
  try {
    return ConfigAPI.migrateConfig(raw, readLegacy(), { platform: "userscript" });
  } catch (error) {
    if (Log) Log.error("config", "migrate-failed", error);
    return ConfigAPI.defaultConfig({ platform: "userscript" });
  }
}

function saveConfig(serialized) {
  try {
    GM_setValue(STORAGE_KEY, serialized || ConfigAPI.serializeConfig(config));
  } catch (error) {
    console.warn("[OpenTabPilot] save failed", error);
  }
  updateFabState();
}

/* ---------------------------------------------------------------- theme glue */

function applyThemeToHost(tokens, dark) {
  [fabNode, panelNode].forEach((node) => {
    if (!node) return;
    node.classList.toggle("otp-dark", dark);
    node.style.colorScheme = dark ? "dark" : "light";
    Object.keys(tokens).forEach((name) => node.style.setProperty(name, tokens[name]));
  });
}

function updateFabState() {
  if (!fabNode || !app) return;
  fabNode.classList.toggle("is-off", config.enabled === false);
  const label = app.t("app.openPanel");
  fabNode.setAttribute("aria-label", label);
  fabNode.setAttribute("data-tip", label);
}

/* -------------------------------------------------------------------- import/export */

function exportTextFile(text, filename) {
  return new Promise((resolve, reject) => {
    try {
      const blob = new Blob([text], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.style.display = "none";
      (document.body || document.documentElement).appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
}

function pickJsonFile() {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.style.display = "none";
    (document.body || document.documentElement).appendChild(input);

    let settled = false;
    const finish = (value, error) => {
      if (settled) return;
      settled = true;
      input.remove();
      if (error) reject(error);
      else resolve(value);
    };

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) {
        finish(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => finish(String(reader.result || ""));
      reader.onerror = () => finish(null, reader.error || new Error("read failed"));
      reader.readAsText(file);
    });
    input.addEventListener("cancel", () => finish(null));
    input.click();
  });
}

/* --------------------------------------------------------------------- title */

function decodeEntities(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function fetchSiteName(domain) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    try {
      GM_xmlhttpRequest({
        method: "GET",
        url: "https://" + domain + "/",
        timeout: 5000,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; OpenTabPilot/2.9)" },
        onload: (response) => {
          let name = "";
          if (response.status >= 200 && response.status < 400 && response.responseText) {
            const og = response.responseText.match(
              /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i
            );
            if (og && og[1]) name = og[1].trim();
            if (!name) {
              const title = response.responseText.match(/<title[^>]*>([^<]*)<\/title>/i);
              if (title && title[1]) name = decodeEntities(title[1]).trim();
            }
          }
          name = name.replace(/\s+/g, " ");
          if (name.length > 24) name = name.slice(0, 24) + "…";
          done(name || domain);
        },
        onerror: () => done(domain),
        ontimeout: () => done(domain)
      });
    } catch (error) {
      done(domain);
    }
  });
}

/* ------------------------------------------------------------------ positioning */

function clampPosition() {
  const pos = config.panelPosition || (config.panelPosition = { right: 16, bottom: 80 });
  const vw = Math.max(320, Number(window.innerWidth) || 0);
  const vh = Math.max(240, Number(window.innerHeight) || 0);
  const edge = 4;
  const maxRight = Math.max(edge, vw - 72);
  const maxBottom = Math.max(edge, vh - 72);
  const right = Number(pos.right);
  const bottom = Number(pos.bottom);
  pos.right = Number.isFinite(right) ? Math.min(Math.max(edge, Math.round(right)), maxRight) : 16;
  pos.bottom = Number.isFinite(bottom) ? Math.min(Math.max(edge, Math.round(bottom)), maxBottom) : 80;
  return pos;
}

/** Inline !important isolation so page/global CSS cannot move or hide the host. */
function styleHost() {
  if (!host) return;
  const pos = config.panelPosition;
  const props = {
    position: "fixed",
    right: pos.right + "px",
    bottom: pos.bottom + "px",
    left: "auto",
    top: "auto",
    width: "auto",
    height: "auto",
    "min-width": "0",
    "min-height": "0",
    "max-width": "none",
    "max-height": "none",
    margin: "0",
    padding: "0",
    border: "0",
    transform: "none",
    filter: "none",
    "clip-path": "none",
    opacity: "1",
    visibility: "visible",
    display: "block",
    overflow: "visible",
    background: "transparent",
    "box-sizing": "content-box",
    "pointer-events": "auto",
    "z-index": "2147483647"
  };
  Object.keys(props).forEach((name) => host.style.setProperty(name, props[name], "important"));
}

function applyPosition() {
  if (!host) return;
  clampPosition();
  host.style.setProperty("right", config.panelPosition.right + "px", "important");
  host.style.setProperty("bottom", config.panelPosition.bottom + "px", "important");
  layoutPanel();
}

/** Keeps the panel inside the viewport and anchored to the floating entry. */
function layoutPanel() {
  if (!panelNode) return;
  const vw = Math.max(320, Number(window.innerWidth) || 0);
  const vh = Math.max(240, Number(window.innerHeight) || 0);
  const panelWidth = Math.min(384, vw - 24);
  panelNode.style.maxHeight = Math.max(200, Math.min(720, vh - config.panelPosition.bottom - 80)) + "px";
  panelNode.style.width = panelWidth + "px";
  let shift = 0;
  if (fabNode) {
    try {
      const fabRect = fabNode.getBoundingClientRect();
      const hostRight = fabRect.right || vw - config.panelPosition.right;
      if (hostRight - panelWidth < 12) shift = hostRight - (12 + panelWidth);
      if (hostRight - shift > vw - 12) shift = hostRight - (vw - 12);
    } catch (error) {
      /* layout not available yet */
    }
  }
  panelNode.style.right = shift + "px";
}

function verifyPosition() {
  if (!fabNode) return false;
  try {
    const rect = fabNode.getBoundingClientRect();
    const vw = Number(window.innerWidth) || 0;
    const vh = Number(window.innerHeight) || 0;
    const finite = [rect.left, rect.top, rect.width, rect.height].every((v) => Number.isFinite(v));
    const inside = finite && rect.width >= 40 && rect.right > 0 && rect.bottom > 0 && rect.left < vw && rect.top < vh;
    if (!inside) {
      if (Log) Log.warn("ui", "position-anomaly", { rect: [rect.left, rect.top, rect.width, rect.height], vw, vh, pos: config.panelPosition });
      config.panelPosition = { right: 16, bottom: 80 };
      clampPosition();
      styleHost();
      layoutPanel();
      return false;
    }
    return true;
  } catch (error) {
    if (Log) Log.warn("ui", "position-check-failed", error);
    return false;
  }
}

function setPanelOpen(open) {
  if (!panelNode) return;
  panelOpen = open;
  layoutPanel();
  panelNode.classList.toggle("is-open", open);
  if (open && app) {
    layoutPanel();
    app.render();
  }
}

function installDrag() {
  const drag = { active: false, moved: false, startX: 0, startY: 0, right: 0, bottom: 0 };

  fabNode.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();

    drag.active = true;
    drag.moved = false;
    drag.startX = event.clientX;
    drag.startY = event.clientY;
    drag.right = config.panelPosition.right;
    drag.bottom = config.panelPosition.bottom;

    const move = (moveEvent) => {
      if (!drag.active) return;
      const dx = moveEvent.clientX - drag.startX;
      const dy = moveEvent.clientY - drag.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;

      config.panelPosition.right = Math.max(4, drag.right - dx);
      config.panelPosition.bottom = Math.max(4, drag.bottom - dy);
      applyPosition();
    };

    const up = () => {
      if (!drag.active) return;
      drag.active = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      clampPosition();
      applyPosition();
      saveConfig();
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  });

  fabNode.addEventListener("click", () => {
    if (drag.moved) {
      drag.moved = false;
      return;
    }
    setPanelOpen(!panelOpen);
  });
}

/* ---------------------------------------------------------------------- link */

function openTab(url) {
  try {
    GM_openInTab(url, { active: true });
  } catch (error) {
    console.error("[OpenTabPilot] openTab failed", error, url);
  }
}

function selectionText() {
  try {
    return Dom.hasTextSelection() ? String(window.getSelection()) : "";
  } catch (error) {
    return "";
  }
}

/** X diagnostics go to the shared ring buffer (exportable), not the console. */
function xLog(stage, detail) {
  if (!Log || stage === "tweetText:decision") {
    if (Log && stage === "tweetText:decision") Log.info("x", "decision", detail);
    return;
  }
  Log.info("x", stage, detail);
}

function handleGemini(event, deepTarget) {
  const link = Dom.findGeminiLink(deepTarget);
  if (!link) return false;

  const url = Dom.extractDataUrl(link);
  if (!url) return false;

  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: url,
    settings: config,
    mode: "link"
  });
  if (!decision.intercept) return false;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  openTab(decision.url);
  return true;
}

/**
 * X/Twitter: tweet body, surrounding click area and the reply/comment control
 * open the clicked tweet's permalink in a new foreground tab. Media, likes,
 * retweets, bookmarks, share, inputs and regular anchors keep native/static
 * behaviour.
 */
function handleXClick(event, deepTarget) {
  const plan = Dom.classifyXClick(deepTarget, location.origin);
  if (plan.action === "none" || plan.action === "anchor") return "continue";
  if (plan.action === "media" || plan.action === "native") return "stop";
  if (plan.action !== "reply" && plan.action !== "tweet") return "continue";
  if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return "stop";

  const selectedText = plan.action === "tweet" && plan.selectionScope ? Dom.selectedTextWithin(plan.selectionScope) : "";
  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: plan.url,
    settings: config,
    mode: "x-tweet-text",
    selectedText: selectedText
  });
  xLog("tweetText:decision", { target: plan.url, action: plan.action, selected: selectedText.length, intercept: decision.intercept, reason: decision.reason });
  if (!decision.intercept || !decision.url) return "stop";
  xLog("tweetText:opened", decision.url);

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  openTab(decision.url);
  return "stop";
}

function handleEvent(event) {
  if (event.type === "click" && event.button !== 0) return;
  if (event.type === "auxclick" && event.button !== 1) return;

  if (host && event.composedPath && event.composedPath().indexOf(host) !== -1) return;

  const deepTarget = Dom.getDeepTarget(event);
  if (!deepTarget) return;

  if (Policy.isGeminiHost(location.hostname) && handleGemini(event, deepTarget)) return;

  if (Policy.isXHost(location.hostname)) {
    if (handleXClick(event, deepTarget) === "stop") return;
  }

  const anchor = Dom.findAnchor(deepTarget, "a[href]");
  if (!anchor) {
    if (Policy.isXHost(location.hostname)) xLog("click:no-anchor", deepTarget && deepTarget.tagName);
    return;
  }
  if (Dom.ignoreReason(event, anchor)) {
    if (Policy.isXHost(location.hostname)) xLog("click:ignored", Dom.ignoreReason(event, anchor));
    return;
  }

  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: anchor.href,
    settings: config,
    mode: "link",
    anchor: Policy.isGoogleHost(location.hostname) ? Dom.googleAnchorHints(anchor) : null,
    selectedText: selectionText()
  });

  if (Policy.isXHost(location.hostname)) {
    xLog("link:decision", {
      target: anchor.href,
      intercept: decision.intercept,
      reason: decision.reason
    });
  }

  if (!decision.intercept || !decision.url) return;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  openTab(decision.url);
}

function installWindowOpenBridge() {
  const nativeOpen = window.open;
  if (typeof nativeOpen !== "function") return;

  window.open = function (url, target) {
    if (!url || String(url).trim() === "" || String(target || "").toLowerCase() === "_self") {
      return nativeOpen.apply(this, arguments);
    }

    let resolved;
    try {
      resolved = new URL(String(url), document.baseURI).href;
    } catch (error) {
      return nativeOpen.apply(this, arguments);
    }

    const decision = Policy.shouldIntercept({
      sourceHref: location.href,
      targetHref: resolved,
      settings: config,
      mode: "window-open",
      selectedText: selectionText()
    });

    if (!decision.intercept || !decision.url) return nativeOpen.apply(this, arguments);

    openTab(decision.url);
    return null;
  };
}

/* ---------------------------------------------------- Google family patching */

function patchGoogleFamilyLinks(root) {
  if (!Policy.isGoogleFamilyHost(location.hostname)) return;
  if (!config.enabled) return;
  if (!Policy.isSourceAllowed(Policy.parseHttpUrl(location.href), Policy.normalizeSettings(config))) return;

  const scope = root || document;
  if (!scope.querySelectorAll) return;

  scope.querySelectorAll('a[target="_blank"]').forEach((anchor) => {
    if (anchor.dataset.otpPatched) return;
    anchor.dataset.otpPatched = "1";
    anchor.removeAttribute("target");
  });
}

function installGoogleFamilyObserver() {
  if (!Policy.isGoogleFamilyHost(location.hostname)) return;

  patchGoogleFamilyLinks(document);

  const observer = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        if (node.tagName === "A") {
          if (node.target === "_blank") node.removeAttribute("target");
          node.dataset.otpPatched = "1";
        } else {
          patchGoogleFamilyLinks(node);
        }
      });
    });
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
}

/* ----------------------------------------------------------------------- UI */

function buildStyleText() {
  return [OTP_MD3_CSS, OTP_ABOUT_CSS, OTP_APP_CSS, OTP_PANEL_CSS].join("\n");
}

function scheduleRepair(reason) {
  if (repairTimer) return;
  repairTimer = window.setTimeout(() => {
    repairTimer = 0;
    try {
      if (buildingUI) return;
      const missingHost = !host || !host.isConnected;
      const missingInner = shadow && (!shadow.querySelector(".otp-fab") || !shadow.querySelector(".otp-panel"));
      if (!missingHost && !missingInner) return;
      if (Log) Log.warn("ui", missingHost ? "host-missing-rebuild" : "inner-missing-rebuild", reason);
      createUI();
    } catch (error) {
      if (Log) Log.error("ui", "rebuild-failed", error);
    }
  }, 80);
}

function observeUI() {
  if (uiObserver || !document.documentElement || typeof MutationObserver !== "function") return;
  try {
    uiObserver = new MutationObserver(() => {
      if (buildingUI) return;
      if (!host || !host.isConnected) scheduleRepair("host-removed");
      else if (shadow && (!shadow.querySelector(".otp-fab") || !shadow.querySelector(".otp-panel"))) scheduleRepair("inner-removed");
    });
    uiObserver.observe(document.documentElement, { childList: true });
  } catch (error) {
    uiObserver = null;
    if (Log) Log.warn("ui", "observer-failed", error);
  }
}

function createUI() {
  if (buildingUI) return false;
  buildingUI = true;
  try {
    if (uiObserver) {
      uiObserver.disconnect();
      uiObserver = null;
    }
    const stale = document.getElementById("opentabpilot-host");
    if (stale) stale.remove();
    host = null;
    shadow = null;
    fabNode = null;
    panelNode = null;
    panelOpen = false;

    try {
      host = document.createElement(HOST_TAG);
      host.id = "opentabpilot-host";
    } catch (error) {
      if (Log) Log.error("ui", "host-create-failed", error);
      throw error;
    }
    clampPosition();
    styleHost();

    let root = host;
    try {
      shadow = host.attachShadow({ mode: "open" });
      root = shadow;
    } catch (error) {
      shadow = null;
      if (Log) Log.warn("ui", "shadow-unavailable", error);
    }

    const style = document.createElement("style");
    style.textContent = buildStyleText();
    if (shadow) root.appendChild(style);
    else (document.head || document.documentElement).appendChild(style);

    try {
      fabNode = document.createElement("button");
      fabNode.type = "button";
      fabNode.className = "otp-fab otp";
      Dom.setMarkup(fabNode, OTP_LOGO_SVG);
      if (!fabNode.firstElementChild) throw new Error("logo markup missing");
      const dot = document.createElement("span");
      dot.className = "otp-fab-dot";
      fabNode.appendChild(dot);
      root.appendChild(fabNode);
    } catch (error) {
      if (Log) Log.error("ui", "fab-create-failed", error);
      throw error;
    }

    try {
      panelNode = document.createElement("section");
      panelNode.className = "otp-panel otp";
      panelNode.setAttribute("role", "dialog");
      root.appendChild(panelNode);
    } catch (error) {
      if (Log) Log.error("ui", "panel-create-failed", error);
      throw error;
    }

    const mountTarget = document.documentElement || document.body;
    if (!mountTarget) {
      if (Log) Log.error("ui", "host-mount-failed", "document not ready");
      throw new Error("document not ready");
    }
    mountTarget.appendChild(host);
    if (!host.isConnected) {
      if (Log) Log.error("ui", "host-mount-failed", "host not connected");
      throw new Error("host not connected");
    }

    app = AppAPI.create({
      container: panelNode,
      overlayContainer: shadow || host,
      platform: "userscript",
      chromeStyle: "panel",
      meta: OTP_META,
      i18n: OTP_I18N,
      config: config,
      currentHost: ConfigAPI.normalizeHost(location.hostname),
      systemLanguage: navigator.language,
      logoMarkup: OTP_LOGO_SVG,
      sourcesOpenDefault: false,
      capabilities: {
        cloudSync: false,
        fetchTitle: true,
        hasPanelClose: true
      },
      hooks: {
        persist: saveConfig,
        applyTheme: applyThemeToHost,
        exportList: exportTextFile,
        exportLogs: exportTextFile,
        importList: pickJsonFile,
        fetchSiteName: fetchSiteName,
        onClose: () => setPanelOpen(false)
      }
    });

    installDrag();
    layoutPanel();
    updateFabState();
    verifyPosition();
    observeUI();
    if (Log) Log.info("ui", "ready", { anchor: HOST_TAG, right: config.panelPosition.right, bottom: config.panelPosition.bottom });
    return true;
  } finally {
    buildingUI = false;
  }
}

/* -------------------------------------------------------------------- menus */

function registerMenus() {
  const register = (key, handler) => {
    try {
      GM_registerMenuCommand(app.t(key), handler);
    } catch (error) {
      /* menu API unavailable in this manager */
    }
  };

  register("menu.open", () => setPanelOpen(!panelOpen));

  register("menu.toggleEnabled", () => {
    config.enabled = !config.enabled;
    saveConfig();
    app.render();
    updateFabState();
    app.showToast(app.t(config.enabled ? "toast.enabled" : "toast.disabled"));
  });

  register("menu.toggleGoogle", () => {
    config.googleEnabled = !config.googleEnabled;
    saveConfig();
    app.render();
    app.showToast(app.t("toast.saved"));
  });

  register("menu.togglePaging", () => {
    config.googlePagingNewTab = !config.googlePagingNewTab;
    saveConfig();
    app.render();
    app.showToast(app.t("toast.saved"));
  });

  register("menu.addCurrent", () => {
    app.addSource(ConfigAPI.normalizeHost(location.hostname), null);
  });
}

/* --------------------------------------------------------------------- boot */

function boot() {
  config = loadConfig();

  document.addEventListener("click", handleEvent, true);
  document.addEventListener("auxclick", handleEvent, true);
  installWindowOpenBridge();

  if (Policy.isGoogleFamilyHost(location.hostname)) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installGoogleFamilyObserver, { once: true });
    } else {
      installGoogleFamilyObserver();
    }
  }

  const startUI = () => {
    try {
      createUI();
      registerMenus();
    } catch (error) {
      if (Log) Log.error("ui", "init-failed", error);
      else console.error("[OpenTabPilot] UI failed to initialise", error);
    }
  };

  window.addEventListener("resize", () => {
    try {
      clampPosition();
      applyPosition();
      layoutPanel();
      verifyPosition();
    } catch (error) {
      if (Log) Log.warn("ui", "resize-handle-failed", error);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startUI, { once: true });
  } else {
    startUI();
  }
}

boot();
