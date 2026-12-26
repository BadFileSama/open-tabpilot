/**
 * OpenTabPilot shared application UI.
 *
 * Renders the main view (global control + site behaviour + source list),
 * the dedicated settings view (appearance / language / data & sync / reset /
 * about entry) and the about view on top of the shared modules. The browser
 * popup and the userscript floating panel both mount this exact app; only the
 * host adapter differs (storage, tab opening, cloud sync, theme colour API).
 */
(function (root, factory) {
  "use strict";

  const api = factory(root);

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotApp = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  const ICONS = {
    gear:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"/><path d="M19.4 13.5a7.7 7.7 0 0 0 0-3l1.7-1.3-1.8-3.1-2 .8a7.6 7.6 0 0 0-2.6-1.5L14.4 3h-4.8l-.3 2.4A7.6 7.6 0 0 0 6.7 6.9l-2-.8-1.8 3.1 1.7 1.3a7.7 7.7 0 0 0 0 3l-1.7 1.3 1.8 3.1 2-.8a7.6 7.6 0 0 0 2.6 1.5l.3 2.4h4.8l.3-2.4a7.6 7.6 0 0 0 2.6-1.5l2 .8 1.8-3.1-1.7-1.3Z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 11v6m4-6v6M7 7l1 13h8l1-13M9 7V4h6v3"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.2"/></svg>',
    warn:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4m0 3h.01M10.3 3.9 2.5 17.4A1.8 1.8 0 0 0 4 20h16a1.8 1.8 0 0 0 1.5-2.6L13.7 3.9a1.8 1.8 0 0 0-3.4 0Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };

  /* ------------------------------------------------------------ tiny helpers */

  /**
   * Trusted Types safe: parse markup with DOMParser and adopt the node with
   * importNode instead of assigning innerHTML (YouTube and other Google
   * properties enforce TrustedHTML and would throw on string assignment).
   */
  function setMarkup(node, markup) {
    if (!node) return;
    const text = String(markup === undefined || markup === null ? "" : markup).trim();
    if (!text) return;
    try {
      const doc = new DOMParser().parseFromString(text, "text/html");
      const source = doc.body && doc.body.firstElementChild;
      if (!source) return;
      node.replaceChildren(document.importNode(source, true));
    } catch (error) {
      /* never throw on Trusted Types pages */
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function iconButton(name, label, onClick, className) {
    const button = el("button", "md-icon-button" + (className ? " " + className : ""));
    button.type = "button";
    button.setAttribute("aria-label", label);
    setMarkup(button, ICONS[name] || "");
    button.addEventListener("click", onClick);
    return button;
  }

  function switchControl(options) {
    const label = el("label", "md-switch" + (options.className ? " " + options.className : ""));
    label.setAttribute("aria-label", options.ariaLabel);
    if (options.id) label.htmlFor = options.id;
    const input = document.createElement("input");
    input.type = "checkbox";
    if (options.id) input.id = options.id;
    input.checked = Boolean(options.checked);
    input.disabled = Boolean(options.disabled);
    input.addEventListener("change", () => options.onChange(input.checked));
    label.append(input, el("span", "md-switch-track"), el("span", "md-switch-thumb"));
    return label;
  }

  function selectControl(options) {
    const select = document.createElement("select");
    select.setAttribute("aria-label", options.ariaLabel);
    options.options.forEach((option) => {
      const node = document.createElement("option");
      node.value = option[0];
      node.textContent = option[1];
      select.appendChild(node);
    });
    select.value = options.value;
    select.addEventListener("change", () => options.onChange(select.value));
    return select;
  }

  function row(title, hint, trailing) {
    const wrap = el("div", "md-row");
    const text = el("div", "md-row-text");
    text.appendChild(el("div", "md-row-title", title));
    if (hint) text.appendChild(el("span", "md-row-hint", hint));
    wrap.appendChild(text);
    if (trailing) wrap.appendChild(trailing);
    return wrap;
  }

  function sectionHead(titleKey, kickerKey, t, trailing) {
    const head = el("div", "md-section-head");
    head.appendChild(el("h2", null, t(titleKey)));
    if (trailing) head.appendChild(trailing);
    else if (kickerKey) head.appendChild(el("span", "md-eyebrow", t(kickerKey)));
    return head;
  }

  function fuzzyMatch(haystack, needle) {
    const text = String(haystack || "").toLowerCase();
    const query = String(needle || "").toLowerCase();
    if (!query) return true;
    if (text.indexOf(query) !== -1) return true;
    // ordered-subsequence fuzzy match so "gh" finds "github.com"
    let index = 0;
    for (let i = 0; i < query.length; i += 1) {
      index = text.indexOf(query[i], index);
      if (index === -1) return false;
      index += 1;
    }
    return true;
  }

  /* --------------------------------------------------------------- the app */

  function create(host) {
    const Config = root.OpenTabPilotConfig;
    const Theme = root.OpenTabPilotTheme;
    const Transfer = root.OpenTabPilotTransfer;
    const Policy = root.OpenTabPilotPolicy;
    const About = root.OpenTabPilotAbout;
    const I18N = host.i18n || {};
    const META = host.meta || {};
    const PLATFORM = host.platform || "browser";
    const capabilities = host.capabilities || {};
    const hooks = host.hooks || {};
    const config = host.config;
    const container = host.container;
    const overlay = host.overlayContainer || container;

    const state = {
      view: "main",
      aboutFrom: "main",
      sourcesOpen: host.sourcesOpenDefault === true,
      search: "",
      draft: "",
      language: "en-US",
      cloud: { state: config.sync && config.sync.enabled ? "idle" : "off", reason: "" }
    };

    let tokens = {};
    let dark = false;
    let snackbar = null;
    let toastTimer = 0;
    let dialogOpen = null;
    let currentHost = host.currentHost || "";
    let paletteRefs = null;
    let renderedView = "";

    /* ------------------------------------------------------------- i18n */

    function t(key, vars) {
      const table = I18N[state.language] || I18N["en-US"] || {};
      let value = table[key];
      if (value === undefined) value = (I18N["en-US"] || {})[key];
      if (value === undefined) return key;
      if (vars) {
        Object.keys(vars).forEach((name) => {
          value = value.split("{" + name + "}").join(String(vars[name]));
        });
      }
      return value;
    }

    function resolveLanguageNow() {
      const systemLanguage = host.systemLanguage || (typeof navigator !== "undefined" ? navigator.language : "en-US");
      state.language = Config.resolveLanguage(config.language, systemLanguage);
      return state.language;
    }

    /* ------------------------------------------------------------ theming */

    function systemPrefersDark() {
      return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    }

    function styleElement(node) {
      if (!node) return;
      node.classList.add("otp");
      node.classList.toggle("otp-dark", dark);
      node.style.colorScheme = dark ? "dark" : "light";
      Object.keys(tokens).forEach((name) => node.style.setProperty(name, tokens[name]));
    }

    function applyThemeNow() {
      dark = Theme.resolveScheme(config.theme, systemPrefersDark()) === "dark";

      const colors = Theme.resolveColors(config.accent);
      tokens = Theme.buildTokens(colors, dark ? "dark" : "light");

      if (hooks.applyTheme) hooks.applyTheme(tokens, dark);
      styleElement(snackbar);
      if (dialogOpen && dialogOpen.scrim) styleElement(dialogOpen.scrim);
    }


    /* ---------------------------------------------------------- persistence */

    async function persist(toastKey) {
      try {
        await hooks.persist(Config.serializeConfig(config));
        if (toastKey) showToast(t(toastKey));
        return true;
      } catch (error) {
        console.error("[OpenTabPilot] persist failed", error);
        showToast(t("toast.saveFailed"));
        return false;
      }
    }

    /* ------------------------------------------------------------- snackbar */

    function showToast(message) {
      if (!snackbar) return;
      snackbar.textContent = message;
      snackbar.classList.add("is-open");
      clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => snackbar.classList.remove("is-open"), 2400);
    }

    /* --------------------------------------------------------------- dialog */

    function closeDialog(value) {
      const active = dialogOpen;
      if (!active) return;
      dialogOpen = null;
      active.scrim.classList.remove("is-open");
      window.setTimeout(() => active.scrim.remove(), 180);
      if (active.keyHandler) document.removeEventListener("keydown", active.keyHandler, true);
      active.resolve(value);
    }

    /**
     * @param {{title:string, body?:string, icon?:string, actions:Array<{label:string, value:string, tone?:string}>}} options
     * @returns {Promise<string|null>} selected action value or null when cancelled
     */
    function openDialog(options) {
      return new Promise((resolve) => {
        const scrim = el("div", "otp-dialog-scrim otp");
        scrim.setAttribute("role", "dialog");
        scrim.setAttribute("aria-modal", "true");

        const dialog = el("div", "otp-dialog");
        const iconWrap = el("div", "otp-dialog-icon");
        setMarkup(iconWrap, ICONS[options.icon || "warn"] || ICONS.warn);

        const headline = el("h2", "otp-dialog-headline", options.title);
        headline.id = "otpDialogHeadline";
        scrim.setAttribute("aria-labelledby", headline.id);
        const body = el("p", "otp-dialog-body", options.body || "");

        const actions = el("div", "otp-dialog-actions");
        const cancel = el("button", "md-button md-button-text", t("common.cancel"));
        cancel.type = "button";
        cancel.addEventListener("click", () => closeDialog(null));
        actions.appendChild(cancel);

        options.actions.forEach((action) => {
          const button = el(
            "button",
            "md-button md-button-text" + (action.tone === "danger" ? " otp-dialog-danger" : ""),
            action.label
          );
          button.type = "button";
          button.addEventListener("click", () => closeDialog(action.value));
          actions.appendChild(button);
        });

        dialog.append(iconWrap, headline, body, actions);
        scrim.appendChild(dialog);
        overlay.appendChild(scrim);
        styleElement(scrim);
        window.requestAnimationFrame(() => scrim.classList.add("is-open"));

        const keyHandler = (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeDialog(null);
          }
        };
        document.addEventListener("keydown", keyHandler, true);

        dialogOpen = {
          scrim: scrim,
          keyHandler: keyHandler,
          resolve: resolve
        };
        (actions.querySelectorAll("button")[1] || cancel).focus();
      });
    }

    /* ----------------------------------------------------- source list logic */

    function matchingEntry(hostName) {
      if (!hostName) return null;
      return (
        config.whitelist.find((entry) => {
          return Policy.hostMatches(hostName, entry);
        }) || null
      );
    }

    function entryMatchesQuery(entry, query) {
      if (!query) return true;
      const name = entry.name || "";
      const domain = entry.domain || "";
      const url = "https://" + domain.replace(/^\*\./, "");
      const bare = domain.replace(/^\*\./, "");
      return (
        fuzzyMatch(name, query) ||
        fuzzyMatch(domain, query) ||
        fuzzyMatch(bare, query) ||
        fuzzyMatch(url, query)
      );
    }

    async function addSource(rawDomain, customName, typed) {
      const domain = Config.normalizeHost(rawDomain);
      if (!domain) {
        showToast(t("toast.invalid"));
        return;
      }
      if (config.whitelist.some((entry) => entry.domain === domain)) {
        showToast(t("toast.duplicate"));
        return;
      }

      config.whitelist = config.whitelist.concat([{ domain: domain, name: customName || domain, auto: !customName }]);
      if (typed) state.draft = "";
      await persist("toast.added");
      if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
      render();

      if (!customName && capabilities.fetchTitle && typeof hooks.fetchSiteName === "function") {
        const resolved = await hooks.fetchSiteName(domain);
        const entry = config.whitelist.find((item) => item.domain === domain);
        if (!entry || !entry.auto) return;
        if (!resolved || resolved === domain) {
          showToast(t("toast.fetchFailed"));
          return;
        }
        entry.name = resolved;
        await persist();
        if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        render();
      }
    }

    async function removeSource(domain, isCurrent) {
      const choice = await openDialog({
        title: isCurrent ? t("dialog.removeCurrentTitle") : t("dialog.removeTitle"),
        body: isCurrent ? t("dialog.removeCurrentBody", { domain: domain }) : t("dialog.removeBody", { domain: domain }),
        icon: "trash",
        actions: [{ label: t("common.remove"), value: "confirm", tone: "danger" }]
      });
      if (choice !== "confirm") return;

      config.whitelist = config.whitelist.filter((entry) => entry.domain !== domain);
      await persist("toast.removed");
      if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
      render();
    }

    function startRename(itemNode, entry) {
      const titleNode = itemNode.querySelector(".md-list-item-title");
      if (!titleNode) return;

      const input = document.createElement("input");
      input.type = "text";
      input.className = "otp-rename-input";
      input.value = entry.name || entry.domain;
      input.setAttribute("aria-label", t("main.sources.renameAria", { domain: entry.domain }));
      titleNode.replaceWith(input);
      input.focus();
      input.select();

      let done = false;
      const commit = async () => {
        if (done) return;
        done = true;
        const next = input.value.trim();
        if (next && next !== entry.domain && next !== entry.name) {
          entry.name = next;
          entry.auto = false;
          await persist("toast.saved");
          if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        }
        render();
      };

      input.addEventListener("blur", commit);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") input.blur();
        if (event.key === "Escape") {
          done = true;
          render();
        }
      });
    }

    function buildSourceItem(entry) {
      const item = el("div", "md-list-item otp-source-item");
      item.setAttribute("role", "listitem");

      const initial = String(entry.name || entry.domain).trim().slice(0, 2) || "?";
      const badge = el("span", "md-list-item-icon", initial);
      badge.setAttribute("aria-hidden", "true");

      const body = el("div", "md-list-item-body");
      const title = el("div", "md-list-item-title otp-source-name", entry.name || entry.domain);
      title.addEventListener("click", () => startRename(item, entry));

      const custom = entry.name && entry.name !== entry.domain;
      const hint = entry.domain.startsWith("*.")
        ? t("main.sources.matchesWildcard")
        : t("main.sources.matchesSubdomains");
      title.title = t("common.rename") + " · " + hint;
      body.appendChild(title);
      if (custom) body.appendChild(el("div", "md-list-item-subtitle", entry.domain));

      const removeLabel = t("main.sources.removeAria", { domain: entry.domain });
      const remove = iconButton("trash", removeLabel, () => removeSource(entry.domain, false), "otp-source-remove");

      item.append(badge, body, remove);
      return item;
    }

    function renderSourceItems(listNode, query) {
      listNode.replaceChildren();
      const sorted = config.whitelist.slice().sort((a, b) => {
        return (a.name || a.domain).toLowerCase().localeCompare((b.name || b.domain).toLowerCase());
      });
      const filtered = sorted.filter((entry) => entryMatchesQuery(entry, query));

      if (!config.whitelist.length) {
        listNode.appendChild(el("div", "md-empty", t("main.sources.empty")));
        return;
      }
      if (!filtered.length) {
        listNode.appendChild(el("div", "md-empty", t("main.sources.noMatch", { query: query })));
        return;
      }
      filtered.forEach((entry) => listNode.appendChild(buildSourceItem(entry)));
    }

    /* ----------------------------------------------------------- view builders */

    function buildTopBar(kind, titleKey) {
      const bar = el("header", "md-top-app-bar otp-topbar");

      if (kind === "main") {
        const brand = el("div", "otp-topbar-brand");
        const logo = el("span", "otp-topbar-logo");
        setMarkup(logo, host.logoMarkup || "");
        logo.setAttribute("aria-hidden", "true");
        brand.append(logo, el("h1", "otp-topbar-name", META.name || "OpenTabPilot"));
        bar.appendChild(brand);
        bar.appendChild(
          iconButton("gear", t("nav.settings"), () => {
            state.view = "settings";
            render();
          }, "otp-topbar-gear")
        );
        if (host.chromeStyle === "panel" && capabilities.hasPanelClose) {
          bar.appendChild(iconButton("close", t("common.close"), () => hooks.onClose && hooks.onClose()));
        }
        return bar;
      }

      bar.appendChild(
        iconButton("back", t("nav.back"), () => {
          if (kind === "about") state.view = state.aboutFrom === "settings" ? "settings" : "main";
          else state.view = "main";
          render();
        })
      );
      bar.appendChild(el("div", "md-top-app-bar-title", t(titleKey)));

      if (host.chromeStyle === "panel" && capabilities.hasPanelClose) {
        bar.appendChild(iconButton("close", t("common.close"), () => hooks.onClose && hooks.onClose()));
      }
      return bar;
    }

    function buildHero() {
      const on = config.enabled !== false;
      const hero = el("label", "otp-hero otp-hero-" + (on ? "on" : "off"));

      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = "otpEnabled";
      input.className = "otp-hero-input";
      input.checked = on;
      input.setAttribute("aria-label", t("main.global.switchAria"));
      input.addEventListener("change", async () => {
        config.enabled = input.checked;
        await persist(config.enabled ? "toast.enabled" : "toast.disabled");
        render();
      });
      const track = el("span", "otp-switch-xl-track");
      const thumb = el("span", "otp-switch-xl-thumb");
      ["check", "close"].forEach((name) => {
        const icon = el("span", "otp-switch-xl-icon is-" + name);
        setMarkup(icon, ICONS[name]);
        thumb.appendChild(icon);
      });
      track.appendChild(thumb);

      hero.append(el("span", "otp-hero-state", on ? t("main.global.on") : t("main.global.off")), input, track);
      return hero;
    }

    function buildBehaviorSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("main.behavior.title", null, t));

      const card = el("div", "md-card otp-tint-2");
      card.appendChild(
        row(
          t("main.behavior.google.title"),
          "",
          switchControl({
            ariaLabel: t("main.behavior.google.aria"),
            checked: config.googleEnabled !== false,
            onChange: async (checked) => {
              config.googleEnabled = checked;
              await persist("toast.saved");
              render();
            }
          })
        )
      );
      const pagingCard = el("div", "md-card otp-tint-3");
      pagingCard.appendChild(
        row(
          t("main.behavior.paging.title"),
          "",
          switchControl({
            ariaLabel: t("main.behavior.paging.aria"),
            checked: config.googlePagingNewTab === true,
            disabled: config.googleEnabled === false,
            onChange: async (checked) => {
              config.googlePagingNewTab = checked;
              await persist("toast.saved");
              render();
            }
          })
        )
      );
      section.append(card, pagingCard);
      return section;
    }

    function buildSourcesSection() {
      const section = el("section", "md-section otp-sources");
      const card = el("div", "md-card otp-source-card otp-tint-4");
      section.appendChild(card);

      const head = el("button", "otp-source-head");
      head.type = "button";
      head.setAttribute("aria-expanded", String(state.sourcesOpen));
      head.setAttribute("aria-controls", "otpSourceBody");
      head.setAttribute("aria-label", state.sourcesOpen ? t("main.sources.collapseAria") : t("main.sources.expandAria"));

      head.appendChild(el("span", "otp-source-title", t("main.sources.title")));
      head.appendChild(el("span", "otp-count-badge", String(config.whitelist.length)));

      const spacer = el("span", "otp-source-spacer");
      head.appendChild(spacer);
      const chevron = el("span", "otp-chevron" + (state.sourcesOpen ? " is-open" : ""));
      setMarkup(chevron, ICONS.chevron);
      head.appendChild(chevron);

      head.addEventListener("click", () => {
        state.sourcesOpen = !state.sourcesOpen;
        render();
        // the list is the last section: reveal it instead of opening below the fold
        const scroller = container.querySelector(".otp-scroll");
        if (state.sourcesOpen && scroller) scroller.scrollTop = scroller.scrollHeight;
      });
      card.appendChild(head);

      if (!state.sourcesOpen) return section;

      const body = el("div", "otp-source-body");
      body.id = "otpSourceBody";

      const form = el("form", "otp-add-form");
      form.noValidate = true;
      const field = document.createElement("input");
      field.type = "text";
      field.inputMode = "url";
      field.className = "otp-add-input";
      field.dataset.otpFocus = "add";
      field.placeholder = t("main.sources.addPlaceholder");
      field.setAttribute("aria-label", t("main.sources.addAria"));
      field.autocomplete = "off";
      field.spellcheck = false;
      field.value = state.draft;
      field.addEventListener("input", () => {
        state.draft = field.value;
      });
      const submit = el("button", "md-button md-button-filled", t("common.add"));
      submit.type = "submit";
      form.append(field, submit);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        addSource(field.value, null, true);
      });
      body.appendChild(form);

      const hostName = currentHost;
      if (hostName) {
        const listed = matchingEntry(hostName);
        const bar = el("div", "otp-current-bar" + (listed ? " is-listed" : ""));

        const info = el("div", "otp-current-info");
        info.appendChild(el("span", "otp-current-label", t("main.sources.currentLabel")));
        info.appendChild(el("span", "otp-current-domain", hostName));
        bar.appendChild(info);

        const action = el(
          "button",
          "md-button " + (listed ? "md-button-danger" : "md-button-tonal"),
          listed ? t("common.remove") : t("common.add")
        );
        action.type = "button";
        action.setAttribute(
          "aria-label",
          listed ? t("main.sources.removeCurrent") : t("main.sources.addCurrent")
        );
        action.addEventListener("click", () => {
          if (listed) removeSource(listed.domain, true);
          else addSource(hostName, null);
        });
        bar.appendChild(action);
        body.appendChild(bar);
      }

      const search = el("label", "otp-search");
      const icon = el("span", "otp-search-icon");
      setMarkup(icon, ICONS.search);
      const input = document.createElement("input");
      input.type = "search";
      input.className = "otp-search-input";
      input.placeholder = t("main.sources.searchPlaceholder");
      input.setAttribute("aria-label", t("main.sources.searchAria"));
      input.value = state.search;
      input.autocomplete = "off";
      search.append(icon, input);
      body.appendChild(search);

      const list = el("div", "otp-source-list md-list");
      list.setAttribute("role", "list");
      renderSourceItems(list, state.search);
      input.addEventListener("input", () => {
        state.search = input.value;
        renderSourceItems(list, input.value);
      });
      body.appendChild(list);

      card.appendChild(body);
      return section;
    }

    function buildMainView() {
      const view = el("section", "otp-view otp-view-main");
      view.appendChild(buildTopBar("main"));
      const scroll = el("div", "otp-scroll");
      scroll.append(buildHero(), buildBehaviorSection(), buildSourcesSection());
      view.appendChild(scroll);
      return view;
    }

    /* ------------------------------------------------------- settings view */

    function paletteSwatch(colors) {
      const swatch = el("span", "otp-palette-swatch");
      swatch.style.background =
        "conic-gradient(from 200deg, " +
        colors.primary +
        " 0 25%, " +
        colors.secondary +
        " 25% 50%, " +
        colors.tertiary +
        " 50% 75%, " +
        colors.quaternary +
        " 75% 100%)";
      return swatch;
    }

    function buildPaletteSection() {
      const wrap = el("div", "otp-palette-block");
      wrap.appendChild(el("div", "otp-block-label", t("settings.palette.label")));

      const grid = el("div", "otp-palette-grid");
      grid.setAttribute("role", "group");
      grid.setAttribute("aria-label", t("settings.palette.label"));
      paletteRefs = { presets: [], customCard: null, customSwatch: null };

      const activePreset = config.accent.preset;

      Theme.PRESETS.forEach((preset) => {
        const card = el("button", "otp-palette-card" + (activePreset === preset.id ? " is-selected" : ""));
        card.type = "button";
        card.setAttribute("aria-pressed", String(activePreset === preset.id));
        card.setAttribute("aria-label", t("settings.palette.appliedAria", { name: t("settings.palette." + preset.id) }));
        card.appendChild(paletteSwatch(preset.colors));
        card.appendChild(el("span", "otp-palette-name", t("settings.palette." + preset.id)));
        if (activePreset === preset.id) {
          const mark = el("span", "otp-palette-check");
          setMarkup(mark, ICONS.check);
          card.appendChild(mark);
        }
        card.addEventListener("click", async () => {
          if (config.accent.preset === preset.id) return;
          config.accent.preset = preset.id;
          await persist("toast.palette");
          applyThemeNow();
          render();
        });
        paletteRefs.presets.push({ id: preset.id, node: card });
        grid.appendChild(card);
      });

      const customSelected = activePreset === "custom";
      const customCard = el("button", "otp-palette-card" + (customSelected ? " is-selected" : ""));
      customCard.type = "button";
      customCard.setAttribute("aria-pressed", String(customSelected));
      customCard.setAttribute(
        "aria-label",
        t("settings.palette.appliedAria", { name: t("settings.palette.custom") })
      );
      customCard.appendChild(paletteSwatch(config.accent.custom));
      customCard.appendChild(el("span", "otp-palette-name", t("settings.palette.custom")));
      if (customSelected) {
        const mark = el("span", "otp-palette-check");
        setMarkup(mark, ICONS.check);
        customCard.appendChild(mark);
      }
      customCard.addEventListener("click", async () => {
        if (config.accent.preset === "custom") return;
        config.accent.preset = "custom";
        await persist("toast.palette");
        applyThemeNow();
        render();
      });
      paletteRefs.customCard = customCard;
      paletteRefs.customSwatch = customCard.querySelector(".otp-palette-swatch");
      grid.appendChild(customCard);
      wrap.appendChild(grid);

      /* custom colour editor */
      const custom = el("div", "otp-custom-colors");
      const head = el("div", "otp-custom-head");
      head.appendChild(el("div", "otp-block-label", t("settings.custom.title")));
      const reset = el("button", "md-button md-button-text otp-btn-xs", t("settings.custom.reset"));
      reset.type = "button";
      reset.addEventListener("click", async () => {
        config.accent.custom = {
          primary: Theme.DEFAULT_COLORS.primary,
          secondary: Theme.DEFAULT_COLORS.secondary,
          tertiary: Theme.DEFAULT_COLORS.tertiary,
          quaternary: Theme.DEFAULT_COLORS.quaternary
        };
        if (config.accent.preset === "custom") config.accent.preset = "default";
        await persist("toast.palette");
        applyThemeNow();
        render();
      });
      head.appendChild(reset);
      custom.appendChild(head);

      const colors = ["primary", "secondary", "tertiary", "quaternary"];
      let errorNode = null;

      colors.forEach((key) => {
        const labelText = t("settings.custom." + key);
        const line = el("div", "otp-color-row");

        const picker = document.createElement("input");
        picker.type = "color";
        picker.className = "otp-color-picker";
        picker.value = config.accent.custom[key].toLowerCase();
        picker.setAttribute("aria-label", t("settings.custom.pickerAria", { label: labelText }));

        const hex = document.createElement("input");
        hex.type = "text";
        hex.className = "otp-hex-input";
        hex.value = config.accent.custom[key];
        hex.spellcheck = false;
        hex.autocomplete = "off";
        hex.maxLength = 7;
        hex.setAttribute("aria-label", t("settings.custom.hexAria", { label: labelText }));

        line.append(el("span", "otp-color-label", labelText), picker, hex);
        custom.appendChild(line);

        let persistTimer = 0;

        const applyLive = () => {
          const merged = {
            primary: config.accent.custom.primary,
            secondary: config.accent.custom.secondary,
            tertiary: config.accent.custom.tertiary,
            quaternary: config.accent.custom.quaternary
          };
          config.accent.preset = "custom";
          config.accent.custom = merged;
          applyThemeNow();
          refreshSelectedCard();
        };

        const commit = async () => {
          clearTimeout(persistTimer);
          await persist("toast.palette");
          if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        };

        const onColor = (value, source) => {
          const normalized = Theme.normalizeHex(value);
          if (!normalized) {
            if (errorNode) {
              errorNode.textContent = t("settings.custom.invalid");
              errorNode.classList.add("is-visible");
              hex.classList.add("is-invalid");
            }
            return;
          }
          if (errorNode) {
            errorNode.textContent = "";
            errorNode.classList.remove("is-visible");
            hex.classList.remove("is-invalid");
          }
          config.accent.custom[key] = normalized;
          if (source !== "hex") hex.value = normalized;
          if (source !== "picker") picker.value = normalized.toLowerCase();
          applyLive();
          clearTimeout(persistTimer);
          persistTimer = window.setTimeout(commit, 500);
        };

        picker.addEventListener("input", () => onColor(picker.value, "picker"));
        picker.addEventListener("change", commit);
        hex.addEventListener("input", () => onColor(hex.value, "hex"));
        hex.addEventListener("blur", () => {
          const normalized = Theme.normalizeHex(hex.value);
          if (normalized) {
            hex.value = normalized;
            commit();
          } else {
            hex.value = config.accent.custom[key];
            if (errorNode) {
              errorNode.textContent = "";
              errorNode.classList.remove("is-visible");
              hex.classList.remove("is-invalid");
            }
          }
        });
      });

      errorNode = el("div", "otp-inline-error");
      errorNode.setAttribute("role", "alert");
      custom.appendChild(errorNode);
      wrap.appendChild(custom);

      return wrap;
    }

    function setPaletteSelected(refs, target, selected) {
      if (!refs) return;
      refs.forEach((entry) => {
        entry.node.classList.toggle("is-selected", selected && entry === target);
        entry.node.setAttribute("aria-pressed", String(selected && entry === target));
        const old = entry.node.querySelector(".otp-palette-check");
        if (old) old.remove();
        if (selected && entry === target) {
          const mark = el("span", "otp-palette-check");
          setMarkup(mark, ICONS.check);
          entry.node.appendChild(mark);
        }
      });
    }

    function refreshSelectedCard() {
      if (!paletteRefs) return;
      const customActive = config.accent.preset === "custom";
      setPaletteSelected(paletteRefs.presets, paletteRefs.presets.find((e) => e.id === config.accent.preset), !customActive);
      if (paletteRefs.customCard) {
        paletteRefs.customCard.classList.toggle("is-selected", customActive);
        paletteRefs.customCard.setAttribute("aria-pressed", String(customActive));
        const old = paletteRefs.customCard.querySelector(".otp-palette-check");
        if (old) old.remove();
        if (customActive) {
          const mark = el("span", "otp-palette-check");
          setMarkup(mark, ICONS.check);
          paletteRefs.customCard.appendChild(mark);
        }
      }
      if (paletteRefs.customSwatch) {
        paletteRefs.customSwatch.style.background = paletteSwatch(config.accent.custom).style.background;
      }
    }

    function buildAppearanceSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.appearance.title", null, t));

      const card = el("div", "md-card otp-tint-1");
      const selectWrap = el("span", "md-select otp-select-wide");
      selectWrap.appendChild(
        selectControl({
          ariaLabel: t("settings.theme.label"),
          value: config.theme,
          options: [
            ["system", t("settings.theme.system")],
            ["light", t("settings.theme.light")],
            ["dark", t("settings.theme.dark")]
          ],
          onChange: async (value) => {
            config.theme = Config.normalizeTheme(value);
            await persist("toast.theme");
            applyThemeNow();
            render();
          }
        })
      );
      card.appendChild(row(t("settings.theme.label"), "", selectWrap));
      section.appendChild(card);

      const paletteCard = el("div", "md-card otp-palette-card-wrap");
      paletteCard.appendChild(buildPaletteSection());
      section.appendChild(paletteCard);

      return section;
    }

    function buildLanguageSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.language.title", null, t));

      const card = el("div", "md-card otp-tint-2");
      const selectWrap = el("span", "md-select otp-select-wide");
      selectWrap.appendChild(
        selectControl({
          ariaLabel: t("settings.language.label"),
          value: config.language,
          options: [
            ["system", t("settings.language.system")],
            ["zh-CN", t("settings.language.zhCN")],
            ["zh-TW", t("settings.language.zhTW")],
            ["en-US", t("settings.language.en")],
            ["ja", t("settings.language.ja")]
          ],
          onChange: async (value) => {
            config.language = Config.normalizeLanguage(value);
            resolveLanguageNow();
            await persist("toast.language");
            if (hooks.onLanguageChanged) hooks.onLanguageChanged(state.language);
            render();
          }
        })
      );
      card.appendChild(row(t("settings.language.label"), "", selectWrap));
      section.appendChild(card);
      return section;
    }

    function cloudStatusText() {
      if (!config.sync || !config.sync.enabled) return t("settings.sync.status.off");
      if (state.cloud.state === "ok") return t("settings.sync.status.ok");
      if (state.cloud.state === "error") return t("settings.sync.status.error", { reason: state.cloud.reason || "?" });
      return t("settings.sync.status.idle");
    }

    function buildDataSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.data.title", null, t));

      if (capabilities.cloudSync && hooks.cloud) {
        const card = el("div", "md-card otp-tint-3");
        card.appendChild(
          row(
            t("settings.sync.title"),
            "",
            switchControl({
              ariaLabel: t("settings.sync.aria"),
              checked: Boolean(config.sync && config.sync.enabled),
              onChange: async (checked) => {
                config.sync = { enabled: checked };
                await persist(checked ? "toast.syncOn" : "toast.syncOff");
                try {
                  const result = await hooks.cloud.setEnabled(checked);
                  if (result && Array.isArray(result.whitelist)) {
                    config.whitelist = result.whitelist;
                    await persist();
                  }
                  state.cloud = result && result.status ? result.status : { state: checked ? "ok" : "off", reason: "" };
                } catch (error) {
                  state.cloud = { state: "error", reason: (error && error.message) || "error" };
                  showToast(t("settings.sync.status.error", { reason: state.cloud.reason }));
                }
                render();
              }
            })
          )
        );
        if (config.sync && config.sync.enabled) {
          const statusLine = el("div", "otp-status-line");
          statusLine.appendChild(el("span", "otp-status-dot otp-status-" + (state.cloud.state || "idle")));
          statusLine.appendChild(el("span", "otp-status-text", cloudStatusText()));
          card.appendChild(statusLine);
        }
        section.appendChild(card);
      }

      const ioCard = el("div", "md-card otp-tint-3");
      const importButton = el("button", "md-button md-button-tonal otp-btn-sm", t("settings.import.button"));
      importButton.type = "button";
      importButton.addEventListener("click", () => runImport());
      ioCard.appendChild(row(t("settings.import.title"), "", importButton));
      ioCard.appendChild(el("hr", "md-divider"));

      const exportButton = el("button", "md-button md-button-outlined otp-btn-sm", t("settings.export.button"));
      exportButton.type = "button";
      exportButton.addEventListener("click", () => runExport());
      ioCard.appendChild(row(t("settings.export.title"), "", exportButton));
      section.appendChild(ioCard);

      const logsCard = el("div", "md-card otp-tint-3");
      const logsButton = el("button", "md-button md-button-text otp-btn-sm", t("settings.logs.button"));
      logsButton.type = "button";
      logsButton.addEventListener("click", async () => {
        try {
          const Log = globalThis.OpenTabPilotLog;
          const text = Log ? Log.exportText("OpenTabPilot " + (META.version || "") + " (" + (META.build || META.buildDate || "") + ")") : "";
          const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
          await hooks.exportLogs(text, "opentabpilot-log-" + stamp + ".log");
          showToast(t("settings.logs.done", { count: Log ? Log.list().length : 0 }));
        } catch (error) {
          showToast(t("settings.logs.failed"));
        }
      });
      logsCard.appendChild(row(t("settings.logs.title"), "", logsButton));
      section.appendChild(logsCard);

      return section;
    }

    async function runExport() {
      try {
        const payload = Transfer.buildExport(config, META);
        const text = Transfer.serializeExport(payload);
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        await hooks.exportList(text, "opentabpilot-sources-" + stamp + ".json");
        showToast(t("settings.export.done", { count: payload.sources.length }));
      } catch (error) {
        console.error("[OpenTabPilot] export failed", error);
        showToast(t("settings.export.failed"));
      }
    }

    async function runImport() {
      let text = null;
      try {
        text = await hooks.importList();
      } catch (error) {
        showToast(t("transfer.error.readFailed"));
        return;
      }
      if (text === null || text === undefined) return;

      const parsed = Transfer.parseImport(text);
      if (!parsed.ok) {
        showToast(t(parsed.error, { count: Transfer.MAX_ENTRIES }));
        return;
      }

      const preview = Transfer.previewImport(config.whitelist, parsed.entries);
      const choice = await openDialog({
        title: t("settings.import.dialogTitle"),
        body: t("settings.import.dialogBody", { total: preview.total, duplicate: preview.duplicate }),
        icon: "info",
        actions: [
          { label: t("settings.import.merge"), value: "merge" },
          { label: t("settings.import.replace"), value: "replace", tone: "danger" }
        ]
      });
      if (!choice) return;

      if (choice === "merge") {
        const merged = Transfer.mergeLists(config.whitelist, parsed.entries);
        config.whitelist = merged.list;
        await persist();
        if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        showToast(t("settings.import.doneMerge", { added: merged.added, updated: merged.updated }));
      } else {
        config.whitelist = Transfer.replaceList(parsed.entries);
        await persist();
        if (hooks.onListChanged) hooks.onListChanged(config.whitelist);
        showToast(t("settings.import.doneReplace", { count: config.whitelist.length }));
      }
      render();
    }

    function buildResetSection() {
      const section = el("section", "md-section");
      section.appendChild(sectionHead("settings.reset.title", null, t));

      const card = el("div", "md-card");

      const appearanceButton = el("button", "md-button md-button-text otp-btn-sm", t("settings.reset.action"));
      appearanceButton.type = "button";
      appearanceButton.addEventListener("click", async () => {
        const choice = await openDialog({
          title: t("settings.reset.appearanceTitle"),
          body: t("settings.reset.appearanceBody"),
          icon: "warn",
          actions: [{ label: t("common.reset"), value: "confirm", tone: "danger" }]
        });
        if (choice !== "confirm") return;
        config.theme = "system";
        config.accent = Config.normalizeAccent(Config.DEFAULT_ACCENT);
        config.language = "system";
        resolveLanguageNow();
        await persist("settings.reset.doneAppearance");
        applyThemeNow();
        render();
      });
      card.appendChild(row(t("settings.reset.appearance"), "", appearanceButton));
      card.appendChild(el("hr", "md-divider"));

      const allButton = el("button", "md-button md-button-danger otp-btn-sm", t("settings.reset.action"));
      allButton.type = "button";
      allButton.addEventListener("click", async () => {
        const choice = await openDialog({
          title: t("settings.reset.allTitle"),
          body: t("settings.reset.allBody"),
          icon: "warn",
          actions: [{ label: t("common.reset"), value: "confirm", tone: "danger" }]
        });
        if (choice !== "confirm") return;

        const wasSyncing = Boolean(config.sync && config.sync.enabled);
        const position = config.panelPosition;
        const fresh = Config.defaultConfig({ platform: PLATFORM });
        if (position) fresh.panelPosition = position;
        Object.keys(fresh).forEach((key) => {
          config[key] = fresh[key];
        });
        resolveLanguageNow();
        await persist("settings.reset.doneAll");
        if (wasSyncing && hooks.cloud) {
          try {
            const result = await hooks.cloud.setEnabled(false);
            if (result && result.status) state.cloud = result.status;
          } catch (error) {
            /* disabling sync must never block the local reset */
          }
        }
        state.cloud = { state: "off", reason: "" };
        applyThemeNow();
        render();
      });
      card.appendChild(row(t("settings.reset.all"), "", allButton));
      section.appendChild(card);
      return section;
    }

    function buildAboutEntrySection() {
      const section = el("section", "md-section");
      const button = el("button", "md-list-item otp-about-entry otp-tint-4");
      button.type = "button";
      button.setAttribute("aria-label", t("settings.about.aria"));

      const iconWrap = el("span", "otp-about-entry-icon");
      setMarkup(iconWrap, host.logoMarkup || "");
      iconWrap.setAttribute("aria-hidden", "true");

      const body = el("span", "md-list-item-body");
      body.appendChild(el("span", "md-list-item-title", t("settings.about.title")));

      const chevron = el("span", "otp-chevron otp-chevron-static");
      setMarkup(chevron, ICONS.chevron);

      button.append(iconWrap, body, chevron);
      button.addEventListener("click", () => {
        state.view = "about";
        state.aboutFrom = "settings";
        render();
      });
      section.appendChild(button);
      return section;
    }

    function buildSettingsView() {
      const view = el("section", "otp-view otp-view-settings");
      view.appendChild(buildTopBar("settings", "settings.title"));

      const scroll = el("div", "otp-scroll otp-settings-scroll");
      scroll.append(
        buildAppearanceSection(),
        buildLanguageSection(),
        buildDataSection(),
        buildResetSection(),
        buildAboutEntrySection()
      );
      view.appendChild(scroll);
      return view;
    }

    function buildAboutView() {
      const view = el("section", "otp-view otp-view-about");
      view.appendChild(buildTopBar("about", "nav.about"));

      const scroll = el("div", "otp-scroll otp-about-scroll");
      const inner = el("div");
      scroll.appendChild(inner);
      About.render(inner, {
        t: t,
        meta: META,
        platform: PLATFORM,
        language: state.language === "zh-CN" ? "zh-CN" : state.language === "zh-TW" ? "zh-TW" : state.language === "ja" ? "ja" : "en-US",
        logoMarkup: host.logoMarkup || ""
      });
      view.appendChild(scroll);
      return view;
    }

    /* --------------------------------------------------------------- render */

    function render() {
      resolveLanguageNow();
      applyThemeNow();

      const oldScroll = container.querySelector(".otp-scroll");
      const scrollTop = oldScroll && renderedView === state.view ? oldScroll.scrollTop : 0;
      const active = container.getRootNode && container.getRootNode().activeElement;
      const focusKey = active && active.dataset ? active.dataset.otpFocus : "";

      container.replaceChildren();
      const app = el("div", "otp-app");
      if (state.view === "settings") app.appendChild(buildSettingsView());
      else if (state.view === "about") app.appendChild(buildAboutView());
      else app.appendChild(buildMainView());
      container.appendChild(app);
      renderedView = state.view;

      const newScroll = container.querySelector(".otp-scroll");
      if (newScroll) newScroll.scrollTop = scrollTop;
      if (focusKey) {
        const next = container.querySelector('[data-otp-focus="' + focusKey + '"]');
        if (next) next.focus({ preventScroll: true });
      }
    }

    function setCloudStatus(status) {
      state.cloud = status || { state: "off", reason: "" };
      if (state.view === "settings") render();
    }

    /* ----------------------------------------------------------------- boot */

    resolveLanguageNow();

    snackbar = el("div", "otp-snackbar otp");
    snackbar.setAttribute("role", "status");
    snackbar.setAttribute("aria-live", "polite");
    overlay.appendChild(snackbar);
    styleElement(snackbar);

    if (window.matchMedia) {
      const query = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = () => {
        if (config.theme === "system") {
          applyThemeNow();
          render();
        }
      };
      try {
        query.addEventListener("change", onChange);
      } catch (error) {
        if (typeof query.addListener === "function") query.addListener(onChange);
      }
    }

    render();

    return {
      render: render,
      refresh: render,
      setCloudStatus: setCloudStatus,
      showToast: showToast,
      openDialog: openDialog,
      addSource: addSource,
      t: t,
      getLanguage: () => state.language,
      setCurrentHost: (value) => {
        currentHost = value || "";
        if (state.view === "main") render();
      }
    };
  }

  return { create: create };
});
