/* =========================================================
   EMAIL CONFIGURATION
   ---------------------------------------------------------
   1. Sign up FREE at https://www.emailjs.com
   2. Add Email Service (Gmail/Outlook) → copy Service ID
   3. Create Email Template → copy Template ID
      Template BODY must contain only:  {{{message}}}
      (Triple braces render HTML — double braces escape it)
   4. Account → General → copy Public Key
   5. Replace the four values below
   ========================================================= */
var CFG = {
  serviceId: "service_XXXXXXX",
  templateId: "template_XXXXXXX",
  publicKey: "XXXXXXXXXXXXXXXXXXXX",
  toEmail: "myemail@gmail.com",
};

/* =========================================================
   DATA
   ========================================================= */
var TIERS = [
  {
    id: "t1",
    label: "Provide 10 Hot Meals",
    amount: 50,
    meals: 10,
    icon: "&#127858;",
  },
  {
    id: "t2",
    label: "Provide 25 Hot Meals",
    amount: 100,
    meals: 25,
    icon: "&#129368;",
  },
  {
    id: "t3",
    label: "Provide 50 Hot Meals",
    amount: 200,
    meals: 50,
    icon: "&#127835;",
  },
  {
    id: "t4",
    label: "Provide 75 Hot Meals",
    amount: 300,
    meals: 75,
    icon: "&#127806;",
  },
];

var MONTHLY_OPTS = [8, 15, 30, 60, 150, 250];

var COINS = [
  {
    id: "btc",
    sym: "BTC",
    name: "Bitcoin",
    icon: "&#8383;",
    clr: "#f7931a",
    addr: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
    net: "Bitcoin Network (BTC)",
    warn: "Only send BTC on the Bitcoin network. Sending on any other chain will permanently destroy your funds.",
  },
  {
    id: "eth",
    sym: "ETH",
    name: "Ethereum",
    icon: "&#926;",
    clr: "#627eea",
    addr: "0x3A9f7bC842e110dF8aA3B92cF5D0f4b2E7c84Bc",
    net: "Ethereum Mainnet (ERC-20)",
    warn: "Only send ETH on the Ethereum mainnet. Do NOT use BSC, Polygon, Arbitrum or other networks.",
  },
  {
    id: "usdt",
    sym: "USDT",
    name: "Tether USD",
    icon: "&#8366;",
    clr: "#26a17b",
    addr: "0x3A9f7bC842e110dF8aA3B92cF5D0f4b2E7c84Bc",
    net: "ERC-20 (Ethereum) or TRC-20 (TRON)",
    warn: "Confirm your network before sending. ERC-20 and TRC-20 are supported. Wrong network = irreversible loss.",
  },
  {
    id: "sol",
    sym: "SOL",
    name: "Solana",
    icon: "&#9711;",
    clr: "#9945ff",
    addr: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    net: "Solana Network",
    warn: "Only send SOL on the Solana mainnet. Confirm the address before sending.",
  },
  {
    id: "bnb",
    sym: "BNB",
    name: "BNB",
    icon: "&#11041;",
    clr: "#f3ba2f",
    addr: "0x3A9f7bC842e110dF8aA3B92cF5D0f4b2E7c84Bc",
    net: "BNB Smart Chain (BEP-20)",
    warn: "Only send BNB on BNB Smart Chain (BEP-20). Do NOT send on the Ethereum (ERC-20) network.",
  },
];

var QR_PAT = [
  [1, 1, 1, 0, 1, 1, 1],
  [1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 0, 1, 0, 1],
  [0, 0, 0, 1, 0, 1, 0],
  [1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 1, 1],
];

/* =========================================================
   STATE
   ========================================================= */
var S = {
  navOpen: false,
  currentPage: "home",
  modal: null,
  activeTier: null,
  falFreq: "once",
  falAmt: 100,
  falCustom: "",
  step: 0,
  tFreq: "once",
  tAmt: null,
  tCustom: "",
  isMonthly: false,
  mAmt: null,
  form: { firstName: "", lastName: "", email: "", phone: "", anonymous: false },
  errors: {},
  touched: {},
  coin: null,
  copied: false,
  txId: "",
  proofFile: null,
  proofErr: "",
  submitting: false,
};

/* =========================================================
   HELPERS
   ========================================================= */
function r5(n) {
  return Math.max(5, Math.round(n / 5) * 5);
}
function mOpts(amt) {
  return [r5(amt * 0.2), r5(amt * 0.5)];
}
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function tDisp() {
  return S.tCustom ? parseFloat(S.tCustom) || 0 : S.tAmt || 0;
}
function fDisp() {
  return S.falCustom ? parseFloat(S.falCustom) || 0 : S.falAmt;
}
function fAmt() {
  return S.isMonthly && S.mAmt ? S.mAmt : tDisp();
}
function fLabel() {
  if (S.isMonthly && S.mAmt) return "$" + S.mAmt + "/month";
  if (S.isMonthly) return "$" + tDisp() + "/month";
  return "$" + tDisp() + " one-time";
}
function runValidate(f) {
  if (f.anonymous) return {};
  var e = {};
  if (!f.firstName.trim()) e.firstName = "First name is required.";
  if (!f.lastName.trim()) e.lastName = "Last name is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
    e.email = "A valid email address is required.";
  if (f.phone && !/^\+?[\d\s\-()\\.]{7,20}$/.test(f.phone))
    e.phone = "Please enter a valid phone number.";
  return e;
}
function fmtDate(ts) {
  return new Date(ts).toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
  });
}

/* =========================================================
   NAVIGATION (hamburger)
   ========================================================= */
function toggleNav() {
  S.navOpen = !S.navOpen;
  var ham = document.getElementById("hamburger");
  var drawer = document.getElementById("nav-drawer");
  if (ham) {
    ham.classList.toggle("open", S.navOpen);
    ham.setAttribute("aria-expanded", S.navOpen);
  }
  if (drawer) {
    drawer.classList.toggle("open", S.navOpen);
    drawer.setAttribute("aria-hidden", !S.navOpen);
  }
}
function closeNav() {
  S.navOpen = false;
  var ham = document.getElementById("hamburger");
  var drawer = document.getElementById("nav-drawer");
  if (ham) {
    ham.classList.remove("open");
    ham.setAttribute("aria-expanded", "false");
  }
  if (drawer) {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }
}

/* =========================================================
   SPA ROUTER
   ========================================================= */
function navigate(page, push) {
  if (page === S.currentPage) {
    closeNav();
    return;
  }
  closeNav();

  var curr = document.getElementById("page-" + S.currentPage);
  var next = document.getElementById("page-" + page);
  if (!next) return;

  /* Animate out current page */
  if (curr && curr.classList.contains("is-active")) {
    curr.classList.add("is-leaving");
    curr.classList.remove("is-active");
    setTimeout(function () {
      curr.classList.remove("is-leaving");
    }, 260);
  }

  /* Animate in next page after brief delay */
  setTimeout(function () {
    next.classList.add("is-active");
    window.scrollTo({ top: 0, behavior: "instant" });
    initPage(page);
  }, 130);

  S.currentPage = page;
  updateNavActive(page);
  if (push !== false) {
    history.pushState({ page: page }, "", "#" + page);
  }
}

function updateNavActive(page) {
  var els = document.querySelectorAll("[data-page]");
  for (var i = 0; i < els.length; i++) {
    els[i].classList.toggle(
      "active",
      els[i].getAttribute("data-page") === page,
    );
  }
}

