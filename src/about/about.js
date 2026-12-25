/**
 * OpenTabPilot shared About page.
 *
 * Renders the same information architecture into the extension popup and the
 * userscript floating panel. All copy, version numbers, release notes and
 * license facts come from i18n + version.json, never from hard-coded strings.
 */
(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  }

  if (root) root.OpenTabPilotAbout = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const ICONS = {
    repo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.5-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 1.9 5.4 2.2 5.4 2.2a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 8.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    external: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-8.5 8.5M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>'
  };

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

  function section(titleKey, t) {
    const wrap = el("section", "otp-about-section");
    wrap.appendChild(el("h3", "otp-about-section-title", t(titleKey)));
    return wrap;
  }

  function infoRow(labelKey, valueNode, t) {
    const row = el("div", "otp-about-row");
    row.appendChild(el("span", "otp-about-key", t(labelKey)));
    const value = el("span", "otp-about-value");
    if (typeof valueNode === "string") value.textContent = valueNode;
    else if (valueNode) value.appendChild(valueNode);
    row.appendChild(value);
    return row;
  }

  function bulletList(items) {
    const list = el("ul", "otp-about-list");
    (items || []).forEach(function (item) {
      list.appendChild(el("li", null, item));
    });
    return list;
  }

  /**
   * @param {HTMLElement} container
   * @param {object} options
   * @param {function} options.t          translation function
   * @param {object} options.meta         parsed version.json
   * @param {string} options.platform     "browser" | "userscript"
   * @param {string} options.logoMarkup   trusted inline SVG or <img> markup
   * @param {string} options.language     resolved language code
   */
  function render(container, options) {
    const t = options.t;
    const meta = options.meta;
    const platform = options.platform === "userscript" ? "userscript" : "browser";
    const language = options.language === "zh-CN" ? "zh-CN" : "en-US";
    const info = meta.platforms[platform];
    const release = meta.release;

    container.replaceChildren();
    container.classList.add("otp-about");

    /* ---- brand hero -------------------------------------------------- */
    const hero = el("header", "otp-about-hero");

    const logo = el("div", "otp-about-logo");
    setMarkup(logo, options.logoMarkup || "");
    logo.setAttribute("aria-hidden", "true");

    const brand = el("div", "otp-about-brand");
    brand.appendChild(el("h2", "otp-about-name", meta.name));
    brand.appendChild(el("p", "otp-about-tagline", t("app.taglineAbout")));

    const chips = el("div", "otp-about-chips");
    chips.appendChild(el("span", "otp-about-chip", "v" + info.version));
    chips.appendChild(el("span", "otp-about-chip otp-about-chip-tonal", info.channel));
    brand.appendChild(chips);

    hero.appendChild(logo);
    hero.appendChild(brand);
    container.appendChild(hero);

    container.appendChild(el("p", "otp-about-intro", t("about.intro")));

    /* ---- project ----------------------------------------------------- */
    const project = section("about.project.title", t);

    const repoLink = el("a", "otp-about-link");
    repoLink.href = meta.repo;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.title = t("about.openRepo");
    repoLink.appendChild(el("span", null, meta.repo.replace(/^https?:\/\//, "")));
    const repoIcon = el("span", "otp-about-link-icon");
    setMarkup(repoIcon, ICONS.external);
    repoLink.appendChild(repoIcon);

    project.appendChild(infoRow("about.project.name", meta.name, t));
    project.appendChild(infoRow("about.project.author", meta.author, t));
    project.appendChild(infoRow("about.project.repo", repoLink, t));
    project.appendChild(infoRow("about.project.version", "v" + info.version, t));
    project.appendChild(
      infoRow("about.project.platform", t(platform === "userscript" ? "about.platform.userscript" : "about.platform.browser"), t)
    );
    project.appendChild(infoRow("about.project.channel", info.channel, t));
    project.appendChild(infoRow("about.project.build", info.build, t));
    container.appendChild(project);

    /* ---- release ----------------------------------------------------- */
    const releaseSection = section("about.release.title", t);
    releaseSection.appendChild(infoRow("about.release.date", release.date, t));

    const notesBlock = el("div", "otp-about-block");
    notesBlock.appendChild(el("h4", "otp-about-block-title", t("about.release.notes")));
    notesBlock.appendChild(bulletList(release.notes[language]));
    releaseSection.appendChild(notesBlock);

    const highlightBlock = el("div", "otp-about-block");
    highlightBlock.appendChild(el("h4", "otp-about-block-title", t("about.release.highlights")));
    highlightBlock.appendChild(bulletList(release.highlights[language]));
    releaseSection.appendChild(highlightBlock);

    const knownBlock = el("div", "otp-about-block");
    knownBlock.appendChild(el("h4", "otp-about-block-title", t("about.release.known")));
    knownBlock.appendChild(bulletList(release.known[language]));
    releaseSection.appendChild(knownBlock);
    container.appendChild(releaseSection);

    /* ---- license ----------------------------------------------------- */
    const licenseSection = section("about.license.title", t);
    licenseSection.appendChild(infoRow("about.license.copyright", meta.copyright, t));
    licenseSection.appendChild(
      infoRow("about.license.name", meta.license ? meta.license : t("about.license.none"), t)
    );
    const deps = Array.isArray(meta.dependencies) ? meta.dependencies : [];
    licenseSection.appendChild(
      infoRow("about.license.deps", deps.length ? deps.join(", ") : t("about.license.depsNone"), t)
    );

    if (!meta.license) {
      licenseSection.appendChild(el("p", "otp-about-note", t("about.licenseNote")));
    }

    container.appendChild(licenseSection);
    return container;
  }

  return { render: render, ICONS: ICONS };
});
