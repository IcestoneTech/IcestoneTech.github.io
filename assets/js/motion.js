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

  // Subtle vertical settle on above-the-fold hero & stage (never hides at opacity: 0)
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

  // Dignified one-shot entrance motion for below-the-fold modules (always settles to opacity: 1)
  if (ScrollTrigger) {
    var animateOnce = function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.98) {
        el.style.opacity = "";
        return;
      }
      var fired = false;
      var runReveal = function () {
        if (fired) return;
        fired = true;
        gsap.fromTo(
          el,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.32,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      };
      ScrollTrigger.create({
        trigger: el,
        start: "top 98%",
        once: true,
        onEnter: runReveal,
        onEnterBack: runReveal,
        onLeave: runReveal,
      });
    };

    var revealSelectors = [
      ".offering-tier",
      ".vibe-aws-band",
      ".flow-steps",
      ".comparison-wrap",
      ".product-spread",
      ".pillar-item",
      ".side-venture-inner",
      ".kp-card",
      ".roster-card",
      ".splash-feature",
      ".grid-3 .card",
    ];
    document.querySelectorAll(revealSelectors.join(", ")).forEach(animateOnce);
  }
})();
