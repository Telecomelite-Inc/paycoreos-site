(function () {
  "use strict";

  var chooser = document.getElementById("apply-chooser");
  if (chooser) {
    var buyerBox = chooser.querySelector("[data-chooser-buyer]");
    var syncChooser = function () {
      var picked = chooser.querySelector('input[name="category"]:checked');
      var defense = picked && picked.value === "dispute-defense";
      if (buyerBox) {
        buyerBox.hidden = Boolean(defense);
        buyerBox.querySelectorAll("input").forEach(function (input) { input.disabled = Boolean(defense); });
      }
    };
    chooser.addEventListener("change", syncChooser);
    syncChooser();
  }

  var form = document.getElementById("application-form");
  if (!form) return;

  var DRAFT_KEY = "paycore_apply_draft_v1";
  var SKIP_NAMES = { password: 1, password_confirm: 1, f_website_password: 1, f_ein: 1, agree: 1 };
  var panels = Array.prototype.slice.call(form.querySelectorAll("[data-step]"));
  var indicators = Array.prototype.slice.call(document.querySelectorAll("[data-step-indicator]"));
  var bar = document.querySelector("[data-step-bar]");
  var current = 1;
  var reached = form.hasAttribute("data-has-errors") ? 4 : 1;

  var started = false;
  form.addEventListener("focusin", function () {
    if (started || !window.paycore) return;
    started = true;
    var path = document.body.getAttribute("data-paycore-path") || location.pathname;
    var evt = { name: "application_started", detail: { path: path }, at: Date.now() };
    window.paycore.events.push(evt);
    document.dispatchEvent(new CustomEvent("paycore:event", { detail: evt }));
    var node = document.createElement("div");
    node.setAttribute("data-paycore-fired", "application_started");
    node.hidden = true;
    document.body.appendChild(node);
  });

  function valueOf(key) {
    var nodes = form.querySelectorAll('[name="f_' + key + '"]');
    if (!nodes.length) return "";
    if (nodes[0].type === "checkbox" && nodes.length > 1) {
      return Array.prototype.filter.call(nodes, function (n) { return n.checked; }).map(function (n) { return n.value; }).join(",");
    }
    if (nodes[0].type === "radio") {
      var picked = Array.prototype.find.call(nodes, function (n) { return n.checked; });
      return picked ? picked.value : "";
    }
    if (nodes[0].type === "checkbox") return nodes[0].checked ? "yes" : "no";
    return nodes[0].value || "";
  }

  function buyer() {
    var picked = form.querySelector('input[name="buyer"]:checked');
    return picked ? picked.value : "";
  }

  function match(cond) {
    if (!cond) return true;
    if (cond.any) return cond.any.some(match);
    if (cond.categories && cond.categories.indexOf(form.getAttribute("data-category")) === -1) return false;
    if (cond.buyer_types && cond.buyer_types.indexOf(buyer()) === -1) return false;
    if (cond.all) {
      return cond.all.every(function (rule) { return valueOf(rule.key) === rule.equals; });
    }
    return true;
  }

  function setBlock(block, on) {
    block.hidden = !on;
    Array.prototype.forEach.call(block.querySelectorAll("input, select, textarea"), function (input) {
      input.disabled = !on;
      if (input.hasAttribute("data-required")) input.required = on;
    });
  }

  function applyConditions() {
    Array.prototype.forEach.call(form.querySelectorAll("[data-condition], [data-buyer-types]"), function (block) {
      var on = true;
      var types = block.getAttribute("data-buyer-types");
      if (types) on = types.split(" ").indexOf(buyer()) !== -1;
      if (on && block.hasAttribute("data-condition")) {
        var cond = {};
        try { cond = JSON.parse(block.getAttribute("data-condition") || "{}"); } catch (e) { cond = {}; }
        on = match(cond);
      }
      setBlock(block, on);
    });
  }

  // Validation
  function fieldBox(el) {
    return el.closest(".field") || el.closest("label") || el.parentNode;
  }

  function clearError(box) {
    if (!box) return;
    box.classList.remove("is-invalid");
    var msg = box.querySelector(":scope > .field-error");
    if (msg) msg.remove();
    Array.prototype.forEach.call(box.querySelectorAll("[aria-invalid]"), function (el) {
      el.removeAttribute("aria-invalid");
      el.removeAttribute("aria-describedby");
    });
  }

  var errorSeq = 0;
  function showError(box, el, text) {
    if (!box || box.classList.contains("is-invalid")) return;
    box.classList.add("is-invalid");
    var msg = document.createElement("p");
    msg.className = "field-error";
    msg.id = "err-" + ++errorSeq;
    msg.textContent = text;
    box.appendChild(msg);
    if (el) {
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", msg.id);
    }
  }

  function message(el) {
    if (el.validity.valueMissing) {
      if (el.type === "file") return "Attach this file.";
      if (el.type === "radio") return "Choose one.";
      if (el.type === "checkbox") return "Check this box to continue.";
      if (el.tagName === "SELECT") return "Choose an option.";
      return "This is required.";
    }
    if (el.validity.typeMismatch && el.type === "email") return "Enter a valid email.";
    if (el.validity.tooShort) return "Use at least " + el.minLength + " characters.";
    if (el.validity.customError) return el.validationMessage;
    return el.validationMessage || "Check this answer.";
  }

  function validatePanel(panel, report) {
    var invalid = [];
    var seen = {};
    var confirm = panel.querySelector('input[name="password_confirm"]');
    var password = form.querySelector('input[name="password"]');
    if (confirm && password) {
      confirm.setCustomValidity(confirm.value && confirm.value !== password.value ? "The passwords do not match." : "");
    }
    Array.prototype.forEach.call(panel.querySelectorAll("input, select, textarea"), function (el) {
      if (el.disabled || el.type === "hidden" || el.closest("[hidden]")) return;
      if (el.type === "radio") {
        if (seen[el.name]) return;
        seen[el.name] = true;
      }
      if (!el.checkValidity()) invalid.push({ el: el, box: fieldBox(el), text: message(el) });
    });
    Array.prototype.forEach.call(panel.querySelectorAll("[data-required-group]"), function (group) {
      if (group.closest("[hidden]")) return;
      var boxes = group.querySelectorAll('input[type="checkbox"]:not(:disabled)');
      if (!boxes.length) return;
      var any = Array.prototype.some.call(boxes, function (b) { return b.checked; });
      if (!any) invalid.push({ el: boxes[0], box: fieldBox(group), text: "Choose at least one." });
    });
    if (report) {
      Array.prototype.forEach.call(panel.querySelectorAll(".is-invalid"), clearError);
      invalid.forEach(function (item) { showError(item.box, item.el, item.text); });
      if (invalid.length) {
        invalid[0].el.focus({ preventScroll: true });
        var top = invalid[0].box.getBoundingClientRect().top + window.scrollY - 120;
        window.scrollTo({ top: top, behavior: smooth() });
      }
    }
    return invalid.length === 0;
  }

  function smooth() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  }

  form.addEventListener("input", function (event) { clearError(event.target.closest(".is-invalid")); });
  form.addEventListener("change", function (event) { clearError(event.target.closest(".is-invalid")); });

  // Steps
  function show(step, focus) {
    var dir = step > current ? "slide-fwd" : step < current ? "slide-back" : "";
    current = step;
    if (step > reached) reached = step;
    panels.forEach(function (panel) {
      var on = Number(panel.getAttribute("data-step")) === step;
      panel.classList.remove("slide-fwd", "slide-back");
      panel.classList.toggle("is-active", on);
      if (on && dir) {
        void panel.offsetWidth;
        panel.classList.add(dir);
      }
    });
    indicators.forEach(function (li) {
      var n = Number(li.getAttribute("data-step-indicator"));
      var btn = li.querySelector("button");
      if (n === step) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
      li.classList.toggle("is-done", n < step);
      if (btn) btn.disabled = n > reached;
    });
    if (bar) bar.style.width = (step / panels.length) * 100 + "%";
    if (step === 4) buildReview();
    saveDraft();
    if (focus) {
      var card = form.closest(".apply-card") || form;
      var top = card.getBoundingClientRect().top + window.scrollY - 96;
      if (window.scrollY > top || card.getBoundingClientRect().top < 0) window.scrollTo({ top: top, behavior: smooth() });
      var heading = panels[step - 1].querySelector(".step-head h2");
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  function firstInvalidStep(limit) {
    for (var i = 0; i < Math.min(limit, panels.length); i++) {
      if (!validatePanel(panels[i], false)) return i + 1;
    }
    return 0;
  }

  function goTo(step) {
    if (step > current) {
      var bad = firstInvalidStep(step - 1);
      if (bad) {
        show(bad, true);
        validatePanel(panels[bad - 1], true);
        return;
      }
    }
    show(step, true);
  }

  form.addEventListener("click", function (event) {
    var next = event.target.closest("[data-step-next]");
    var back = event.target.closest("[data-step-back]");
    var edit = event.target.closest("[data-edit-step]");
    if (next) {
      if (validatePanel(panels[current - 1], true)) show(current + 1, true);
    } else if (back) {
      show(current - 1, true);
    } else if (edit) {
      show(Number(edit.getAttribute("data-edit-step")), true);
    }
  });

  indicators.forEach(function (li) {
    var btn = li.querySelector("button");
    if (!btn) return;
    btn.addEventListener("click", function () { goTo(Number(li.getAttribute("data-step-indicator"))); });
  });

  form.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" || current === 4) return;
    var t = event.target;
    if (t.tagName === "TEXTAREA" || t.tagName === "BUTTON" || t.type === "submit") return;
    event.preventDefault();
    if (validatePanel(panels[current - 1], true)) show(current + 1, true);
  });

  form.noValidate = true;
  form.addEventListener("submit", function (event) {
    var bad = firstInvalidStep(panels.length);
    if (bad) {
      event.preventDefault();
      show(bad, true);
      validatePanel(panels[bad - 1], true);
      return;
    }
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* storage unavailable */ }
  });

  // Review
  function labelOf(input) {
    var label = input.closest("label");
    if (!label) return input.value;
    var title = label.querySelector("b, strong");
    return (title || label).textContent.trim();
  }

  function describe(box) {
    var inputs = Array.prototype.filter.call(box.querySelectorAll("input, select, textarea"), function (el) { return !el.disabled; });
    if (!inputs.length) return null;
    var first = inputs[0];
    if (box.hasAttribute("data-secret")) return first.value ? "Entered (hidden)" : "";
    if (first.type === "file") {
      var names = [];
      inputs.forEach(function (el) { Array.prototype.forEach.call(el.files || [], function (f) { names.push(f.name); }); });
      return names.join(", ");
    }
    if (first.type === "radio" || (first.type === "checkbox" && inputs.length > 1)) {
      return inputs.filter(function (el) { return el.checked; }).map(labelOf).join(", ");
    }
    if (first.type === "checkbox") return first.checked ? "Yes" : "No";
    if (first.tagName === "SELECT") return first.value ? first.options[first.selectedIndex].text : "";
    return first.value.trim();
  }

  function buildReview() {
    var target = form.querySelector("[data-review]");
    if (!target) return;
    target.textContent = "";
    panels.slice(0, 3).forEach(function (panel, i) {
      var group = document.createElement("section");
      group.className = "review-group";
      var head = document.createElement("header");
      var h3 = document.createElement("h3");
      h3.textContent = (i + 1) + ". " + (indicators[i] ? indicators[i].querySelector("b").textContent : "");
      var edit = document.createElement("button");
      edit.type = "button";
      edit.setAttribute("data-edit-step", String(i + 1));
      edit.textContent = "Edit";
      edit.setAttribute("aria-label", "Edit " + h3.textContent.replace(/^\d+\.\s*/, ""));
      head.appendChild(h3);
      head.appendChild(edit);
      group.appendChild(head);
      var dl = document.createElement("dl");
      Array.prototype.forEach.call(panel.querySelectorAll(".field[data-label]"), function (box) {
        if (box.closest("[hidden]")) return;
        var value = describe(box);
        if (value === null) return;
        var row = document.createElement("div");
        var dt = document.createElement("dt");
        dt.textContent = box.getAttribute("data-label");
        var dd = document.createElement("dd");
        if (value) dd.textContent = value;
        else {
          dd.textContent = box.querySelector('input[type="file"]') ? "No file attached" : "Not provided";
          dd.className = "empty";
        }
        row.appendChild(dt);
        row.appendChild(dd);
        dl.appendChild(row);
      });
      if (dl.children.length) group.appendChild(dl);
      else {
        var none = document.createElement("p");
        none.className = "review-empty";
        none.textContent = "Nothing to review in this step.";
        group.appendChild(none);
      }
      target.appendChild(group);
    });
  }

  // Draft
  var storage = null;
  try {
    storage = window.localStorage;
    storage.setItem(DRAFT_KEY + "_t", "1");
    storage.removeItem(DRAFT_KEY + "_t");
  } catch (e) {
    storage = null;
  }

  function collect() {
    var values = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || SKIP_NAMES[el.name] || el.type === "file" || el.type === "hidden" || el.type === "submit" || el.type === "button") return;
      if (el.type === "checkbox") {
        var all = form.querySelectorAll('input[type="checkbox"][name="' + el.name + '"]');
        if (all.length > 1) {
          if (!values[el.name]) values[el.name] = [];
          if (el.checked) values[el.name].push(el.value);
        } else {
          values[el.name] = el.checked;
        }
      } else if (el.type === "radio") {
        if (el.checked) values[el.name] = el.value;
        else if (!(el.name in values)) values[el.name] = "";
      } else {
        values[el.name] = el.value;
      }
    });
    return values;
  }

  var saveTimer = 0;
  var status = document.querySelector("[data-draft-status]");
  function saveDraft() {
    if (!storage) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        storage.setItem(DRAFT_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), category: form.getAttribute("data-category"), step: current, values: collect() }));
      } catch (e) { /* quota or private mode */ }
    }, 250);
  }

  function restore() {
    if (!storage || form.hasAttribute("data-has-errors")) return null;
    var draft = null;
    try { draft = JSON.parse(storage.getItem(DRAFT_KEY) || "null"); } catch (e) { draft = null; }
    if (!draft || draft.v !== 1 || !draft.values) return null;
    if (draft.category !== form.getAttribute("data-category")) return null;
    Object.keys(draft.values).forEach(function (name) {
      var value = draft.values[name];
      var nodes = form.querySelectorAll('[name="' + name.replace(/"/g, "") + '"]');
      Array.prototype.forEach.call(nodes, function (el) {
        if (el.type === "file" || el.type === "hidden") return;
        if (el.type === "checkbox") el.checked = Array.isArray(value) ? value.indexOf(el.value) !== -1 : Boolean(value);
        else if (el.type === "radio") el.checked = el.value === value;
        else if (typeof value === "string") el.value = value;
      });
    });
    return draft;
  }

  form.addEventListener("input", saveDraft);
  form.addEventListener("change", function () {
    applyConditions();
    saveDraft();
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-draft-clear]"), function (btn) {
    btn.addEventListener("click", function () {
      if (storage) storage.removeItem(DRAFT_KEY);
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === "hidden" || el.type === "submit" || el.type === "button") return;
        if (el.type === "checkbox" || el.type === "radio") el.checked = el.defaultChecked;
        else if (el.tagName === "SELECT") Array.prototype.forEach.call(el.options, function (o) { o.selected = o.defaultSelected; });
        else el.value = el.defaultValue;
      });
      applyConditions();
      show(1, true);
      if (status) status.textContent = "Saved answers cleared.";
    });
  });

  if (storage) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-draft-note]"), function (note) { note.hidden = false; });
  }

  // Start
  document.documentElement.classList.add("js-steps");
  form.closest(".apply-shell") && form.closest(".apply-shell").classList.add("js-steps");
  var draft = restore();
  applyConditions();
  var start = 1;
  if (form.hasAttribute("data-has-errors")) {
    start = firstInvalidStep(panels.length) || 4;
  } else if (draft && draft.step > 1) {
    var bad = firstInvalidStep(Math.min(draft.step, 4) - 1);
    start = bad || Math.min(draft.step, 4);
    if (status) status.textContent = "Picked up where you left off.";
  }
  show(start, false);
  if (form.hasAttribute("data-has-errors")) {
    validatePanel(panels[start - 1], start < 4);
    var summary = document.querySelector("[data-form-errors]");
    if (summary) summary.focus();
  }
})();
