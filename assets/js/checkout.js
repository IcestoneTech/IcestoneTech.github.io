(function () {
  "use strict";

  var PROD_API_BASE = "https://billing.icestonetech.com";
  var SANDBOX_API_BASE = "https://billing-sandbox.icestonetech.com";
  var PREFLIGHT_TOKEN_RE = /^(?:icp_v1\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{32,}|[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{32,})$/;
  var LIVE_SESSION_ID_RE = /^cs_live_[A-Za-z0-9_]+$/;
  var TEST_SESSION_ID_RE = /^cs_test_[A-Za-z0-9_]+$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var GITHUB_ORG_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
  var DEMO_ED25519_TOKEN = "icp_v1.sandboxDemoOrg01.Ed25519DemoSignatureToken0123456789abcdef";

  var SKU_META = {
    founding_guard: {
      id: "founding_guard",
      name: "Founding Design Partner",
      price: "$1,100/mo",
      cadence: "Lifetime rate lock · First 5 seats ($2,200/mo standard)",
      ctaLabel: "Claim Founding Seat — $1,100/mo",
      summary: "Full single-tenant AWS BYOC Icestone PR & QA Guard locked at $1,100/mo for life for the first 5 design partner teams."
    },
    guard_monthly: {
      id: "guard_monthly",
      name: "Icestone PR & QA Guard",
      price: "$2,200/mo",
      cadence: "Month-to-month · Single-tenant AWS BYOC VPC",
      ctaLabel: "Continue to Checkout — $2,200/mo",
      summary: "In-VPC adversarial PR code review, zero-flake headless browser E2E verification, root-cause localization, and automated fix patches."
    },
    release_bundle: {
      id: "release_bundle",
      name: "Icestone Release-to-Launch Bundle",
      price: "$3,800/mo",
      cadence: "Month-to-month · Guard + 10-min Launch Media",
      ctaLabel: "Continue to Checkout — $3,800/mo",
      summary: "Everything in PR & QA Guard plus 10-minute 16:9 / 9:16 1080p (-16 LUFS) real-UI launch videos and compiled help docs."
    },
    vibe_to_aws: {
      id: "vibe_to_aws",
      name: "Vibe-to-AWS Production Hardening",
      price: "$10,000 one-time",
      cadence: "14-day fixed-scope turnkey -> Day-15 $2,200/mo SubscriptionSchedule",
      ctaLabel: "Turnkey Checkout — $10,000",
      summary: "14-day fixed-scope RBAC/security hardening and zero-downtime AWS VPC migration, transitioning on Day 15 to a $2,200/mo SubscriptionSchedule (setup_future_usage: \"off_session\")."
    }
  };

  function isLoopbackHostname(hostname) {
    var normalized = (hostname || "").toLowerCase();
    return (
      normalized === "127.0.0.1" ||
      normalized === "localhost" ||
      normalized === "[::1]" ||
      normalized === "::1"
    );
  }

  function isValidRedirectUrl(raw) {
    if (!raw || typeof raw !== "string") return false;
    try {
      var parsed = new URL(raw.trim());
      if (parsed.protocol === "https:" && parsed.hostname === "checkout.stripe.com") {
        return true;
      }
      if (
        parsed.protocol === "http:" &&
        isLoopbackHostname(parsed.hostname) &&
        isLoopbackHostname(window.location.hostname)
      ) {
        return true;
      }
    } catch (_) {
      return false;
    }
    return false;
  }

  function generateUuidV4() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    var bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < 16; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = [];
    for (var j = 0; j < 16; j += 1) {
      hex.push((bytes[j] + 0x100).toString(16).slice(1));
    }
    return (
      hex.slice(0, 4).join("") +
      "-" +
      hex.slice(4, 6).join("") +
      "-" +
      hex.slice(6, 8).join("") +
      "-" +
      hex.slice(8, 10).join("") +
      "-" +
      hex.slice(10, 16).join("")
    );
  }

  function copyText(text, triggerBtn) {
    var setCopied = function () {
      if (!triggerBtn) return;
      var orig = triggerBtn.getAttribute("data-copy-label") || triggerBtn.textContent;
      triggerBtn.setAttribute("data-copy-label", orig);
      triggerBtn.textContent = "Copied";
      triggerBtn.classList.add("is-copied");
      window.setTimeout(function () {
        triggerBtn.textContent = orig;
        triggerBtn.classList.remove("is-copied");
      }, 1800);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(setCopied).catch(function () {
        fallbackCopy(text, setCopied);
      });
    } else {
      fallbackCopy(text, setCopied);
    }
  }

  function fallbackCopy(text, done) {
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
      done();
    } catch (_) {
      // Ignore copy errors in restricted contexts
    }
    document.body.removeChild(area);
  }

  // Wire copy buttons on all pages (/pilot/, /, drawer)
  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-copy-target], [data-copy-text]");
    if (!btn) return;
    var text = btn.getAttribute("data-copy-text");
    if (!text) {
      var targetId = btn.getAttribute("data-copy-target");
      var targetEl = targetId ? document.getElementById(targetId) : null;
      text = targetEl ? targetEl.textContent.replace(/\s+$/, "") : "";
    }
    if (text) {
      copyText(text, btn);
    }
  });

  // Derive portal environment strictly from window.location.hostname (fail-closed)
  var host = (window.location.hostname || "").toLowerCase();
  var isProdHost = host === "icestonetech.com" || host === "www.icestonetech.com";
  var isSandboxHost = host === "sandbox.icestonetech.com";
  var isLoopbackHost = host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";

  var params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch (_) {
    params = new URLSearchParams("");
  }

  var rawSandboxParam = (params.get("sandbox") || "").trim().toLowerCase();
  var sandboxParam =
    !isProdHost &&
    (isSandboxHost || isLoopbackHost) &&
    (rawSandboxParam === "1" || rawSandboxParam === "true");

  var apiBase = isSandboxHost ? SANDBOX_API_BASE : PROD_API_BASE;
  var mode = sandboxParam ? "sandbox" : "live";

  var state = {
    mode: mode,
    apiBase: apiBase,
    sandboxQuery: sandboxParam,
    totalSeats: 5,
    remainingSeats: 5,
    selectedSku: "founding_guard",
    inFlight: false,
    idempotencyKey: generateUuidV4(),
    lastFocusedEl: null
  };

  var drawer = document.getElementById("checkout-drawer");
  var backdrop = document.getElementById("checkout-backdrop");
  var closeBtn = document.getElementById("checkout-close-btn");
  var form = document.getElementById("checkout-form");
  var skuRadios = drawer ? drawer.querySelectorAll('input[name="sku"]') : [];
  var summaryNameEl = document.getElementById("checkout-sku-name");
  var summaryPriceEl = document.getElementById("checkout-sku-price");
  var summaryCadenceEl = document.getElementById("checkout-sku-cadence");
  var summaryDescEl = document.getElementById("checkout-sku-desc");
  var preflightPanel = document.getElementById("checkout-preflight-panel");
  var preflightInput = document.getElementById("checkout-preflight-token");
  var preflightBadge = document.getElementById("checkout-preflight-badge");
  var vibeScheduleNotice = document.getElementById("checkout-vibe-schedule-notice");
  var emailInput = document.getElementById("checkout-email");
  var orgInput = document.getElementById("checkout-github-org");
  var alertBox = document.getElementById("checkout-alert");
  var receiptBox = document.getElementById("checkout-receipt");
  var submitBtn = document.getElementById("checkout-submit-btn");
  var simulatorDetails = document.getElementById("sandbox-qa-details");
  var simulatorBar = document.getElementById("sandbox-qa-bar");
  var demoTokenBtn = document.getElementById("sandbox-insert-token-btn");
  var modeIndicator = document.getElementById("checkout-mode-indicator");
  var savedLandmarkStates = [];

  function renderSeatState(opts) {
    var skipAutoSwitch = opts && opts.skipAutoSwitch;
    var soldOut = state.remainingSeats <= 0;
    var counterText = soldOut
      ? "0 of " + state.totalSeats + " Founding Design Partner Seats Available — All Claimed ($2,200/mo Standard)"
      : state.remainingSeats + " of " + state.totalSeats + " Founding Design Partner Seats Available · $1,100/mo Lifetime Lock";

    document.querySelectorAll("[data-founding-counter]").forEach(function (el) {
      el.textContent = counterText;
      el.classList.toggle("is-sold-out", soldOut);
    });

    document.querySelectorAll("[data-founding-card-badge]").forEach(function (el) {
      el.textContent = soldOut
        ? "0 of " + state.totalSeats + " seats left · Standard tier active"
        : state.remainingSeats + " of " + state.totalSeats + " seats remaining · Lifetime lock";
      el.classList.toggle("is-sold-out", soldOut);
    });

    document.querySelectorAll("[data-founding-cta]").forEach(function (btn) {
      if (soldOut) {
        btn.textContent = "Standard PR & QA Guard — $2,200/mo";
        btn.setAttribute("data-checkout-sku", "guard_monthly");
      } else {
        btn.textContent = btn.getAttribute("data-founding-default-label") || "Claim Founding Seat — $1,100/mo";
        btn.setAttribute("data-checkout-sku", "founding_guard");
      }
    });

    // Update founding option inside drawer
    var foundingRadio = drawer ? drawer.querySelector('input[name="sku"][value="founding_guard"]') : null;
    var foundingOptionLabel = drawer ? drawer.querySelector('[data-sku-option="founding_guard"]') : null;
    var foundingSeatNote = document.getElementById("drawer-founding-seat-note");
    if (foundingSeatNote) {
      foundingSeatNote.textContent = soldOut
        ? "0/5 seats left — switched to Standard $2,200/mo"
        : state.remainingSeats + "/" + state.totalSeats + " seats left";
    }
    if (foundingOptionLabel) {
      foundingOptionLabel.classList.toggle("is-claimed", soldOut);
    }
    if (foundingRadio && soldOut && state.selectedSku === "founding_guard" && !skipAutoSwitch) {
      selectSku("guard_monthly");
    }

    // Highlight active simulator preset if present
    if (simulatorBar) {
      simulatorBar.querySelectorAll("[data-sim-seats]").forEach(function (btn) {
        var val = parseInt(btn.getAttribute("data-sim-seats"), 10);
        btn.setAttribute("aria-pressed", String(val === state.remainingSeats));
      });
    }
  }

  function updatePreflightStatus() {
    if (!preflightInput || !preflightBadge) return false;
    var val = preflightInput.value.trim();
    var valid = PREFLIGHT_TOKEN_RE.test(val);
    if (valid) {
      preflightBadge.textContent = "Preflight Verified (Ed25519)";
      preflightBadge.classList.remove("badge-state-amber", "badge-state-red");
      preflightBadge.classList.add("badge-state-green");
      preflightInput.setAttribute("aria-invalid", "false");
    } else {
      preflightBadge.textContent = "Preflight Token Required";
      preflightBadge.classList.remove("badge-state-green", "badge-state-red");
      preflightBadge.classList.add("badge-state-amber");
      if (val.length > 0) {
        preflightInput.setAttribute("aria-invalid", "true");
      } else {
        preflightInput.removeAttribute("aria-invalid");
      }
    }
    return valid;
  }

  function clearAlert() {
    if (!alertBox) return;
    alertBox.hidden = true;
    alertBox.innerHTML = "";
    alertBox.className = "checkout-alert";
  }

  function clearReceipt() {
    if (!receiptBox) return;
    receiptBox.hidden = true;
    receiptBox.innerHTML = "";
  }

  function showAlert(kind, title, message, actionBtnConfig) {
    if (!alertBox) return;
    alertBox.className = "checkout-alert checkout-alert--" + kind;
    alertBox.innerHTML = "";

    var strong = document.createElement("strong");
    strong.className = "checkout-alert-title";
    strong.textContent = title;
    alertBox.appendChild(strong);

    var p = document.createElement("p");
    p.className = "checkout-alert-body";
    p.textContent = message;
    alertBox.appendChild(p);

    if (actionBtnConfig) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary checkout-alert-action";
      btn.textContent = actionBtnConfig.label;
      btn.addEventListener("click", actionBtnConfig.onClick);
      alertBox.appendChild(btn);
    }

    alertBox.hidden = false;
    if (typeof alertBox.scrollIntoView === "function") {
      alertBox.scrollIntoView({ block: "nearest" });
    }
  }

  function selectSku(skuId) {
    var resolved = SKU_META[skuId] ? skuId : "guard_monthly";
    if (resolved === "founding_guard" && state.remainingSeats <= 0 && state.mode === "live") {
      resolved = "guard_monthly";
    }
    state.selectedSku = resolved;
    state.idempotencyKey = generateUuidV4();
    clearAlert();
    clearReceipt();

    var meta = SKU_META[resolved];
    if (summaryNameEl) summaryNameEl.textContent = meta.name;
    if (summaryPriceEl) summaryPriceEl.textContent = meta.price;
    if (summaryCadenceEl) summaryCadenceEl.textContent = meta.cadence;
    if (summaryDescEl) summaryDescEl.textContent = meta.summary;
    if (submitBtn && !state.inFlight) {
      submitBtn.textContent = meta.ctaLabel;
    }

    skuRadios.forEach(function (radio) {
      radio.checked = radio.value === resolved;
    });

    var isVibe = resolved === "vibe_to_aws";
    if (preflightPanel) preflightPanel.hidden = !isVibe;
    if (vibeScheduleNotice) vibeScheduleNotice.hidden = !isVibe;
    if (demoTokenBtn) demoTokenBtn.hidden = !(isVibe && state.mode === "sandbox");
    if (isVibe) {
      updatePreflightStatus();
    }
  }

  function getFocusableInDrawer() {
    if (!drawer) return [];
    var selectors = [
      'a[href]:not([disabled])',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(", ");
    return Array.prototype.slice.call(drawer.querySelectorAll(selectors)).filter(function (el) {
      return el.offsetParent !== null && !el.closest("[hidden]");
    });
  }

  function setBackgroundLandmarksInert(isInert) {
    if (isInert) {
      savedLandmarkStates = [];
      var children = Array.prototype.slice.call(document.body.children);
      children.forEach(function (el) {
        if (
          el === drawer ||
          el === backdrop ||
          el.tagName === "SCRIPT" ||
          el.tagName === "STYLE"
        ) {
          return;
        }
        savedLandmarkStates.push({
          el: el,
          prevInert: Boolean(el.inert),
          prevAriaHidden: el.getAttribute("aria-hidden")
        });
        el.inert = true;
        el.setAttribute("aria-hidden", "true");
      });
      return;
    }

    savedLandmarkStates.forEach(function (entry) {
      entry.el.inert = entry.prevInert;
      if (entry.prevAriaHidden === null) {
        entry.el.removeAttribute("aria-hidden");
      } else {
        entry.el.setAttribute("aria-hidden", entry.prevAriaHidden);
      }
    });
    savedLandmarkStates = [];
  }

  function openDrawer(skuId, triggerEl) {
    if (!drawer || !backdrop) return;
    state.lastFocusedEl = triggerEl || document.activeElement;
    var targetSku = skuId || "founding_guard";
    if (targetSku === "founding_guard" && state.remainingSeats <= 0) {
      targetSku = "guard_monthly";
    }
    selectSku(targetSku);

    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.classList.add("drawer-open");
    setBackgroundLandmarksInert(true);

    window.requestAnimationFrame(function () {
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
      if (closeBtn) {
        closeBtn.focus();
      }
    });
  }

  function closeDrawer() {
    if (!drawer || !backdrop || drawer.hidden) return;
    backdrop.classList.remove("is-open");
    drawer.classList.remove("is-open");
    drawer.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove("drawer-open");
    setBackgroundLandmarksInert(false);

    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      state.lastFocusedEl.focus();
    }
    state.lastFocusedEl = null;
  }

  function handleQuotaFull(serverMsg) {
    state.remainingSeats = 0;
    renderSeatState({ skipAutoSwitch: true });
    showAlert(
      "red",
      "409 FOUNDING_QUOTA_FULL",
      serverMsg || "All 5 Founding Design Partner seats ($1,100/mo) have been claimed.",
      {
        label: "Switch to Standard Guard — $2,200/mo",
        onClick: function () {
          selectSku("guard_monthly");
          if (emailInput) emailInput.focus();
        }
      }
    );
  }

  function renderSandboxReceipt(payload, endpointUrl) {
    if (!receiptBox) return;
    receiptBox.innerHTML = "";

    var badge = document.createElement("span");
    badge.className = "status-pill badge-state-green";
    badge.textContent = "Sandbox Dry-Run Receipt · $0.00 Charged";
    receiptBox.appendChild(badge);

    var heading = document.createElement("h4");
    heading.className = "receipt-title";
    heading.textContent = "Simulated Checkout Session Ready (" + SKU_META[payload.sku].name + ")";
    receiptBox.appendChild(heading);

    var meta = document.createElement("p");
    meta.className = "receipt-meta";
    meta.textContent = "POST " + endpointUrl + " · Idempotency-Key: " + state.idempotencyKey;
    receiptBox.appendChild(meta);

    var pre = document.createElement("pre");
    pre.className = "receipt-json";
    pre.textContent = JSON.stringify(payload, null, 2);
    receiptBox.appendChild(pre);

    var scheduleNote = document.createElement("p");
    scheduleNote.className = "receipt-note";
    scheduleNote.textContent =
      payload.sku === "vibe_to_aws"
        ? "Stripe Hosted Checkout simulation: $10,000 fixed-scope Day-1 charge -> automatic Day-15 $2,200/mo SubscriptionSchedule (setup_future_usage: \"off_session\"). Zero card charges executed in sandbox mode."
        : "Stripe Hosted Checkout simulation: " + SKU_META[payload.sku].price + " (" + SKU_META[payload.sku].cadence + "). Zero card charges executed in sandbox mode.";
    receiptBox.appendChild(scheduleNote);

    var mailtoLink = document.createElement("a");
    mailtoLink.className = "quiet-action";
    mailtoLink.href =
      "mailto:support@icestonetech.com?subject=" +
      encodeURIComponent("Self-Serve Onboarding Reservation (" + payload.sku + ")") +
      "&body=" +
      encodeURIComponent(
        "SKU: " +
          payload.sku +
          "\nCustomer Email: " +
          payload.customer_email +
          "\nGitHub Org: " +
          payload.github_org_login +
          (payload.preflight_token ? "\nPreflight Token: " + payload.preflight_token : "")
      );
    mailtoLink.textContent = "Or email support@icestonetech.com with this payload →";
    receiptBox.appendChild(mailtoLink);

    receiptBox.hidden = false;
    if (typeof receiptBox.scrollIntoView === "function") {
      receiptBox.scrollIntoView({ block: "nearest" });
    }
  }

  function renderLiveConfirmation(data, payload) {
    if (!receiptBox) return;
    receiptBox.innerHTML = "";

    var badge = document.createElement("span");
    badge.className = "status-pill badge-state-green";
    badge.textContent = "Checkout Session Created";
    receiptBox.appendChild(badge);

    var heading = document.createElement("h4");
    heading.className = "receipt-title";
    heading.textContent = "Hosted Checkout Ready (" + SKU_META[payload.sku].name + ")";
    receiptBox.appendChild(heading);

    var meta = document.createElement("p");
    meta.className = "receipt-meta";
    meta.textContent =
      "Session verified for " +
      payload.github_org_login +
      " · Idempotency-Key: " +
      state.idempotencyKey;
    receiptBox.appendChild(meta);

    var link = document.createElement("a");
    link.className = "btn btn-primary";
    link.href = data.checkout_url;
    link.textContent = "Continue to Stripe Hosted Checkout →";
    receiptBox.appendChild(link);

    receiptBox.hidden = false;
    if (typeof receiptBox.scrollIntoView === "function") {
      receiptBox.scrollIntoView({ block: "nearest" });
    }

    var isLocalRedirect = false;
    try {
      var redirectParsed = new URL(data.checkout_url);
      isLocalRedirect = redirectParsed.protocol === "http:" && isLoopbackHostname(redirectParsed.hostname);
    } catch (_) {
      isLocalRedirect = false;
    }
    if (!data.dry_run && !isLocalRedirect && !isLoopbackHostname(window.location.hostname) && isValidRedirectUrl(data.checkout_url)) {
      window.location.assign(data.checkout_url);
    }
  }

  function setSubmitting(submitting) {
    state.inFlight = submitting;
    if (!submitBtn) return;
    submitBtn.disabled = submitting;
    submitBtn.setAttribute("aria-busy", String(submitting));
    var meta = SKU_META[state.selectedSku] || SKU_META.guard_monthly;
    if (submitting) {
      submitBtn.textContent = "Validating & Creating Session…";
    } else {
      submitBtn.textContent = meta.ctaLabel;
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (state.inFlight) return;

    clearAlert();
    clearReceipt();

    var email = emailInput ? emailInput.value.trim() : "";
    var org = orgInput ? orgInput.value.trim() : "";
    var sku = state.selectedSku;

    if (!EMAIL_RE.test(email)) {
      showAlert("red", "Invalid Work Email", "Enter a valid RFC email address (for example: engineering@acme.com).");
      if (emailInput) emailInput.focus();
      return;
    }

    if (!GITHUB_ORG_RE.test(org)) {
      showAlert(
        "red",
        "Invalid GitHub Organization",
        "Enter a valid GitHub organization or user login (1–39 alphanumeric characters or single hyphens, no leading/trailing hyphen)."
      );
      if (orgInput) orgInput.focus();
      return;
    }

    var payload = {
      sku: sku,
      customer_email: email,
      github_org_login: org
    };

    if (sku === "vibe_to_aws") {
      var token = preflightInput ? preflightInput.value.trim() : "";
      if (!PREFLIGHT_TOKEN_RE.test(token)) {
        updatePreflightStatus();
        showAlert(
          "red",
          "422 PREFLIGHT_TOKEN_REQUIRED",
          "Run npx " +
            state.apiBase +
            "/v1/downloads/vibe-preflight.tgz in your repository and paste the signed Ed25519 Preflight Token above before proceeding to Vibe-to-AWS checkout."
        );
        if (preflightInput) preflightInput.focus();
        return;
      }
      payload.preflight_token = token;
    }

    var endpointUrl = state.apiBase + "/v1/billing/checkout-session";

    if (state.mode === "sandbox") {
      if (sku === "founding_guard" && state.remainingSeats <= 0) {
        handleQuotaFull("All 5 Founding Design Partner seats ($1,100/mo) have been claimed.");
        return;
      }
      renderSandboxReceipt(payload, endpointUrl);
      state.idempotencyKey = generateUuidV4();
      return;
    }

    // Live billing API mode
    setSubmitting(true);
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller
      ? window.setTimeout(function () {
          controller.abort();
        }, 8000)
      : null;

    fetch(endpointUrl, {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": state.idempotencyKey
      },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return {};
          })
          .then(function (body) {
            return { status: res.status, body: body || {} };
          });
      })
      .then(function (result) {
        if (result.status === 200 || result.status === 201) {
          if (isValidRedirectUrl(result.body.checkout_url)) {
            renderLiveConfirmation(result.body, payload);
            state.idempotencyKey = generateUuidV4();
          } else {
            showAlert(
              "red",
              "Invalid Checkout Redirect URL",
              "The billing endpoint returned an unexpected checkout URL scheme. Contact support@icestonetech.com."
            );
          }
          return;
        }

        if (result.status === 409 || result.body.code === "FOUNDING_QUOTA_FULL") {
          handleQuotaFull(result.body.message);
          return;
        }

        if (
          result.status === 422 ||
          result.body.code === "PREFLIGHT_TOKEN_REQUIRED" ||
          result.body.code === "PREFLIGHT_REJECTED"
        ) {
          var code = result.body.code || "PREFLIGHT_TOKEN_REQUIRED";
          showAlert(
            "red",
            "422 " + code,
            (result.body.message || "Preflight verification failed.") +
              " Run npx " +
              state.apiBase +
              "/v1/downloads/vibe-preflight.tgz to generate a valid Ed25519 token."
          );
          if (preflightInput && !preflightPanel.hidden) preflightInput.focus();
          return;
        }

        showAlert(
          "red",
          "Checkout Request Unavailable (" + result.status + ")",
          result.body.message || "Unable to initialize Hosted Checkout. Please try again or email support@icestonetech.com."
        );
      })
      .catch(function () {
        showAlert(
          "red",
          "Billing Endpoint Unreachable",
          "Could not reach " +
            state.apiBase +
            ". Verify network connectivity or email support@icestonetech.com for direct onboarding."
        );
      })
      .finally(function () {
        if (timer !== null) window.clearTimeout(timer);
        setSubmitting(false);
      });
  }

  function fetchLiveFoundingSeats(overrideApiBase) {
    if (state.mode !== "live") return;
    var seatsApiBase = overrideApiBase || state.apiBase;
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller
      ? window.setTimeout(function () {
          controller.abort();
        }, 2500)
      : null;

    fetch(seatsApiBase + "/v1/billing/founding-seats", {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        if (!res.ok) throw new Error("status_" + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || typeof data.remaining !== "number") return;
        if (typeof data.total === "number" && data.total > 0) {
          state.totalSeats = data.total;
        }
        state.remainingSeats = Math.max(0, data.remaining);
        renderSeatState();
      })
      .catch(function () {
        // Silent fallback to static HTML counter without console/network error noise
      })
      .finally(function () {
        if (timer !== null) window.clearTimeout(timer);
      });
  }

  if (drawer) {
    // Trigger buttons across page
    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-checkout-sku]");
      if (!trigger) return;
      event.preventDefault();
      var sku = trigger.getAttribute("data-checkout-sku");
      openDrawer(sku, trigger);
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeDrawer);
    }
    if (backdrop) {
      backdrop.addEventListener("click", closeDrawer);
    }

    document.addEventListener("keydown", function (event) {
      if (!drawer || drawer.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key === "Tab") {
        var focusables = getFocusableInDrawer();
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

    skuRadios.forEach(function (radio) {
      radio.addEventListener("change", function () {
        if (radio.checked) {
          selectSku(radio.value);
        }
      });
    });

    if (preflightInput) {
      preflightInput.addEventListener("input", function () {
        updatePreflightStatus();
        clearAlert();
      });
    }

    [emailInput, orgInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener("input", function () {
        state.idempotencyKey = generateUuidV4();
      });
    });

    if (form) {
      form.addEventListener("submit", handleSubmit);
    }

    // Configure sandbox simulator bar & mode indicator
    if (modeIndicator) {
      var modeRow = modeIndicator.parentElement;
      var isSandboxApi = isSandboxHost && state.mode !== "sandbox";

      if (state.mode === "sandbox") {
        modeIndicator.textContent = "Sandbox $0.00 · Zero Cookies · Zero External Requests";
      } else if (isSandboxApi) {
        modeIndicator.textContent = "Stripe Sandbox Test API (" + state.apiBase + ") · Zero Cookies";
      } else {
        modeIndicator.textContent = "Live Billing (" + state.apiBase + ") · Zero Cookies";
      }

      modeIndicator.style.whiteSpace = isSandboxApi ? "normal" : "";
      modeIndicator.style.overflowWrap = isSandboxApi ? "anywhere" : "";
      modeIndicator.style.minWidth = isSandboxApi ? "0" : "";
      modeIndicator.style.maxWidth = isSandboxApi ? "100%" : "";
      if (modeRow) {
        modeRow.style.whiteSpace = isSandboxApi ? "normal" : "";
        modeRow.style.maxWidth = isSandboxApi ? "100%" : "";
        modeRow.style.overflow = isSandboxApi ? "visible" : "";
        modeRow.style.textAlign = isSandboxApi ? "center" : "";
      }
    }

    if (simulatorDetails) {
      var showSimulator = (isSandboxHost || isLoopbackHost) && state.mode === "sandbox";
      simulatorDetails.hidden = !showSimulator;
      if (showSimulator) {
        simulatorDetails.removeAttribute("hidden");
      } else {
        simulatorDetails.setAttribute("hidden", "");
      }
      simulatorDetails.open = false;
    }

    if (simulatorBar) {
      simulatorBar.querySelectorAll("[data-sim-seats]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var seats = parseInt(btn.getAttribute("data-sim-seats"), 10);
          var wasFounding = state.selectedSku === "founding_guard";
          state.remainingSeats = isNaN(seats) ? 5 : seats;
          clearAlert();
          clearReceipt();
          if (state.remainingSeats === 0 && wasFounding) {
            handleQuotaFull("All 5 Founding Design Partner seats ($1,100/mo) have been claimed.");
          } else {
            renderSeatState();
          }
        });
      });

      if (demoTokenBtn) {
        demoTokenBtn.addEventListener("click", function () {
          if (preflightInput) {
            preflightInput.value = DEMO_ED25519_TOKEN;
            updatePreflightStatus();
            clearAlert();
            preflightInput.focus();
          }
        });
      }
    }
  }

  var ACTIVE_HEARTBEAT_URL = state.apiBase + "/v1/license-heartbeat";
  var BYOC_DEPLOY_COMMAND = "npx " + state.apiBase + "/v1/downloads/byoc-deploy.tgz";
  var MAX_CLAIM_POLLS = 6;
  var CLAIM_POLL_INTERVAL_MS = 2500;

  function initSandboxEnvironmentChrome() {
    if (!isSandboxHost) return;

    if (document.head) {
      var robotsMeta = document.head.querySelector('meta[name="robots"]');
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.setAttribute("name", "robots");
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute("content", "noindex, nofollow");
    }

    if (document.body) {
      var banner = document.getElementById("sandbox-env-banner");
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "sandbox-env-banner";
        banner.setAttribute("role", "region");
        banner.setAttribute("aria-label", "Sandbox test environment notice");
        document.body.insertBefore(banner, document.body.firstChild);
      } else if (document.body.firstElementChild !== banner) {
        document.body.insertBefore(banner, document.body.firstChild);
      }
      banner.textContent =
        "SANDBOX TEST ENVIRONMENT · sandbox.icestonetech.com (Stripe Test Mode — $0 Real Charges)";
      banner.style.boxSizing = "border-box";
      banner.style.width = "100%";
      banner.style.maxWidth = "100%";
      banner.style.padding = "8px 16px";
      banner.style.textAlign = "center";
      banner.style.fontSize = "12px";
      banner.style.lineHeight = "1.45";
      banner.style.fontWeight = "600";
      banner.style.overflowWrap = "anywhere";
      banner.style.backgroundColor = "#6E2C0A";
      banner.style.color = "#FFFFFF";
      banner.style.borderBottom = "1px solid #4A1D06";
      banner.style.position = "relative";
      banner.style.zIndex = "51";
    }
  }

  function clearElement(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function createClaimField(opts) {
    var item = document.createElement("div");
    item.className = "pilot-claim-item" + (opts.fullWidth ? " pilot-claim-item--full" : "");

    var label = document.createElement("span");
    label.className = "pilot-claim-label";
    label.textContent = opts.label;
    item.appendChild(label);

    var row = document.createElement("div");
    row.className = "pilot-claim-value-row";

    var code = document.createElement("code");
    code.className = "pilot-claim-code";
    code.id = opts.codeId;
    code.textContent = opts.value;
    row.appendChild(code);

    if (opts.copyable) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.setAttribute("data-copy-target", opts.codeId);
      btn.textContent = opts.copyLabel || "Copy";
      row.appendChild(btn);
    }

    item.appendChild(row);

    if (opts.hint) {
      var hint = document.createElement("p");
      hint.className = "pilot-claim-meta";
      hint.textContent = opts.hint;
      item.appendChild(hint);
    }

    return item;
  }

  function initPostCheckoutClaimCard() {
    var claimSection = document.getElementById("pilot-onboarding-claim-card");
    var claimBody = document.getElementById("pilot-claim-card-body");
    var checkoutParam = params.get("checkout");
    var sessionIdParam = (params.get("session_id") || "").trim();

    if (!claimSection || !claimBody || checkoutParam !== "success" || sessionIdParam.length === 0) {
      if (claimSection) claimSection.hidden = true;
      return { skipSeatsFetch: false };
    }

    var claimApiBase = state.apiBase;
    claimSection.hidden = false;

    if (state.mode === "sandbox") {
      clearElement(claimBody);

      var dryHeader = document.createElement("div");
      dryHeader.className = "pilot-claim-header";
      var dryLeft = document.createElement("div");
      var dryBadge = document.createElement("span");
      dryBadge.className = "status-pill badge-state-amber";
      dryBadge.textContent = "Sandbox $0.00 Dry-Run · Zero External Requests";
      dryLeft.appendChild(dryBadge);

      var dryTitle = document.createElement("h2");
      dryTitle.className = "pilot-claim-title";
      dryTitle.textContent = "Local Sandbox Post-Checkout Preview";
      dryLeft.appendChild(dryTitle);

      var drySub = document.createElement("p");
      drySub.className = "pilot-claim-subtitle";
      drySub.textContent =
        "Zero external network requests were made because ?sandbox=1 dry-run mode is active. Live and Stripe Sandbox checkouts retrieve your one-time ICESTONE_LICENSE_ID and ICESTONE_GRACE_TOKEN here.";
      dryLeft.appendChild(drySub);
      dryHeader.appendChild(dryLeft);
      claimBody.appendChild(dryHeader);

      var dryGrid = document.createElement("div");
      dryGrid.className = "pilot-claim-grid";
      dryGrid.appendChild(
        createClaimField({
          label: "Detected Checkout Session ID",
          codeId: "claim-sandbox-session-id",
          value: sessionIdParam,
          copyable: true,
          copyLabel: "Copy session ID",
          fullWidth: true
        })
      );
      dryGrid.appendChild(
        createClaimField({
          label: "AWS BYOC Deploy CLI",
          codeId: "claim-sandbox-byoc-cmd",
          value: BYOC_DEPLOY_COMMAND,
          copyable: true,
          copyLabel: "Copy command",
          fullWidth: true
        })
      );
      claimBody.appendChild(dryGrid);
      return { skipSeatsFetch: true };
    }

    var sessionAllowed = isSandboxHost
      ? TEST_SESSION_ID_RE.test(sessionIdParam)
      : LIVE_SESSION_ID_RE.test(sessionIdParam);

    if (!sessionAllowed) {
      clearElement(claimBody);

      var invalidHeader = document.createElement("div");
      invalidHeader.className = "pilot-claim-header";
      var invalidLeft = document.createElement("div");

      var invalidBadge = document.createElement("span");
      invalidBadge.className = "status-pill badge-state-red";
      invalidBadge.textContent = isSandboxHost
        ? "Blocked · Sandbox Test Session Required"
        : "Blocked · Test Session Disabled on Production";
      invalidLeft.appendChild(invalidBadge);

      var invalidTitle = document.createElement("h2");
      invalidTitle.className = "pilot-claim-title";
      invalidTitle.textContent = isSandboxHost
        ? "Live Checkout Session Rejected in Sandbox"
        : "Test Checkout Session Rejected";
      invalidLeft.appendChild(invalidTitle);

      invalidHeader.appendChild(invalidLeft);
      claimBody.appendChild(invalidHeader);

      var invalidBox = document.createElement("div");
      invalidBox.className = "pilot-claim-error";
      var invalidPara = document.createElement("p");

      if (isSandboxHost) {
        invalidPara.appendChild(
          document.createTextNode(
            "Live session IDs (cs_live_...) and non-test session IDs are disabled on sandbox.icestonetech.com. Claim live licenses on "
          )
        );
        var prodLink = document.createElement("a");
        prodLink.href = "https://icestonetech.com/pilot/";
        prodLink.textContent = "https://icestonetech.com/pilot/";
        invalidPara.appendChild(prodLink);
        invalidPara.appendChild(document.createTextNode(" or contact "));
      } else {
        invalidPara.appendChild(
          document.createTextNode(
            "Test session IDs (cs_test_...) and non-live session IDs are disabled on icestonetech.com. Run sandbox testing on "
          )
        );
        var sandboxLink = document.createElement("a");
        sandboxLink.href = "https://sandbox.icestonetech.com";
        sandboxLink.textContent = "https://sandbox.icestonetech.com";
        invalidPara.appendChild(sandboxLink);
        invalidPara.appendChild(document.createTextNode(" or contact "));
      }

      var supportLink = document.createElement("a");
      supportLink.href = "mailto:support@icestonetech.com";
      supportLink.textContent = "support@icestonetech.com";
      invalidPara.appendChild(supportLink);
      invalidPara.appendChild(document.createTextNode("."));

      invalidBox.appendChild(invalidPara);
      claimBody.appendChild(invalidBox);
      return { skipSeatsFetch: true };
    }

    var pollTimer = null;

    function clearPollTimer() {
      if (pollTimer !== null) {
        window.clearTimeout(pollTimer);
        pollTimer = null;
      }
    }

    function renderPending(attempt, exhausted) {
      clearElement(claimBody);

      var header = document.createElement("div");
      header.className = "pilot-claim-header";
      var left = document.createElement("div");

      var badge = document.createElement("span");
      badge.className = "status-pill badge-state-amber";
      badge.textContent = exhausted
        ? "Activation Pending · Manual Check Ready"
        : "Pending Activation · Attempt " + attempt + " of " + MAX_CLAIM_POLLS;
      left.appendChild(badge);

      var title = document.createElement("h2");
      title.className = "pilot-claim-title";
      title.textContent = "Activating your license via Stripe Event Relay…";
      left.appendChild(title);

      var subtitle = document.createElement("p");
      subtitle.className = "pilot-claim-subtitle";
      subtitle.textContent = exhausted
        ? "Stripe Event Relay is still finalizing your license for session " + sessionIdParam + ". Select Retry activation check below to poll again."
        : "Waiting for webhook activation for session " + sessionIdParam + ". Checking automatically every 2.5 seconds.";
      left.appendChild(subtitle);

      header.appendChild(left);
      claimBody.appendChild(header);

      if (exhausted) {
        var actions = document.createElement("div");
        actions.className = "pilot-claim-actions";
        var retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn btn-primary";
        retryBtn.textContent = "Retry activation check";
        retryBtn.addEventListener("click", function () {
          pollOnboardingStatus(1);
        });
        actions.appendChild(retryBtn);
        claimBody.appendChild(actions);
      }
    }

    function renderReady(data) {
      clearElement(claimBody);

      var header = document.createElement("div");
      header.className = "pilot-claim-header";
      var left = document.createElement("div");

      var badge = document.createElement("span");
      badge.className = "status-pill badge-state-green";
      badge.textContent = "License Active · One-Time Onboarding Claim";
      left.appendChild(badge);

      var title = document.createElement("h2");
      title.className = "pilot-claim-title";
      title.textContent = "Your Icestone BYOC License Credentials";
      left.appendChild(title);

      var subtitle = document.createElement("p");
      subtitle.className = "pilot-claim-subtitle";
      subtitle.textContent =
        "Store these credentials in AWS Secrets Manager or your CI runner secrets, then deploy your single-tenant AWS BYOC stack.";
      left.appendChild(subtitle);

      header.appendChild(left);
      claimBody.appendChild(header);

      var warning = document.createElement("div");
      warning.className = "pilot-claim-warning";
      warning.textContent = "One-time display — copy and save in your CI/AWS Secrets Manager now";
      claimBody.appendChild(warning);

      var grid = document.createElement("div");
      grid.className = "pilot-claim-grid";

      grid.appendChild(
        createClaimField({
          label: "Plan ID",
          codeId: "claim-plan-id",
          value: String(data.plan_id || ""),
          copyable: false
        })
      );

      grid.appendChild(
        createClaimField({
          label: "ICESTONE_LICENSE_ID",
          codeId: "claim-license-id",
          value: String(data.license_id || ""),
          copyable: true,
          copyLabel: "Copy license_id"
        })
      );

      grid.appendChild(
        createClaimField({
          label: "ICESTONE_GRACE_TOKEN (72h Ed25519 Fail-Open)",
          codeId: "claim-grace-token",
          value: String(data.grace_token || ""),
          copyable: true,
          copyLabel: "Copy grace_token",
          fullWidth: true,
          hint:
            (data.kid ? "Key ID: " + String(data.kid) : "Signed Ed25519") +
            (data.expires_at ? " · Expires: " + String(data.expires_at) : "")
        })
      );

      grid.appendChild(
        createClaimField({
          label: "License Heartbeat Endpoint (<= 512B)",
          codeId: "claim-heartbeat-url",
          value: ACTIVE_HEARTBEAT_URL,
          copyable: true,
          copyLabel: "Copy endpoint",
          fullWidth: true
        })
      );

      var apiHeartbeat = typeof data.heartbeat_url === "string" ? data.heartbeat_url.trim() : "";
      if (apiHeartbeat && apiHeartbeat !== ACTIVE_HEARTBEAT_URL) {
        grid.appendChild(
          createClaimField({
            label: "Active Environment Heartbeat Endpoint",
            codeId: "claim-env-heartbeat-url",
            value: apiHeartbeat,
            copyable: true,
            copyLabel: "Copy sandbox endpoint",
            fullWidth: true
          })
        );
      }

      grid.appendChild(
        createClaimField({
          label: "Single-Tenant AWS BYOC Deploy Command",
          codeId: "claim-byoc-deploy-cmd",
          value: BYOC_DEPLOY_COMMAND,
          copyable: true,
          copyLabel: "Copy command",
          fullWidth: true
        })
      );

      claimBody.appendChild(grid);

      var metaParts = [];
      if (typeof data.grace_ttl_seconds === "number") {
        metaParts.push("Grace TTL: " + data.grace_ttl_seconds + "s");
      }
      if (data.onboarding_claimed_at) {
        metaParts.push("Claimed at: " + String(data.onboarding_claimed_at));
      }
      if (data.shadow_pilot_webhook_url) {
        metaParts.push("Shadow Pilot Webhook: " + String(data.shadow_pilot_webhook_url));
      }
      if (metaParts.length > 0) {
        var metaLine = document.createElement("p");
        metaLine.className = "pilot-claim-meta";
        metaLine.textContent = metaParts.join(" · ");
        claimBody.appendChild(metaLine);
      }
    }

    function renderFailClosed() {
      clearElement(claimBody);

      var header = document.createElement("div");
      header.className = "pilot-claim-header";
      var left = document.createElement("div");

      var badge = document.createElement("span");
      badge.className = "status-pill badge-state-red";
      badge.textContent = "One-Time Token Unavailable";
      left.appendChild(badge);

      var title = document.createElement("h2");
      title.className = "pilot-claim-title";
      title.textContent = "Onboarding Token Claim Blocked";
      left.appendChild(title);

      header.appendChild(left);
      claimBody.appendChild(header);

      var errBox = document.createElement("div");
      errBox.className = "pilot-claim-error";

      var errPara = document.createElement("p");
      errPara.appendChild(
        document.createTextNode(
          "This one-time onboarding token has already been claimed (or session expired). Contact "
        )
      );
      var mailLink = document.createElement("a");
      mailLink.href = "mailto:support@icestonetech.com";
      mailLink.textContent = "support@icestonetech.com";
      errPara.appendChild(mailLink);
      errPara.appendChild(document.createTextNode(" if you need a key rotation."));

      errBox.appendChild(errPara);
      claimBody.appendChild(errBox);
    }

    function pollOnboardingStatus(attempt) {
      clearPollTimer();
      renderPending(attempt, false);

      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timeoutId = controller
        ? window.setTimeout(function () {
            controller.abort();
          }, 8000)
        : null;

      var statusUrl =
        claimApiBase +
        "/v1/billing/onboarding-status?session_id=" +
        encodeURIComponent(sessionIdParam);

      fetch(statusUrl, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          return res
            .json()
            .catch(function () {
              return {};
            })
            .then(function (body) {
              return { status: res.status, body: body || {} };
            });
        })
        .then(function (result) {
          if (
            result.status === 200 &&
            result.body &&
            result.body.status === "ready" &&
            result.body.license_id &&
            result.body.grace_token
          ) {
            renderReady(result.body);
            return;
          }

          if (result.status === 202) {
            if (attempt < MAX_CLAIM_POLLS) {
              pollTimer = window.setTimeout(function () {
                pollOnboardingStatus(attempt + 1);
              }, CLAIM_POLL_INTERVAL_MS);
            } else {
              renderPending(attempt, true);
            }
            return;
          }

          renderFailClosed();
        })
        .catch(function () {
          renderFailClosed();
        })
        .finally(function () {
          if (timeoutId !== null) window.clearTimeout(timeoutId);
        });
    }

    pollOnboardingStatus(1);
    return { skipSeatsFetch: false };
  }

  initSandboxEnvironmentChrome();
  var claimInitResult = initPostCheckoutClaimCard();
  renderSeatState();
  if (!claimInitResult.skipSeatsFetch) {
    fetchLiveFoundingSeats(state.apiBase);
  }
})();
