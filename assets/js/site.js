(function () {
  "use strict";

  // Progressive mobile navigation toggle
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-site-nav]");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        toggle.focus();
      }
    });
  }

  // KamiPulse client-side 5-language switcher (en / ja / ko / zh-Hans / zh-Hant)
  var langButtons = document.querySelectorAll("[data-lang-btn]");
  var langPanels = document.querySelectorAll("[data-lang-panel]");
  if (langButtons.length && langPanels.length) {
    var setLanguage = function (lang) {
      var found = false;
      langPanels.forEach(function (panel) {
        var match = panel.getAttribute("data-lang-panel") === lang;
        panel.hidden = !match;
        if (match) {
          found = true;
        }
      });

      if (!found) {
        lang = "en";
        langPanels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-lang-panel") !== "en";
        });
      }

      langButtons.forEach(function (btn) {
        var active = btn.getAttribute("data-lang-btn") === lang;
        btn.setAttribute("aria-pressed", String(active));
      });
    };

    langButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextLang = btn.getAttribute("data-lang-btn");
        setLanguage(nextLang);
        try {
          var url = new URL(window.location.href);
          if (nextLang === "en") {
            url.searchParams.delete("lang");
          } else {
            url.searchParams.set("lang", nextLang);
          }
          window.history.replaceState({}, "", url.toString());
        } catch (_) {
          // Ignore history API errors in restricted contexts
        }
      });
    });

    try {
      var initial = new URLSearchParams(window.location.search).get("lang");
      if (initial) {
        setLanguage(initial);
      }
    } catch (_) {
      // Ignore URLSearchParams errors
    }
  }
})();
