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
    ScrollTrigger.config({ limitCallbacks: true });
  }

  // 1. Top reading-progress hairline (subtle Ice-Blue architectural indicator)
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

  // 2. Editorial above-the-fold hero choreography (safe progressive enhancement)
  var heroTargets = document.querySelectorAll(
    ".hero .eyebrow, .hero h1, .hero-lead, .hero-sub, .hero .btn-row, " +
    ".kp-hero .lang-bar, .kp-hero .kp-locale-panel:not([hidden]), .kp-hero .kp-spec-grid, .kp-hero .btn-row, " +
    ".page-banner .breadcrumb, .page-banner h1, .page-banner p"
  );
  if (heroTargets.length) {
    gsap.fromTo(
      heroTargets,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );
  }

  var heroRight = document.querySelectorAll(".opc-arch-card, .kp-stage");
  if (heroRight.length) {
    gsap.fromTo(
      heroRight,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        delay: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );
  }

  // 3. Subtle crystalline micro-float & specular light shift on the Ice-Stone emblem
  var emblemImg = document.querySelector(".opc-emblem img");
  if (emblemImg) {
    gsap.to(emblemImg, {
      y: -2.5,
      duration: 2.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }
  var emblemFrame = document.querySelector(".opc-emblem");
  if (emblemFrame) {
    gsap.to(emblemFrame, {
      boxShadow: "0 0 20px rgba(56, 232, 255, 0.22)",
      borderColor: "rgba(104, 244, 255, 0.5)",
      duration: 3.0,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }

  // 4. Architectural hairline & connector draw
  var connector = document.querySelector(".opc-connector");
  if (connector) {
    gsap.fromTo(
      connector,
      { scaleY: 0, transformOrigin: "top center" },
      { scaleY: 1, duration: 0.55, delay: 0.28, ease: "power2.out", clearProps: "transform" }
    );
  }

  // 5. Restrained ScrollTrigger section reveals (immediateRender: false guarantees opacity: 1 fallback)
  if (ScrollTrigger) {
    var revealSelectors = [
      ".identity-ribbon",
      ".manifesto-cell",
      ".platform-card",
      ".kamipulse-lab-card",
      ".services-band",
      ".ledger-wrap",
      ".kp-card",
      ".roster-card",
      ".splash-feature",
      ".doc-sidebar",
      ".doc-article",
      ".grid-3 .card",
    ];
    var revealEls = document.querySelectorAll(revealSelectors.join(", "));
    revealEls.forEach(function (el) {
      gsap.fromTo(
        el,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.58,
          ease: "power3.out",
          immediateRender: false,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            once: true,
            fastScrollEnd: true,
          },
        }
      );
    });

    var sectionHeaders = document.querySelectorAll(".section-header");
    sectionHeaders.forEach(function (hdr) {
      gsap.fromTo(
        hdr,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: "power3.out",
          immediateRender: false,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: hdr,
            start: "top 95%",
            once: true,
            fastScrollEnd: true,
          },
        }
      );
    });
  }

  // 6. Tactile cursor sheen on flagship platform panels (desktop fine pointer only)
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (finePointer) {
    var sheenPanels = document.querySelectorAll(".platform-card, .kamipulse-lab-card, .opc-arch-card");
    sheenPanels.forEach(function (panel) {
      panel.classList.add("has-sheen");
      panel.addEventListener("pointermove", function (e) {
        var rect = panel.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        panel.style.setProperty("--mx", x.toFixed(1) + "%");
        panel.style.setProperty("--my", y.toFixed(1) + "%");
      });
    });
  }
})();
