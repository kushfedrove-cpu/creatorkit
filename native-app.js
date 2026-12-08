(() => {
  "use strict";

  // Capacitor exposes this method only in the native Android/iOS runtime.
  // A normal browser visit to the website never receives the app-only layout.
  const capacitor = window.Capacitor;
  if (!capacitor || typeof capacitor.isNativePlatform !== "function" || !capacitor.isNativePlatform()) return;

  document.documentElement.classList.add("ck-native-app");
  document.body.classList.add("ck-native-app");

  function openAssistant() {
    const tab = document.querySelector("#tab-creator-chat");
    if (tab && !tab.classList.contains("is-active")) tab.click();
  }

  function init() {
    openAssistant();

    // After login, open the assistant automatically. The existing chat backend
    // continues to analyze the message and route it to the appropriate tool.
    window.addEventListener("ck:session", event => {
      if (event.detail && event.detail.session) openAssistant();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
