(() => {
  "use strict";

  const Config = window.OpenTabPilotConfig;
  const About = window.OpenTabPilotAbout;
  const I18N = window.OTP_I18N;
  const META = window.OTP_META;
  const PLATFORM = "browser";
  const STORAGE_KEY = "settings";

  const $ = (id) => document.getElementById(id);

  const nodes = {
    enabled: $("enabledToggle"),
    google: $("googleToggle"),
    paging: $("pagingToggle"),
    theme: $("themeSelect"),
    language: $("languageSelect"),
    hostInput: $("hostInput"),
    hostList: $("hostList"),
    hostCount: $("hostCount"),
    addHost: $("addHostButton"),
    addCurrent: $("addCurrentButton"),
    removeCurrent: $("removeCurrentButton"),
    reset: $("resetButton"),
    listSummary: $("listSummary"),
    currentDomain: $("currentDomain"),
    statusPill: $("statusPill"),
    statusText: $("statusText"),
    versionLabel: $("versionLabel"),
    settingsView: $("settingsView"),
    aboutView: $("aboutView"),
    aboutContainer: $("aboutContainer"),
    aboutButton: $("aboutButton"),
    aboutEntry: $("aboutEntry"),
    backButton: $("backButton"),
    snackbar: $("snackbar"),
    dialogScrim: $("dialogScrim"),
    dialogHeadline: $("dialogHeadline"),
    dialogBody: $("dialogBody"),
    dialogCancel: $("dialogCancel"),
    dialogConfirm: $("dialogConfirm")
  };

  let state = Config.defaultConfig({ platform: PLATFORM });
  let language = "en-US";
  let activeHost = "";
  let toastTimer = 0;

  /* ------------------------------------------------------------------ i18n */

  function dictionary() {
    return I18N[language] || I18N["en-US"] || {};
  }

  function t(key, vars) {
    let value = dictionary()[key];
    if (value === undefined) value = (I18N["en-US"] || {})[key];
    if (value === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach((name) => {
        value = value.split("{" + name + "}").join(String(vars[name]));
      });
    }
    return value;
  }

  function applyStaticCopy() {
    document.documentElement.lang = language;
    document.title = t("app.name");

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.getAttribute("data-i18n"));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      const label = t(node.getAttribute("data-i18n-aria"));
      node.setAttribute("aria-label", label);
    });

    document.querySelectorAll("[data-i18n-tip]").forEach((node) => {
      const tip = t(node.getAttribute("data-i18n-tip"));
      node.setAttribute("data-tip", tip);
      node.setAttribute("title", tip);
    });
  }

  /* ----------------------------------------------------------------- theme */

  function systemPrefersDark() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function isDark() {
    if (state.theme === "dark") return true;
    if (state.theme === "light") return false;
    return systemPrefersDark();
  }

  function applyTheme() {
    document.body.classList.add("otp");
    document.body.classList.toggle("otp-dark", isDark());
    document.body.style.colorScheme = isDark() ? "dark" : "light";
  }

  /* ----------------------------------------------------------- persistence */

  async function persist(successKey) {
    try {
      const payload = Config.serializeConfig(state);
      await chrome.storage.local.set({ [STORAGE_KEY]: payload });
      render();
      if (successKey) showSnackbar(t(successKey));
    } catch (error) {
      console.error("[OpenTabPilot] failed to save settings", error);
      showSnackbar(t("toast.saveFailed"));
    }
  }

  function adoptStored(raw) {
    state = Config.migrateConfig(raw, null, { platform: PLATFORM });
  }

  /* -------------------------------------------------------------- snackbar */

  function showSnackbar(message) {
    nodes.snackbar.textContent = message;
    nodes.snackbar.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => nodes.snackbar.classList.remove("is-open"), 2400);
  }

  /* ---------------------------------------------------------------- dialog */

  let dialogResolve = null;

  function closeDialog(result) {
    nodes.dialogScrim.classList.remove("is-open");
    if (dialogResolve) {
      const resolve = dialogResolve;
      dialogResolve = null;
      resolve(result);
    }
  }

  function confirmDialog(options) {
    nodes.dialogHeadline.textContent = options.title;
    nodes.dialogBody.textContent = options.body || "";
    nodes.dialogConfirm.textContent = options.confirmLabel || t("common.confirm");
    nodes.dialogScrim.classList.add("is-open");
    nodes.dialogConfirm.focus();

    return new Promise((resolve) => {
      dialogResolve = resolve;
    });
  }

  nodes.dialogCancel.addEventListener("click", () => closeDialog(false));
  nodes.dialogConfirm.addEventListener("click", () => closeDialog(true));
  nodes.dialogScrim.addEventListener("click", (event) => {
    if (event.target === nodes.dialogScrim) closeDialog(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nodes.dialogScrim.classList.contains("is-open")) closeDialog(false);
  });

  /* ------------------------------------------------------------- allowlist */

  function hostIcon(name) {
    const badge = document.createElement("span");
    badge.className = "md-list-item-icon";
    badge.setAttribute("aria-hidden", "true");
    const source = String(name || "?").trim();
    badge.textContent = source.slice(0, 2) || "?";
    return badge;
  }

  function renderWhitelist() {
    nodes.hostList.replaceChildren();
    nodes.hostCount.textContent = String(state.whitelist.length);
    nodes.listSummary.textContent = state.whitelist.length
      ? t("settings.allowlist.summary", { count: state.whitelist.length })
      : t("settings.allowlist.summaryEmpty");

    if (!state.whitelist.length) {
      const empty = document.createElement("div");
      empty.className = "md-empty";
      empty.textContent = t("settings.allowlist.empty");
      nodes.hostList.appendChild(empty);
      return;
    }

    const sorted = state.whitelist.slice().sort((a, b) => {
      const left = (a.name || a.domain).toLowerCase();
      const right = (b.name || b.domain).toLowerCase();
      return left.localeCompare(right);
    });

    sorted.forEach((entry) => {
      const item = document.createElement("div");
      item.className = "md-list-item";

      const icon = hostIcon(entry.name || entry.domain);

      const body = document.createElement("div");
      body.className = "md-list-item-body";

      const title = document.createElement("div");
      title.className = "md-list-item-title otp-host-name";
      title.textContent = entry.name || entry.domain;
      title.setAttribute("title", t("common.rename"));
      title.addEventListener("click", () => startRename(item, entry));

      const subtitle = document.createElement("div");
      subtitle.className = "md-list-item-subtitle";
      subtitle.textContent =
        entry.name && entry.name !== entry.domain
          ? entry.domain + " · " + (entry.domain.startsWith("*.")
              ? t("settings.allowlist.matchesWildcard")
              : t("settings.allowlist.matchesSubdomains"))
          : entry.domain.startsWith("*.")
            ? t("settings.allowlist.matchesWildcard")
            : t("settings.allowlist.matchesSubdomains");

      body.append(title, subtitle);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "otp-host-remove";
      const removeLabel = t("settings.allowlist.removeAria", { domain: entry.domain });
      remove.setAttribute("aria-label", removeLabel);
      remove.setAttribute("data-tip", removeLabel);
      remove.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 11v6m4-6v6M7 7l1 13h8l1-13M9 7V4h6v3"/></svg>';
      remove.addEventListener("click", () => requestRemove(entry.domain));

      item.append(icon, body, remove);
      nodes.hostList.appendChild(item);
    });
  }

  function startRename(item, entry) {
    const titleNode = item.querySelector(".otp-host-name");
    if (!titleNode) return;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "otp-host-input";
    input.value = entry.name || entry.domain;
    input.setAttribute("aria-label", t("settings.allowlist.renameAria", { domain: entry.domain }));
    titleNode.replaceWith(input);
    input.focus();
    input.select();

    let done = false;

    const commit = () => {
      if (done) return;
      done = true;
      const next = input.value.trim();
      if (next && next !== entry.domain && next !== entry.name) {
        entry.name = next;
        entry.auto = false;
        persist("toast.saved");
        return;
      }
      renderWhitelist();
    };

    input.addEventListener("blur", commit);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") input.blur();
      if (event.key === "Escape") {
        done = true;
        renderWhitelist();
      }
    });
  }

  async function requestRemove(domain) {
    const ok = await confirmDialog({
      title: t("dialog.removeTitle"),
      body: t("dialog.removeBody", { domain }),
      confirmLabel: t("common.remove")
    });
    if (!ok) return;
    state.whitelist = state.whitelist.filter((item) => item.domain !== domain);
    await persist("toast.removed");
  }

  function addHost(raw) {
    const domain = Config.normalizeHost(raw);
    if (!domain) {
      showSnackbar(t("toast.invalid"));
      nodes.hostInput.focus();
      return;
    }
    if (state.whitelist.some((item) => item.domain === domain)) {
      showSnackbar(t("toast.duplicate"));
      nodes.hostInput.focus();
      return;
    }
    state.whitelist = Config.normalizeWhitelist(
      state.whitelist.concat([{ domain, name: domain, auto: true }]),
      state.whitelist
    );
    nodes.hostInput.value = "";
    persist("toast.added");
  }

  /* --------------------------------------------------------------- render */

  function render() {
    applyTheme();
    applyStaticCopy();

    nodes.enabled.checked = state.enabled !== false;
    nodes.google.checked = state.googleEnabled !== false;
    nodes.paging.checked = state.googlePagingNewTab === true;
    nodes.paging.disabled = state.googleEnabled === false;

    nodes.statusText.textContent = state.enabled ? t("status.on") : t("status.off");
    nodes.statusPill.classList.toggle("is-on", Boolean(state.enabled));

    nodes.theme.value = state.theme;
    nodes.language.value = state.language;

    nodes.versionLabel.textContent = t("settings.footer.version", {
      version: META.platforms[PLATFORM].build
    });

    nodes.currentDomain.textContent = activeHost || t("common.none");
    const listed = activeHost && state.whitelist.some((item) => item.domain === activeHost || item.domain === "*." + activeHost);
    nodes.addCurrent.disabled = !activeHost || Boolean(listed);
    nodes.removeCurrent.disabled = !listed;

    renderWhitelist();
  }

  /* ---------------------------------------------------------------- views */

  function showView(name) {
    const about = name === "about";
    nodes.settingsView.hidden = about;
    nodes.aboutView.hidden = !about;

    if (about) {
      About.render(nodes.aboutContainer, {
        t: t,
        meta: META,
        platform: PLATFORM,
        language: language,
        logoMarkup: '<img src="assets/logo.svg" alt="" width="56" height="56">'
      });
      nodes.backButton.focus();
    } else {
      nodes.aboutButton.focus();
    }
  }

  /* -------------------------------------------------------------- listeners */

  nodes.enabled.addEventListener("change", () => {
    state.enabled = nodes.enabled.checked;
    persist(state.enabled ? "toast.enabled" : "toast.disabled");
  });

  nodes.google.addEventListener("change", () => {
    state.googleEnabled = nodes.google.checked;
    persist("toast.saved");
  });

  nodes.paging.addEventListener("change", () => {
    state.googlePagingNewTab = nodes.paging.checked;
    persist("toast.saved");
  });

  nodes.theme.addEventListener("change", () => {
    state.theme = Config.normalizeTheme(nodes.theme.value);
    persist("toast.theme");
  });

  nodes.language.addEventListener("change", () => {
    state.language = Config.normalizeLanguage(nodes.language.value);
    language = Config.resolveLanguage(state.language, navigator.language);
    persist("toast.language");
    if (!nodes.aboutView.hidden) showView("about");
  });

  nodes.addHost.addEventListener("click", () => addHost(nodes.hostInput.value));
  nodes.hostInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") addHost(nodes.hostInput.value);
  });

  nodes.addCurrent.addEventListener("click", () => addHost(activeHost));

  nodes.removeCurrent.addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: t("dialog.removeCurrentTitle"),
      body: t("dialog.removeCurrentBody", { domain: activeHost }),
      confirmLabel: t("common.remove")
    });
    if (!ok) return;
    state.whitelist = state.whitelist.filter((item) => item.domain !== activeHost);
    await persist("toast.removed");
  });

  nodes.reset.addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: t("dialog.resetTitle"),
      body: t("dialog.resetBody"),
      confirmLabel: t("common.reset")
    });
    if (!ok) return;
    state.whitelist = Config.normalizeWhitelist(Config.DEFAULT_WHITELIST);
    await persist("toast.reset");
  });

  nodes.aboutButton.addEventListener("click", () => showView("about"));
  nodes.aboutEntry.addEventListener("click", () => showView("about"));
  nodes.backButton.addEventListener("click", () => showView("settings"));

  if (window.matchMedia) {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (state.theme === "system") applyTheme();
    };
    try {
      query.addEventListener("change", onChange);
    } catch (error) {
      if (typeof query.addListener === "function") query.addListener(onChange);
    }
  }

  if (chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes[STORAGE_KEY]) return;
      adoptStored(changes[STORAGE_KEY].newValue);
      render();
    });
  }

  /* ------------------------------------------------------------------ boot */

  async function resolveActiveHost() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = tabs && tabs[0] && tabs[0].url;
      if (!url) return "";
      const parsed = new URL(url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      return Config.normalizeHost(parsed.hostname);
    } catch (error) {
      return "";
    }
  }

  async function boot() {
    applyTheme();

    try {
      const stored = await chrome.storage.local.get(STORAGE_KEY);
      adoptStored(stored ? stored[STORAGE_KEY] : null);
    } catch (error) {
      console.error("[OpenTabPilot] failed to read settings", error);
      state = Config.defaultConfig({ platform: PLATFORM });
      showSnackbar(t("toast.loadFailed"));
    }

    language = Config.resolveLanguage(state.language, navigator.language);
    activeHost = await resolveActiveHost();
    render();
  }

  boot();
})();