function initPage(page) {
  /* Wait a tick for CSS display:block to take effect before observing */
  setTimeout(function () {
    if (page === "about") {
      initTilt();
      observeReveal();
    } else if (page === "impact") {
      observeReveal();
      animateBars();
      animateCounters();
    } else if (page === "transparency") {
      observeReveal();
      animateBars();
    } else if (page === "contact") {
      observeReveal();
    }
    /* home: nothing special */
  }, 60);
}

function initRouter() {
  /* Handle back/forward */
  window.addEventListener("popstate", function (e) {
    var page = e.state && e.state.page ? e.state.page : "home";
    navigate(page, false);
  });
  /* Handle initial URL hash */
  var hash = window.location.hash.replace("#", "");
  var valid = ["home", "about", "impact", "transparency", "contact"];
  var found = false;
  for (var i = 0; i < valid.length; i++) {
    if (valid[i] === hash) {
      found = true;
      break;
    }
  }
  if (found && hash !== "home") {
    navigate(hash, false);
  } else {
    history.replaceState({ page: "home" }, "", "#home");
  }
}

/* =========================================================
   PAGE ANIMATION HELPERS
   ========================================================= */

/* 3D tilt effect on .tilt-card elements inside active section */
function initTilt() {
  var active = document.querySelector(".page-section.is-active");
  if (!active) return;
  var cards = active.querySelectorAll(".tilt-card");
  for (var i = 0; i < cards.length; i++) {
    (function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateX(" +
          -y * 14 +
          "deg) rotateY(" +
          x * 14 +
          "deg) scale(1.02)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform =
          "perspective(900px) rotateX(0) rotateY(0) scale(1)";
      });
    })(cards[i]);
  }
}

/* IntersectionObserver scroll-reveal on active page */
function observeReveal() {
  var active = document.querySelector(".page-section.is-active");
  if (!active) return;
  var io = new IntersectionObserver(
    function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("is-visible");
          io.unobserve(entries[i].target);
        }
      }
    },
    { threshold: 0.1 },
  );
  var reveals = active.querySelectorAll(".reveal");
  for (var j = 0; j < reveals.length; j++) {
    io.observe(reveals[j]);
  }
}

/* Animate [data-target] counters with easing */
function animateCounters() {
  var active = document.querySelector(".page-section.is-active");
  if (!active) return;
  var els = active.querySelectorAll("[data-target]");
  for (var i = 0; i < els.length; i++) {
    (function (el) {
      var target = parseInt(el.getAttribute("data-target")) || 0;
      var duration = 2200;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var ease = 1 - Math.pow(1 - p, 3); /* cubic ease-out */
        el.textContent = Math.floor(ease * target).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString();
      }
      requestAnimationFrame(step);
    })(els[i]);
  }
}

/* Animate [data-width] progress bars */
function animateBars() {
  var active = document.querySelector(".page-section.is-active");
  if (!active) return;
  var bars = active.querySelectorAll("[data-width]");
  for (var i = 0; i < bars.length; i++) {
    (function (bar) {
      var w = bar.getAttribute("data-width");
      bar.style.width = "0%";
      setTimeout(function () {
        bar.style.width = w;
      }, 220);
    })(bars[i]);
  }
}

/* =========================================================
   CONTACT FORM
   ========================================================= */
function submitContact() {
  var nameEl = document.getElementById("cf-name");
  var emEl = document.getElementById("cf-email");
  var subEl = document.getElementById("cf-subject");
  var msgEl = document.getElementById("cf-message");
  var errEl = document.getElementById("cf-err");
  var btn = document.getElementById("cf-submit");

  var name = nameEl ? nameEl.value.trim() : "";
  var email = emEl ? emEl.value.trim() : "";
  var subject = subEl ? subEl.value.trim() : "";
  var message = msgEl ? msgEl.value.trim() : "";

  if (errEl) errEl.style.display = "none";

  if (!name || !email || !message) {
    if (errEl) {
      errEl.textContent = "Please fill in your name, email, and message.";
      errEl.style.display = "block";
    }
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (errEl) {
      errEl.textContent = "Please enter a valid email address.";
      errEl.style.display = "block";
    }
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML =
      '<span class="spin-row"><span class="spinner"></span> Sending&hellip;</span>';
  }

  var params = {
    to_email: CFG.toEmail,
    from_name: name,
    reply_to: email,
    subject: "[Contact] " + (subject || "Message from " + name),
    message: buildContactHTML(name, email, subject, message),
  };

  if (CFG.serviceId.indexOf("XXXXX") !== -1) {
    console.info("[Dev] Contact form payload:", params);
    showCFSuccess();
    return;
  }

  try {
    emailjs.init(CFG.publicKey);
  } catch (ex) {}
  emailjs
    .send(CFG.serviceId, CFG.templateId, params)
    .then(function () {
      showCFSuccess();
    })
    .catch(function (err) {
      console.error("EmailJS error:", err);
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = "Send Message &rarr;";
      }
      if (errEl) {
        errEl.textContent =
          "Failed to send. Please try again or email us directly.";
        errEl.style.display = "block";
      }
    });
}

function showCFSuccess() {
  var formBody = document.getElementById("cf-form-body");
  var success = document.getElementById("cf-success");
  if (formBody) formBody.style.display = "none";
  if (success) success.style.display = "block";
}

function resetCF() {
  var formBody = document.getElementById("cf-form-body");
  var success = document.getElementById("cf-success");
  var btn = document.getElementById("cf-submit");
  var errEl = document.getElementById("cf-err");
  var inputs = ["cf-name", "cf-email", "cf-subject", "cf-message"];
  if (formBody) formBody.style.display = "block";
  if (success) success.style.display = "none";
  if (btn) {
    btn.disabled = false;
    btn.innerHTML = "Send Message &rarr;";
  }
  if (errEl) errEl.style.display = "none";
  for (var i = 0; i < inputs.length; i++) {
    var el = document.getElementById(inputs[i]);
    if (el) el.value = "";
  }
}

function buildContactHTML(name, email, subject, message) {
  function cRow(label, value, even) {
    var bg = even ? "#ffffff" : "#f9f8f6";
    return (
      "<tr>" +
      '<td style="padding:10px 16px;font-size:13px;color:#6b7280;font-family:Arial,sans-serif;width:120px;border-bottom:1px solid #e0eaff;white-space:nowrap;background-color:' +
      bg +
      '" bgcolor="' +
      bg +
      '">' +
      label +
      "</td>" +
      '<td style="padding:10px 16px;font-size:13px;color:#111827;font-weight:600;font-family:Arial,sans-serif;border-bottom:1px solid #e0eaff;word-break:break-word;background-color:' +
      bg +
      '" bgcolor="' +
      bg +
      '">' +
      esc(value) +
      "</td>" +
      "</tr>"
    );
  }
  return (
    '<!DOCTYPE html><html><head><meta charset="UTF-8"></head>' +
    '<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif">' +
    '<table width="600" style="max-width:100%;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e0e0e0" cellpadding="0" cellspacing="0">' +
    '<tr><td style="background:linear-gradient(135deg,#142f6e,#2668D2);padding:22px 28px">' +
    '<p style="margin:0;font-size:18px;font-weight:700;color:#fff;font-family:Georgia,serif">&#128203; Contact Form Submission</p>' +
    '<p style="margin:4px 0 0;font-size:12px;color:rgba(255,255,255,.6)">' +
    fmtDate(Date.now()) +
    "</p>" +
    "</td></tr>" +
    '<tr><td style="padding:24px 28px">' +
    '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #e0eaff;margin-bottom:20px">' +
    cRow("Name", name, true) +
    cRow("Email", email, false) +
    cRow("Subject", subject || "(No subject)", true) +
    "</table>" +
    '<p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:.08em;color:#9ca3af;text-transform:uppercase">Message</p>' +
    '<div style="background:#f9f8ff;border:1px solid #e0eaff;border-radius:8px;padding:16px;font-size:14px;color:#374151;line-height:1.75">' +
    esc(message).replace(/\n/g, "<br>") +
    "</div>" +
    "</td></tr>" +
    '<tr><td style="background:#f9f8f6;padding:14px 28px;text-align:center;border-top:1px solid #e0eaff">' +
    '<p style="margin:0;font-size:12px;color:#9ca3af">Spotlight Humanity Contact System</p>' +
    "</td></tr>" +
    "</table></body></html>"
  );
}

