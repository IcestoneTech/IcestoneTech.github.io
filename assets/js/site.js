(function () {
  "use strict";

  // Progressive mobile navigation drawer toggle
  var toggle = document.querySelector("[data-nav-toggle]");
  var drawer = document.querySelector("[data-mobile-drawer]");
  var setMobileNavOpen = function () {};
  if (toggle && drawer) {
    setMobileNavOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.hidden = !open;
      drawer.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      setMobileNavOpen(!expanded);
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileNavOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setMobileNavOpen(false);
        toggle.focus();
      }
    });
  }

  // Zero-Cookie Architecture & Pilot Brief Inquiry Drawer
  var inquiryDrawer = document.getElementById("inquiry-drawer");
  var inquiryBackdrop = document.getElementById("inquiry-backdrop");
  if (inquiryDrawer && inquiryBackdrop) {
    var inquiryCloseBtn = document.getElementById("inquiry-close-btn");
    var inquiryForm = document.getElementById("inquiry-form");
    var inquiryEmail = document.getElementById("inquiry-email");
    var inquiryOrg = document.getElementById("inquiry-org");
    var inquiryTeamSize = document.getElementById("inquiry-team-size");
    var inquiryTrack = document.getElementById("inquiry-track");
    var inquiryNotes = document.getElementById("inquiry-notes");
    var inquiryHp = document.getElementById("inquiry-website-hp");
    var inquiryAlert = document.getElementById("inquiry-alert");
    var inquiryResult = document.getElementById("inquiry-result");
    var inquiryMailtoLink = document.getElementById("inquiry-mailto-link");
    var inquiryCopyBtn = document.getElementById("inquiry-copy-btn");
    var inquiryPreviewText = document.getElementById("inquiry-preview-text");

    var INQUIRY_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var MIN_DWELL_MS = 1200;
    var openedAt = 0;
    var lastFocusedInquiryTrigger = null;
    var savedInquiryLandmarks = [];
    var latestBriefText = "";

    var TRACK_LABELS = {
      shadow_pilot: "14-Day Free PR Shadow Pilot",
      founding_guard: "Founding Design Partner ($1,100/mo)",
      guard_monthly: "Icestone PR & QA Guard ($2,200/mo)",
      release_bundle: "Release-to-Launch Bundle ($3,800/mo)",
      vibe_to_aws: "Vibe-to-AWS Production Hardening ($10,000)",
      v15_knowledge_ops: "V1.5 Enterprise Knowledge & Ops Pod (+$2,000/mo)",
      v15_mobile_canvas: "V1.5 Mobile & Canvas QA Add-on",
      aws_activate: "AWS Activate / Marketplace Private Offer",
    };

    var setLandmarksInert = function (isInert) {
      if (isInert) {
        savedInquiryLandmarks = [];
        document.querySelectorAll("body > header, body > main, body > footer").forEach(function (el) {
          savedInquiryLandmarks.push({
            el: el,
            prevInert: Boolean(el.inert),
            prevAriaHidden: el.getAttribute("aria-hidden"),
          });
          el.inert = true;
          el.setAttribute("aria-hidden", "true");
        });
        return;
      }

      savedInquiryLandmarks.forEach(function (entry) {
        entry.el.inert = entry.prevInert;
        if (entry.prevAriaHidden === null) {
          entry.el.removeAttribute("aria-hidden");
        } else {
          entry.el.setAttribute("aria-hidden", entry.prevAriaHidden);
        }
      });
      savedInquiryLandmarks = [];
    };

    var getInquiryFocusables = function () {
      var selectors = [
        "a[href]:not([disabled])",
        "button:not([disabled])",
        'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
        "select:not([disabled])",
        "textarea:not([disabled])",
        '[tabindex]:not([tabindex="-1"])',
      ].join(", ");
      return Array.prototype.slice
        .call(inquiryDrawer.querySelectorAll(selectors))
        .filter(function (el) {
          return el.offsetParent !== null && !el.closest("[hidden]") && !el.closest(".hp-trap");
        });
    };

    var clearInquiryAlert = function () {
      if (!inquiryAlert) return;
      inquiryAlert.hidden = true;
      inquiryAlert.innerHTML = "";
      inquiryAlert.className = "checkout-alert";
    };

    var showInquiryAlert = function (title, message) {
      if (!inquiryAlert) return;
      inquiryAlert.className = "checkout-alert checkout-alert--red";
      inquiryAlert.innerHTML = "";
      var strong = document.createElement("strong");
      strong.className = "checkout-alert-title";
      strong.textContent = title;
      inquiryAlert.appendChild(strong);
      var p = document.createElement("p");
      p.className = "checkout-alert-body";
      p.textContent = message;
      inquiryAlert.appendChild(p);
      inquiryAlert.hidden = false;
      if (typeof inquiryAlert.scrollIntoView === "function") {
        inquiryAlert.scrollIntoView({ block: "nearest" });
      }
    };

    var clearInquiryResult = function () {
      latestBriefText = "";
      if (inquiryResult) {
        inquiryResult.hidden = true;
      }
      if (inquiryCopyBtn) {
        inquiryCopyBtn.textContent = "Copy Brief to Clipboard";
        inquiryCopyBtn.classList.remove("is-copied");
      }
    };

    var closeInquiryDrawer = function (opts) {
      if (inquiryDrawer.hidden) return;
      var shouldRestoreFocus = !opts || opts.restoreFocus !== false;
      inquiryBackdrop.classList.remove("is-open");
      inquiryDrawer.classList.remove("is-open");
      inquiryDrawer.hidden = true;
      inquiryBackdrop.hidden = true;
      document.body.classList.remove("drawer-open");
      setLandmarksInert(false);

      if (
        shouldRestoreFocus &&
        lastFocusedInquiryTrigger &&
        typeof lastFocusedInquiryTrigger.focus === "function"
      ) {
        lastFocusedInquiryTrigger.focus();
      }
      lastFocusedInquiryTrigger = null;
    };

    var openInquiryDrawer = function (topic, triggerEl) {
      setMobileNavOpen(false);

      // Cleanly close checkout drawer if open before opening inquiry drawer
      var checkoutDrawerEl = document.getElementById("checkout-drawer");
      var checkoutCloseEl = document.getElementById("checkout-close-btn");
      if (checkoutDrawerEl && !checkoutDrawerEl.hidden && checkoutCloseEl) {
        checkoutCloseEl.click();
      }

      lastFocusedInquiryTrigger = triggerEl || document.activeElement;
      openedAt = Date.now();
      clearInquiryAlert();
      clearInquiryResult();

      if (inquiryTrack && topic && TRACK_LABELS[topic]) {
        inquiryTrack.value = topic;
      }

      inquiryBackdrop.hidden = false;
      inquiryDrawer.hidden = false;
      document.body.classList.add("drawer-open");
      setLandmarksInert(true);

      window.requestAnimationFrame(function () {
        inquiryBackdrop.classList.add("is-open");
        inquiryDrawer.classList.add("is-open");
        if (inquiryCloseBtn) {
          inquiryCloseBtn.focus();
        }
      });
    };

    var copyBriefToClipboard = function (text, btn) {
      var markCopied = function () {
        if (!btn) return;
        btn.textContent = "Copied — email to support@icestonetech.com";
        btn.classList.add("is-copied");
      };

      var fallbackCopy = function () {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        area.style.pointerEvents = "none";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          markCopied();
        } catch (_) {
          // Ignore copy errors in restricted contexts
        }
        document.body.removeChild(area);
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).then(markCopied).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    };

    // If checkout trigger is clicked while inquiry drawer is open, close inquiry drawer first
    document.addEventListener(
      "click",
      function (event) {
        var checkoutTrigger = event.target.closest("[data-checkout-sku]");
        if (checkoutTrigger && !inquiryDrawer.hidden) {
          closeInquiryDrawer({ restoreFocus: false });
        }
      },
      true
    );

    // Wire [data-inquiry-open] triggers across the page
    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-inquiry-open]");
      if (!trigger) return;
      event.preventDefault();
      var topic = trigger.getAttribute("data-inquiry-topic") || "shadow_pilot";
      openInquiryDrawer(topic, trigger);
    });

    if (inquiryCloseBtn) {
      inquiryCloseBtn.addEventListener("click", function () {
        closeInquiryDrawer();
      });
    }

    inquiryBackdrop.addEventListener("click", function () {
      closeInquiryDrawer();
    });

    document.addEventListener("keydown", function (event) {
      if (inquiryDrawer.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeInquiryDrawer();
        return;
      }
      if (event.key === "Tab") {
        var focusables = getInquiryFocusables();
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    if (inquiryCopyBtn) {
      inquiryCopyBtn.addEventListener("click", function () {
        if (latestBriefText) {
          copyBriefToClipboard(latestBriefText, inquiryCopyBtn);
        }
      });
    }

    if (inquiryForm) {
      inquiryForm.addEventListener("submit", function (event) {
        event.preventDefault();
        clearInquiryAlert();
        clearInquiryResult();

        var hpFilled = inquiryHp && inquiryHp.value.trim().length > 0;
        var elapsed = Date.now() - openedAt;
        if (hpFilled || elapsed < MIN_DWELL_MS) {
          showInquiryAlert(
            "Please review your inquiry fields",
            "Take a moment to verify your work email, organization, and track selection, then try preparing your brief again."
          );
          return;
        }

        var email = inquiryEmail ? inquiryEmail.value.trim() : "";
        var org = inquiryOrg ? inquiryOrg.value.trim() : "";
        var teamSize = inquiryTeamSize ? inquiryTeamSize.value : "1–10 engineers";
        var trackKey = inquiryTrack ? inquiryTrack.value : "shadow_pilot";
        var trackLabel = TRACK_LABELS[trackKey] || trackKey;
        var notes = inquiryNotes ? inquiryNotes.value.trim() : "";

        if (!INQUIRY_EMAIL_RE.test(email)) {
          showInquiryAlert(
            "Valid Work Email Required",
            "Enter a valid work email address (for example: engineering@company.com)."
          );
          if (inquiryEmail) inquiryEmail.focus();
          return;
        }

        if (org.length < 2) {
          showInquiryAlert(
            "Company or GitHub Organization Required",
            "Enter your company name or GitHub organization login."
          );
          if (inquiryOrg) inquiryOrg.focus();
          return;
        }

        // Memory-only source context (zero cookies, zero browser web storage)
        var sourcePath = window.location.pathname || "/";
        var utmParts = [];
        try {
          var qp = new URLSearchParams(window.location.search);
          ["utm_source", "utm_medium", "utm_campaign"].forEach(function (key) {
            var val = qp.get(key);
            if (val) {
              utmParts.push(key + "=" + val);
            }
          });
        } catch (_) {
          // Ignore URLSearchParams errors
        }

        var lines = [
          "IcestoneTech INC — Architecture & Pilot Brief",
          "----------------------------------------------",
          "Evaluation Track: " + trackLabel,
          "Work Email: " + email,
          "Company / GitHub Organization: " + org,
          "Engineering Team Size: " + teamSize,
          "Source Page: " + sourcePath,
        ];
        if (utmParts.length) {
          lines.push("Campaign Context: " + utmParts.join(" · "));
        }
        if (notes) {
          lines.push("");
          lines.push("AWS VPC & Stack Notes:");
          lines.push(notes);
        }

        latestBriefText = lines.join("\n");
        var subject = "Architecture & Pilot Brief — " + trackLabel + " (" + org + ")";
        var mailtoHref =
          "mailto:support@icestonetech.com?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(latestBriefText);

        // Optional future API hook (unset by default; zero failed network calls)
        var inquiryApi =
          (inquiryForm.getAttribute("data-inquiry-api") ||
            inquiryDrawer.getAttribute("data-inquiry-api") ||
            "").trim();
        if (inquiryApi) {
          try {
            fetch(inquiryApi, {
              method: "POST",
              mode: "cors",
              credentials: "omit",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: email,
                org: org,
                team_size: teamSize,
                track: trackKey,
                notes: notes,
                source_path: sourcePath,
                utm: utmParts,
              }),
            }).catch(function () {
              // Fall back silently to direct mailto & clipboard brief
            });
          } catch (_) {
            // Fall back silently to direct mailto & clipboard brief
          }
        }

        if (inquiryMailtoLink) {
          inquiryMailtoLink.href = mailtoHref;
        }
        if (inquiryPreviewText) {
          inquiryPreviewText.textContent = latestBriefText;
        }
        if (inquiryResult) {
          inquiryResult.hidden = false;
          if (typeof inquiryResult.scrollIntoView === "function") {
            inquiryResult.scrollIntoView({ block: "nearest" });
          }
        }
      });
    }
  }

  // KamiPulse cookie-free 5-language switcher (en / ja / ko / zh-Hans / zh-Hant)
  var SUPPORTED_LANGS = ["en", "ja", "ko", "zh-Hans", "zh-Hant"];
  var langButtons = document.querySelectorAll("[data-lang-btn]");
  var langPanels = document.querySelectorAll("[data-lang-panel]");
  var i18nEl = document.getElementById("kp-i18n");

  if (langButtons.length && (langPanels.length || i18nEl)) {
    var i18nData = {};
    if (i18nEl && i18nEl.textContent) {
      try {
        i18nData = JSON.parse(i18nEl.textContent) || {};
      } catch (_) {
        i18nData = {};
      }
    }

    var titleMap = {};
    var titleEl = document.querySelector("title[data-title-map]");
    if (titleEl) {
      try {
        titleMap = JSON.parse(titleEl.getAttribute("data-title-map") || "{}") || {};
      } catch (_) {
        titleMap = {};
      }
    }
    if (!titleMap.en) {
      titleMap.en = document.title;
    }

    // Snapshot initial English DOM state so switching back to "en" is exact and lossless
    var enText = new Map();
    var enHtml = new Map();
    var enAlt = new Map();
    var enAria = new Map();
    var enLabel = new Map();

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      enText.set(el, el.textContent);
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      enHtml.set(el, el.innerHTML);
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      enAlt.set(el, el.getAttribute("alt") || "");
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      enAria.set(el, el.getAttribute("aria-label") || "");
    });
    document.querySelectorAll("[data-i18n-label]").forEach(function (el) {
      enLabel.set(el, el.getAttribute("data-label") || "");
    });

    var normalizeLang = function (lang) {
      return SUPPORTED_LANGS.indexOf(lang) !== -1 ? lang : "en";
    };

    var syncInternalLinks = function (lang) {
      document.querySelectorAll("a[href]").forEach(function (link) {
        var rawHref = link.getAttribute("href");
        if (
          !rawHref ||
          rawHref.charAt(0) === "#" ||
          rawHref.indexOf("mailto:") === 0 ||
          rawHref.indexOf("tel:") === 0 ||
          rawHref.indexOf("javascript:") === 0
        ) {
          return;
        }
        try {
          var resolved = new URL(rawHref, window.location.origin);
          if (
            resolved.origin !== window.location.origin ||
            !/^\/kamipulse(\/|$)/.test(resolved.pathname)
          ) {
            return;
          }
          if (lang === "en") {
            resolved.searchParams.delete("lang");
          } else {
            resolved.searchParams.set("lang", lang);
          }
          link.setAttribute(
            "href",
            resolved.pathname + resolved.search + resolved.hash
          );
        } catch (_) {
          // Ignore malformed hrefs
        }
      });
    };

    var setLanguage = function (requestedLang) {
      var lang = normalizeLang(requestedLang);
      var dict = lang !== "en" ? i18nData[lang] || {} : null;

      document.documentElement.lang = lang;

      if (titleMap[lang]) {
        document.title = titleMap[lang];
      } else if (dict && dict._title) {
        document.title = dict._title;
      } else if (titleMap.en) {
        document.title = titleMap.en;
      }

      if (langPanels.length) {
        langPanels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-lang-panel") !== lang;
        });
      }

      enText.forEach(function (orig, el) {
        var key = el.getAttribute("data-i18n");
        el.textContent = dict && dict[key] !== undefined ? dict[key] : orig;
      });
      enHtml.forEach(function (orig, el) {
        var key = el.getAttribute("data-i18n-html");
        el.innerHTML = dict && dict[key] !== undefined ? dict[key] : orig;
      });
      enAlt.forEach(function (orig, el) {
        var key = el.getAttribute("data-i18n-alt");
        el.setAttribute(
          "alt",
          dict && dict[key] !== undefined ? dict[key] : orig
        );
      });
      enAria.forEach(function (orig, el) {
        var key = el.getAttribute("data-i18n-aria");
        el.setAttribute(
          "aria-label",
          dict && dict[key] !== undefined ? dict[key] : orig
        );
      });
      enLabel.forEach(function (orig, el) {
        var key = el.getAttribute("data-i18n-label");
        el.setAttribute(
          "data-label",
          dict && dict[key] !== undefined ? dict[key] : orig
        );
      });

      langButtons.forEach(function (btn) {
        var active = btn.getAttribute("data-lang-btn") === lang;
        btn.setAttribute("aria-pressed", String(active));
      });

      syncInternalLinks(lang);
    };

    langButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextLang = normalizeLang(btn.getAttribute("data-lang-btn"));
        setLanguage(nextLang);
        try {
          var url = new URL(window.location.href);
          if (nextLang === "en") {
            url.searchParams.delete("lang");
          } else {
            url.searchParams.set("lang", nextLang);
          }
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
        } catch (_) {
          // Ignore history API errors in restricted contexts
        }
      });
    });

    try {
      var initial = new URLSearchParams(window.location.search).get("lang");
      setLanguage(initial || "en");
    } catch (_) {
      setLanguage("en");
    }
  }
})();
