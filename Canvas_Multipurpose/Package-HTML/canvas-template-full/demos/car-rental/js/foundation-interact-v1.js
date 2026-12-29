/*!
 * Canvas Foundation Interact v1 · CanvasBuilder
 * Accessible section interactions wired from markup. Layout and styling stay
 * in the site's own CSS; this file only adds behaviour, ARIA and state
 * attributes. Load once, after the Canvas bundles:
 *   <script src="https://assets.cnvs.site/js/foundation-interact-v1.js" defer></script>
 *
 * Widgets (data-ix="…" on the container):
 *   tabs       [data-ix-tab="k"] buttons switch [data-ix-panel="k"] panels;
 *              arrow keys, Home/End; data-ix-auto="6000" advances until the
 *              visitor interacts (never under reduced motion)
 *   accordion  [data-ix-item] > [data-ix-trigger] + [data-ix-body]; one open
 *              at a time unless data-ix-multi; an item's data-ix-show="k"
 *              shows the container's [data-ix-for="k"] media
 *   hotspots   [data-ix-spot="k"] buttons open [data-ix-note="k"] notes;
 *              Escape or a click elsewhere closes
 *   compare    before/after: [data-ix-after] is revealed up to --ix-pos;
 *              uses [data-ix-range] or adds a range input
 *   filter     [data-ix-filter="k|all"] buttons show [data-ix-cat~="k"]
 *              items; [data-ix-count] announces how many are shown
 *   period     [data-ix-period="k"] buttons swap every [data-ix-swap]
 *              element's text to its data-k value (monthly / yearly prices)
 *   rail       [data-ix-track] scrolled by [data-ix-prev] / [data-ix-next];
 *              --ix-progress (0..1) on the container
 *   more       [data-ix-more] button reveals [data-ix-extra] items
 *              (data-ix-less = the button's label when open)
 *   spy        same-page links inside get aria-current while their section
 *              is in view
 *   steps      multi-step form: [data-ix-step] panels, [data-ix-next] /
 *              [data-ix-back] buttons, [data-ix-status] "Step 1 of 3";
 *              Next checks the step's required fields first
 *   copy       a button that copies data-ix-copy (data-ix-done = label after)
 * State hooks for CSS: [data-ix-active] on the active tab/panel/item/spot/
 * button, [aria-expanded], [aria-pressed], [hidden], --ix-pos, --ix-progress.
 *
 * Contract: without this file every panel, note, item and step is visible,
 * so the content is complete. Works in automated browsers (the platform's
 * QA clicks every widget). Never throws.
 */