/* =========================================================
   FAQ ACCORDION
   ========================================================= */
function toggleFAQ(i) {
  var ans = document.getElementById("faq-" + i);
  if (!ans) return;
  var arrows = document.querySelectorAll(".faq-arrow");
  var isOpen = ans.classList.contains("open");
  /* Close all */
  var allAns = document.querySelectorAll(".faq-ans");
  for (var j = 0; j < allAns.length; j++) {
    allAns[j].style.maxHeight = "0px";
    allAns[j].style.opacity = "0";
    allAns[j].classList.remove("open");
    var el = document.querySelectorAll(".faq-item")[j];
    if (el) el.setAttribute("aria-expanded", "false");
    if (arrows[j]) arrows[j].style.transform = "rotate(0deg)";
  }
  /* Open clicked if it was closed */
  if (!isOpen) {
    ans.style.maxHeight = ans.scrollHeight + "px";
    ans.style.opacity = "1";
    ans.classList.add("open");
    var item = document.querySelectorAll(".faq-item")[i];
    if (item) item.setAttribute("aria-expanded", "true");
    if (arrows[i]) arrows[i].style.transform = "rotate(180deg)";
  }
}

/* =========================================================
   MODAL OPEN / CLOSE
   ========================================================= */
function openFAL() {
  closeNav();
  S.modal = "fal";
  S.falFreq = "once";
  S.falAmt = 100;
  S.falCustom = "";
  renderModal();
  document.body.style.overflow = "hidden";
}

function openTier(tierId) {
  closeNav();
  var tier = null;
  for (var i = 0; i < TIERS.length; i++) {
    if (TIERS[i].id === tierId) {
      tier = TIERS[i];
      break;
    }
  }
  if (!tier) return;
  S.modal = "tier";
  S.activeTier = tier;
  S.step = 0;
  S.tFreq = "once";
  S.tAmt = tier.amount;
  S.tCustom = "";
  S.isMonthly = false;
  S.mAmt = null;
  S.form = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    anonymous: false,
  };
  S.errors = {};
  S.touched = {};
  S.coin = null;
  S.copied = false;
  S.txId = "";
  S.proofFile = null;
  S.proofErr = "";
  S.submitting = false;
  renderModal();
  document.body.style.overflow = "hidden";
}

function openTierFromFAL() {
  var amt = fDisp();
  if (!amt) return;
  closeNav();
  S.activeTier = {
    id: "fal",
    label: "Feed a Life",
    amount: amt,
    meals: Math.round(amt / 4),
    icon: "&#127869;",
  };
  S.modal = "tier";
  S.tFreq = S.falFreq;
  S.tAmt = amt;
  S.tCustom = "";
  S.isMonthly = S.falFreq === "monthly";
  S.mAmt = null;
  S.step = S.falFreq === "once" ? 1 : 2;
  S.form = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    anonymous: false,
  };
  S.errors = {};
  S.touched = {};
  S.coin = null;
  S.copied = false;
  S.txId = "";
  S.proofFile = null;
  S.proofErr = "";
  S.submitting = false;
  renderModal();
}

function closeModal() {
  S.modal = null;
  var root = document.getElementById("modal-root");
  root.classList.remove("active");
  root.innerHTML = "";
  document.body.style.overflow = "";
  document.removeEventListener("keydown", handleEsc);
}

/* =========================================================
   RENDER MODAL
   ========================================================= */
function renderModal() {
  var root = document.getElementById("modal-root");
  root.innerHTML = S.modal === "fal" ? getFALModalHTML() : getTierModalHTML();
  root.classList.add("active");
  attachFileEvents();
  document.addEventListener("keydown", handleEsc);
}
function rerenderFAL() {
  var p = document.getElementById("fal-pay-panel");
  if (p) p.innerHTML = getFALPayHTML();
}
function rerenderPay(refocusId) {
  var p = document.getElementById("tier-pay-panel");
  if (!p) return;
  p.innerHTML = getPayContent();
  attachFileEvents();
  if (refocusId) {
    var el = document.getElementById(refocusId);
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(el.value.length, el.value.length);
      } catch (e) {}
    }
  }
}
function handleEsc(e) {
  if (e.key === "Escape") closeModal();
}
function attachFileEvents() {
  var fi = document.getElementById("proof-file-input");
  if (fi) {
    fi.addEventListener("change", function () {
      if (this.files && this.files[0]) {
        S.proofFile = this.files[0];
        S.proofErr = "";
        rerenderPay();
      }
    });
  }
  var dz = document.getElementById("drop-zone");
  if (dz) {
    dz.addEventListener("dragover", function (e) {
      e.preventDefault();
      this.classList.add("dragover");
    });
    dz.addEventListener("dragleave", function () {
      this.classList.remove("dragover");
    });
    dz.addEventListener("drop", function (e) {
      e.preventDefault();
      this.classList.remove("dragover");
      var f = e.dataTransfer.files[0];
      if (f) {
        S.proofFile = f;
        S.proofErr = "";
        rerenderPay();
      }
    });
  }
}

/* =========================================================
   FAL MODAL HTML
   ========================================================= */
