/* global GM_getValue, GM_setValue, GM_openInTab, GM_registerMenuCommand, GM_xmlhttpRequest */

/* ==========================================================================
   OpenTabPilot userscript runtime
   ========================================================================== */

const Policy = window.OpenTabPilotPolicy;
const Dom = window.OpenTabPilotDom;
const ConfigAPI = window.OpenTabPilotConfig;
const AboutView = window.OpenTabPilotAbout;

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

const DEBUG = false;

let config = ConfigAPI.defaultConfig({ platform: "userscript" });
let language = "en-US";
let view = "settings";
let panelOpen = false;
let host = null;
let shadow = null;
let panelNode = null;
let fabNode = null;
let snackbarNode = null;
let dialogState = null;

function log() {
  if (DEBUG) console.log.apply(console, ["[OpenTabPilot]"].concat(Array.prototype.slice.call(arguments)));
}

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

function saveConfig() {
  try {
    GM_setValue(STORAGE_KEY, ConfigAPI.serializeConfig(config));
  } catch (error) {
    log("save failed", error);
  }
}

/* --------------------------------------------------------------------- i18n */

function t(key, vars) {
  const table = OTP_I18N[language] || OTP_I18N["en-US"] || {};
  let value = table[key];
  if (value === undefined) value = (OTP_I18N["en-US"] || {})[key];
  if (value === undefined) return key;
  if (vars) {
    Object.keys(vars).forEach((name) => {
      value = value.split("{" + name + "}").join(String(vars[name]));
    });
  }
  return value;
}

/* -------------------------------------------------------------------- theme */

function systemPrefersDark() {
  return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

function isDark() {
  if (config.theme === "dark") return true;
  if (config.theme === "light") return false;
  return systemPrefersDark();
}

/* ---------------------------------------------------------------- DOM utils */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function icon(pathMarkup) {
  const span = document.createElement("span");
  span.innerHTML = pathMarkup;
  return span;
}

const ICON_ADD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ICON_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>';
const ICON_INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.2"/></svg>';
const ICON_TRASH =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 11v6m4-6v6M7 7l1 13h8l1-13M9 7V4h6v3"/></svg>';

/* ----------------------------------------------------------------- snackbar */

let snackbarTimer = 0;

function showSnackbar(message) {
  if (!snackbarNode) return;
  snackbarNode.textContent = message;
  snackbarNode.classList.add("is-open");
  clearTimeout(snackbarTimer);
  snackbarTimer = window.setTimeout(() => snackbarNode.classList.remove("is-open"), 2400);
}

/* ------------------------------------------------------------------- dialog */

function confirmDialog(options) {
  return new Promise((resolve) => {
    if (!shadow) {
      resolve(window.confirm(options.title));
      return;
    }

    const scrim = el("div", "otp-dialog-scrim otp");
    scrim.setAttribute("role", "dialog");
    scrim.setAttribute("aria-modal", "true");

    const dialog = el("div", "otp-dialog");

    const iconWrap = el("div", "otp-dialog-icon");
    iconWrap.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M12 9v4m0 3h.01M10.3 3.9 2.5 17.4A1.8 1.8 0 0 0 4 20h16a1.8 1.8 0 0 0 1.5-2.6L13.7 3.9a1.8 1.8 0 0 0-3.4 0Z"/></svg>';

    const headline = el("h2", "otp-dialog-headline", options.title);
    const body = el("p", "otp-dialog-body", options.body || "");

    const actions = el("div", "otp-dialog-actions");
    const cancel = el("button", "md-button md-button-text", t("common.cancel"));
    cancel.type = "button";
    const confirm = el("button", "md-button md-button-text otp-dialog-confirm", options.confirmLabel || t("common.confirm"));
    confirm.type = "button";
    confirm.style.color = "var(--md-error)";

    actions.append(cancel, confirm);
    dialog.append(iconWrap, headline, body, actions);
    scrim.appendChild(dialog);
    shadow.appendChild(scrim);
    requestAnimationFrame(() => scrim.classList.add("is-open"));

    let settled = false;

    function finish(result) {
      if (settled) return;
      settled = true;
      scrim.classList.remove("is-open");
      window.setTimeout(() => scrim.remove(), 180);
      if (dialogState === finish) dialogState = null;
      document.removeEventListener("keydown", onKey, true);
      resolve(result);
    }

    function onKey(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        finish(false);
      }
    }

    cancel.addEventListener("click", () => finish(false));
    confirm.addEventListener("click", () => finish(true));
    scrim.addEventListener("click", (event) => {
      if (event.target === scrim) finish(false);
    });
    document.addEventListener("keydown", onKey, true);

    dialogState = finish;
    confirm.focus();
  });
}

