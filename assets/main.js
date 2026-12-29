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

  /* ---------- scroll progress ---------- */

  var progressQueued = false;

  function updateProgress() {
    progressQueued = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    root.style.setProperty("--scroll-progress", ratio.toFixed(4));
  }

  function queueProgress() {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(updateProgress);
  }

  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress, { passive: true });
  window.addEventListener("load", queueProgress);
  updateProgress();

  /* ---------- pointer spotlight ----------
     Cards pick up a soft highlight that follows the cursor. Only on devices
     with a real pointer; touch screens never pay for the listener. */

  var spotSelector = ".card, .timeline-card, .mini-card, .skill-group, .hero-panel";
  /* Registered unconditionally: the handler below ignores any pointer that is
     not a mouse, so touch screens never pay for it and browsers that misreport
     hover support still get the effect. */
  if (document.addEventListener) {
    var spotEvent = null;
    var spotQueued = false;

    function paintSpot() {
      spotQueued = false;
      if (!spotEvent) return;
      var target = spotEvent.target;
      var el = target && target.closest ? target.closest(spotSelector) : null;
      if (!el) return;
      var rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", (spotEvent.clientX - rect.left).toFixed(0) + "px");
      el.style.setProperty("--my", (spotEvent.clientY - rect.top).toFixed(0) + "px");
    }

    document.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType !== "mouse") return;
        spotEvent = event;
        if (spotQueued) return;
        spotQueued = true;
        requestAnimationFrame(paintSpot);
      },
      { passive: true }
    );
  }

  /* ---------- copy email ---------- */

  var copyBtn = document.querySelector(".copy-btn");
  var copyStatus = document.getElementById("copy-status");

  function legacyCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(field);
    return ok;
  }

  if (copyBtn) {
    var copyReset = null;
    var copied = function () {
      copyBtn.classList.add("is-copied");
      copyBtn.textContent = "Copied";
      if (copyStatus) copyStatus.textContent = "Email address copied to clipboard";
      clearTimeout(copyReset);
      copyReset = setTimeout(function () {
        copyBtn.classList.remove("is-copied");
        copyBtn.textContent = "Copy";
        if (copyStatus) copyStatus.textContent = "";
      }, 2000);
    };

    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-copy") || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(copied, function () {
          if (legacyCopy(text)) copied();
        });
      } else if (legacyCopy(text)) {
        copied();
      }
    });
  }

  /* ---------- v2: hero aura follows the cursor ---------- */

  var heroEl = document.querySelector(".hero");
  if (heroEl && !reduceMotion) {
    var ax = 0;
    var ay = 0;
    var targetX = 0;
    var targetY = 0;
    var auraFrame = null;

    var auraTick = function () {
      ax += (targetX - ax) * 0.12;
      ay += (targetY - ay) * 0.12;
      heroEl.style.setProperty("--ax", ax.toFixed(1) + "px");
      heroEl.style.setProperty("--ay", ay.toFixed(1) + "px");
      if (Math.abs(targetX - ax) > 0.4 || Math.abs(targetY - ay) > 0.4) {
        auraFrame = requestAnimationFrame(auraTick);
      } else {
        auraFrame = null;
      }
    };

    document.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType !== "mouse") return;
        var rect = heroEl.getBoundingClientRect();
        if (event.clientY > rect.bottom || event.clientY < rect.top - 240) return;
        targetX = Math.max(-110, Math.min(110, ((event.clientX - (rect.left + rect.width / 2)) / rect.width) * 170));
        targetY = Math.max(-60, Math.min(60, ((event.clientY - (rect.top + rect.height / 2)) / rect.height) * 110));
        if (!auraFrame) auraFrame = requestAnimationFrame(auraTick);
      },
      { passive: true }
    );
  }

  /* ---------- v2: hero panel drifts against the scroll ---------- */

  var heroPanel = document.querySelector(".hero-panel");
  if (heroPanel && !reduceMotion) {
    var panelQueued = false;
    var paintPanel = function () {
      panelQueued = false;
      heroPanel.style.setProperty("--hero-shift", Math.min(64, window.scrollY * 0.07).toFixed(1) + "px");
    };
    window.addEventListener(
      "scroll",
      function () {
        if (panelQueued) return;
        panelQueued = true;
        requestAnimationFrame(paintPanel);
      },
      { passive: true }
    );
    paintPanel();
  }

  /* ---------- v2: sliding nav pill ---------- */

  var navEl = document.querySelector(".nav");
  var navPill = navEl ? navEl.querySelector(".nav-pill") : null;

  var movePill = function (link) {
    if (!navEl || !navPill || !link) return;
    var navRect = navEl.getBoundingClientRect();
    var linkRect = link.getBoundingClientRect();
    navPill.style.setProperty("--pill-w", linkRect.width + "px");
    navPill.style.setProperty("--pill-x", linkRect.left - navRect.left + "px");
    navEl.classList.add("is-pill-ready");
  };

  var refreshPill = function () {
    var active = navEl ? navEl.querySelector("a.is-active") : null;
    if (active) movePill(active);
  };

  /* A section is active once its top has passed the upper third of the
     viewport, so the top of the page has no active item and the pill hides
     instead of sticking to whichever section was last in view. */
  if (navEl && navPill && sections.length) {
    if (typeof spy !== "undefined" && spy && spy.disconnect) spy.disconnect();

    var spyQueued = false;
    var lastActiveId = null;

    var updateSpy = function () {
      spyQueued = false;
      var mark = window.innerHeight * 0.45;
      var currentId = "";
      sections.forEach(function (section) {
        if (section.el.getBoundingClientRect().top - mark <= 0) currentId = section.el.id;
      });
      /* Only touch the DOM when the section actually changes, so scrolling
         costs one rect read per frame and nothing else. */
      if (currentId === lastActiveId) return;
      lastActiveId = currentId;
      setActive(currentId);
      var link = currentId ? navEl.querySelector('a[href="#' + currentId + '"]') : null;
      if (link) movePill(link);
      else navEl.classList.remove("is-pill-ready");
    };

    var refreshNav = function () {
      lastActiveId = null;
      updateSpy();
    };

    window.addEventListener(
      "scroll",
      function () {
        if (spyQueued) return;
        spyQueued = true;
        requestAnimationFrame(updateSpy);
      },
      { passive: true }
    );
    window.addEventListener("resize", refreshNav, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshNav);
    refreshNav();
  } else if (navEl && navPill) {
    window.addEventListener("resize", refreshPill, { passive: true });
    refreshPill();
  }

  /* ---------- v2: stat numbers count up once in view ---------- */

  var counters = Array.prototype.slice.call(document.querySelectorAll(".stat-num[data-count]"));

  var runCounter = function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (!isFinite(target)) return;
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var started = null;
    var step = function (now) {
      if (started === null) started = now;
      var p = Math.min(1, (now - started) / 1100);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(step);
  };

  /* Hold the count until the page has finished loading, plus a beat. Starting
     straight away let the 1.1s run finish during the first paint, so a visitor
     arriving on a slow connection never saw it. The 3s cap keeps one slow asset
     from holding a visible counter back indefinitely. */
  var pageSettled = false;
  var settleQueue = [];
  var markSettled = function () {
    if (pageSettled) return;
    pageSettled = true;
    settleQueue.splice(0).forEach(function (fn) { fn(); });
  };
  var settleAfterLoad = function () { window.setTimeout(markSettled, 300); };
  if (document.readyState === "complete") settleAfterLoad();
  else window.addEventListener("load", settleAfterLoad, { once: true });
  window.setTimeout(markSettled, 3000);

  var whenSettled = function (fn) {
    if (pageSettled) fn();
    else settleQueue.push(fn);
  };

  /* Paint the start value with the page, so the count never snaps back from the
     final number before it runs. The markup keeps the real values for no-JS
     visitors and crawlers. */
  if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
    counters.forEach(function (el) {
      el.textContent = "0" + (el.getAttribute("data-suffix") || "");
    });
  }

  if (counters.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var countObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              countObserver.unobserve(entry.target);
              whenSettled(function () { runCounter(entry.target); });
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach(function (el) { countObserver.observe(el); });
    }
  }

  /* ---------- v2: buttons lean toward the cursor ---------- */

  if (!reduceMotion) {
    Array.prototype.slice.call(document.querySelectorAll(".hero-actions .btn")).forEach(function (el) {
      el.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse") return;
        var rect = el.getBoundingClientRect();
        var dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        var dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        el.style.transform =
          "translate3d(" + (dx * 3).toFixed(2) + "px, " + (dy * 2.5).toFixed(2) + "px, 0)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ---------- interactive field ----------
     Dots of the background grid near the cursor brighten, lean away from it
     and link up into a faint mesh. A tap on a touch screen sends one ripple
     through the grid. The canvas draws only while something is moving and
     sleeps otherwise, so an idle page costs nothing. */

  var fieldCanvas = document.querySelector(".field-canvas");
  var fieldCtx = fieldCanvas && fieldCanvas.getContext ? fieldCanvas.getContext("2d") : null;

  if (fieldCtx && !reduceMotion) {
    var DOT = 32;          /* matches the dot spacing of html::before */
    var RADIUS = 170;      /* reach of the cursor, px */
    var DRIFT_MS = 160000; /* matches the field-drift animation */
    var DRIFT_PX = 64;
    var dpr = 1;
    var vw = 0;
    var vh = 0;
    var rgb = [36, 71, 255];
    var px = -9999;
    var py = -9999;
    var tx = -9999;
    var ty = -9999;
    var energy = 0;
    var energyTarget = 0;
    var ripples = [];
    var fieldFrame = null;
    var driftAnim = null;

    var readAccent = function () {
      var raw = getComputedStyle(root).getPropertyValue("--accent").trim();
      var m = /^#([0-9a-f]{6})$/i.exec(raw);
      if (m) {
        var n = parseInt(m[1], 16);
        rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    };

    var sizeField = function () {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      vw = window.innerWidth;
      vh = window.innerHeight;
      fieldCanvas.width = Math.round(vw * dpr);
      fieldCanvas.height = Math.round(vh * dpr);
      fieldCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wakeField();
    };

    /* Follow the CSS drift so the lit dots sit exactly on the painted ones. */
    var driftOffset = function () {
      if (driftAnim === null && document.getAnimations) {
        driftAnim = document.getAnimations().filter(function (a) {
          return a.animationName === "field-drift";
        })[0] || false;
      }
      if (!driftAnim || driftAnim.currentTime === null) return 0;
      return -((driftAnim.currentTime % DRIFT_MS) / DRIFT_MS) * DRIFT_PX;
    };

    var drawField = function (now) {
      fieldFrame = null;
      px += (tx - px) * 0.22;
      py += (ty - py) * 0.22;
      energy += (energyTarget - energy) * 0.08;
      ripples = ripples.filter(function (r) { return now - r.t < 1100; });

      fieldCtx.clearRect(0, 0, vw, vh);

      var d = driftOffset();
      var ox = ((d % DOT) + DOT) % DOT;
      var oy = ox;
      var r = rgb[0] + "," + rgb[1] + "," + rgb[2];

      var sources = [];
      if (energy > 0.01) sources.push({ x: px, y: py, reach: RADIUS, power: energy });
      ripples.forEach(function (rp) {
        var p = (now - rp.t) / 1100;
        sources.push({ x: rp.x, y: rp.y, ring: p * 420, reach: 70, power: 1 - p });
      });

      sources.forEach(function (src) {
        var span = src.ring ? src.ring + src.reach : src.reach;
        var c0 = Math.floor((src.x - span - ox) / DOT);
        var c1 = Math.ceil((src.x + span - ox) / DOT);
        var r0 = Math.floor((src.y - span - oy) / DOT);
        var r1 = Math.ceil((src.y + span - oy) / DOT);
        var cols = c1 - c0 + 1;
        var pts = [];

        for (var row = r0; row <= r1; row++) {
          for (var col = c0; col <= c1; col++) {
            var gx = col * DOT + ox;
            var gy = row * DOT + oy;
            var dx = gx - src.x;
            var dy = gy - src.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var f = src.ring
              ? Math.max(0, 1 - Math.abs(dist - src.ring) / src.reach)
              : Math.max(0, 1 - dist / src.reach);
            f = f * f * src.power;
            var push = dist > 0.5 ? (src.ring ? 5 : 7) * f / dist : 0;
            pts.push({ x: gx + dx * push, y: gy + dy * push, f: f });
          }
        }

        fieldCtx.lineWidth = 1;
        for (var i = 0; i < pts.length; i++) {
          var a = pts[i];
          if (a.f < 0.02) continue;
          var right = (i + 1) % cols !== 0 ? pts[i + 1] : null;
          var down = pts[i + cols];
          [right, down].forEach(function (b) {
            if (!b || b.f < 0.02) return;
            fieldCtx.strokeStyle = "rgba(" + r + "," + (Math.min(a.f, b.f) * 0.32).toFixed(3) + ")";
            fieldCtx.beginPath();
            fieldCtx.moveTo(a.x, a.y);
            fieldCtx.lineTo(b.x, b.y);
            fieldCtx.stroke();
          });
        }
        for (var j = 0; j < pts.length; j++) {
          var q = pts[j];
          if (q.f < 0.02) continue;
          fieldCtx.fillStyle = "rgba(" + r + "," + (0.2 + q.f * 0.55).toFixed(3) + ")";
          fieldCtx.beginPath();
          fieldCtx.arc(q.x, q.y, 1 + q.f * 1.3, 0, 6.2832);
          fieldCtx.fill();
        }
      });

      var settling = Math.abs(energyTarget - energy) > 0.005 ||
        Math.abs(tx - px) > 0.3 || Math.abs(ty - py) > 0.3;
      if (settling || ripples.length || energy > 0.01) wakeField();
    };

    var wakeField = function () {
      if (fieldFrame === null && !document.hidden) fieldFrame = requestAnimationFrame(drawField);
    };

    var idleTimer = null;
    document.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType !== "mouse") return;
        if (px < -9000) { px = event.clientX; py = event.clientY; }
        tx = event.clientX;
        ty = event.clientY;
        energyTarget = 1;
        clearTimeout(idleTimer);
        /* Let the glow fade if the cursor rests, so a still page is still. */
        idleTimer = setTimeout(function () { energyTarget = 0; wakeField(); }, 2200);
        wakeField();
      },
      { passive: true }
    );
    document.documentElement.addEventListener("pointerleave", function () {
      energyTarget = 0;
      wakeField();
    });
    document.addEventListener(
      "pointerdown",
      function (event) {
        if (event.pointerType === "mouse") return;
        ripples.push({ x: event.clientX, y: event.clientY, t: performance.now() });
        if (ripples.length > 3) ripples.shift();
        wakeField();
      },
      { passive: true }
    );

    window.addEventListener("resize", sizeField, { passive: true });
    document.addEventListener("visibilitychange", wakeField);
    new MutationObserver(readAccent).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readAccent);

    readAccent();
    sizeField();
  }

  /* ---------- year ---------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
