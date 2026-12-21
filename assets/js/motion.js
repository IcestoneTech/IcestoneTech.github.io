(function () {
  "use strict";

  if (typeof window === "undefined") return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  if (typeof window.gsap === "undefined") return;

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // 1. Subtle top reading-progress hairline
  var progressBar = document.createElement("div");
  progressBar.className = "scroll-progress-bar";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progressBar);

  if (ScrollTrigger) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.15,
      },
    });
  }

  // 2. Whisper-quiet above-the-fold editorial hero reveal
  var heroTargets = document.querySelectorAll(
    ".editorial-hero .editorial-eyebrow, .editorial-hero h1, .editorial-hero .editorial-mission, .editorial-hero .editorial-sub, " +
    ".kp-hero .lang-bar, .kp-hero .kp-locale-panel:not([hidden]), .kp-hero .kp-spec-grid, .kp-hero .btn-row, " +
    ".page-banner .breadcrumb, .page-banner h1, .page-banner p"
  );
  if (heroTargets.length) {
    gsap.fromTo(
      heroTargets,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform,opacity",
      }
    );
  }

  var kpStage = document.querySelector(".kp-stage");
  if (kpStage) {
    gsap.fromTo(
      kpStage,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        delay: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
      }
    );
  }

  // 3. Hairline divider draw + restrained vertical ScrollTrigger reveals
  // Using ScrollTrigger.create({ once: true }) ensures sections never revert to opacity: 0 on scroll-back.
  if (ScrollTrigger) {
    var animateOnce = function (el, fromVars, toVars) {
      var rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.96) {
        gsap.fromTo(el, fromVars, toVars);
        return;
      }
      var fired = false;
      ScrollTrigger.create({
        trigger: el,
        start: "top 95%",
        once: true,
        onEnter: function () {
          if (fired) return;
          fired = true;
          gsap.fromTo(el, fromVars, toVars);
        },
        onEnterBack: function () {
          if (fired) return;
          fired = true;
          gsap.fromTo(el, fromVars, toVars);
        },
      });
    };

    document.querySelectorAll(".section-rule").forEach(function (rule) {
      animateOnce(
        rule,
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.6, ease: "power2.out", clearProps: "transform" }
      );
    });

    var revealSelectors = [
      ".editorial-band-head",
      ".platform-row",
      ".services-editorial-intro",
      ".service-row",
      ".labs-strip",
      ".kp-card",
      ".roster-card",
      ".splash-feature",
      ".doc-sidebar",
      ".doc-article",
      ".grid-3 .card",
    ];
    document.querySelectorAll(revealSelectors.join(", ")).forEach(function (el) {
      animateOnce(
        el,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "transform,opacity" }
      );
    });
  }
})();