/* ---------------------------------------------------------------- whitelist */

function addWhitelist(raw, customName) {
  const domain = ConfigAPI.normalizeHost(raw);
  if (!domain) {
    showSnackbar(t("toast.invalid"));
    return;
  }
  if (config.whitelist.some((item) => item.domain === domain)) {
    showSnackbar(t("toast.duplicate"));
    return;
  }

  config.whitelist = config.whitelist.concat([
    { domain: domain, name: customName || domain, auto: !customName }
  ]);
  saveConfig();
  renderPanel();
  showSnackbar(t("toast.added"));

  if (!customName) {
    fetchSiteName(domain).then((name) => {
      const entry = config.whitelist.find((item) => item.domain === domain);
      if (!entry || !entry.auto) return;
      if (!name || name === domain) {
        showSnackbar(t("toast.fetchFailed"));
        return;
      }
      entry.name = name;
      saveConfig();
      renderPanel();
    });
  }
}

async function removeWhitelist(domain, current) {
  const ok = await confirmDialog({
    title: current ? t("dialog.removeCurrentTitle") : t("dialog.removeTitle"),
    body: current
      ? t("dialog.removeCurrentBody", { domain: domain })
      : t("dialog.removeBody", { domain: domain }),
    confirmLabel: t("common.remove")
  });
  if (!ok) return;

  config.whitelist = config.whitelist.filter((item) => item.domain !== domain);
  saveConfig();
  renderPanel();
  showSnackbar(t("toast.removed"));
}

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

/* ------------------------------------------------------------------ rendering */

function currentHost() {
  return ConfigAPI.normalizeHost(location.hostname);
}

function renderFab() {
  if (!fabNode) return;
  fabNode.setAttribute("aria-label", t("app.openPanel"));
  fabNode.setAttribute("data-tip", t("app.openPanel"));
  fabNode.classList.toggle("is-off", config.enabled === false);
}

function buildBrandBar(options) {
  const bar = el("header", "otp-panel-bar");

  if (options && options.back) {
    const back = el("button", "md-icon-button");
    back.type = "button";
    back.setAttribute("aria-label", t("nav.back"));
    back.innerHTML = ICON_BACK;
    back.addEventListener("click", () => {
      view = "settings";
      renderPanel();
    });
    bar.appendChild(back);
    bar.appendChild(el("div", "otp-panel-name", t("nav.about")));
  } else {
    const logo = el("div", "otp-panel-logo");
    logo.innerHTML = OTP_LOGO_SVG;
    logo.setAttribute("aria-hidden", "true");

    const titles = el("div", "otp-panel-titles");
    titles.appendChild(el("div", "otp-panel-name", OTP_META.name));
    titles.appendChild(el("div", "otp-panel-sub", t("app.tagline")));

    bar.append(logo, titles);
  }

  const spacer = el("div");
  spacer.style.flex = "1 1 auto";
  bar.appendChild(spacer);

  if (!options || !options.back) {
    const about = el("button", "md-icon-button");
    about.type = "button";
    about.setAttribute("aria-label", t("settings.aboutEntry.aria"));
    about.innerHTML = ICON_INFO;
    about.addEventListener("click", () => {
      view = "about";
      renderPanel();
    });
    bar.appendChild(about);
  }

  const close = el("button", "md-icon-button");
  close.type = "button";
  close.setAttribute("aria-label", t("common.close"));
  close.innerHTML = ICON_CLOSE;
  close.addEventListener("click", () => setPanelOpen(false));
  bar.appendChild(close);

  return bar;
}

