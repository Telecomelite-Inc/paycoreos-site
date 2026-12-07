// Merchant dashboard: chart tooltips and, on the homepage demo, view tabs and the
// example-data animation. Loaded lazily by site.js on public pages.
(function () {
  "use strict";
  if (window.__paycoreDash) return;
  window.__paycoreDash = true;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function money(cents) {
    return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function chartTips(root) {
    root.addEventListener("pointermove", function (event) {
      var chart = event.target.closest && event.target.closest("[data-dash-chart]");
      root.querySelectorAll("[data-dash-chart]").forEach(function (c) {
        if (c !== chart) hideTip(c);
      });
      if (!chart) return;
      var bar = event.target.closest(".bar");
      if (!bar) { hideTip(chart); return; }
      var tip = chart.querySelector(".dash-tip");
      var box = chart.getBoundingClientRect();
      var r = bar.getBoundingClientRect();
      chart.querySelectorAll(".bar.is-hover").forEach(function (b) { b.classList.remove("is-hover"); });
      bar.classList.add("is-hover");
      tip.textContent = "";
      var b = document.createElement("b");
      b.textContent = bar.getAttribute("data-value");
      var s = document.createElement("span");
      s.textContent = bar.getAttribute("data-label");
      tip.appendChild(b);
      tip.appendChild(s);
      tip.hidden = false;
      var x = r.left - box.left + r.width / 2;
      tip.style.left = Math.max(40, Math.min(box.width - 40, x)) + "px";
      tip.style.top = r.top - box.top + "px";
    });
    root.addEventListener("pointerleave", function () {
      root.querySelectorAll("[data-dash-chart]").forEach(hideTip);
    });
  }

  function hideTip(chart) {
    var tip = chart.querySelector(".dash-tip");
    if (tip) tip.hidden = true;
    chart.querySelectorAll(".bar.is-hover").forEach(function (b) { b.classList.remove("is-hover"); });
  }

  function tabs(root) {
    var list = root.querySelector('[role="tablist"]');
    if (!list) return;
    var buttons = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var main = root.querySelector("[data-dash-main]");
    // Shorter panels would shrink the window and shift the page; hold the first panel's height on wide screens.
    function holdHeight() {
      if (!main) return;
      main.style.minHeight = "";
      if (window.innerWidth > 720 && buttons[0].getAttribute("aria-selected") === "true") main.style.minHeight = main.offsetHeight + "px";
    }
    window.addEventListener("resize", function () {
      if (buttons[0].getAttribute("aria-selected") === "true") holdHeight();
      else if (window.innerWidth <= 720 && main) main.style.minHeight = "";
    });
    function select(btn, focus) {
      if (btn !== buttons[0] && buttons[0].getAttribute("aria-selected") === "true") holdHeight();
      buttons.forEach(function (b) {
        var on = b === btn;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(b.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !on;
          if (on && !reduce) {
            panel.classList.remove("is-in");
            void panel.offsetWidth;
            panel.classList.add("is-in");
          }
        }
      });
      if (focus) btn.focus();
    }
    list.addEventListener("click", function (event) {
      var btn = event.target.closest('[role="tab"]');
      if (btn) select(btn, false);
    });
    list.addEventListener("keydown", function (event) {
      var i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      var next = null;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = buttons[(i + 1) % buttons.length];
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = buttons[(i - 1 + buttons.length) % buttons.length];
      else if (event.key === "Home") next = buttons[0];
      else if (event.key === "End") next = buttons[buttons.length - 1];
      if (next) { event.preventDefault(); select(next, true); }
    });
    root.__selectTab = function (id) {
      var btn = buttons.filter(function (b) { return b.id === "dash-tab-" + id; })[0];
      if (btn) select(btn, false);
    };
  }

  // Example payments that "arrive" during the demo. Example data only.
  var EXAMPLE_PAYMENTS = [
    { cents: 8420, brand: "Visa", method: "Tap", last4: "4242" },
    { cents: 3675, brand: "Mastercard", method: "Chip", last4: "5100" },
    { cents: 12900, brand: "Amex", method: "Online", last4: "0005" },
    { cents: 2250, brand: "Visa", method: "Tap", last4: "1881" },
    { cents: 5640, brand: "Discover", method: "Phone", last4: "6011" },
    { cents: 4310, brand: "Visa", method: "Chip", last4: "7730" },
  ];

  function animateNumber(el, from, to, format) {
    var start = 0;
    el.classList.remove("is-bump");
    void el.offsetWidth;
    el.classList.add("is-bump");
    function step(t) {
      if (!start) start = t;
      var k = Math.min(1, (t - start) / 700);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = format(from + (to - from) * e);
      if (k < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function live(root) {
    var main = root.querySelector("[data-dash-main]");
    var pause = root.querySelector("[data-dash-pause]");
    if (!main || !pause) return;
    var initial = main.innerHTML;
    var paused = false;
    var visible = true;
    var timer = 0;
    var step = 0;
    var payIndex = 0;

    function q(sel) { return main.querySelector(sel); }

    function setChip(chip, label, tone) {
      if (!chip) return;
      chip.className = "light-chip is-" + tone + " is-flip";
      chip.querySelector("span").textContent = label;
    }

    function newPayment() {
      var feed = q("[data-dash-feed]");
      if (!feed) return;
      var p = EXAMPLE_PAYMENTS[payIndex++ % EXAMPLE_PAYMENTS.length];
      var li = document.createElement("li");
      li.className = "txn is-new";
      li.innerHTML =
        '<span class="txn-brand" aria-hidden="true"></span><span class="txn-main"><b class="mono"></b><span></span></span><span class="txn-status is-ok">Approved</span><time class="mono">now</time>';
      li.querySelector(".txn-brand").textContent = p.brand.slice(0, 4);
      li.querySelector("b").textContent = money(p.cents);
      var meta = li.querySelector(".txn-main > span");
      meta.textContent = p.method + " · " + p.brand + " ";
      var digits = document.createElement("span");
      digits.className = "mono";
      digits.textContent = "•••• " + p.last4;
      meta.appendChild(digits);
      feed.insertBefore(li, feed.firstChild);
      feed.querySelectorAll("time").forEach(function (t, i) {
        if (i === 0) return;
        var m = /^(\d+) min$/.exec(t.textContent);
        if (t.textContent === "now") t.textContent = "1 min";
        else if (m) t.textContent = Number(m[1]) + 1 + " min";
      });
      while (feed.children.length > 4) feed.removeChild(feed.lastChild);

      var vol = q('[data-kpi="volume"]');
      if (vol) {
        var before = Number(vol.getAttribute("data-cents"));
        var after = before + p.cents;
        vol.setAttribute("data-cents", String(after));
        animateNumber(vol, before, after, function (n) { return money(Math.round(n)); });
      }
      var count = q('[data-kpi="count"]');
      if (count) {
        var n = Number(count.getAttribute("data-n")) + 1;
        count.setAttribute("data-n", String(n));
        animateNumber(count, n - 1, n, function (x) { return Math.round(x).toLocaleString("en-US"); });
      }
      var chart = q("[data-dash-chart]");
      var bar = chart && chart.querySelector(".bar.is-today");
      if (bar) {
        var max = Number(chart.getAttribute("data-max"));
        var cents = Number(bar.getAttribute("data-cents")) + p.cents;
        bar.setAttribute("data-cents", String(cents));
        bar.setAttribute("data-value", money(cents));
        var h = Math.min(100, (cents / max) * 100);
        bar.style.height = h.toFixed(2) + "%";
        bar.style.y = (100 - h).toFixed(2) + "%";
        bar.setAttribute("height", h.toFixed(2) + "%");
        bar.setAttribute("y", (100 - h).toFixed(2) + "%");
      }
    }

    function approve() {
      var stages = main.querySelectorAll("[data-dash-status] [data-stage]");
      if (stages.length < 4) return;
      stages[2].className = "is-done";
      stages[3].className = "is-done is-flash";
      stages[3].querySelector("b").textContent = "Approved";
      stages[3].querySelector(".stage-note").textContent = "The application was approved.";
      var when = stages[3].querySelector(".stage-when");
      if (when) { when.textContent = "Today"; when.removeAttribute("aria-hidden"); }
      setChip(main.querySelector("[data-dash-chip]"), "Approved", "ok");
      setChip(main.querySelector("[data-dash-headchip]"), "Underwriting: Approved", "ok");
    }

    function resolveDispute() {
      main.querySelectorAll('[data-dispute="EX-CB-2291"] [data-dispute-chip]').forEach(function (chip) {
        setChip(chip, "Won", "ok");
        chip.closest("li").classList.add("is-flash");
      });
      var open = q('[data-kpi="disputes"]');
      if (open) {
        var n = Math.max(0, Number(open.getAttribute("data-n")) - 1);
        open.setAttribute("data-n", String(n));
        animateNumber(open, n + 1, n, function (x) { return String(Math.round(x)); });
      }
    }

    function reset() {
      main.classList.add("is-resetting");
      setTimeout(function () {
        var selected = root.querySelector('[role="tab"][aria-selected="true"]');
        main.innerHTML = initial;
        if (selected && root.__selectTab) root.__selectTab(selected.id.replace("dash-tab-", ""));
        main.classList.remove("is-resetting");
      }, 350);
    }

    // [delay before this step in ms, action]
    var STORY = [
      [1400, newPayment],
      [2200, approve],
      [2600, newPayment],
      [2600, resolveDispute],
      [2800, newPayment],
      [3200, newPayment],
      [5200, reset],
    ];

    function schedule() {
      clearTimeout(timer);
      if (paused || !visible) return;
      timer = setTimeout(function () {
        if (paused || !visible) return;
        STORY[step][1]();
        step = (step + 1) % STORY.length;
        schedule();
      }, STORY[step][0]);
    }

    pause.hidden = false;
    pause.addEventListener("click", function () {
      paused = !paused;
      pause.setAttribute("aria-pressed", paused ? "true" : "false");
      schedule();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting && !document.hidden;
        schedule();
      }, { threshold: 0.25 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      visible = !document.hidden;
      schedule();
    });
    schedule();
  }

  document.querySelectorAll("[data-dash]").forEach(function (root) {
    chartTips(root);
    tabs(root);
    if (root.hasAttribute("data-dash-live") && !reduce) live(root);
  });
})();