function getFALModalHTML() {
  return (
    '<div class="fal-modal" role="document">' +
    '<div class="story">' +
    '<div class="story-img">&#127757;</div>' +
    '<div><p class="story-eyebrow">ACTIVE CAMPAIGN</p>' +
    '<h2 class="story-title">Nourish Hope,<br>One Meal at a Time</h2></div>' +
    '<p class="story-body-txt">Spotlight Humanity is on the ground, serving hot meals daily to refugees &mdash; because no one should go to bed hungry.</p>' +
    '<div class="story-pts">' +
    '<div class="story-pt"><span class="story-dot" style="background:#60a5fa22;border:1px solid #60a5fa55"><span style="color:#60a5fa">&#9679;</span></span><span>365 Days a Year, We Serve.</span></div>' +
    '<div class="story-pt"><span class="story-dot" style="background:#f0b42922;border:1px solid #f0b42955"><span style="color:#f0b429">&#9679;</span></span><span>Every Meal is a Lifeline.</span></div>' +
    '<div class="story-pt"><span class="story-dot" style="background:#a4cafe22;border:1px solid #a4cafe55"><span style="color:#a4cafe">&#9679;</span></span><span>Your Donation = A Hot Meal for Someone in Need.</span></div>' +
    "</div>" +
    '<div class="story-chips"><span class="chip">&#128274; Secure</span><span class="chip">&#10003; 501(c)(3)</span><span class="chip">&#9889; Zakat Eligible</span></div>' +
    '<p class="story-ein">501(c)(3) nonprofit. Donations are tax-deductible. EIN: 33-1754908</p>' +
    "</div>" +
    '<div class="pay-panel" id="fal-pay-panel">' +
    getFALPayHTML() +
    "</div>" +
    "</div>"
  );
}
function getFALPayHTML() {
  var amts =
    S.falFreq === "once" ? [50, 100, 150, 200, 300, 500] : MONTHLY_OPTS;
  var amt = fDisp();
  var btns = amts
    .map(function (a) {
      return (
        '<button class="g3-btn' +
        (S.falAmt === a && !S.falCustom ? " act" : "") +
        '" onclick="falSetAmt(' +
        a +
        ')">$' +
        a +
        "</button>"
      );
    })
    .join("");
  var hint =
    amt > 0
      ? '<div class="impact-hint">&#127858; $' +
        amt +
        " provides ~<strong>" +
        Math.round(amt / 4) +
        " hot meals</strong> to families in need.</div>"
      : "";
  return (
    '<div class="pay-head">' +
    '<div class="secure-lbl">&#128274; Secure donation</div>' +
    '<button class="close-btn" onclick="closeModal()" aria-label="Close">&#215;</button>' +
    "</div>" +
    '<div class="freq-row">' +
    '<button class="freq-btn' +
    (S.falFreq === "once" ? " act" : "") +
    '" onclick="falSetFreq(\'once\')">Give once</button>' +
    '<button class="freq-btn freq-m' +
    (S.falFreq === "monthly" ? " act-m" : "") +
    '" onclick="falSetFreq(\'monthly\')">&#10084;&#65039; Monthly</button>' +
    "</div>" +
    '<div class="amt-grid-3">' +
    btns +
    "</div>" +
    '<div class="pinput-wrap"><span class="p-pfx">$</span>' +
    '<input id="fal-custom" class="p-input" type="number" min="1" placeholder="Other amount" value="' +
    esc(S.falCustom) +
    '" oninput="falInputAmt(this.value)" aria-label="Custom amount"></div>' +
    hint +
    '<button class="btn-donate"' +
    (!amt ? " disabled" : "") +
    ' onclick="openTierFromFAL()">Donate &rarr;</button>' +
    '<div class="faq-row"><a class="faq-a" href="#">Is my donation secure?</a><a class="faq-a" href="#">Tax-deductible?</a><a class="faq-a" href="#">Cancel recurring?</a></div>'
  );
}

/* =========================================================
   TIER MODAL HTML
   ========================================================= */
function getTierModalHTML() {
  return (
    '<div class="tier-modal" role="document">' +
    '<div class="tier-story">' +
    '<div class="tier-collage">' +
    '<div class="cell" style="background:#dbeafe">&#129306;</div>' +
    '<div class="cell" style="background:#e0f2fe">&#128106;</div>' +
    '<div class="cell" style="background:#c7d2fe">&#129306;</div>' +
    '<div class="cell" style="background:#fde68a">&#127838;</div>' +
    '<div class="collage-overlay"><p class="col-sm">LET\'S BUILD A BETTER</p><p class="col-lg">Tomorrow!</p></div>' +
    "</div>" +
    '<div class="tier-story-body">' +
    '<div class="tier-org-row"><div class="tier-org-icon">&#127807;</div>' +
    '<p class="tier-camp-name">Nourish Hope,<br>One Meal at a Time &#128522;&#10024;</p></div>' +
    '<p class="tier-desc">Spotlight Humanity is on the ground serving hot meals daily to refugees &mdash; because no one should go to bed hungry.</p>' +
    '<p class="tier-ein">501(c)(3) nonprofit. Donations are tax-deductible. EIN: 33-1754908</p>' +
    '<div class="tier-pt"><span class="tier-dot" style="background:#2668D218;border:1px solid #2668D240"><span style="color:#2668D2;font-size:9px">&#9679;</span></span><span>365 Days a Year, We Serve.</span></div>' +
    '<div class="tier-pt"><span class="tier-dot" style="background:#f0b42918;border:1px solid #f0b42940"><span style="color:#f0b429;font-size:9px">&#9679;</span></span><span>Every Meal is a Lifeline.</span></div>' +
    '<div class="tier-pt"><span class="tier-dot" style="background:#e74c3c18;border:1px solid #e74c3c40"><span style="color:#e74c3c;font-size:9px">&#9679;</span></span><span>Your Donation = A Hot Meal for Someone in Need.</span></div>' +
    "</div></div>" +
    '<div class="pay-panel" id="tier-pay-panel">' +
    getPayContent() +
    "</div>" +
    "</div>"
  );
}

/* =========================================================
   PAY PANEL STEPS
   ========================================================= */
function getPayContent() {
  if (S.step === 0) return step0();
  if (S.step === 1) return step1();
  if (S.step === 2) return step2();
  if (S.step === 3) return step3();
  if (S.step === 4) return step4();
  return step0();
}

/* —— STEP 0: Amount —— */
function step0() {
  var td = tDisp();
  var rows = "";
  if (S.tFreq === "once") {
    rows = TIERS.map(function (t) {
      var act = S.tAmt === t.amount && !S.tCustom ? " act" : "";
      return (
        '<button class="amt-list-item' +
        act +
        '" onclick="setTAmt(' +
        t.amount +
        ')">' +
        '<span class="ali-price">$' +
        t.amount +
        "</span>" +
        '<span class="ali-label">' +
        esc(t.label) +
        "</span></button>"
      );
    }).join("");
  } else {
    rows = MONTHLY_OPTS.map(function (a) {
      var act = S.tAmt === a && !S.tCustom ? " act" : "";
      return (
        '<button class="amt-list-item' +
        act +
        '" onclick="setTAmt(' +
        a +
        ')">' +
        '<span class="ali-price">$' +
        a +
        '<span class="ali-mo">/month</span></span>' +
        '<span class="ali-label">Monthly recurring gift</span></button>'
      );
    }).join("");
  }
  return (
    '<div class="pay-head">' +
    '<div class="secure-lbl">&#128274; Secure donation</div>' +
    '<button class="close-btn" onclick="closeModal()" aria-label="Close">&#215;</button>' +
    "</div>" +
    '<div class="freq-row">' +
    '<button class="freq-btn' +
    (S.tFreq === "once" ? " act" : "") +
    '" onclick="setTFreq(\'once\')">Give once</button>' +
    '<button class="freq-btn freq-m' +
    (S.tFreq === "monthly" ? " act-m" : "") +
    '" onclick="setTFreq(\'monthly\')">&#10084;&#65039; Monthly</button>' +
    "</div>" +
    rows +
    '<div class="pinput-wrap" style="margin-top:4px"><span class="p-pfx">$</span>' +
    '<input id="t-custom" class="p-input" type="number" min="1" placeholder="Other amount" value="' +
    esc(S.tCustom) +
    '" oninput="tInputAmt(this.value)" aria-label="Custom amount"></div>' +
    '<button class="btn-donate"' +
    (!td ? " disabled" : "") +
    ' onclick="goStep1()">Donate &rarr;</button>' +
    '<div class="faq-row"><a class="faq-a" href="#">Is my donation secure?</a><a class="faq-a" href="#">Tax-deductible?</a><a class="faq-a" href="#">Cancel recurring?</a></div>'
  );
}

