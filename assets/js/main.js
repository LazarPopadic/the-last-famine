/* ==========================================================================
   THE LAST FAMINE — shared script
   Vanilla JS only. No dependencies. Safe on file:// and over http.
   Features: mobile nav toggle, count-up stats, share links, copy-link.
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
      if (toggle.getAttribute("aria-expanded") === "true") {
        close();
      } else {
        open();
      }
    });

    // Close when a link is tapped or on Escape, or when widening past mobile.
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

  /* ---- Count-up animation on stats -------------------------------------- *
   * Markup: <span class="stat__number" data-countup="700" data-suffix="M+"
   *               data-prefix="" data-decimals="0">700M+</span>
   * The element's visible text is the final value (works without JS / when
   * reduced motion is on); JS only animates from 0 up to it.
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

    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      // easeOutCubic
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = target * eased;
      el.textContent = prefix + formatNumber(current, decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = prefix + formatNumber(target, decimals) + suffix;
      }
    }
    requestAnimationFrame(frame);
  }

  function initCountUp() {
    var nums = document.querySelectorAll("[data-countup]");
    if (!nums.length) return;

    // Reduced motion or no IntersectionObserver: leave the final text as-is.
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    nums.forEach(function (el) {
      var prefix = el.getAttribute("data-prefix") || "";
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      el.textContent = prefix + formatNumber(0, decimals) + suffix;
      observer.observe(el);
    });
  }

  /* ---- Share links ------------------------------------------------------ *
   * Buttons carry data-share="twitter|linkedin|facebook|email|copy".
   * URL + text are read from the page (canonical link + og:title) so the
   * markup stays identical across pages.
   */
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

    btns.forEach(function (btn) {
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
      window.setTimeout(function () {
        feedback.classList.remove("is-visible");
      }, 2000);
    }
  }

  function copyLink(btn, url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showCopied(btn);
      }).catch(function () {
        fallbackCopy(url, btn);
      });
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
    initCountUp();
    initShare();
    initYear();
  });
})();
