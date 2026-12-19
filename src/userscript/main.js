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

const STORAGE_KEY = "otp_config";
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
  }
  return ConfigAPI.migrateConfig(raw, readLegacy(), { platform: "userscript" });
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
  const pos = config.panelPosition;
  const maxRight = Math.max(0, window.innerWidth - 72);
  const maxBottom = Math.max(0, window.innerHeight - 72);
  pos.right = Math.min(Math.max(0, pos.right), maxRight);
  pos.bottom = Math.min(Math.max(0, pos.bottom), maxBottom);
}

function applyPosition() {
  if (!host) return;
  host.style.right = config.panelPosition.right + "px";
  host.style.bottom = config.panelPosition.bottom + "px";
  layoutPanel();
}

/**
 * The panel opens upwards from the floating entry, so its max height has to be
 * clamped against the entry position, not just the viewport, or the top of the
 * panel ends up above the fold on short windows.
 */
function layoutPanel() {
  if (!panelNode) return;
  const headroom = window.innerHeight - config.panelPosition.bottom - 76;
  const height = Math.max(260, Math.min(720, headroom));
  panelNode.style.maxHeight = height + "px";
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

function handleTweetText(event, deepTarget) {
  const textElement = Dom.closestDeep(deepTarget, '[data-testid="tweetText"]');
  if (!textElement) return false;

  const innerLink = Dom.closestDeep(deepTarget, "a[href]");
  if (innerLink && textElement.contains(innerLink)) return false;

  const article =
    textElement.closest('article[data-testid="tweet"]') ||
    textElement.closest('[data-testid="cellInnerDiv"]');
  if (!article) return false;

  let statusHref = "";
  article.querySelectorAll('a[href*="/status/"]').forEach((link) => {
    if (statusHref) return;
    const href = link.getAttribute("href") || "";
    if (/\/analytics/.test(href)) return;
    if (/\/(photo|video)\/\d+/.test(href)) return;
    if (/\/status\/\d+/.test(href)) statusHref = href;
  });

  if (!statusHref) return false;

  let targetHref;
  try {
    targetHref = new URL(statusHref, location.origin).href;
  } catch (error) {
    return false;
  }

  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: targetHref,
    settings: config,
    mode: "x-tweet-text",
    selectedText: selectionText()
  });
  if (!decision.intercept) return false;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  openTab(decision.url);
  return true;
}

function handleEvent(event) {
  if (event.type === "click" && event.button !== 0) return;
  if (event.type === "auxclick" && event.button !== 1) return;

  if (host && event.composedPath && event.composedPath().indexOf(host) !== -1) return;

  const deepTarget = Dom.getDeepTarget(event);
  if (!deepTarget) return;

  if (Policy.isGeminiHost(location.hostname) && handleGemini(event, deepTarget)) return;

  if (Policy.isXHost(location.hostname)) {
    if (Dom.isXMediaClick(deepTarget)) return;
    if (handleTweetText(event, deepTarget)) return;
  }

  const anchor = Dom.findAnchor(deepTarget, "a[href]");
  if (!anchor) return;
  if (Dom.ignoreReason(event, anchor)) return;

  const decision = Policy.shouldIntercept({
    sourceHref: location.href,
    targetHref: anchor.href,
    settings: config,
    mode: "link",
    anchor: Policy.isGoogleHost(location.hostname) ? Dom.googleAnchorHints(anchor) : null,
    selectedText: selectionText()
  });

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

function createUI() {
  host = document.createElement("div");
  host.id = "opentabpilot-host";
  host.style.cssText = "position:fixed;z-index:2147483647;pointer-events:auto;";
  applyPosition();

  let root = host;
  try {
    shadow = host.attachShadow({ mode: "open" });
    root = shadow;
  } catch (error) {
    shadow = null;
  }

  const style = document.createElement("style");
  style.textContent = buildStyleText();
  if (shadow) root.appendChild(style);
  else (document.head || document.documentElement).appendChild(style);

  fabNode = document.createElement("button");
  fabNode.type = "button";
  fabNode.className = "otp-fab otp";
  fabNode.innerHTML = OTP_LOGO_SVG;
  const dot = document.createElement("span");
  dot.className = "otp-fab-dot";
  fabNode.appendChild(dot);
  root.appendChild(fabNode);

  panelNode = document.createElement("section");
  panelNode.className = "otp-panel otp";
  panelNode.setAttribute("role", "dialog");
  root.appendChild(panelNode);

  (document.documentElement || document.body).appendChild(host);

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
      browserTheme: "hidden",
      fetchTitle: true,
      hasPanelClose: true
    },
    hooks: {
      persist: saveConfig,
      applyTheme: applyThemeToHost,
      exportList: exportTextFile,
      importList: pickJsonFile,
      fetchSiteName: fetchSiteName,
      onClose: () => setPanelOpen(false)
    }
  });

  installDrag();
  layoutPanel();
  updateFabState();

  window.addEventListener("resize", () => {
    clampPosition();
    applyPosition();
  });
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
      console.error("[OpenTabPilot] UI failed to initialise", error);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startUI, { once: true });
  } else {
    startUI();
  }
}

boot();