/* —— STEP 1: Monthly upsell —— */
function step1() {
  var td = tDisp();
  var opts = mOpts(td);
  var cards = opts
    .map(function (opt, i) {
      return (
        '<button class="upsell-card' +
        (i === 0 ? " best" : "") +
        '" onclick="chooseMonthly(' +
        opt +
        ')">' +
        (i === 0 ? '<span class="best-badge">MOST IMPACTFUL</span>' : "") +
        '<div class="u-amt">Donate $' +
        opt +
        "/Month</div>" +
        '<div class="u-sub">Just $' +
        opt +
        '/month &mdash; provides <strong style="color:#1a4fa8">' +
        Math.round((opt * 12) / 4) +
        " meals/year</strong>. Cancel anytime.</div>" +
        "</button>"
      );
    })
    .join("");
  return (
    '<div class="pay-head">' +
    '<button class="back-btn" onclick="gotoStep(0)">&#8592; Back</button>' +
    '<button class="close-btn" onclick="closeModal()" aria-label="Close">&#215;</button>' +
    "</div>" +
    '<div class="upsell-intro">' +
    '<p class="u-eyebrow">MAKE A BIGGER IMPACT</p>' +
    '<h3 class="u-title">Would you like to become a monthly supporter?</h3>' +
    '<p class="u-body">Monthly donors create sustained change. A smaller recurring gift often has greater long-term impact.</p>' +
    "</div>" +
    cards +
    '<button class="upsell-skip" onclick="keepOnce()">No, keep my one-time <strong>$' +
    td +
    "</strong> gift</button>"
  );
}

/* —— STEP 2: Personal info —— */
function step2() {
  var f = S.form;
  var er = S.errors;
  var to = S.touched;
  var fa = fAmt();
  var fl = fLabel();
  var stepBack = S.tFreq === "once" ? 1 : 0;
  var dis = f.anonymous ? " disabled" : "";
  var greyFn = f.anonymous ? " opacity-half" : "";

  var anonBanner = f.anonymous
    ? '<div class="anon-banner"><span style="font-size:18px">&#128584;</span>' +
      '<div><div style="font-weight:700;font-size:14px;color:#1a4fa8">You\'re donating anonymously</div>' +
      '<div style="font-size:12px;color:#4a8fe8;margin-top:2px;line-height:1.5">Your personal details will not be recorded. Proceed directly to payment.</div>' +
      "</div></div>"
    : "";

  var fnErr =
    to.firstName && er.firstName
      ? '<p class="f-err">&#9888; ' + esc(er.firstName) + "</p>"
      : "";
  var lnErr =
    to.lastName && er.lastName
      ? '<p class="f-err">&#9888; ' + esc(er.lastName) + "</p>"
      : "";
  var emErr =
    to.email && er.email
      ? '<p class="f-err">&#9888; ' + esc(er.email) + "</p>"
      : "";
  var phErr =
    to.phone && er.phone
      ? '<p class="f-err">&#9888; ' + esc(er.phone) + "</p>"
      : "";

  var anonCheckbox = !S.isMonthly
    ? '<div class="anon-row" onclick="toggleAnon()" role="checkbox" aria-checked="' +
      f.anonymous +
      '" tabindex="0" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();toggleAnon()}">' +
      '<div class="anon-box' +
      (f.anonymous ? " checked" : "") +
      '" aria-hidden="true">' +
      (f.anonymous
        ? '<span style="color:#fff;font-size:11px;font-weight:900;line-height:1">&#10003;</span>'
        : "") +
      "</div>" +
      '<div><div style="font-size:14px;font-weight:600;color:#1c1c1e">Donate anonymously</div>' +
      '<div style="font-size:12px;color:#9ca3af;margin-top:2px;line-height:1.5">Your name will not appear in any donor list or impact report.</div>' +
      "</div></div>"
    : '<div style="margin-bottom:18px"></div>';

  return (
    '<div class="pay-head">' +
    '<button class="back-btn" onclick="gotoStep(' +
    stepBack +
    ')">&#8592; Back</button>' +
    '<button class="close-btn" onclick="closeModal()" aria-label="Close">&#215;</button>' +
    "</div>" +
    '<div class="stepbar">' +
    '<div class="stepbar-dot" style="flex:1.8;background:#2668D2"></div>' +
    '<div class="stepbar-dot" style="flex:1;background:#e0eaff"></div>' +
    '<div class="stepbar-dot" style="flex:1;background:#e0eaff"></div>' +
    "</div>" +
    '<div class="amt-pill"><div><div class="amt-pill-lbl">YOUR DONATION</div><div class="amt-pill-val">' +
    fl +
    "</div></div>" +
    '<div class="amt-pill-meals">&#127858; ~' +
    Math.round(fa / 4) +
    " meals</div></div>" +
    '<p class="section-title">Your information</p>' +
    anonBanner +
    '<div class="name-grid' +
    greyFn +
    '">' +
    '<div><label class="f-label" for="inp-fn">FIRST NAME' +
    (!f.anonymous ? '<span class="req"> *</span>' : "") +
    "</label>" +
    '<input id="inp-fn" class="f-input' +
    (to.firstName && er.firstName ? " err" : "") +
    '" type="text" placeholder="Jane" value="' +
    esc(f.firstName) +
    '"' +
    dis +
    ' autocomplete="given-name" oninput="setFF(\'firstName\',this.value)" onblur="blurF(\'firstName\')">' +
    fnErr +
    "</div>" +
    '<div><label class="f-label" for="inp-ln">LAST NAME' +
    (!f.anonymous ? '<span class="req"> *</span>' : "") +
    "</label>" +
    '<input id="inp-ln" class="f-input' +
    (to.lastName && er.lastName ? " err" : "") +
    '" type="text" placeholder="Smith" value="' +
    esc(f.lastName) +
    '"' +
    dis +
    ' autocomplete="family-name" oninput="setFF(\'lastName\',this.value)" onblur="blurF(\'lastName\')">' +
    lnErr +
    "</div>" +
    "</div>" +
    '<div class="' +
    (f.anonymous ? "opacity-half" : "") +
    '" style="margin-bottom:14px">' +
    '<label class="f-label" for="inp-em">EMAIL ADDRESS' +
    (!f.anonymous ? '<span class="req"> *</span>' : "") +
    "</label>" +
    '<input id="inp-em" class="f-input' +
    (to.email && er.email ? " err" : "") +
    '" type="email" placeholder="jane@example.com" value="' +
    esc(f.email) +
    '"' +
    dis +
    ' autocomplete="email" oninput="setFF(\'email\',this.value)" onblur="blurF(\'email\')">' +
    emErr +
    "</div>" +
    '<div class="' +
    (f.anonymous ? "opacity-half" : "") +
    '">' +
    '<label class="f-label" for="inp-ph">PHONE <span class="opt">(Optional)</span></label>' +
    '<input id="inp-ph" class="f-input' +
    (to.phone && er.phone ? " err" : "") +
    '" type="tel" placeholder="+1 (555) 000-0000" value="' +
    esc(f.phone) +
    '"' +
    dis +
    ' autocomplete="tel" oninput="setFF(\'phone\',this.value)" onblur="blurF(\'phone\')">' +
    phErr +
    "</div>" +
    anonCheckbox +
    '<button class="btn-donate" onclick="goStep3()">Continue to Payment &rarr;</button>'
  );
}