function buildSwitchRow(titleKey, hintKey, ariaKey, checked, disabled, onChange) {
  const row = el("div", "md-row");
  const text = el("div", "md-row-text");
  text.appendChild(el("div", "md-row-title", t(titleKey)));
  if (hintKey) text.appendChild(el("span", "md-row-hint", t(hintKey)));

  const label = el("label", "md-switch");
  label.setAttribute("aria-label", t(ariaKey));
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.disabled = disabled;
  input.addEventListener("change", () => onChange(input.checked));
  label.append(input, el("span", "md-switch-track"), el("span", "md-switch-thumb"));

  row.append(text, label);
  return row;
}

function buildSelectRow(titleKey, value, options, onChange) {
  const row = el("div", "md-row");
  const text = el("div", "md-row-text");
  text.appendChild(el("div", "md-row-title", t(titleKey)));

  const wrap = el("span", "md-select");
  const select = document.createElement("select");
  select.setAttribute("aria-label", t(titleKey));
  options.forEach((option) => {
    const node = document.createElement("option");
    node.value = option[0];
    node.textContent = t(option[1]);
    select.appendChild(node);
  });
  select.value = value;
  select.addEventListener("change", () => onChange(select.value));
  wrap.appendChild(select);

  row.append(text, wrap);
  return row;
}

function buildBrandEntry() {
  const button = el("button", "md-list-item");
  button.type = "button";
  button.style.width = "100%";
  button.style.border = "0";
  button.style.background = "var(--md-surface-container)";
  button.style.textAlign = "left";
  button.style.cursor = "pointer";
  button.setAttribute("aria-label", t("settings.aboutEntry.aria"));

  const iconWrap = el("span", "otp-panel-logo");
  iconWrap.style.width = "28px";
  iconWrap.style.height = "28px";
  iconWrap.innerHTML = OTP_LOGO_SVG;

  const body = el("span", "md-list-item-body");
  body.appendChild(el("span", "md-list-item-title", t("settings.aboutEntry.title")));
  body.appendChild(el("span", "md-list-item-subtitle", t("settings.aboutEntry.hint")));

  button.append(iconWrap, body);
  button.addEventListener("click", () => {
    view = "about";
    renderPanel();
  });
  return button;
}

function buildWhitelistList() {
  const list = el("div", "md-list");

  if (!config.whitelist.length) {
    list.appendChild(el("div", "md-empty", t("settings.allowlist.empty")));
    return list;
  }

  const sorted = config.whitelist.slice().sort((a, b) => {
    return (a.name || a.domain).toLowerCase().localeCompare((b.name || b.domain).toLowerCase());
  });

  sorted.forEach((entry) => {
    const item = el("div", "md-list-item");

    const badge = el("span", "md-list-item-icon", String(entry.name || entry.domain).slice(0, 2) || "?");
    badge.setAttribute("aria-hidden", "true");

    const body = el("div", "md-list-item-body");

    const title = el("div", "md-list-item-title", entry.name || entry.domain);
    title.style.cursor = "text";
    title.setAttribute("data-tip", t("common.rename"));
    title.addEventListener("click", () => startRename(item, entry));

    const subtitle = el(
      "div",
      "md-list-item-subtitle",
      entry.name && entry.name !== entry.domain
        ? entry.domain
        : entry.domain.startsWith("*.")
          ? t("settings.allowlist.matchesWildcard")
          : t("settings.allowlist.matchesSubdomains")
    );

    body.append(title, subtitle);

    const remove = el("button", "md-icon-button");
    remove.type = "button";
    remove.style.width = "32px";
    remove.style.height = "32px";
    remove.innerHTML = ICON_TRASH;
    const label = t("settings.allowlist.removeAria", { domain: entry.domain });
    remove.setAttribute("aria-label", label);
    remove.setAttribute("data-tip", label);
    remove.addEventListener("click", () => removeWhitelist(entry.domain, false));

    item.append(badge, body, remove);
    list.appendChild(item);
  });

  return list;
}

