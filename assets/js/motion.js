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

  // 2. Subtle vertical motion on hero & visual stage (never hides hero or legal text at opacity: 0)
  var heroTargets = document.querySelectorAll(
    ".hero-narrative, .hero-index-wrap, .kp-stage"
  );
  if (heroTargets.length) {
    gsap.fromTo(
      heroTargets,
      { y: 8 },
      {
        y: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform",
      }
    );
  }

  // 3. Restrained ScrollTrigger reveals for below-the-fold architectural modules
  // Using ScrollTrigger.create({ once: true }) ensures sections never revert to opacity: 0 on scroll-back.
  if (ScrollTrigger) {
    var animateOnce = function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.96) {
        return;
      }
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
            duration: 0.45,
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
      });
    };

    var revealSelectors = [
      ".appliance-card",
      ".onboarding-track-card",
      ".vpc-diagram-frame",
      ".comparison-wrap",
      ".trajectory-band",
      ".chapter-visuals",
      ".service-pillar",
      ".corporate-mission-card",
      ".capsule-media-pair",
      ".kp-card",
      ".roster-card",
      ".splash-feature",
      ".grid-3 .card",
    ];
    document.querySelectorAll(revealSelectors.join(", ")).forEach(animateOnce);
  }
})();