/* —— STEP 3: Crypto payment —— */
function step3() {
  var fl = fLabel();
  var c = S.coin;

  var coinBtns = COINS.map(function (co) {
    var act = c && c.id === co.id ? " act" : "";
    var sty =
      c && c.id === co.id
        ? ' style="border-color:' + co.clr + ";background:" + co.clr + '12"'
        : "";
    return (
      '<button class="coin-btn' +
      act +
      '"' +
      sty +
      " onclick=\"selectCoin('" +
      co.id +
      '\')" aria-label="' +
      co.name +
      '">' +
      '<span class="c-icon">' +
      co.icon +
      "</span>" +
      '<span class="c-sym" style="color:' +
      (c && c.id === co.id ? co.clr : "#9ca3af") +
      '">' +
      co.sym +
      "</span>" +
      "</button>"
    );
  }).join("");

  var qrSVG = "";
  if (c) {
    var rects = "";
    for (var ri = 0; ri < QR_PAT.length; ri++) {
      for (var ci = 0; ci < QR_PAT[ri].length; ci++) {
        if (QR_PAT[ri][ci]) {
          var fill = ri < 3 && ci < 3 ? c.clr : "#142f6e";
          rects +=
            '<rect x="' +
            (6 + ci * 14) +
            '" y="' +
            (6 + ri * 14) +
            '" width="11" height="11" rx="2" fill="' +
            fill +
            '"/>';
        }
      }
    }
    qrSVG =
      '<svg width="112" height="112" viewBox="0 0 112 112" xmlns="http://www.w3.org/2000/svg">' +
      rects +
      "</svg>";
  }

  var errHtml = S.proofErr
    ? '<div class="proof-error">&#9888; ' + esc(S.proofErr) + "</div>"
    : "";
  var coinDetail = "";
  if (c) {
    var fileLabel = S.proofFile
      ? '<div style="font-size:13px;color:#1a4fa8;font-weight:600">&#10003; ' +
        esc(S.proofFile.name) +
        ' <span style="color:#9ca3af;font-weight:400">(' +
        (S.proofFile.size / 1024).toFixed(1) +
        " KB)</span></div>"
      : '<div class="upload-text"><span style="font-size:20px">&#128206;</span><br>Upload receipt or screenshot<br><span style="font-size:11px">PNG, JPG, PDF &middot; click or drag &amp; drop</span></div>';
    var submitBtn = S.submitting
      ? '<button class="btn-donate" disabled><span class="spin-row"><span class="spinner"></span>Submitting donation...</span></button>'
      : '<button class="btn-donate" onclick="submitProof()">Submit Donation &rarr;</button>';
    coinDetail =
      '<div class="qr-wrap"><div class="qr-box">' +
      qrSVG +
      "</div></div>" +
      '<div class="wallet-box">' +
      '<div class="w-label">WALLET ADDRESS (' +
      c.sym +
      ")</div>" +
      '<div class="w-addr">' +
      esc(c.addr) +
      "</div>" +
      '<button class="copy-btn' +
      (S.copied ? " copied" : "") +
      '" onclick="copyAddr()">' +
      (S.copied ? "&#10003;&nbsp; Copied!" : "&#128203;&nbsp; Copy Address") +
      "</button>" +
      "</div>" +
      '<div class="net-warn"><span style="font-size:16px;flex-shrink:0">&#9888;&#65039;</span>' +
      "<div><strong>Network: " +
      esc(c.net) +
      "</strong><br>" +
      esc(c.warn) +
      "</div></div>" +
      '<div class="proof-box">' +
      '<p class="proof-title">Proof of Payment</p>' +
      '<p class="proof-sub">After sending, provide your Transaction ID or upload a receipt/screenshot so we can verify your donation.</p>' +
      '<input class="proof-txid" type="text" id="txid-input" placeholder="Transaction ID / Hash (e.g. 0xabc123...)" value="' +
      esc(S.txId) +
      '" oninput="updateTxId(this.value)">' +
      '<div class="proof-or">&mdash; or &mdash;</div>' +
      '<div class="upload-zone' +
      (S.proofFile ? " has-file" : "") +
      '" id="drop-zone" onclick="document.getElementById(\'proof-file-input\').click()" role="button" tabindex="0" onkeydown="if(event.key===\'Enter\')document.getElementById(\'proof-file-input\').click()">' +
      '<input type="file" id="proof-file-input" style="display:none" accept="image/png,image/jpeg,image/gif,image/webp,.pdf">' +
      fileLabel +
      "</div></div>" +
      errHtml +
      submitBtn;
  } else {
    coinDetail =
      '<p class="select-hint">Select a cryptocurrency above to view the wallet address &amp; payment details.</p>' +
      errHtml;
  }

  return (
    '<div class="pay-head">' +
    '<button class="back-btn" onclick="gotoStep(2)">&#8592; Back</button>' +
    '<button class="close-btn" onclick="closeModal()" aria-label="Close">&#215;</button>' +
    "</div>" +
    '<div class="stepbar">' +
    '<div class="stepbar-dot" style="flex:1;background:#2668D2"></div>' +
    '<div class="stepbar-dot" style="flex:1.8;background:#2668D2"></div>' +
    '<div class="stepbar-dot" style="flex:1;background:#e0eaff"></div>' +
    "</div>" +
    '<div class="amt-pill"><div><div class="amt-pill-lbl">SENDING</div><div class="amt-pill-val">' +
    fl +
    "</div></div>" +
    '<div style="text-align:right"><div style="font-size:11px;color:#9ca3af;margin-bottom:2px">Platform fee</div><div style="font-size:12px;font-weight:700;color:#1a4fa8">$0 &mdash; 100% to aid</div></div></div>' +
    '<p class="section-title" style="margin-bottom:12px">Select cryptocurrency</p>' +
    '<div class="coin-grid">' +
    coinBtns +
    "</div>" +
    coinDetail
  );
}

/* —— STEP 4: Success —— */
function step4() {
  var f = S.form;
  var fa = fAmt();
  var fl = fLabel();
  var c = S.coin;
  var donor = f.anonymous
    ? "Anonymous"
    : (f.firstName + " " + f.lastName).trim() || "Anonymous";
  var first = f.anonymous ? "" : f.firstName;
  var emailNote =
    !f.anonymous && f.email
      ? ' A confirmation will be sent to <strong style="color:#1c1c1e">' +
        esc(f.email) +
        "</strong>."
      : "";
  var sumRows = [
    ["Amount", fl],
    ["Meals Funded", "~" + Math.round(fa / 4) + " hot meals"],
    ["Cryptocurrency", c ? c.name + " (" + c.sym + ")" : "N/A"],
    ["Donor", donor],
    ["Status", "&#9203; Pending blockchain verification"],
  ]
    .map(function (row) {
      return (
        '<div class="sum-row"><span class="sum-label">' +
        esc(row[0]) +
        '</span><span class="sum-val">' +
        row[1] +
        "</span></div>"
      );
    })
    .join("");
  return (
    '<div style="display:flex;justify-content:flex-end;margin-bottom:4px">' +
    '<button class="close-btn" onclick="closeModal()" aria-label="Close">&#215;</button>' +
    "</div>" +
    '<div class="success-wrap">' +
    '<div class="success-icon">&#10003;</div>' +
    '<h2 class="success-title">Thank you' +
    (first ? ", " + esc(first) : "") +
    "!<br>You just changed a life.</h2>" +
    '<p class="success-body">Your donation of <strong style="color:#1a4fa8">' +
    fl +
    "</strong> has been received and is pending blockchain verification." +
    emailNote +
    "</p>" +
    '<div class="summary-box"><div class="sum-head">DONATION SUMMARY</div>' +
    sumRows +
    "</div>" +
    '<p class="success-note">Our team will verify your transaction within 24 hours and send you a confirmation email.</p>' +
    '<button class="btn-donate" onclick="closeModal()">Back to Spotlight Humanity</button>' +
    "</div>"
  );
}

/* =========================================================
   FAL STATE HANDLERS
   ========================================================= */