(function () {
  "use strict";
  var w = window, d = document;
  if (w.__fndInteract) return;
  w.__fndInteract = true;

  var reduce = !!(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var uid = 0;

  function $all(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function safe(fn) { try { fn(); } catch (e) { /* an interaction must never break a page */ } }
  function id(el, prefix) { if (!el.id) el.id = "ix-" + prefix + "-" + (++uid); return el.id; }
  /** Elements under root that belong to THIS widget, not a nested one. */
  function own(root, sel) {
    return $all(sel, root).filter(function (el) {
      var host = el.parentElement && el.parentElement.closest("[data-ix]");
      return host === root || el === root;
    });
  }
  function setActive(el, on) { if (on) el.setAttribute("data-ix-active", ""); else el.removeAttribute("data-ix-active"); }
  function show(el, on) { if (on) el.removeAttribute("hidden"); else el.setAttribute("hidden", ""); }
  function clickable(el) {
    var t = el.tagName;
    if (t !== "BUTTON" && t !== "A" && t !== "INPUT" && t !== "SELECT") {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      if (!el.hasAttribute("role")) el.setAttribute("role", "button");
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.click(); }
      });
    } else if (t === "BUTTON" && !el.hasAttribute("type")) {
      el.setAttribute("type", "button");
    }
  }

  // ---- tabs ----
  function tabs(root) {
    var tabEls = own(root, "[data-ix-tab]");
    var panels = own(root, "[data-ix-panel]");
    if (!tabEls.length || !panels.length) return;
    var list = tabEls[0].parentElement;
    if (list && !list.hasAttribute("role")) list.setAttribute("role", "tablist");
    function panelFor(t) {
      var k = t.getAttribute("data-ix-tab");
      for (var i = 0; i < panels.length; i++) if (panels[i].getAttribute("data-ix-panel") === k) return panels[i];
      return null;
    }
    var timer = null;
    function select(t, focus) {
      tabEls.forEach(function (x) {
        var on = x === t, p = panelFor(x);
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.setAttribute("tabindex", on ? "0" : "-1");
        setActive(x, on);
        if (p) { show(p, on); setActive(p, on); }
      });
      if (focus) t.focus();
    }
    tabEls.forEach(function (t) {
      var p = panelFor(t);
      if (t.tagName === "BUTTON" && !t.hasAttribute("type")) t.setAttribute("type", "button");
      t.setAttribute("role", "tab");
      if (p) {
        p.setAttribute("role", "tabpanel");
        t.setAttribute("aria-controls", id(p, "panel"));
        p.setAttribute("aria-labelledby", id(t, "tab"));
        if (!p.hasAttribute("tabindex")) p.setAttribute("tabindex", "0");
      }
      t.addEventListener("click", function (e) { e.preventDefault(); stop(); select(t, false); });
      t.addEventListener("keydown", function (e) {
        var i = tabEls.indexOf(t), n = tabEls.length, j = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % n;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + n) % n;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = n - 1;
        if (j < 0) return;
        e.preventDefault(); stop(); select(tabEls[j], true);
      });
    });
    var start = tabEls.filter(function (t) { return t.hasAttribute("data-ix-active"); })[0] || tabEls[0];
    select(start, false);
    var every = parseInt(root.getAttribute("data-ix-auto") || "0", 10);
    function stop() { if (timer) { clearInterval(timer); timer = null; root.removeAttribute("data-ix-playing"); } }
    if (every >= 2500 && !reduce) {
      var paused = false;
      root.style.setProperty("--ix-dur", every + "ms");
      root.setAttribute("data-ix-playing", "");
      timer = setInterval(function () {
        if (paused || d.hidden) return;
        var cur = tabEls.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0];
        select(tabEls[(tabEls.indexOf(cur) + 1) % tabEls.length], false);
      }, every);
      root.addEventListener("pointerenter", function () { paused = true; });
      root.addEventListener("pointerleave", function () { paused = false; });
      root.addEventListener("focusin", function () { paused = true; });
    }
  }

  // ---- accordion (optional media swap) ----
  function accordion(root) {
    var items = own(root, "[data-ix-item]");
    if (!items.length) return;
    var multi = root.hasAttribute("data-ix-multi");
    var media = own(root, "[data-ix-for]");
    function parts(item) {
      return { t: item.querySelector("[data-ix-trigger]"), b: item.querySelector("[data-ix-body]") };
    }
    function set(item, open) {
      var p = parts(item);
      if (!p.t || !p.b) return;
      p.t.setAttribute("aria-expanded", open ? "true" : "false");
      show(p.b, open);
      setActive(item, open);
      var k = item.getAttribute("data-ix-show");
      if (open && k && media.length) media.forEach(function (m) { var on = m.getAttribute("data-ix-for") === k; show(m, on); setActive(m, on); });
    }
    items.forEach(function (item) {
      var p = parts(item);
      if (!p.t || !p.b) return;
      clickable(p.t);
      p.t.setAttribute("aria-controls", id(p.b, "body"));
      p.t.addEventListener("click", function (e) {
        e.preventDefault();
        var open = p.t.getAttribute("aria-expanded") !== "true";
        if (!multi && open) items.forEach(function (o) { if (o !== item) set(o, false); });
        set(item, open); // closing the last item leaves its media showing
      });
    });
    var opened = items.filter(function (i) { return i.hasAttribute("data-ix-open"); });
    if (!opened.length) opened = [items[0]];
    if (!multi) opened = opened.slice(0, 1);
    items.forEach(function (i) { set(i, opened.indexOf(i) !== -1); });
  }

  // ---- hotspots ----
  function hotspots(root) {
    var spots = own(root, "[data-ix-spot]");
    var notes = own(root, "[data-ix-note]");
    if (!spots.length) return;
    function noteFor(s) {
      var k = s.getAttribute("data-ix-spot");
      for (var i = 0; i < notes.length; i++) if (notes[i].getAttribute("data-ix-note") === k) return notes[i];
      return null;
    }
    function set(s, open) {
      var n = noteFor(s);
      s.setAttribute("aria-expanded", open ? "true" : "false");
      setActive(s, open);
      if (n) { show(n, open); setActive(n, open); }
    }
    spots.forEach(function (s) {
      clickable(s);
      var n = noteFor(s);
      if (n) s.setAttribute("aria-controls", id(n, "note"));
      set(s, false);
      s.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var open = s.getAttribute("aria-expanded") !== "true";
        spots.forEach(function (o) { set(o, false); });
        set(s, open);
      });
    });
    notes.forEach(function (n) { n.addEventListener("click", function (e) { e.stopPropagation(); }); });
    d.addEventListener("click", function () { spots.forEach(function (o) { set(o, false); }); });
    d.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      spots.forEach(function (o) { if (o.getAttribute("aria-expanded") === "true") { set(o, false); o.focus(); } });
    });
  }

  // ---- compare (before / after) ----
  function compare(root) {
    var range = root.querySelector("[data-ix-range]");
    if (!range) {
      range = d.createElement("input");
      range.type = "range";
      range.setAttribute("data-ix-range", "");
      range.className = "ix-compare-range";
      range.setAttribute("aria-label", root.getAttribute("data-ix-label") || "Drag to compare before and after");
      root.appendChild(range);
    }
    range.min = "0"; range.max = "100";
    if (!range.value || range.value === "50") range.value = root.getAttribute("data-ix-start") || "50";
    function upd() { root.style.setProperty("--ix-pos", range.value + "%"); }
    range.addEventListener("input", upd);
    range.addEventListener("change", upd);
    upd();
  }

  // ---- filter ----
  function filter(root) {
    var btns = own(root, "[data-ix-filter]");
    var items = own(root, "[data-ix-cat]");
    var count = root.querySelector("[data-ix-count]");
    if (!btns.length || !items.length) return;
    if (count) count.setAttribute("aria-live", "polite");
    function apply(b) {
      var k = b.getAttribute("data-ix-filter"), n = 0;
      btns.forEach(function (x) { var on = x === b; x.setAttribute("aria-pressed", on ? "true" : "false"); setActive(x, on); });
      items.forEach(function (it) {
        var cats = (it.getAttribute("data-ix-cat") || "").split(/\s+/);
        var on = k === "all" || cats.indexOf(k) !== -1;
        show(it, on);
        if (on) n++;
      });
      if (count) count.textContent = String(n);
    }
    btns.forEach(function (b) { clickable(b); b.addEventListener("click", function (e) { e.preventDefault(); apply(b); }); });
    apply(btns.filter(function (b) { return b.hasAttribute("data-ix-active"); })[0] || btns.filter(function (b) { return b.getAttribute("data-ix-filter") === "all"; })[0] || btns[0]);
  }

  // ---- period (monthly / yearly) ----
  function period(root) {
    var btns = own(root, "[data-ix-period]");
    var swaps = own(root, "[data-ix-swap]");
    if (!btns.length) return;
    function apply(b) {
      var k = b.getAttribute("data-ix-period");
      btns.forEach(function (x) { var on = x === b; x.setAttribute("aria-pressed", on ? "true" : "false"); setActive(x, on); });
      root.setAttribute("data-ix-current", k);
      swaps.forEach(function (s) { var v = s.getAttribute("data-" + k); if (v !== null) s.textContent = v; });
    }
    btns.forEach(function (b) { clickable(b); b.addEventListener("click", function (e) { e.preventDefault(); apply(b); }); });
    apply(btns.filter(function (b) { return b.hasAttribute("data-ix-active"); })[0] || btns[0]);
  }

  // ---- rail controls ----
  function rail(root) {
    var track = root.querySelector("[data-ix-track]");
    var prev = root.querySelector("[data-ix-prev]"), next = root.querySelector("[data-ix-next]");
    if (!track) return;
    if (!track.hasAttribute("tabindex")) track.setAttribute("tabindex", "0");
    function upd() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 1;
      root.style.setProperty("--ix-progress", p.toFixed(3));
      if (prev) { prev.disabled = track.scrollLeft <= 2; prev.setAttribute("aria-disabled", prev.disabled ? "true" : "false"); }
      if (next) { next.disabled = track.scrollLeft >= max - 2; next.setAttribute("aria-disabled", next.disabled ? "true" : "false"); }
    }
    function go(dir) {
      var step = Math.max(track.clientWidth * 0.85, 200) * dir;
      if (track.scrollBy) track.scrollBy({ left: step, behavior: reduce ? "auto" : "smooth" });
      else track.scrollLeft += step;
      setTimeout(upd, reduce ? 0 : 450);
    }
    if (prev) { clickable(prev); prev.addEventListener("click", function (e) { e.preventDefault(); go(-1); }); }
    if (next) { clickable(next); next.addEventListener("click", function (e) { e.preventDefault(); go(1); }); }
    track.addEventListener("scroll", upd, { passive: true });
    w.addEventListener("resize", upd);
    upd();
  }

  // ---- more ----
  function more(root) {
    var btn = root.querySelector("[data-ix-more]");
    var extra = own(root, "[data-ix-extra]");
    if (!btn || !extra.length) return;
    clickable(btn);
    var label = btn.textContent, less = btn.getAttribute("data-ix-less");
    extra.forEach(function (x) { show(x, false); });
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var open = btn.getAttribute("aria-expanded") !== "true";
      extra.forEach(function (x) { show(x, open); });
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (less) btn.textContent = open ? less : label;
      if (open && extra[0]) { extra[0].setAttribute("tabindex", "-1"); extra[0].focus({ preventScroll: true }); }
    });
  }

  // ---- spy ----
  function spy(root) {
    if (!("IntersectionObserver" in w)) return;
    var links = own(root, 'a[href^="#"]').filter(function (a) { return a.getAttribute("href").length > 1; });
    var map = new Map();
    links.forEach(function (a) { var t = d.getElementById(a.getAttribute("href").slice(1)); if (t) map.set(t, a); });
    if (!map.size) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); setActive(a, false); });
        var a = map.get(e.target);
        if (a) { a.setAttribute("aria-current", "true"); setActive(a, true); }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    map.forEach(function (_, t) { io.observe(t); });
  }

  // ---- steps (multi-step form) ----
  function steps(root) {
    var panels = own(root, "[data-ix-step]");
    if (panels.length < 2) return;
    var status = root.querySelector("[data-ix-status]");
    if (status) status.setAttribute("aria-live", "polite");
    var cur = 0;
    function go(i, focus) {
      cur = Math.max(0, Math.min(panels.length - 1, i));
      panels.forEach(function (p, j) { show(p, j === cur); setActive(p, j === cur); });
      root.style.setProperty("--ix-progress", ((cur + 1) / panels.length).toFixed(3));
      root.setAttribute("data-ix-current", String(cur + 1));
      if (status) status.textContent = "Step " + (cur + 1) + " of " + panels.length;
      if (focus) {
        var f = panels[cur].querySelector("input, select, textarea, button");
        if (f) f.focus({ preventScroll: true });
      }
    }
    function valid(p) {
      var fields = $all("input, select, textarea", p);
      for (var i = 0; i < fields.length; i++) if (fields[i].reportValidity && !fields[i].reportValidity()) return false;
      return true;
    }
    own(root, "[data-ix-next]").forEach(function (b) {
      clickable(b);
      b.addEventListener("click", function (e) { e.preventDefault(); if (valid(panels[cur])) go(cur + 1, true); });
    });
    own(root, "[data-ix-back]").forEach(function (b) {
      clickable(b);
      b.addEventListener("click", function (e) { e.preventDefault(); go(cur - 1, true); });
    });
    go(0, false);
  }

  // ---- copy ----
  function copy(el) {
    clickable(el);
    var label = el.textContent;
    el.addEventListener("click", function (e) {
      e.preventDefault();
      var text = el.getAttribute("data-ix-copy") || "";
      var done = function () {
        el.textContent = el.getAttribute("data-ix-done") || "Copied";
        setActive(el, true);
        setTimeout(function () { el.textContent = label; setActive(el, false); }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    });
  }

  var WIDGETS = { tabs: tabs, accordion: accordion, hotspots: hotspots, compare: compare, filter: filter, period: period, rail: rail, more: more, spy: spy, steps: steps, copy: copy };

  function init(root) {
    $all("[data-ix]", root).forEach(function (el) {
      if (el.__ix) return;
      el.__ix = true;
      var fn = WIDGETS[(el.getAttribute("data-ix") || "").trim()];
      if (fn) safe(function () { fn(el); });
    });
  }
  w.CanvasInteract = { init: init };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { init(d); });
  else init(d);
})();
