/* ==========================================================================
   THE LAST FAMINE — shared script
   Vanilla JS only. No dependencies. Safe on file:// and over http.
   Features: mobile nav, scroll reveal, count-up, pillar accordion,
   share links, copy-link. Reveal/count-up use a scroll + rAF position check
   (works reliably in every browser; no IntersectionObserver dependency).
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Mobile navigation ------------------------------------------------ */
  function initNav() {
    var toggle = document.querySelector(".nav__toggle");
    var list = document.getElementById("primary-nav");
    if (!toggle || !list) return;

    function close() {
      list.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    function open() {
      list.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    }

    toggle.addEventListener("click", function () {
      if (toggle.getAttribute("aria-expanded") === "true") { close(); } else { open(); }
    });

    list.addEventListener("click", function (e) {
      if (e.target.closest("a")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) close();
    });
  }

  /* ---- Shared "in view" watcher ---------------------------------------- *
   * Calls cb(el) once, when an element scrolls into the lower ~90% of the
   * viewport. Uses scroll + resize + rAF instead of IntersectionObserver so
   * it fires reliably everywhere (including headless renderers). Listeners
   * detach once every watched element has fired.
   */
  var watchers = [];
  var watcherBound = false;

  function runCheck() {
    // If the viewport height is unknown (0), reveal eagerly rather than never.
    var vh = window.innerHeight || document.documentElement.clientHeight || 100000;
    var anyLeft = false;
    for (var i = 0; i < watchers.length; i++) {
      var w = watchers[i];
      if (w.done) continue;
      var r = w.el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) {
        w.done = true;
        w.cb(w.el);
      } else {
        anyLeft = true;
      }
    }
    if (!anyLeft && watcherBound) {
      window.removeEventListener("scroll", runCheck);
      window.removeEventListener("resize", runCheck);
      watcherBound = false;
    }
  }

  function watchInView(el, cb) {
    watchers.push({ el: el, cb: cb, done: false });
    if (!watcherBound) {
      watcherBound = true;
      window.addEventListener("scroll", runCheck, { passive: true });
      window.addEventListener("resize", runCheck);
    }
    runCheck(); // synchronous initial check — reveals above-fold without waiting on a frame
  }

  /* ---- Scroll reveal ---------------------------------------------------- *
   * Fades + lifts [data-reveal] elements in as they enter view. Signals the
   * head-script failsafe via window.__revealReady so it won't force-reveal.
   */
  function initReveal() {
    window.__revealReady = true;
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;

    if (reduceMotion) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add("is-visible"); });
      return;
    }
    Array.prototype.forEach.call(els, function (el) {
      watchInView(el, function (e) { e.classList.add("is-visible"); });
    });
  }

  /* ---- Count-up animation on stats -------------------------------------- *
   * The element's visible text is already the final value (works with no JS
   * and under reduced motion); JS animates from 0 up to it when it scrolls in.
   */
  function formatNumber(value, decimals) {
    return value.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-countup"));
    if (isNaN(target)) return;
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1100;
    var start = null;
    var finalText = prefix + formatNumber(target, decimals) + suffix;
    // Failsafe: land on the final value even if rAF is throttled or suspended.
    var fallback = window.setTimeout(function () { el.textContent = finalText; }, duration + 500);

    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      el.textContent = prefix + formatNumber(target * eased, decimals) + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(frame);
      } else {
        window.clearTimeout(fallback);
        el.textContent = finalText;
      }
    }
    window.requestAnimationFrame(frame);
  }

  function initCountUp() {
    var nums = document.querySelectorAll("[data-countup]");
    if (!nums.length) return;
    if (reduceMotion) return; // leave the final text as-is

    Array.prototype.forEach.call(nums, function (el) {
      var prefix = el.getAttribute("data-prefix") || "";
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      el.textContent = prefix + formatNumber(0, decimals) + suffix;
      watchInView(el, animateCount);
    });
  }

  /* ---- Pillar accordion (The Plan) -------------------------------------- *
   * Disclosure pattern with a reliable JS height animation (0 <-> content <->
   * auto). Multiple panels may be open. If the URL points at a pillar (e.g.
   * arriving from a Home teaser), open it.
   */
  function setPillar(btn, expand) {
    btn.setAttribute("aria-expanded", expand ? "true" : "false");
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    panel.setAttribute("aria-hidden", expand ? "false" : "true");

    if (reduceMotion) {
      panel.style.height = expand ? "auto" : "0px";
      return;
    }

    if (expand) {
      panel.style.height = panel.scrollHeight + "px";
      var settled = false;
      var settle = function () {
        if (settled) return;
        settled = true;
        panel.removeEventListener("transitionend", onOpenEnd);
        panel.style.height = "auto"; // let it adapt to content/resize
      };
      var onOpenEnd = function (e) { if (!e || e.propertyName === "height") settle(); };
      panel.addEventListener("transitionend", onOpenEnd);
      window.setTimeout(settle, 700); // failsafe if transitionend doesn't fire
    } else {
      panel.style.height = panel.scrollHeight + "px"; // fix current height
      panel.offsetHeight; // force reflow so the next change animates
      panel.style.height = "0px";
    }
  }

  function initAccordion() {
    var triggers = document.querySelectorAll(".pillar__trigger");
    if (!triggers.length) return;

    Array.prototype.forEach.call(triggers, function (btn) {
      btn.addEventListener("click", function () {
        setPillar(btn, btn.getAttribute("aria-expanded") !== "true");
      });
    });

    function openFromHash() {
      if (!location.hash) return;
      var target;
      try { target = document.querySelector(location.hash); } catch (e) { return; }
      if (!target) return;
      var btn = target.querySelector(".pillar__trigger");
      if (btn && btn.getAttribute("aria-expanded") !== "true") setPillar(btn, true);
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
  }

  /* ---- Share links ------------------------------------------------------ */
  function getShareUrl() {
    var canonical = document.querySelector('link[rel="canonical"]');
    return canonical ? canonical.href : window.location.href;
  }
  function getShareText() {
    var el = document.querySelector('meta[property="og:title"]');
    return el ? el.getAttribute("content") : document.title;
  }

  function initShare() {
    var btns = document.querySelectorAll("[data-share]");
    if (!btns.length) return;

    Array.prototype.forEach.call(btns, function (btn) {
      btn.addEventListener("click", function (e) {
        var type = btn.getAttribute("data-share");
        var url = getShareUrl();
        var text = getShareText();
        var enc = encodeURIComponent;
        var shareHref = null;

        if (type === "twitter") {
          shareHref = "https://twitter.com/intent/tweet?text=" + enc(text) + "&url=" + enc(url);
        } else if (type === "linkedin") {
          shareHref = "https://www.linkedin.com/sharing/share-offsite/?url=" + enc(url);
        } else if (type === "facebook") {
          shareHref = "https://www.facebook.com/sharer/sharer.php?u=" + enc(url);
        } else if (type === "email") {
          shareHref = "mailto:?subject=" + enc(text) + "&body=" + enc(text + "\n\n" + url);
        } else if (type === "copy") {
          e.preventDefault();
          copyLink(btn, url);
          return;
        }

        if (shareHref) {
          e.preventDefault();
          if (type === "email") {
            window.location.href = shareHref;
          } else {
            window.open(shareHref, "_blank", "noopener,noreferrer,width=600,height=520");
          }
        }
      });
    });
  }

  function showCopied(btn) {
    var feedback = btn.parentNode.querySelector(".copy-feedback");
    if (feedback) {
      feedback.classList.add("is-visible");
      window.setTimeout(function () { feedback.classList.remove("is-visible"); }, 2000);
    }
  }

  function copyLink(btn, url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showCopied(btn);
      }).catch(function () { fallbackCopy(url, btn); });
    } else {
      fallbackCopy(url, btn);
    }
  }

  function fallbackCopy(url, btn) {
    var ta = document.createElement("textarea");
    ta.value = url;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showCopied(btn); } catch (err) {}
    document.body.removeChild(ta);
  }

  /* ---- Footer year ------------------------------------------------------ */
  function initYear() {
    var el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---- Boot ------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initReveal();
    initCountUp();
    initAccordion();
    initShare();
    initYear();
  });
})();