function falSetFreq(freq) {
  S.falFreq = freq;
  S.falAmt = freq === "once" ? 100 : 30;
  S.falCustom = "";
  rerenderFAL();
}
function falSetAmt(amt) {
  S.falAmt = amt;
  S.falCustom = "";
  rerenderFAL();
}
function falInputAmt(val) {
  S.falCustom = val;
  S.falAmt = 0;
  var amt = parseFloat(val) || 0;
  var hint = document.querySelector("#fal-pay-panel .impact-hint");
  var btn = document.querySelector("#fal-pay-panel .btn-donate");
  if (amt > 0) {
    var htxt =
      "&#127858; $" +
      amt +
      " provides ~<strong>" +
      Math.round(amt / 4) +
      " hot meals</strong> to families in need.";
    if (hint) {
      hint.innerHTML = htxt;
    } else if (btn) {
      var el = document.createElement("div");
      el.className = "impact-hint";
      el.innerHTML = htxt;
      btn.parentNode.insertBefore(el, btn);
    }
  } else {
    if (hint) hint.remove();
  }
  if (btn) btn.disabled = !amt;
}

/* =========================================================
   TIER STATE HANDLERS
   ========================================================= */
function setTFreq(freq) {
  S.tFreq = freq;
  S.tAmt = freq === "once" ? (S.activeTier ? S.activeTier.amount : 100) : 30;
  S.tCustom = "";
  rerenderPay();
}
function setTAmt(amt) {
  S.tAmt = amt;
  S.tCustom = "";
  rerenderPay();
}
function tInputAmt(val) {
  S.tCustom = val;
  S.tAmt = null;
  var btn = document.querySelector("#tier-pay-panel .btn-donate");
  if (btn) btn.disabled = !(parseFloat(val) || 0);
}
function gotoStep(n) {
  S.step = n;
  rerenderPay();
}
function goStep1() {
  if (!tDisp()) return;
  if (S.tFreq === "monthly") {
    S.isMonthly = true;
    S.step = 2;
  } else S.step = 1;
  rerenderPay();
}
function chooseMonthly(amt) {
  S.isMonthly = true;
  S.mAmt = amt;
  S.step = 2;
  rerenderPay();
}
function keepOnce() {
  S.isMonthly = false;
  S.mAmt = null;
  S.step = 2;
  rerenderPay();
}

/* =========================================================
   FORM HANDLERS
   ========================================================= */
function setFF(key, val) {
  S.form[key] = val;
  if (S.touched[key]) S.errors = runValidate(S.form);
}
function blurF(key) {
  S.touched[key] = true;
  S.errors = runValidate(S.form);
  var idMap = {
    firstName: "inp-fn",
    lastName: "inp-ln",
    email: "inp-em",
    phone: "inp-ph",
  };
  var input = document.getElementById(idMap[key]);
  if (!input) return;
  var err = S.errors[key] || "";
  input.classList.toggle("err", !!err);
  var errEl = input.parentNode.querySelector(".f-err");
  if (err && !errEl) {
    errEl = document.createElement("p");
    errEl.className = "f-err";
    input.parentNode.appendChild(errEl);
  }
  if (errEl) errEl.textContent = err ? "\u26A0 " + err : "";
  if (!err && errEl) errEl.remove();
}
function toggleAnon() {
  S.form.anonymous = !S.form.anonymous;
  S.errors = runValidate(S.form);
  rerenderPay();
  setTimeout(function () {
    var row = document.querySelector(".anon-row");
    if (row) row.focus();
  }, 50);
}
function goStep3() {
  if (!S.form.anonymous) {
    var errs = runValidate(S.form);
    S.touched = { firstName: true, lastName: true, email: true, phone: true };
    S.errors = errs;
    var hasErr = false;
    for (var k in errs) {
      if (errs[k]) {
        hasErr = true;
        break;
      }
    }
    if (hasErr) {
      rerenderPay();
      return;
    }
  }
  S.step = 3;
  S.coin = null;
  S.txId = "";
  S.proofFile = null;
  S.proofErr = "";
  rerenderPay();
}

/* =========================================================
   CRYPTO HANDLERS
   ========================================================= */
function selectCoin(id) {
  for (var i = 0; i < COINS.length; i++) {
    if (COINS[i].id === id) {
      S.coin = COINS[i];
      break;
    }
  }
  S.copied = false;
  S.proofErr = "";
  rerenderPay();
}
function copyAddr() {
  if (!S.coin) return;
  var text = S.coin.addr;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(function () {
      fbCopy(text);
    });
  } else {
    fbCopy(text);
  }
  S.copied = true;
  var btn = document.querySelector(".copy-btn");
  if (btn) {
    btn.classList.add("copied");
    btn.innerHTML = "&#10003;&nbsp; Copied!";
  }
  setTimeout(function () {
    S.copied = false;
    var b = document.querySelector(".copy-btn");
    if (b) {
      b.classList.remove("copied");
      b.innerHTML = "&#128203;&nbsp; Copy Address";
    }
  }, 2500);
}
function fbCopy(text) {
  var ta = document.createElement("textarea");
  ta.value = text;
  ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand("copy");
  } catch (e) {}
  document.body.removeChild(ta);
}
function updateTxId(val) {
  S.txId = val;
  if (S.proofErr) {
    S.proofErr = "";
    var el = document.querySelector(".proof-error");
    if (el) el.remove();
  }
}
function submitProof() {
  if (!S.coin) {
    S.proofErr = "Please select a cryptocurrency first.";
    rerenderPay();
    return;
  }
  if (!S.txId.trim() && !S.proofFile) {
    S.proofErr = "Please provide a Transaction ID or upload a receipt.";
    rerenderPay();
    return;
  }
  S.proofErr = "";
  S.submitting = true;
  rerenderPay();
  sendEmail().then(function () {
    S.submitting = false;
    S.step = 4;
    rerenderPay();
  });
}

/* =========================================================
   EMAIL BUILDER — Production-ready HTML email
   Table-based layout, 100% inline CSS
   ========================================================= */
