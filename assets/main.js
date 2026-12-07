/* Ahmed Dekinesh — portfolio behaviour
   Theme toggle, scroll spy, header state, reveal on scroll. No dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "ad-theme";

  /* ---------- theme ---------- */

  var stored = null;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) { /* storage blocked */ }
  if (stored === "light" || stored === "dark") {
    root.setAttribute("data-theme", stored);
  } else {
    root.setAttribute("data-theme", "auto");
  }

  var toggle = document.querySelector(".theme-toggle");

  function currentIsDark() {
    var theme = root.getAttribute("data-theme");
    if (theme === "dark") return true;
    if (theme === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function syncToggleLabel() {
    if (!toggle) return;
    toggle.setAttribute("aria-label", currentIsDark() ? "Switch to light theme" : "Switch to dark theme");
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = currentIsDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* ignore */ }
      syncToggleLabel();
    });
    syncToggleLabel();
  }

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncToggleLabel);

  /* ---------- header state ---------- */

  var header = document.querySelector(".site-header");

  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- scroll spy ---------- */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      return el ? { link: link, el: el } : null;
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    sections.forEach(function (s) { spy.observe(s.el); });
  }

  /* ---------- reveal on scroll ---------- */

  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 45 + "ms";
      io.observe(el);
    });
  }

  /* ---------- watchdog ----------
     If nothing has been revealed shortly after load the observer is not firing
     in this environment (some headless browsers, unusual embeds), so show
     everything rather than leave the page blank. */
  setTimeout(function () {
    if (!document.querySelector(".reveal.is-in")) {
      root.classList.add("reveal-off");
    }
  }, 1200);

  /* ---------- year ---------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
