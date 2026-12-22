/* ==========================================================================
   LOFT — vanilla JS only (zero libraries). Each feature is one guard-claused init.
   ========================================================================== */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: condense on scroll ---------- */
  function initHeader() {
    var header = document.getElementById("siteHeader");
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 32);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  function initMobileNav() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("mainNav");
    var backdrop = document.getElementById("navBackdrop");
    if (!toggle || !nav) return;

    var open = function () {
      nav.classList.add("is-open");
      if (backdrop) backdrop.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
    };
    var close = function () {
      nav.classList.remove("is-open");
      if (backdrop) backdrop.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };
    var toggleFn = function () {
      if (nav.classList.contains("is-open")) { close(); } else { open(); }
    };

    toggle.addEventListener("click", toggleFn);
    if (backdrop) backdrop.addEventListener("click", close);

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        close();
        toggle.focus();
      }
    });

    // Reset when resizing back to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) close();
    });
  }

  /* ---------- Project filter ---------- */
  function initFilter() {
    var buttons = document.querySelectorAll(".filter-btn");
    var grid = document.getElementById("projGrid");
    var empty = document.getElementById("projEmpty");
    if (!buttons.length || !grid) return;

    var items = grid.querySelectorAll(".proj");

    var apply = function (filter) {
      var shown = 0;
      items.forEach(function (item) {
        var match = filter === "all" || item.getAttribute("data-type") === filter;
        item.classList.toggle("is-hidden", !match);
        if (match) shown++;
      });
      if (empty) empty.classList.toggle("is-shown", shown === 0);
    };

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        apply(btn.getAttribute("data-filter"));
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Scrollspy: highlight active nav link ---------- */
  function initScrollSpy() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll('.main-nav a[href^="#"]')
    ).filter(function (a) { return !a.classList.contains("nav-cta"); });
    if (!links.length || !("IntersectionObserver" in window)) return;

    var map = {};
    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var sec = document.getElementById(id);
      if (sec) { map[id] = link; sections.push(sec); }
    });
    if (!sections.length) return;

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("is-active"); });
          var active = map[entry.target.id];
          if (active) active.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (sec) { spy.observe(sec); });
  }

  /* ---------- Contact form (client-side only) ---------- */
  function initForm() {
    var form = document.getElementById("contactForm");
    var ok = document.getElementById("formOk");
    if (!form) return;

    var setError = function (field, isError) {
      var wrap = field.closest(".field");
      if (wrap) wrap.classList.toggle("err", isError);
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      var name = form.querySelector("#cf-name");
      var email = form.querySelector("#cf-email");
      var msg = form.querySelector("#cf-msg");

      [name, msg].forEach(function (f) {
        if (!f) return;
        var bad = f.value.trim() === "";
        setError(f, bad);
        if (bad) valid = false;
      });

      if (email) {
        var emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
        setError(email, emailBad);
        if (emailBad) valid = false;
      }

      if (!valid) {
        var firstErr = form.querySelector(".field.err input, .field.err textarea");
        if (firstErr) firstErr.focus();
        return;
      }

      form.reset();
      if (ok) {
        ok.classList.add("is-shown");
        ok.focus && ok.focus();
      }
    });

    // Clear error state as the user types
    form.querySelectorAll("input, textarea, select").forEach(function (f) {
      f.addEventListener("input", function () { setError(f, false); });
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initHeader();
    initMobileNav();
    initFilter();
    initReveal();
    initScrollSpy();
    initForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
