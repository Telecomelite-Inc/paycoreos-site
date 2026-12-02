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

  var reveals = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reveals.length || reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
    return;
  }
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