function startRename(item, entry) {
  const titleNode = item.querySelector(".md-list-item-title");
  if (!titleNode) return;

  const input = document.createElement("input");
  input.type = "text";
  input.value = entry.name || entry.domain;
  input.setAttribute("aria-label", t("settings.allowlist.renameAria", { domain: entry.domain }));
  input.style.cssText =
    "width:100%;height:26px;padding:0 6px;border:1px solid var(--md-primary);" +
    "border-radius:4px;background:var(--md-surface-container-lowest);color:var(--md-on-surface);" +
    "font:inherit;font-weight:500;outline:none;";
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
      saveConfig();
      showSnackbar(t("toast.saved"));
    }
    renderPanel();
  };

  input.addEventListener("blur", commit);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") input.blur();
    if (event.key === "Escape") {
      done = true;
      renderPanel();
    }
  });
}

function buildSettingsView() {
  const scroll = el("div", "otp-panel-scroll");

  /* hero */
  const hero = el("section", "md-card-hero");
  const top = el("div");
  top.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;";
  top.appendChild(el("span", "md-eyebrow", t("settings.global.kicker")));

  const status = el("span", "md-status" + (config.enabled ? " is-on" : ""));
  status.style.background = "color-mix(in srgb, var(--md-on-primary-container) 12%, transparent)";
  status.style.color = "var(--md-on-primary-container)";
  const dot = el("span", "md-status-dot");
  dot.style.background = "var(--md-on-primary-container)";
  status.append(dot, el("span", null, config.enabled ? t("status.on") : t("status.off")));
  top.appendChild(status);

  const main = el("div");
  main.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:8px;";

  const copy = el("div");
  copy.style.minWidth = "0";
  const heading = el("h1", null, t("settings.global.title"));
  heading.style.cssText = "font-size:18px;line-height:24px;font-weight:600;letter-spacing:0;";
  const body = el("p", null, t("settings.global.body"));
  body.style.cssText = "margin-top:4px;font-size:12px;line-height:17px;";
  copy.append(heading, body);

  const switchLabel = el("label", "md-switch");
  switchLabel.setAttribute("aria-label", t("settings.global.switchLabel"));
  const enabledInput = document.createElement("input");
  enabledInput.type = "checkbox";
  enabledInput.checked = config.enabled;
  enabledInput.addEventListener("change", async () => {
    config.enabled = enabledInput.checked;
    saveConfig();
    renderPanel();
    showSnackbar(config.enabled ? t("toast.enabled") : t("toast.disabled"));
  });
  switchLabel.append(enabledInput, el("span", "md-switch-track"), el("span", "md-switch-thumb"));

  main.append(copy, switchLabel);
  hero.append(top, main);
  scroll.appendChild(hero);

  /* behaviour */
  const behavior = el("section", "md-section");
  const behaviorHead = el("div", "md-section-head");
  behaviorHead.appendChild(el("h2", null, t("settings.behavior.title")));
  behavior.appendChild(behaviorHead);

  const behaviorCard = el("div", "md-card");
  behaviorCard.appendChild(
    buildSwitchRow("settings.google.title", "settings.google.hint", "settings.google.aria", config.googleEnabled, false, (value) => {
      config.googleEnabled = value;
      saveConfig();
      renderPanel();
    })
  );
  behaviorCard.appendChild(el("hr", "md-divider"));
  behaviorCard.appendChild(
    buildSwitchRow(
      "settings.paging.title",
      "settings.paging.hint",
      "settings.paging.aria",
      config.googlePagingNewTab,
      !config.googleEnabled,
      (value) => {
        config.googlePagingNewTab = value;
        saveConfig();
        renderPanel();
      }
    )
  );
  behavior.appendChild(behaviorCard);
  scroll.appendChild(behavior);

  /* allowlist */
  const allow = el("section", "md-section");
  const allowHead = el("div", "md-section-head");
  allowHead.appendChild(el("h2", null, t("settings.allowlist.title")));
  allowHead.appendChild(
    el("span", "md-supporting", t("settings.allowlist.summary", { count: config.whitelist.length }))
  );
  allow.appendChild(allowHead);
  allow.appendChild(el("p", "md-supporting", t("settings.allowlist.hint")));

  const inputRow = el("div");
  inputRow.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:10px;";

  const field = el("div", "md-field");
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = " ";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("aria-label", t("settings.allowlist.fieldAria"));
  const fieldLabel = el("label", null, t("settings.allowlist.fieldLabel"));
  field.append(input, fieldLabel);

  const addButton = el("button", "md-button md-button-filled");
  addButton.type = "button";
  addButton.innerHTML = ICON_ADD + "<span>" + t("common.add") + "</span>";
  addButton.style.height = "52px";
  const submit = () => {
    addWhitelist(input.value, null);
    input.value = "";
  };
  addButton.addEventListener("click", submit);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") submit();
  });

  inputRow.append(field, addButton);
  allow.appendChild(inputRow);
  allow.appendChild(el("p", "md-supporting", t("settings.allowlist.supporting")));

  const listHead = el("div", "md-section-head");
  listHead.style.marginTop = "14px";
  listHead.appendChild(el("h2", null, t("settings.allowlist.listTitle")));
  allow.appendChild(listHead);

  allow.appendChild(buildWhitelistList());
  scroll.appendChild(allow);

  /* current site */
  const current = el("section", "md-section");
  const currentRow = el("div");
  currentRow.style.cssText =
    "display:flex;align-items:center;gap:8px;padding-top:10px;border-top:1px solid var(--md-outline-variant);";

  const currentText = el("span", "md-supporting", t("settings.allowlist.current") + " · " + currentHost());
  currentText.style.cssText = "flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";

  const addCurrent = el("button", "md-button md-button-tonal", t("settings.allowlist.addCurrent"));
  addCurrent.type = "button";
  addCurrent.style.cssText = "min-height:32px;padding:0 12px;font-size:12px;";
  addCurrent.addEventListener("click", () => addWhitelist(currentHost(), null));

  const removeCurrent = el("button", "md-button md-button-danger", t("settings.allowlist.removeCurrent"));
  removeCurrent.type = "button";
  removeCurrent.style.cssText = "min-height:32px;padding:0 12px;font-size:12px;";
  removeCurrent.addEventListener("click", () => removeWhitelist(currentHost(), true));

  currentRow.append(currentText, addCurrent, removeCurrent);
  current.appendChild(currentRow);
  scroll.appendChild(current);

  /* appearance */
  const appearance = el("section", "md-section");
  const appearanceHead = el("div", "md-section-head");
  appearanceHead.appendChild(el("h2", null, t("settings.appearance.title")));
  appearance.appendChild(appearanceHead);

  const appearanceCard = el("div", "md-card");
  appearanceCard.appendChild(
    buildSelectRow(
      "settings.theme.label",
      config.theme,
      [
        ["system", "settings.theme.system"],
        ["light", "settings.theme.light"],
        ["dark", "settings.theme.dark"]
      ],
      (value) => {
        config.theme = ConfigAPI.normalizeTheme(value);
        saveConfig();
        renderPanel();
        showSnackbar(t("toast.theme"));
      }
    )
  );
  appearanceCard.appendChild(el("hr", "md-divider"));
  appearanceCard.appendChild(
    buildSelectRow(
      "settings.language.label",
      config.language,
      [
        ["system", "settings.language.system"],
        ["zh-CN", "settings.language.zh"],
        ["en-US", "settings.language.en"]
      ],
      (value) => {
        config.language = ConfigAPI.normalizeLanguage(value);
        language = ConfigAPI.resolveLanguage(config.language, navigator.language);
        saveConfig();
        renderPanel();
        showSnackbar(t("toast.language"));
      }
    )
  );
  appearance.appendChild(appearanceCard);
  scroll.appendChild(appearance);

  /* about entry */
  const aboutSection = el("section", "md-section");
  aboutSection.appendChild(buildBrandEntry());
  scroll.appendChild(aboutSection);

  return scroll;
}

