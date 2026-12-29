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

  // Above-the-fold Hero choreography (never sets initial opacity: 0 on hero narrative)
  var heroTargets = document.querySelectorAll(
    ".hero-narrative, .hero-showcase-wrap, .kp-stage"
  );
  if (heroTargets.length) {
    gsap.fromTo(
      heroTargets,
      { y: 8 },
      {
        y: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
      }
    );
  }

  var vpcRows = document.querySelectorAll(".vpc-showcase .vpc-row");
  if (vpcRows.length) {
    gsap.fromTo(
      vpcRows,
      { y: 6 },
      {
        y: 0,
        duration: 0.36,
        stagger: 0.07,
        delay: 0.12,
        ease: "power2.out",
        clearProps: "transform",
      }
    );
  }

  var statusChips = document.querySelectorAll(".vpc-showcase .status-chip");
  if (statusChips.length) {
    gsap.fromTo(
      statusChips,
      { scale: 0.95, boxShadow: "0 0 0 3px rgba(12, 94, 138, 0.12)" },
      {
        scale: 1,
        boxShadow: "0 0 0 0 rgba(12, 94, 138, 0)",
        duration: 0.42,
        stagger: 0.06,
        delay: 0.18,
        ease: "power2.out",
        clearProps: "transform,boxShadow",
      }
    );
  }

  if (!ScrollTrigger) return;

  var isInInitialViewport = function (el) {
    var rect = el.getBoundingClientRect();
    return rect.top <= window.innerHeight * 0.95;
  };

  // Below-the-fold group staggers (skip items already inside initial viewport)
  var groupSpecs = [
    { parent: ".offerings-grid", children: ":scope > .offering-tier" },
    { parent: ".v15-grid", children: ":scope > .v15-card" },
    { parent: ".flow-steps", children: ":scope > *" },
    { parent: ".pillars-grid", children: ":scope > .pillar-item" },
    { parent: ".faq-list", children: ":scope > .faq-item" },
  ];

  groupSpecs.forEach(function (spec) {
    document.querySelectorAll(spec.parent).forEach(function (container) {
      if (isInInitialViewport(container)) return;
      var items = Array.prototype.slice
        .call(container.querySelectorAll(spec.children))
        .filter(function (child) {
          return !isInInitialViewport(child);
        });
      if (!items.length) return;

      var fired = false;
      var runGroup = function () {
        if (fired) return;
        fired = true;
        gsap.fromTo(
          items,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.38,
            stagger: 0.07,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      };

      ScrollTrigger.create({
        trigger: container,
        start: "top 95%",
        once: true,
        onEnter: runGroup,
        onEnterBack: runGroup,
        onLeave: runGroup,
      });
    });
  });

  // Individual one-shot below-the-fold settles
  var singleSelectors = [
    ".vibe-aws-band",
    ".pilot-teaser-card",
    ".comparison-wrap",
    ".product-spread",
    ".side-venture-inner",
    ".kp-card",
    ".roster-card",
    ".splash-feature",
    ".grid-3 .card",
  ];

  document.querySelectorAll(singleSelectors.join(", ")).forEach(function (el) {
    if (isInInitialViewport(el)) return;
    var fired = false;
    var runReveal = function () {
      if (fired) return;
      fired = true;
      gsap.fromTo(
        el,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.38,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    };

    ScrollTrigger.create({
      trigger: el,
      start: "top 95%",
      once: true,
      onEnter: runReveal,
      onEnterBack: runReveal,
      onLeave: runReveal,
    });
  });
})();
