(function () {
  "use strict";

  // Progressive mobile navigation drawer toggle
  var toggle = document.querySelector("[data-nav-toggle]");
  var drawer = document.querySelector("[data-mobile-drawer]");
  if (toggle && drawer) {
    var setDrawerOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.hidden = !open;
      drawer.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        toggle.focus();
      }
    });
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