function buildAboutView() {
  const scroll = el("div", "otp-panel-scroll otp-panel-about");
  AboutView.render(scroll, {
    t: t,
    meta: OTP_META,
    platform: "userscript",
    language: language,
    logoMarkup: OTP_LOGO_SVG
  });
  return scroll;
}

function renderPanel() {
  if (!panelNode) return;

  panelNode.classList.toggle("otp-dark", isDark());
  panelNode.replaceChildren();

  panelNode.appendChild(buildBrandBar(view === "about" ? { back: true } : null));
  panelNode.appendChild(view === "about" ? buildAboutView() : buildSettingsView());

  const footer = el("footer", "otp-panel-footer");
  footer.appendChild(el("span", null, OTP_META.name));
  footer.appendChild(
    el("span", null, t("settings.footer.version", { version: OTP_META.platforms.userscript.build }))
  );
  panelNode.appendChild(footer);

  renderFab();
}

function setPanelOpen(open) {
  if (!panelNode) return;
  panelOpen = open;
  layoutPanel();
  panelNode.classList.toggle("is-open", open);
  if (open) {
    view = "settings";
    renderPanel();
    layoutPanel();
  }
}

/* --------------------------------------------------------------------- theme */

function applyThemeToRoot() {
  if (!host) return;
  host.style.colorScheme = isDark() ? "dark" : "light";
  if (panelNode) panelNode.classList.toggle("otp-dark", isDark());
  if (fabNode) fabNode.classList.toggle("otp-dark", isDark());
  if (snackbarNode) snackbarNode.classList.toggle("otp-dark", isDark());
}