function buildEmailHTML(imgTag) {
  var f = S.form;
  var c = S.coin;
  var fl = fLabel();
  var fa = fAmt();
  var ts = fmtDate(Date.now());
  var donor = f.anonymous
    ? "Anonymous Donor"
    : (f.firstName + " " + f.lastName).trim() || "Anonymous Donor";
  var fileNote = S.proofFile
    ? S.proofFile.name + " (" + (S.proofFile.size / 1024).toFixed(1) + " KB)"
    : "No file uploaded";

  function eRow(label, value, even) {
    var bg = even ? "#ffffff" : "#f9f8f6";
    return (
      "<tr>" +
      '<td style="padding:10px 16px;font-size:13px;color:#6b7280;font-family:Arial,Helvetica,sans-serif;width:155px;border-bottom:1px solid #ede9e2;white-space:nowrap;vertical-align:top;background-color:' +
      bg +
      '" bgcolor="' +
      bg +
      '">' +
      label +
      "</td>" +
      '<td style="padding:10px 16px;font-size:13px;color:#111827;font-weight:600;font-family:Arial,Helvetica,sans-serif;border-bottom:1px solid #ede9e2;word-break:break-all;background-color:' +
      bg +
      '" bgcolor="' +
      bg +
      '">' +
      value +
      "</td>" +
      "</tr>"
    );
  }
  function eSection(title, color, rows) {
    return (
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:6px">' +
      '<tr><td style="padding:0 0 8px;border-bottom:2px solid ' +
      color +
      '">' +
      '<p style="margin:0;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' +
      color +
      ';font-family:Arial,Helvetica,sans-serif">' +
      title +
      "</p>" +
      "</td></tr></table>" +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid #ede9e2;margin-bottom:24px">' +
      rows +
      "</table>"
    );
  }

  var proofImgRow = imgTag
    ? '<tr><td colspan="2" style="padding:12px 16px;border-bottom:1px solid #ede9e2">' +
      imgTag +
      "</td></tr>"
    : "";

  return (
    '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"></head>' +
    '<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#f4f4f4">' +
    "New donation: " +
    donor +
    " gave " +
    fl +
    " in " +
    (c ? c.sym : "Crypto") +
    " &middot; Spotlight Humanity" +
    "</div>" +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f4" style="background-color:#f4f4f4">' +
    '<tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%">' +
    /* Header */
    '<tr><td bgcolor="#142f6e" style="background-color:#142f6e;padding:26px 30px;border-radius:12px 12px 0 0">' +
    '<p style="margin:0 0 4px;font-size:20px;font-weight:700;color:#fff;font-family:Georgia,serif">&#128153; New Crypto Donation Received</p>' +
    '<p style="margin:0;font-size:12px;color:rgba(255,255,255,.6)">Spotlight Humanity &middot; ' +
    ts +
    "</p>" +
    "</td></tr>" +
    /* Alert banner */
    '<tr><td bgcolor="#dbeafe" style="background-color:#dbeafe;padding:12px 30px;border-left:1px solid #bfdbfe;border-right:1px solid #bfdbfe">' +
    '<p style="margin:0;font-size:13px;font-weight:600;color:#1e3a8a">&#128176;&nbsp; ' +
    donor +
    " donated <strong>" +
    fl +
    "</strong> in " +
    (c ? c.name : "Crypto") +
    " &mdash; Pending verification</p>" +
    "</td></tr>" +
    /* Body */
    '<tr><td bgcolor="#ffffff" style="background-color:#fff;padding:26px 30px;border-left:1px solid #e0eaff;border-right:1px solid #e0eaff">' +
    eSection(
      "Donor Information",
      "#2668D2",
      eRow("Full Name", donor, true) +
        eRow(
          "Email Address",
          f.anonymous ? "Anonymous" : f.email || "&mdash;",
          false,
        ) +
        eRow(
          "Phone Number",
          f.anonymous ? "Anonymous" : f.phone || "&mdash;",
          true,
        ) +
        eRow(
          "Anonymous",
          f.anonymous ? "&#10003; Yes &mdash; details withheld" : "No",
          false,
        ),
    ) +
    eSection(
      "Donation Details",
      "#1a4fa8",
      eRow(
        "Campaign",
        S.activeTier ? S.activeTier.label : "Feed a Life",
        true,
      ) +
        eRow("Amount", fl, false) +
        eRow(
          "Type",
          S.isMonthly ? "Monthly Recurring Gift" : "One-Time Gift",
          true,
        ) +
        eRow("Est. Meals", "~" + Math.round(fa / 4) + " hot meals", false),
    ) +
    eSection(
      "Payment Information",
      "#142f6e",
      eRow("Cryptocurrency", c ? c.name + " (" + c.sym + ")" : "N/A", true) +
        eRow("Network", c ? c.net : "N/A", false) +
        eRow("Wallet Address", c ? c.addr : "N/A", true),
    ) +
    eSection(
      "Proof of Payment",
      "#9ca3af",
      eRow("Transaction ID / Hash", S.txId || "Not provided", true) +
        eRow("Uploaded File", fileNote, false) +
        proofImgRow,
    ) +
    "</td></tr>" +
    /* Action required */
    '<tr><td bgcolor="#fffbeb" style="background-color:#fffbeb;padding:14px 30px;border-left:1px solid #fde68a;border-right:1px solid #fde68a">' +
    '<p style="margin:0;font-size:13px;color:#92400e;line-height:1.6">&#9888;&#65039; <strong>Action required:</strong> Verify this transaction on the blockchain explorer and update your donation records.</p>' +
    "</td></tr>" +
    /* Footer */
    '<tr><td bgcolor="#f9f8f6" style="background-color:#f9f8f6;padding:18px 30px;border-radius:0 0 12px 12px;border:1px solid #e0eaff;border-top:none;text-align:center">' +
    '<p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#374151">Spotlight Humanity</p>' +
    '<p style="margin:0;font-size:11px;color:#9ca3af;line-height:1.6">501(c)(3) Registered Nonprofit &middot; EIN: 33-1754908<br>Automated notification &mdash; do not reply to this email.</p>' +
    "</td></tr>" +
    "</table></td></tr></table></body></html>"
  );
}

function sendEmail() {
  var f = S.form;
  var c = S.coin;
  var fl = fLabel();
  var donor = f.anonymous
    ? "Anonymous Donor"
    : (f.firstName + " " + f.lastName).trim() || "Anonymous Donor";

  function buildAndSend(imgTag) {
    var html = buildEmailHTML(imgTag || "");
    var params = {
      to_email: CFG.toEmail,
      from_name: "Spotlight Humanity Donation System",
      reply_to:
        !f.anonymous && f.email ? f.email : "noreply@spotlighthumanity.org",
      subject:
        "\uD83D\uDC99 New " +
        (c ? c.sym : "Crypto") +
        " Donation \u2014 " +
        donor +
        " \u2014 " +
        fl,
      message: html,
    };
    if (CFG.serviceId.indexOf("XXXXX") !== -1) {
      console.info("[Dev] EmailJS payload:", params);
      return Promise.resolve();
    }
    try {
      emailjs.init(CFG.publicKey);
    } catch (e) {}
    return emailjs
      .send(CFG.serviceId, CFG.templateId, params)
      .then(function (r) {
        console.log("Email sent:", r.status);
      })
      .catch(function (err) {
        console.error("EmailJS error:", err);
      });
  }

  if (
    S.proofFile &&
    S.proofFile.type.indexOf("image/") === 0 &&
    S.proofFile.size < 2097152
  ) {
    return new Promise(function (resolve) {
      var reader = new FileReader();
      reader.onload = function (e) {
        var tag =
          '<img src="' +
          e.target.result +
          '" alt="Proof of payment" style="max-width:100%;max-height:300px;border-radius:6px;border:1px solid #e0eaff;display:block">';
        buildAndSend(tag).then(resolve);
      };
      reader.onerror = function () {
        buildAndSend("").then(resolve);
      };
      reader.readAsDataURL(S.proofFile);
    });
  }
  return buildAndSend("");
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  /* Render tier buttons on home page */
  var container = document.getElementById("tier-buttons");
  if (container) {
    container.innerHTML = TIERS.map(function (t) {
      return (
        '<button class="btn-tier" onclick="openTier(\'' +
        t.id +
        '\')" role="listitem" aria-label="' +
        t.label +
        '">' +
        '<div class="tier-left">' +
        '<div class="t-icon" aria-hidden="true">' +
        t.icon +
        "</div>" +
        '<div><div class="t-label">' +
        t.label +
        "</div>" +
        '<div class="t-sub">$' +
        t.amount +
        " &middot; feeds " +
        t.meals +
        " people</div>" +
        "</div></div>" +
        '<div class="t-arrow" aria-hidden="true">&#8599;</div>' +
        "</button>"
      );
    }).join("");
  }

  /* Init EmailJS if configured */
  if (typeof emailjs !== "undefined" && CFG.publicKey.indexOf("XXXXX") === -1) {
    try {
      emailjs.init(CFG.publicKey);
    } catch (e) {}
  }

  /* Close modal on backdrop click */
  var modalRoot = document.getElementById("modal-root");
  if (modalRoot) {
    modalRoot.addEventListener("click", function (e) {
      if (e.target === this) closeModal();
    });
  }

  /* Close nav on outside click */
  document.addEventListener("click", function (e) {
    if (S.navOpen && !e.target.closest("#ac-nav")) closeNav();
  });

  /* SPA router */
  initRouter();
}

document.addEventListener("DOMContentLoaded", init);
