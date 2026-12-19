/**
 * OpenTabPilot browser extension popup — platform adapter.
 *
 * All UI comes from the shared OpenTabPilotApp; this file only wires the
 * Chromium APIs: chrome.storage.local (config), chrome.storage.sync (cloud
 * sync of the source list, when the browser provides it), chrome.tabs,
 * file import/export, and the optional browser theme colour API.
 */
(() => {
  "use strict";

  const Config = window.OpenTabPilotConfig;
  const Theme = window.OpenTabPilotTheme;
  const Transfer = window.OpenTabPilotTransfer;
  const Sync = window.OpenTabPilotSync;
  const App = window.OpenTabPilotApp;
  const I18N = window.OTP_I18N;
  const META = window.OTP_META;

  const STORAGE_KEY = "settings";
  const PLATFORM = "browser";

  let config = Config.defaultConfig({ platform: PLATFORM });
  let app = null;
  let syncClient = null;
  let browserThemeApi = null;
  let syncPullTimer = 0;

  /* ------------------------------------------------------------- accessors */

  function serialized() {
    return JSON.stringify(Config.serializeConfig(config));
  }

  /** Replaces config contents in place so the app keeps its reference. */
  function replaceConfig(fresh) {
    Object.keys(config).forEach((key) => {
      if (!(key in fresh)) delete config[key];
    });
    Object.keys(fresh).forEach((key) => {
      config[key] = fresh[key];
    });
  }

  /* ------------------------------------------------------------ chrome sync */

  function setCloud(status) {
    if (app) app.setCloudStatus(status);
  }

  async function pushList(list) {
    if (!syncClient || !config.sync || !config.sync.enabled) return;
    try {
      await syncClient.write(Config.normalizeWhitelist(list));
      setCloud({ state: "ok", reason: "" });
    } catch (error) {
      const reason = error && error.code === "quota" ? "quota" : (error && error.message) || "error";
      setCloud({ state: "error", reason: reason });
    }
  }

  async function pullAndMerge() {
    if (!syncClient || !config.sync || !config.sync.enabled) return;

    let remote = null;
    try {
      remote = await syncClient.read();
    } catch (error) {
      setCloud({ state: "error", reason: (error && error.message) || "error" });
      return;
    }

    const localNorm = Config.normalizeWhitelist(config.whitelist);
    if (!remote) {
      await pushList(localNorm);
      return;
    }

    const remoteNorm = Config.normalizeWhitelist(remote.list);
    const localJson = JSON.stringify(localNorm);
    const remoteJson = JSON.stringify(remoteNorm);
    if (localJson === remoteJson) {
      setCloud({ state: "ok", reason: "" });
      return;
    }

    const merged = Transfer.mergeLists(localNorm, remoteNorm).list;
    const mergedJson = JSON.stringify(Config.normalizeWhitelist(merged));

    if (mergedJson !== localJson) {
      config.whitelist = merged;
      await saveConfig();
      if (app) app.render();
    }
    if (mergedJson !== remoteJson) await pushList(merged);
    else setCloud({ state: "ok", reason: "" });
  }

  function scheduleSyncPull() {
    clearTimeout(syncPullTimer);
    syncPullTimer = window.setTimeout(() => {
      pullAndMerge();
    }, 350);
  }

  /* ----------------------------------------------------------------- hooks */

  async function saveConfig() {
    const payload = Config.serializeConfig(config);
    await chrome.storage.local.set({ [STORAGE_KEY]: payload });
    return payload;
  }

  function applyTheme(tokens, dark) {
    const style = document.body.style;
    Object.keys(tokens).forEach((name) => style.setProperty(name, tokens[name]));
    document.body.classList.toggle("otp-dark", dark);
    document.body.style.colorScheme = dark ? "dark" : "light";
  }

  function resolveCurrentHost() {
    return chrome.tabs
      .query({ active: true, currentWindow: true })
      .then((tabs) => {
        const url = tabs && tabs[0] && tabs[0].url;
        if (!url) return "";
        const parsed = new URL(url);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
        return Config.normalizeHost(parsed.hostname);
      })
      .catch(() => "");
  }

  function exportList(text, filename) {
    return new Promise((resolve, reject) => {
      try {
        const blob = new Blob([text], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        anchor.style.display = "none";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 5000);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  function importList() {
    return new Promise((resolve, reject) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json,application/json";
      input.style.display = "none";
      document.body.appendChild(input);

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

  async function readBrowserTheme() {
    if (!browserThemeApi) return null;
    try {
      const theme = await browserThemeApi.getCurrent();
      return Theme.paletteFromBrowserTheme(theme);
    } catch (error) {
      return null;
    }
  }

  const cloud = {
    async setEnabled(enabled) {
      if (!syncClient) throw new Error("sync unavailable");
      if (!enabled) {
        setCloud({ state: "off", reason: "" });
        return { status: { state: "off", reason: "" } };
      }
      setCloud({ state: "idle", reason: "" });
      const remote = await syncClient.read();
      let merged = Config.normalizeWhitelist(config.whitelist);
      if (remote && Array.isArray(remote.list)) {
        merged = Transfer.mergeLists(merged, remote.list).list;
      }
      await syncClient.write(Config.normalizeWhitelist(merged));
      setCloud({ state: "ok", reason: "" });
      return { whitelist: merged, status: { state: "ok", reason: "" } };
    }
  };

  /* ------------------------------------------------------- storage events */

  function onStorageChanged(changes, area) {
    if (area === "local" && changes[STORAGE_KEY]) {
      const fresh = Config.migrateConfig(changes[STORAGE_KEY].newValue, null, { platform: PLATFORM });
      if (JSON.stringify(Config.serializeConfig(fresh)) === serialized()) return;
      replaceConfig(fresh);
      if (app) app.render();
      return;
    }

    if (area === "sync") {
      const keys = Object.keys(changes);
      if (keys.some((key) => Sync.isSyncKey(key)) && config.sync && config.sync.enabled) {
        scheduleSyncPull();
      }
    }
  }

  /* ------------------------------------------------------------------ boot */

  async function boot() {
    try {
      const stored = await chrome.storage.local.get(STORAGE_KEY);
      config = Config.migrateConfig(stored ? stored[STORAGE_KEY] : null, null, { platform: PLATFORM });
    } catch (error) {
      console.error("[OpenTabPilot] failed to read settings", error);
      config = Config.defaultConfig({ platform: PLATFORM });
    }

    syncClient = Sync.available(window) ? Sync.createClient(chrome.storage.sync) : null;
    const themeApi = Theme.detectBrowserThemeApi(window);
    browserThemeApi = themeApi;

    const currentHost = await resolveCurrentHost();

    app = App.create({
      container: document.getElementById("app"),
      overlayContainer: document.body,
      platform: PLATFORM,
      chromeStyle: "popup",
      meta: META,
      i18n: I18N,
      config: config,
      currentHost: currentHost,
      systemLanguage: navigator.language,
      logoMarkup: '<img src="assets/logo.svg" alt="">',
      sourcesOpenDefault: false,
      capabilities: {
        cloudSync: Boolean(syncClient),
        browserTheme: themeApi ? "supported" : "unsupported",
        fetchTitle: false,
        hasPanelClose: false
      },
      hooks: {
        persist: saveConfig,
        applyTheme: applyTheme,
        exportList: exportList,
        importList: importList,
        readBrowserTheme: readBrowserTheme,
        cloud: cloud,
        onListChanged: (list) => {
          pushList(list);
        }
      }
    });

    document.title = app.t("app.name") || "OpenTabPilot";
    chrome.storage.onChanged.addListener(onStorageChanged);

    if (browserThemeApi && browserThemeApi.onUpdated) {
      try {
        browserThemeApi.onUpdated.addListener(() => {
          if (config.accent.followBrowser) app.reloadBrowserTheme();
        });
      } catch (error) {
        /* older builds without onUpdated are fine */
      }
    }

    if (config.accent.followBrowser && browserThemeApi) app.reloadBrowserTheme();
    if (config.sync && config.sync.enabled) pullAndMerge();
  }

  boot();
})();
