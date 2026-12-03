(function () {
  // 1. Theme Toggle (persisted in localStorage, defaults to OS preference)
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("cloudnest_theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", initialTheme);

  function syncThemeIcons() {
    const isDark = root.getAttribute("data-theme") === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      const sun = btn.querySelector(".icon-sun");
      const moon = btn.querySelector(".icon-moon");
      if (sun) sun.style.display = isDark ? "block" : "none";
      if (moon) moon.style.display = isDark ? "none" : "block";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncThemeIcons();

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("cloudnest_theme", next);
        syncThemeIcons();
      });
    });

    // 2. Slide-out Mobile Sidebar Drawer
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
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });

    // 3. Staggered Scroll-Reveal Animations
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && reveals.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = entry.target.getAttribute("data-delay") || "0";
              entry.target.style.transitionDelay = delay + "ms";
              entry.target.classList.add("visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }

    // 4. Interactive Live Storage Pool Simulator
    const poolBar = document.getElementById("pool-bar");
    const poolTotalEl = document.getElementById("pool-total-gb");
    const poolCountEl = document.getElementById("pool-count");
    const chips = Array.from(document.querySelectorAll(".p-chip"));

    function renderPool() {
      if (!poolBar || !poolTotalEl || !chips.length) return;
      const active = chips.filter((c) => c.classList.contains("active"));
      const total = active.reduce((sum, c) => sum + Number(c.dataset.gb || 0), 0);
      poolTotalEl.textContent = total + " GB";
      if (poolCountEl) {
        poolCountEl.textContent =
          active.length === 0
            ? "Select providers to simulate your pool"
            : active.length + " connected cloud" + (active.length > 1 ? "s" : "") + " · 1 unified archive";
      }
      poolBar.innerHTML = "";
      if (total > 0) {
        active.forEach((c) => {
          const seg = document.createElement("div");
          seg.className = "pool-seg";
          seg.style.width = ((Number(c.dataset.gb) / total) * 100).toFixed(2) + "%";
          seg.style.background = c.dataset.color || "#2563EB";
          seg.title = c.dataset.name + " (" + c.dataset.gb + " GB)";
          poolBar.appendChild(seg);
        });
      }
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chip.classList.toggle("active");
        renderPool();
      });
    });
    renderPool();

    // 5. Platform Switcher Tabs (Android APK vs Self-Hosted Docker/Web)
    const tabBtns = document.querySelectorAll(".tab-btn");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".tab-panel").forEach((p) => {
          p.classList.toggle("active", p.id === target);
        });
      });
    });

    // 6. Copy to Clipboard Buttons
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy") || "";
        try {
          await navigator.clipboard.writeText(text);
          const prev = btn.textContent;
          btn.textContent = "Copied!";
          setTimeout(() => {
            btn.textContent = prev;
          }, 1600);
        } catch (_) {}
      });
    });

    // 7. Smooth FAQ Accordion
    document.querySelectorAll(".faq-q").forEach((q) => {
      q.addEventListener("click", () => {
        const item = q.closest(".faq-item");
        if (!item) return;
        const wasOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item.open").forEach((o) => o.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });

    // 8. Sticky TOC Scroll-Spy for Privacy & Terms pages
    const tocLinks = Array.from(document.querySelectorAll(".toc-links a"));
    if (tocLinks.length && "IntersectionObserver" in window) {
      const sections = tocLinks
        .map((a) => document.querySelector(a.getAttribute("href")))
        .filter(Boolean);
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              tocLinks.forEach((a) => {
                a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
              });
            }
          });
        },
        { rootMargin: "-20% 0px -65% 0px" }
      );
      sections.forEach((s) => spy.observe(s));
    }
  });
})();
