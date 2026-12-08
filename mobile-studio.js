(() => {
  "use strict";
  function initMobileStudio() {
    const studio = document.querySelector("#studio");
    const topbar = studio?.querySelector(".studio-topbar");
    const sidebar = studio?.querySelector(".studio-sidebar");
    if (!studio || !topbar || !sidebar || topbar.querySelector(".ck-mobile-tools-toggle")) return;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "ck-mobile-tools-toggle";
    toggle.setAttribute("aria-label", "Open all CreatorKit tools");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-menu"></use></svg><span>Tools</span>';
    topbar.prepend(toggle);
    const close = () => {
      document.body.classList.remove("ck-mobile-tools-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open all CreatorKit tools");
    };
    const open = () => {
      document.body.classList.add("ck-mobile-tools-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close tools menu");
    };
    toggle.addEventListener("click", () => {
      document.body.classList.contains("ck-mobile-tools-open") ? close() : open();
    });
    sidebar.addEventListener("click", event => {
      if (event.target.closest(".tool-tab")) close();
    });
    document.addEventListener("click", event => {
      if (document.body.classList.contains("ck-mobile-tools-open") &&
          !sidebar.contains(event.target) && !toggle.contains(event.target)) close();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") close();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) close();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMobileStudio, { once: true });
  else initMobileStudio();
})();