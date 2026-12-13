(() => {
  "use strict";

  // The MAIN-world bridge is limited to window.open interception. It never
  // reads extension settings and never calls extension APIs; the decision is
  // made by the isolated content script through a cancelable CustomEvent.
  const MARKER = "__OPEN_TAB_PILOT_WINDOW_OPEN_PATCHED__";
  if (window[MARKER]) return;

  const nativeOpen = window.open;
  if (typeof nativeOpen !== "function") return;

  try {
    Object.defineProperty(window, MARKER, { value: true, configurable: false });
  } catch (error) {
    return;
  }

  function openWithPolicy(url, target, features) {
    if (url === undefined || url === null || String(url).trim() === "") {
      return Reflect.apply(nativeOpen, this, arguments);
    }

    let resolved;
    try {
      resolved = new URL(String(url), document.baseURI).href;
    } catch (error) {
      return Reflect.apply(nativeOpen, this, arguments);
    }

    const probe = new CustomEvent("opentabpilot:before-window-open", {
      detail: { url: resolved, target: target === undefined ? "" : String(target) },
      cancelable: true
    });

    if (!window.dispatchEvent(probe)) return null;

    return Reflect.apply(nativeOpen, this, arguments);
  }

  try {
    Object.defineProperty(window, "open", {
      value: openWithPolicy,
      writable: true,
      configurable: true
    });
  } catch (error) {
    // Some pages lock window.open. Anchor-level interception still applies.
  }
})();
