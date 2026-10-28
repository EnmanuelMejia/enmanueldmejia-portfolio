/* Enmanuel D. Mejia — portfolio app (2026 reimagine) */
(function () {
  "use strict";

  /* footer year */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* topbar scroll state */
  var bar = document.getElementById("topbar");
  function onScroll() {
    if (bar) bar.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* smooth anchor scroll */
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      history.replaceState(null, "", id);
    });
  });

  /* reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Card video — muted autoplay previews.
     Plays muted when scrolled into view, pauses when out. Tap unmutes.
     prefers-reduced-motion => poster + tap-to-play only. */
  function loadVideo(card) {
    var v = card.querySelector("video[data-src]");
    if (!v || v.src) return;
    v.querySelectorAll("source[data-src]").forEach(function (s) {
      s.src = s.getAttribute("data-src");
      s.removeAttribute("data-src");
    });
    v.removeAttribute("data-src");
    v.load();
  }
  document.querySelectorAll(".card-video").forEach(function (card) {
    var btn = card.querySelector(".video-play-btn");
    var v = card.querySelector("video");
    if (!v) return;
    if (reduced) {
      if (btn) btn.addEventListener("click", function () {
        loadVideo(card);
        card.classList.add("playing");
        v.play().catch(function () {});
      });
      return;
    }
    v.removeAttribute("controls");
    function unmute() {
      loadVideo(card);
      card.classList.add("playing");
      v.muted = false;
      v.setAttribute("controls", "");
      v.play().catch(function () {});
    }
    if (btn) btn.addEventListener("click", unmute);
    v.addEventListener("click", function () { if (v.muted) unmute(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            loadVideo(card);
            if (v.muted && v.paused) v.play().catch(function () {});
          } else {
            v.pause();
          }
        });
      }, { rootMargin: "200px" }).observe(card);
    } else {
      loadVideo(card);
    }
  });
  /* Civilization stages \u2014 the stage itself carries a real animated film of the
     civilization (autoplay muted loop, JPG poster + still fallback). Click opens
     the full interactive 3D civilization in a new tab. No iframe swap: the
     previous auto-load-iframe chain left blank stages on mobile. */
  document.querySelectorAll(".civ-stage[data-src]").forEach(function (stage) {
    var v = stage.querySelector("video");
    if (reduced && v) { v.removeAttribute("autoplay"); v.pause(); }
    function open() { window.open(stage.getAttribute("data-src"), "_blank", "noopener"); }
    stage.addEventListener("click", open);
    stage.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });

  /* ===== PFX — EXTREME motion layer (2026-10-13, additive) ===== */
  if (!reduced) {
    /* Staggered reveal cascade: siblings in the same parent step in sequence. */
    document.querySelectorAll(".section, .grid, .stack-grid, .eco-grid").forEach(function (parent) {
      var kids = parent.querySelectorAll(":scope .reveal");
      kids.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i * 70, 560) + "ms";
      });
    });

    /* Pointer-tracked card glow — fine pointers only, rAF-throttled. */
    if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      var glowCards = document.querySelectorAll(".work-card, .stack-card, .eco-card, .civ-card");
      glowCards.forEach(function (card) {
        var raf = 0;
        card.addEventListener("pointermove", function (e) {
          if (raf) return;
          raf = requestAnimationFrame(function () {
            raf = 0;
            var r = card.getBoundingClientRect();
            card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
            card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
          });
        });
      });
    }

    /* Timeline progress rail — fills as the timeline scrolls through view. */
    var tl = document.querySelector(".timeline");
    if (tl) {
      var rail = document.createElement("span");
      rail.className = "tl-progress";
      rail.setAttribute("aria-hidden", "true");
      tl.appendChild(rail);
      var tlTick = function () {
        var r = tl.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var p = (vh * 0.75 - r.top) / Math.max(1, r.height);
        rail.style.transform = "scaleY(" + Math.max(0, Math.min(1, p)) + ")";
      };
      window.addEventListener("scroll", tlTick, { passive: true });
      window.addEventListener("resize", tlTick);
      tlTick();
    }
  }
})();
