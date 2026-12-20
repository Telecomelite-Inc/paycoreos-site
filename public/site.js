(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js-nav");
  var header = document.querySelector(".site-header");
  var toggle = document.getElementById("ntoggle");

  function closeMenus(except) {
    document.querySelectorAll(".has-menu.open").forEach(function (item) {
      if (item === except) return;
      item.classList.remove("open");
      var btn = item.querySelector(".nav-disclosure");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  var menu = document.getElementById("site-menu");
  function setMenu(open, refocus) {
    if (!header || !toggle) return;
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    root.classList.toggle("menu-locked", open);
    if (open && menu) {
      var first = menu.querySelector("a, button");
      if (first) first.focus();
    } else if (refocus) {
      toggle.focus();
    }
  }

  if (header && toggle) {
    toggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("menu-open"), false);
    });
    if (menu) {
      menu.addEventListener("click", function (event) {
        if (event.target.closest("a")) setMenu(false, false);
      });
    }
    header.addEventListener("keydown", function (event) {
      if (event.key !== "Tab" || !header.classList.contains("menu-open")) return;
      var items = Array.prototype.filter.call(header.querySelectorAll("a, button"), function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var firstItem = items[0];
      var lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    });
    window.matchMedia("(min-width: 1000px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false, false);
    });
  }

  document.querySelectorAll(".nav-disclosure").forEach(function (btn) {
    var item = btn.closest(".has-menu");
    btn.addEventListener("click", function () {
      var open = !item.classList.contains("open");
      closeMenus(item);
      item.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    item.addEventListener("focusout", function (event) {
      if (!item.contains(event.relatedTarget) && window.matchMedia("(min-width: 1000px)").matches) closeMenus();
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".has-menu")) closeMenus();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var open = document.querySelector(".has-menu.open .nav-disclosure");
    closeMenus();
    if (open) open.focus();
    if (header && header.classList.contains("menu-open")) setMenu(false, true);
  });

  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var tocLinks = document.querySelectorAll(".legal-toc a");
  var tocHeads = document.querySelectorAll(".legal h2[id]");
  if (tocLinks.length && tocHeads.length) {
    var tocTicking = false;
    var markToc = function () {
      tocTicking = false;
      var current = tocHeads[0];
      tocHeads.forEach(function (h) { if (h.getBoundingClientRect().top < 140) current = h; });
      tocLinks.forEach(function (a) {
        if (a.getAttribute("href") === "#" + current.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };
    markToc();
    window.addEventListener("scroll", function () {
      if (!tocTicking) { tocTicking = true; window.requestAnimationFrame(markToc); }
    }, { passive: true });
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canObserve = "IntersectionObserver" in window;

  // Savings calculator. Must match estimate() in src/calculator.ts.
  function parseNum(value) {
    var n = Number(String(value).replace(/[$,%\s]/g, ""));
    return isFinite(n) ? n : NaN;
  }
  function dollars(cents) {
    return "$" + Math.round(cents / 100).toLocaleString("en-US");
  }
  document.querySelectorAll("[data-calc]").forEach(function (form) {
    form.classList.add("is-live");
    var rate = Number(form.getAttribute("data-rate"));
    var per = Number(form.getAttribute("data-per"));
    var volume = form.elements.cv, ticket = form.elements.ct, current = form.elements.cr;
    var range = form.querySelector("[data-calc-range]");
    var none = form.querySelector("[data-calc-none]");
    var say = form.querySelector("[data-calc-say]");
    var sayTimer = 0;
    function out(name, text) {
      form.querySelectorAll('[data-out="' + name + '"]').forEach(function (el) {
        if (el.textContent !== text) {
          el.textContent = text;
          el.classList.remove("is-tick");
          void el.offsetWidth;
          el.classList.add("is-tick");
        }
      });
    }
    function update() {
      var v = parseNum(volume.value), t = parseNum(ticket.value), r = parseNum(current.value);
      var bad = false;
      [[volume, v >= 0 && v <= 50000000], [ticket, t > 0 && t <= 1000000], [current, r >= 0 && r <= 20]].forEach(function (pair) {
        pair[0].setAttribute("aria-invalid", pair[1] ? "false" : "true");
        if (!pair[1]) bad = true;
      });
      if (bad) return;
      var cur = v * (r / 100);
      var ex = v * (rate / 100) + (v / t) * (per / 100);
      var monthly = Math.max(0, cur - ex);
      out("monthly", dollars(monthly * 100));
      out("annual", dollars(monthly * 1200));
      out("current", dollars(cur * 100) + "/mo");
      out("example", dollars(ex * 100) + "/mo");
      var top = Math.max(cur, ex, 0.01);
      form.querySelector('[data-bar="current"]').setAttribute("width", ((cur / top) * 100).toFixed(1) + "%");
      form.querySelector('[data-bar="example"]').setAttribute("width", ((ex / top) * 100).toFixed(1) + "%");
      if (none) none.hidden = monthly > 0;
      clearTimeout(sayTimer);
      sayTimer = setTimeout(function () {
        if (say) say.textContent = monthly > 0
          ? "Estimated saving " + dollars(monthly * 100) + " a month, " + dollars(monthly * 1200) + " a year. Estimate only."
          : "At these numbers the example rate does not show a saving.";
      }, 700);
    }
    form.addEventListener("input", function (event) {
      if (event.target === range) volume.value = Number(range.value).toLocaleString("en-US");
      else if (event.target === volume && range) {
        var v = parseNum(volume.value);
        if (v >= 0) range.value = String(Math.min(500000, Math.max(1000, v)));
      }
      update();
    });
    form.addEventListener("submit", function (event) { event.preventDefault(); update(); });
    form.addEventListener("focusout", function (event) {
      var el = event.target;
      if (el.name !== "cv" && el.name !== "ct" && el.name !== "cr") return;
      var n = parseNum(el.value);
      if (isFinite(n) && el.getAttribute("aria-invalid") !== "true") el.value = n.toLocaleString("en-US", { maximumFractionDigits: 2 });
    });
  });

  // Merchant dashboard demo: fetch the script only once the page is idle or the visitor reaches for it.
  var dash = document.querySelector("[data-dash]");
  if (dash) {
    var loaded = false;
    var loadDash = function () {
      if (loaded) return;
      loaded = true;
      var s = document.createElement("script");
      s.src = "/dashboard.js";
      s.async = true;
      document.body.appendChild(s);
    };
    dash.addEventListener("pointerenter", loadDash, { once: true });
    dash.addEventListener("focusin", loadDash, { once: true });
    var idle = function () {
      if ("requestIdleCallback" in window) window.requestIdleCallback(loadDash, { timeout: 2500 });
      else setTimeout(loadDash, 1200);
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  }

  // Business switcher: links to each page without JS, upgraded here to tabs.
  document.querySelectorAll("[data-biz]").forEach(function (root) {
    var list = root.querySelector("[data-biz-tabs]");
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-biz-tab]"));
    var panels = {};
    root.querySelectorAll("[data-biz-panel]").forEach(function (p) { panels[p.getAttribute("data-biz-panel")] = p; });
    if (!list || !tabs.length) return;
    var stacked = window.matchMedia("(max-width: 960px)");
    var hoverable = window.matchMedia("(hover: hover) and (pointer: fine)");
    var hoverTimer = 0;

    list.setAttribute("role", "tablist");
    var orient = function () { list.setAttribute("aria-orientation", stacked.matches ? "horizontal" : "vertical"); };
    orient();
    if (stacked.addEventListener) stacked.addEventListener("change", orient);
    tabs.forEach(function (tab) {
      var panel = panels[tab.getAttribute("data-biz-tab")];
      tab.parentNode.setAttribute("role", "presentation");
      tab.setAttribute("role", "tab");
      if (panel) {
        tab.setAttribute("aria-controls", panel.id);
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tab.id);
      }
    });

    var current = tabs.filter(function (t) { return t.classList.contains("is-active"); })[0] || tabs[0];
    var select = function (tab, focus) {
      current = tab;
      tabs.forEach(function (t) {
        var on = t === tab;
        var panel = panels[t.getAttribute("data-biz-tab")];
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
        if (panel) {
          panel.classList.toggle("is-active", on);
          if (on) panel.removeAttribute("aria-hidden");
          else panel.setAttribute("aria-hidden", "true");
        }
      });
      if (focus) tab.focus();
    };
    select(current, false);
    root.classList.add("is-live");

    // Auto-rotation. The active tab's progress bar is a CSS animation; when it ends, the next tab is selected,
    // so pausing the bar (animation-play-state) also pauses the rotation.
    var ROTATE_MS = 3000;
    var auto = false;
    var hold = { hover: false, focus: false, offscreen: true, hidden: document.hidden };
    var toggle = null;
    var sync = function () {
      var paused = hold.hover || hold.focus || hold.offscreen || hold.hidden;
      root.classList.toggle("is-auto", auto);
      root.classList.toggle("is-paused", auto && paused);
      if (toggle) {
        toggle.setAttribute("aria-label", auto ? "Pause automatic rotation" : "Play automatic rotation");
        toggle.setAttribute("data-state", auto ? "playing" : "stopped");
        toggle.lastChild.textContent = auto ? "Pause" : "Play";
      }
    };
    var stop = function () { if (auto) { auto = false; sync(); } };
    if (!reduce && canObserve) {
      auto = true;
      root.style.setProperty("--biz-rotate", ROTATE_MS + "ms");
      var head = root.querySelector(".biz-nav-head");
      if (head) {
        toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "biz-auto mono";
        toggle.innerHTML = '<svg class="biz-auto-pause" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor"/></svg><svg class="biz-auto-play" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="currentColor"/></svg><span></span>';
        toggle.addEventListener("click", function () { auto = !auto; sync(); });
        head.appendChild(toggle);
      }
      new IntersectionObserver(function (entries) {
        hold.offscreen = !entries[entries.length - 1].isIntersecting;
        sync();
      }, { threshold: 0.35 }).observe(root);
      document.addEventListener("visibilitychange", function () { hold.hidden = document.hidden; sync(); });
      root.addEventListener("pointerenter", function (event) { if (event.pointerType === "mouse") { hold.hover = true; sync(); } });
      root.addEventListener("pointerleave", function (event) { if (event.pointerType === "mouse") { hold.hover = false; sync(); } });
      root.addEventListener("focusin", function (event) {
        var keyboard = true;
        try { keyboard = event.target.matches(":focus-visible"); } catch (e) {}
        if (keyboard) { hold.focus = true; sync(); }
      });
      root.addEventListener("focusout", function (event) {
        if (!event.relatedTarget || !root.contains(event.relatedTarget)) { hold.focus = false; sync(); }
      });
      list.addEventListener("animationend", function (event) {
        if (!auto || !/^biz-fill/.test(event.animationName) || event.target !== current) return;
        select(tabs[(tabs.indexOf(current) + 1) % tabs.length], false);
      });
      sync();
    }

    list.addEventListener("click", function (event) {
      var tab = event.target.closest("[data-biz-tab]");
      if (!tab || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      stop();
      select(tab, true);
    });
    list.addEventListener("keydown", function (event) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = -1;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else if (event.key === " ") next = i;
      if (next < 0) return;
      event.preventDefault();
      stop();
      select(tabs[next], true);
    });
    tabs.forEach(function (tab) {
      tab.addEventListener("pointerenter", function (event) {
        if (event.pointerType !== "mouse" || !hoverable.matches) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { select(tab, false); }, 120);
      });
      tab.addEventListener("pointerleave", function () { clearTimeout(hoverTimer); });
    });
  });

  if (reduce || !canObserve) {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    return;
  }

  // Count-up stats. The server renders the final value; this only animates it.
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    var fmt = function (el, n) { return (el.getAttribute("data-prefix") || "") + n + (el.getAttribute("data-suffix") || ""); };
    var run = function (el) {
      var to = Number(el.getAttribute("data-count"));
      var from = Number(el.getAttribute("data-from") || 0);
      var start = 0;
      var step = function (t) {
        if (!start) start = t;
        var k = Math.min(1, (t - start) / 1400);
        var e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(el, Math.round(from + (to - from) * e));
        if (k < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countObs.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      el.style.minWidth = el.textContent.length + "ch";
      el.textContent = fmt(el, Number(el.getAttribute("data-from") || 0));
      countObs.observe(el);
    });
  }

  // Process steps light up one after another as they scroll into view.
  var stepLists = document.querySelectorAll("[data-steps]");
  if (stepLists.length) {
    root.classList.add("js-steps-anim");
    var stepObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        stepObs.unobserve(entry.target);
        Array.prototype.forEach.call(entry.target.children, function (li, i) {
          setTimeout(function () { li.classList.add("is-lit"); }, 180 + i * 420);
        });
      });
    }, { threshold: 0.35 });
    stepLists.forEach(function (list) { stepObs.observe(list); });
  }

  // Subtle tilt on cards for a fine pointer.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var tilted = null;
    var resetTilt = function (el) {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
      el.classList.remove("is-tilting");
    };
    document.addEventListener("pointermove", function (event) {
      var el = event.target.closest && event.target.closest(".tilt");
      if (tilted && tilted !== el) { resetTilt(tilted); tilted = null; }
      if (!el) return;
      tilted = el;
      var r = el.getBoundingClientRect();
      var x = (event.clientX - r.left) / r.width - 0.5;
      var y = (event.clientY - r.top) / r.height - 0.5;
      el.classList.add("is-tilting");
      el.style.setProperty("--rx", (-y * 4).toFixed(2) + "deg");
      el.style.setProperty("--ry", (x * 5).toFixed(2) + "deg");
      el.style.setProperty("--mx", ((x + 0.5) * 100).toFixed(1) + "%");
      el.style.setProperty("--my", ((y + 0.5) * 100).toFixed(1) + "%");
    }, { passive: true });
    document.addEventListener("pointerleave", function () { if (tilted) { resetTilt(tilted); tilted = null; } });
  }

  var reveals = document.querySelectorAll(".reveal");
  if (!reveals.length) return;
  var vh = window.innerHeight;
  reveals.forEach(function (el) {
    if (el.getBoundingClientRect().top < vh) el.classList.add("in");
  });
  root.classList.add("js-reveal");
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  reveals.forEach(function (el) {
    if (!el.classList.contains("in")) observer.observe(el);
  });
})();