/* -------------------------------------------------------------------- dragging */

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
    log("openTab", url);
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
  return OTP_MD3_CSS + "\n" + OTP_ABOUT_CSS + "\n" + OTP_PANEL_CSS;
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
    const style = document.createElement("style");
    style.textContent = buildStyleText();
    (document.head || document.documentElement).appendChild(style);
  }

  if (shadow) {
    const style = document.createElement("style");
    style.textContent = buildStyleText();
    shadow.appendChild(style);
  }

  fabNode = el("button", "otp-fab otp");
  fabNode.type = "button";
  fabNode.innerHTML = OTP_LOGO_SVG;
  root.appendChild(fabNode);

  panelNode = el("section", "otp-panel otp");
  panelNode.setAttribute("role", "dialog");
  root.appendChild(panelNode);

  snackbarNode = el("div", "otp-snackbar otp");
  snackbarNode.setAttribute("role", "status");
  snackbarNode.setAttribute("aria-live", "polite");
  root.appendChild(snackbarNode);

  (document.documentElement || document.body).appendChild(host);

  installDrag();
  renderPanel();
  layoutPanel();
  applyThemeToRoot();

  if (window.matchMedia) {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (config.theme === "system") {
        applyThemeToRoot();
        renderPanel();
      }
    };
    try {
      query.addEventListener("change", onChange);
    } catch (error) {
      if (typeof query.addListener === "function") query.addListener(onChange);
    }
  }

  window.addEventListener("resize", () => {
    clampPosition();
    applyPosition();
  });
}

/* -------------------------------------------------------------------- menus */

function registerMenus() {
  const register = (label, handler) => {
    try {
      GM_registerMenuCommand(label, handler);
    } catch (error) {
      log("menu registration failed", error);
    }
  };

  register(t("menu.open"), () => setPanelOpen(!panelOpen));

  register(t("menu.toggleEnabled"), () => {
    config.enabled = !config.enabled;
    saveConfig();
    renderPanel();
    showSnackbar(config.enabled ? t("toast.enabled") : t("toast.disabled"));
  });

  register(t("menu.toggleGoogle"), () => {
    config.googleEnabled = !config.googleEnabled;
    saveConfig();
    renderPanel();
    showSnackbar(t("toast.saved"));
  });

  register(t("menu.togglePaging"), () => {
    config.googlePagingNewTab = !config.googlePagingNewTab;
    saveConfig();
    renderPanel();
    showSnackbar(t("toast.saved"));
  });

  register(t("menu.addCurrent"), () => {
    const domain = currentHost();
    if (config.whitelist.some((item) => item.domain === domain)) {
      showSnackbar(t("toast.duplicate"));
      return;
    }
    addWhitelist(domain, null);
  });
}

/* --------------------------------------------------------------------- boot */

function boot() {
  config = loadConfig();
  language = ConfigAPI.resolveLanguage(config.language, navigator.language);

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
