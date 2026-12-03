(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("cn_theme");
  const initial = saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.setAttribute("data-theme", initial);

  function syncThemeIcons() {
    const dark = root.getAttribute("data-theme") === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      const sun = btn.querySelector(".icon-sun");
      const moon = btn.querySelector(".icon-moon");
      if (sun) sun.style.display = dark ? "block" : "none";
      if (moon) moon.style.display = dark ? "none" : "block";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncThemeIcons();

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("cn_theme", next);
        syncThemeIcons();
      });
    });

    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const openDrawer = () => {
      if (!drawer || !backdrop) return;
      drawer.classList.add("open");
      backdrop.classList.add("open");
      document.body.style.overflow = "hidden";
    };
    const closeDrawer = () => {
      if (!drawer || !backdrop) return;
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
      document.body.style.overflow = "";
    };
    document.querySelectorAll("[data-drawer-open]").forEach((el) => el.addEventListener("click", openDrawer));
    document.querySelectorAll("[data-drawer-close]").forEach((el) => el.addEventListener("click", closeDrawer));
    if (backdrop) backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

    const pTabs = document.querySelectorAll(".p-tab");
    pTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-panel");
        pTabs.forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll(".p-panel").forEach((p) => {
          p.classList.toggle("active", p.id === target);
        });
      });
    });

    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(btn.getAttribute("data-copy") || "");
          const orig = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(() => { btn.textContent = orig; }, 1500);
        } catch (_) {}
      });
    });

    document.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (!item) return;
        const wasOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item.open").forEach((o) => o.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });

    const tocLinks = Array.from(document.querySelectorAll(".toc-links a"));
    if (tocLinks.length && "IntersectionObserver" in window) {
      const targets = tocLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              tocLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
            }
          });
        },
        { rootMargin: "-18% 0px -68% 0px" }
      );
      targets.forEach((el) => spy.observe(el));
    }
  });
})();
