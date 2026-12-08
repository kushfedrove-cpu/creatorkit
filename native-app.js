(() => {
  "use strict";
  const capacitor = window.Capacitor;
  const nativeRuntime = !!(
    (capacitor && typeof capacitor.isNativePlatform === "function" && capacitor.isNativePlatform()) ||
    window.location.protocol === "capacitor:" ||
    window.location.protocol === "file:" ||
    (window.location.hostname === "localhost" && !!window.Capacitor)
  );
  if (!nativeRuntime) return;

  document.documentElement.classList.add("ck-native-app");
  document.body.classList.add("ck-native-app");

  function buildNativeShell() {
    if (document.querySelector(".ck-native-header")) return;

    const header = document.createElement("header");
    header.className = "ck-native-header";
    header.innerHTML = '<div class="ck-native-header-left"><button class="ck-native-menu-button" type="button" aria-label="Open tools menu">⋯</button></div><div class="ck-native-header-right"><span class="ck-native-credits">Daily credits 40</span><button class="ck-native-upgrade" type="button">Upgrade</button></div>';
    document.body.append(header);

    const backdrop = document.createElement("div");
    backdrop.className = "ck-native-drawer-backdrop";
    backdrop.innerHTML = '<nav class="ck-native-drawer" aria-label="CreatorKit tools"><div class="ck-native-drawer-head"><span>CreatorKit</span><button class="ck-native-drawer-close" type="button" aria-label="Close menu">×</button></div><div class="ck-native-tool-list"></div><div class="ck-native-drawer-divider"></div><button type="button" class="ck-native-account-item">Account</button></nav>';
    document.body.append(backdrop);

    const drawer = backdrop.querySelector(".ck-native-drawer");
    const list = backdrop.querySelector(".ck-native-tool-list");
    const originalTabs = Array.from(document.querySelectorAll("#toolTabs .tool-tab, .tool-tabs .tool-tab"));
    originalTabs.forEach(tab => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "ck-native-tool-item";
      item.textContent = (tab.innerText || tab.textContent || "Tool").replace(/\s+/g, " ").trim();
      item.addEventListener("click", () => {
        closeDrawer();
        tab.click();
      });
      list.append(item);
    });

    const openButton = header.querySelector(".ck-native-menu-button");
    const closeButton = drawer.querySelector(".ck-native-drawer-close");
    function openDrawer() { backdrop.classList.add("is-open"); }
    function closeDrawer() { backdrop.classList.remove("is-open"); }
    openButton.addEventListener("click", openDrawer);
    closeButton.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", event => { if (event.target === backdrop) closeDrawer(); });
    drawer.querySelector(".ck-native-account-item").addEventListener("click", () => {
      closeDrawer();
      document.querySelector("#ck-account-trigger")?.click();
    });

    header.querySelector(".ck-native-upgrade").addEventListener("click", () => {
      document.querySelector("#ck-top-upgrade")?.click();
    });

    const sourceCredits = document.querySelector("#ck-top-credits");
    const targetCredits = header.querySelector(".ck-native-credits");
    const syncCredits = () => {
      if (sourceCredits && sourceCredits.textContent.trim()) targetCredits.textContent = sourceCredits.textContent.trim();
    };
    syncCredits();
    if (sourceCredits && window.MutationObserver) {
      new MutationObserver(syncCredits).observe(sourceCredits, {childList:true,characterData:true,subtree:true});
    }

    document.addEventListener("keydown", event => { if (event.key === "Escape") closeDrawer(); });
  }

  function openAssistant() {
    const tab = document.querySelector("#tab-creator-chat");
    if (tab && !tab.classList.contains("is-active")) tab.click();
  }

  function init() {
    buildNativeShell();
    openAssistant();
    window.addEventListener("ck:session", event => {
      if (event.detail && event.detail.session) openAssistant();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once:true });
  else init();
})();