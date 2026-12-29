/*!
 * Canvas Studio Motion v1 · CanvasBuilder
 * Small, dependency-free behaviour for pages on studio-v1.css. Load once:
 *   <script src="studio-motion-v1.js" defer></script>
 *
 * Attributes
 *   data-st-anim="fade-up|fade-up-sm|fade|zoom|blur-in|clip-up|headline|rise-mask|words|chars"
 *       scroll reveal, once, when the element's top crosses ~85% of the viewport.
 *       "headline" uses the site's accent family from <html data-st-reveal>.
 *   data-st-delay="ms"        extra delay (default 120ms)
 *   data-st-stagger="ms"      on a parent: children reveal one after another (default 80ms,
 *                             6 steps then restart); child family from data-st-anim on the parent
 *   data-st-counter           counts the figure up once at 50% visible (~1.6s, tabular);
 *                             never years; data-st-duration="ms"; ="off" to keep still
 *   data-st-marquee="40"      on .st-marquee: seconds per loop (35-45), pauses on hover/focus
 *   data-st-tabs              on a tab group (role=tab buttons with aria-controls)
 *   .st-scroller + [data-st-scroll="prev|next"][aria-controls]   peek carousel arrows
 *   .st-header                solid past 60px (.st-scrolled), back below 40px;
 *                             .st-header--autohide hides on scroll down, never while focus is inside
 *   .st-menu-toggle           opens the phone drawer (.is-open on the header)
 *   .st-wordmark__text        fitted to its container from width and characters
 *
 * Contract: markup is complete without this file. Nothing visible at load is
 * hidden; only elements below the fold are armed. Reduced motion and automated
 * browsers (navigator.webdriver) get final states (add ?st-motion=on, or
 * <html data-st-force-motion>, to test motion under automation). Never throws.
 */
(function () {
  "use strict";
  var w = window, d = document, root = d.documentElement;
  if (w.__stMotion) return;
  w.__stMotion = true;

  function safe(fn) { try { fn(); } catch (e) { /* motion never breaks a page */ } }
  function all(sel, el) { return Array.prototype.slice.call((el || d).querySelectorAll(sel)); }
  function mq(q) { try { return w.matchMedia(q).matches; } catch (e) { return false; } }
  function num(v, dflt) { var n = parseFloat(v); return isFinite(n) ? n : dflt; }

  var reduce = mq("(prefers-reduced-motion: reduce)");
  var forced = false;
  safe(function () { forced = root.hasAttribute("data-st-force-motion") || /[?&]st-motion=on\b/.test(w.location.search) || !!w.__stForceMotion; });
  var automated = !!(w.navigator && w.navigator.webdriver) && !forced;
  var STILL = reduce || automated;
  var hasIO = "IntersectionObserver" in w;
  root.classList.add("st-js");
  root.classList.add(STILL ? "st-still" : "st-motion");

  function vh() { return w.innerHeight || root.clientHeight || 800; }
  function inView(el) { var r = el.getBoundingClientRect(); return r.top < vh() * 0.9 && r.bottom > 0; }

  // ---------- text splitting (kept reversible: original nodes are restored after the reveal)
  function splitWords(el, chars) {
    var orig = Array.prototype.slice.call(el.childNodes);
    var units = [], frag = d.createDocumentFragment(), i = 0;
    orig.forEach(function (node) {
      if (node.nodeType === 3) {
        node.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(" ")); return; }
          var s = d.createElement("span");
          s.className = chars ? "st-wordwrap nocolor" : "st-word nocolor";
          if (chars) {
            Array.prototype.forEach.call(part, function (ch) {
              var c = d.createElement("span");
              c.className = "st-char nocolor";
              c.textContent = ch;
              c.style.setProperty("--st-i", Math.min(i++, 60));
              s.appendChild(c);
            });
          } else {
            s.textContent = part;
            s.style.setProperty("--st-i", Math.min(i++, 30));
          }
          frag.appendChild(s); units.push(s);
        });
      } else if (node.nodeType === 1) {
        var wrap = d.createElement("span");
        wrap.className = chars ? "st-wordwrap nocolor" : "st-word nocolor";
        if (!chars) wrap.style.setProperty("--st-i", Math.min(i++, 30));
        wrap.appendChild(node);
        frag.appendChild(wrap); units.push(wrap);
      }
    });
    el.textContent = "";
    el.appendChild(frag);
    return { orig: orig, units: units };
  }
  function splitLines(el) {
    var res = splitWords(el, false);
    var lines = [], top = null;
    res.units.forEach(function (u) {
      var t = u.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(u);
    });
    el.textContent = "";
    lines.forEach(function (line, li) {
      var outer = d.createElement("span"), inner = d.createElement("span");
      outer.className = "st-split-line nocolor";
      inner.className = "st-split-in nocolor";
      inner.style.setProperty("--st-i", li);
      line.forEach(function (u, ui) {
        if (ui) inner.appendChild(d.createTextNode(" "));
        // words go back to plain inline content inside the line
        while (u.firstChild) inner.appendChild(u.firstChild);
      });
      outer.appendChild(inner);
      el.appendChild(outer);
    });
    return { orig: res.orig, count: lines.length };
  }
  function restore(el) {
    if (!el.__stOrig) return;
    el.textContent = "";
    el.__stOrig.forEach(function (n) { el.appendChild(n); });
    el.__stOrig = null;
  }

  // ---------- reveals
  var family = (root.getAttribute("data-st-reveal") || "fade-up").trim();
  function resolve(type) {
    type = (type || "").trim();
    if (!type || type === "headline") type = family;
    return type;
  }
  function prepare(el) {
    var type = el.__stType;
    var text = el.textContent && el.textContent.trim().length > 0 && el.querySelectorAll("img,video,svg,picture").length === 0;
    if (type === "rise-mask" && text) { var r = splitLines(el); el.__stOrig = r.orig; el.__stSteps = r.count * 100; el.classList.add("st-splitting"); }
    else if ((type === "blur-in" || type === "words") && text && el.__stHeading) { var r2 = splitWords(el, false); el.__stOrig = r2.orig; el.__stSteps = Math.min(r2.units.length, 30) * 45; el.classList.add("st-splitting"); }
    else if (type === "chars" && text) { var r3 = splitWords(el, true); el.__stOrig = r3.orig; el.__stSteps = Math.min(el.textContent.length, 60) * 28; el.classList.add("st-splitting"); }
    else { el.__stSteps = 0; }
    el.__stW = el.clientWidth;
  }
  function arm(el, type, delay) {
    el.__stType = resolve(type);
    el.__stHeading = /^H[1-6]$/.test(el.tagName) || el.classList.contains("st-statement") || el.classList.contains("st-display") || el.classList.contains("st-h2");
    // splits only make sense on headings; other elements use the plain family
    if (!el.__stHeading && /^(rise-mask|words|chars)$/.test(el.__stType)) el.__stType = "fade-up";
    if (el.__stType === "rise-mask" || el.__stType === "chars" || el.__stType === "words") el.setAttribute("data-st-anim", el.__stType === "words" ? "blur-in" : el.__stType);
    else el.setAttribute("data-st-anim", el.__stType);
    if (delay != null) el.style.setProperty("--st-delay", delay + "ms");
    prepare(el);
    el.classList.add("st-armed");
  }
  function reveal(el, instant) {
    if (el.__stShown) return;
    el.__stShown = true;
    if (el.__stOrig && el.__stW !== el.clientWidth) { restore(el); prepare(el); }
    if (instant) { restore(el); el.classList.remove("st-splitting"); el.classList.add("st-in", "st-done"); return; }
    void el.offsetWidth;
    w.requestAnimationFrame(function () {
      el.classList.add("st-in");
      var delay = num(getComputedStyle(el).getPropertyValue("--st-delay"), 120);
      var total = delay + (el.__stSteps || 0) + 1400;
      w.setTimeout(function () { safe(function () { restore(el); el.classList.remove("st-splitting"); el.classList.add("st-done"); }); }, total);
    });
  }
  function initReveals() {
    if (STILL || !hasIO) return;
    var watched = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var list = watched.get(e.target);
        if (!list) return;
        var passed = !e.isIntersecting && e.boundingClientRect.bottom < 0;
        if (!e.isIntersecting && !passed) return;
        list.forEach(function (el) { reveal(el, passed); });
        watched.delete(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -15% 0px", threshold: 0 });
    function watch(target, els) { watched.set(target, (watched.get(target) || []).concat(els)); io.observe(target); }
    // a fast jump (anchor link, scroll restore) can skip an element without an
    // intersection report: after scrolling settles, show whatever is above the line
    var st = null;
    w.addEventListener("scroll", function () {
      clearTimeout(st);
      st = setTimeout(function () {
        safe(function () {
          watched.forEach(function (list, target) {
            if (target.getBoundingClientRect().top < vh() * 0.85) {
              var passed = target.getBoundingClientRect().bottom < 0;
              list.forEach(function (el) { reveal(el, passed); });
              watched.delete(target); io.unobserve(target);
            }
          });
        });
      }, 160);
    }, { passive: true });
    function skip(el) { return el.closest(".st-hero") && !el.hasAttribute("data-st-anim-scroll"); }

    all("[data-st-stagger]").forEach(function (parent) {
      if (skip(parent) || inView(parent)) return;
      var step = num(parent.getAttribute("data-st-stagger"), 80) || 80;
      var base = num(parent.getAttribute("data-st-delay"), 120);
      var type = parent.getAttribute("data-st-anim") || "fade-up";
      parent.removeAttribute("data-st-anim");
      var kids = Array.prototype.slice.call(parent.children).filter(function (c) { return !c.hasAttribute("data-st-anim") || c.getAttribute("data-st-anim") !== "none"; });
      kids.forEach(function (c, i) { arm(c, c.getAttribute("data-st-anim") || type, base + (i % 6) * step); });
      watch(parent, kids);
    });
    all("[data-st-anim]").forEach(function (el) {
      if (el.classList.contains("st-armed") || el.getAttribute("data-st-anim") === "none" || skip(el) || el.closest("[data-st-stagger]") || inView(el)) return;
      var delay = el.hasAttribute("data-st-delay") ? num(el.getAttribute("data-st-delay"), 120) : null;
      arm(el, el.getAttribute("data-st-anim"), delay);
      // an element hidden by its own clip-path never reports as intersecting: watch its parent
      var target = el.__stType === "clip-up" && el.parentElement ? el.parentElement : el;
      watch(target, [el]);
    });
  }

  // ---------- counters
  function initCounters() {
    if (STILL || !hasIO) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var passed = e.boundingClientRect.bottom < 0;
        if (e.intersectionRatio < 0.5 && !passed) return;
        io.unobserve(e.target);
        count(e.target, !passed);
      });
    }, { threshold: [0, 0.5, 1] });
    var pending = [];
    all("[data-st-counter]").forEach(function (el) {
      if (el.getAttribute("data-st-counter") === "off" || inView(el)) return;
      var walker = d.createTreeWalker(el, 4, null), node, found = null;
      while ((node = walker.nextNode())) { if (/\d/.test(node.nodeValue)) { found = node; break; } }
      if (!found) return;
      var m = found.nodeValue.match(/^([^\d]*?)(\d[\d,\s.]*\d|\d)([\s\S]*)$/);
      if (!m) return;
      var raw = m[2], clean = raw.replace(/[,\s]/g, ""), target = parseFloat(clean);
      if (!isFinite(target)) return;
      var decimals = (clean.split(".")[1] || "").length;
      var hasUnit = /\S/.test(m[1] + m[3]) || el.textContent.replace(raw, "").trim().length > 0;
      var yearLike = decimals === 0 && target >= 1800 && target <= 2100 && !/,/.test(raw);
      if (yearLike || (target < 10 && !hasUnit)) return;
      var rect = el.getBoundingClientRect();
      el.__st = { node: found, pre: m[1], post: m[3], raw: raw, target: target, decimals: decimals, commas: /,/.test(raw) };
      el.style.minWidth = rect.width + "px";
      if (getComputedStyle(el).display === "inline") { el.style.display = "inline-block"; el.__stInline = true; }
      found.nodeValue = m[1] + fmt(0, el.__st) + m[3];
      io.observe(el);
      pending.push(el);
    });
    // clip-path on an ancestor (clip-up reveals) or a fast jump can hide the
    // crossing from the observer: after scrolling settles, catch up
    var t = null;
    function sweep() {
      pending = pending.filter(function (el) {
        if (!el.__st || el.__stCounted) return false;
        var r = el.getBoundingClientRect();
        if (r.top > vh() * 0.75) return true;
        io.unobserve(el); count(el, r.bottom > 0);
        return false;
      });
    }
    w.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(function () { safe(sweep); }, 200); }, { passive: true });
  }
  function fmt(v, s) {
    var t = v.toFixed(s.decimals);
    if (s.commas) { var p = t.split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); t = p.join("."); }
    return t;
  }
  function count(el, animate) {
    var s = el.__st; if (!s || el.__stCounted) return;
    el.__stCounted = true;
    function done() { s.node.nodeValue = s.pre + s.raw + s.post; el.style.minWidth = ""; if (el.__stInline) el.style.display = ""; }
    if (!animate) { done(); return; }
    var dur = num(el.getAttribute("data-st-duration"), 1600), t0 = null;
    function tick(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      if (p >= 1) { done(); return; }
      s.node.nodeValue = s.pre + fmt(s.target * e, s) + s.post;
      w.requestAnimationFrame(tick);
    }
    w.requestAnimationFrame(tick);
  }

  // ---------- marquee
  function initMarquees() {
    all("[data-st-marquee]").forEach(function (el) {
      var track = el.querySelector(".st-marquee__track");
      if (!track || STILL || el.classList.contains("is-ready")) return;
      var secs = num(el.getAttribute("data-st-marquee"), 40) || 40;
      var items = Array.prototype.slice.call(track.children), guard = 0;
      if (!items.length) return;
      el.classList.add("is-ready");                     // single row, no wrap, before measuring
      while (track.scrollWidth < el.clientWidth && guard++ < 8) {
        items.forEach(function (it) { var c = it.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
      }
      var copy = track.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.classList.add("st-marquee__dup");
      all("a, button, [tabindex]", copy).forEach(function (n) { n.setAttribute("tabindex", "-1"); });
      el.appendChild(copy);
      el.style.setProperty("--st-mq-dur", Math.max(10, secs) + "s");
      el.classList.add("is-running");
      if (hasIO) new IntersectionObserver(function (es) { es.forEach(function (e) { el.classList.toggle("is-paused", !e.isIntersecting); }); }).observe(el);
    });
    d.addEventListener("visibilitychange", function () {
      all(".st-marquee.is-running").forEach(function (el) { el.classList.toggle("is-paused", d.hidden); });
    });
  }

  // ---------- header: scroll state, autohide, phone drawer
  function initHeaders() {
    var headers = all(".st-header, #header[data-st-header]");
    if (!headers.length) return;
    var lastY = w.pageYOffset || 0, ticking = false;
    function update() {
      ticking = false;
      var y = w.pageYOffset || root.scrollTop || 0;
      headers.forEach(function (h) {
        var on = h.classList.contains("st-scrolled");
        if (!on && y > 60) h.classList.add("st-scrolled");
        else if (on && y < 40) h.classList.remove("st-scrolled");
        if (h.classList.contains("st-header--autohide")) {
          var busy = h.contains(d.activeElement) || h.classList.contains("is-open");
          var delta = y - lastY;
          if (busy || delta < 0 || y < h.offsetHeight) h.classList.remove("st-hidden");
          else if (delta >= 6) h.classList.add("st-hidden");
        }
      });
      lastY = y;
    }
    w.addEventListener("scroll", function () { if (!ticking) { ticking = true; w.requestAnimationFrame(update); } }, { passive: true });
    update();
    headers.forEach(function (h) {
      h.addEventListener("focusin", function () { h.classList.remove("st-hidden"); });
      var btn = h.classList.contains("st-header") ? h.querySelector(".st-menu-toggle") : null;  // Canvas runs its own menu
      if (!btn) return;
      function set(open) {
        h.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        root.classList.toggle("st-menu-open", open);
      }
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", function () { set(!h.classList.contains("is-open")); });
      h.addEventListener("keydown", function (e) { if (e.key === "Escape" && h.classList.contains("is-open")) { set(false); btn.focus(); } });
      all(".st-nav a", h).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
      w.addEventListener("resize", function () { if (w.innerWidth >= 992 && h.classList.contains("is-open")) set(false); });
    });
  }

  // ---------- tabs
  function initTabs() {
    all("[data-st-tabs]").forEach(function (group) {
      var tabs = all('[role="tab"]', group);
      if (!tabs.length) return;
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab, panel = d.getElementById(t.getAttribute("aria-controls"));
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.setAttribute("tabindex", on ? "0" : "-1");
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      var first = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
      select(first, false);
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(t, false); });
        t.addEventListener("keydown", function (e) {
          var k = e.key, n = null;
          if (k === "ArrowRight" || k === "ArrowDown") n = tabs[(i + 1) % tabs.length];
          if (k === "ArrowLeft" || k === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (k === "Home") n = tabs[0];
          if (k === "End") n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
    });
  }

  // ---------- peek scrollers
  function initScrollers() {
    all("[data-st-scroll][aria-controls]").forEach(function (btn) {
      var sc = d.getElementById(btn.getAttribute("aria-controls"));
      if (!sc) return;
      var dir = btn.getAttribute("data-st-scroll") === "prev" ? -1 : 1;
      function state() {
        var max = sc.scrollWidth - sc.clientWidth - 2;
        btn.disabled = dir < 0 ? sc.scrollLeft <= 2 : sc.scrollLeft >= max;
      }
      btn.addEventListener("click", function () {
        var item = sc.firstElementChild, gap = parseFloat(getComputedStyle(sc).columnGap) || 0;
        var stepX = item ? item.getBoundingClientRect().width + gap : sc.clientWidth * 0.8;
        sc.scrollBy({ left: dir * stepX, behavior: STILL ? "auto" : "smooth" });
      });
      sc.addEventListener("scroll", state, { passive: true });
      state();
    });
  }

  // ---------- label roll (square buttons opt in with .st-roll)
  function initRoll() {
    all(".st-roll").forEach(function (b) {
      var label = b.querySelector(".st-btn__label");
      if (!label) {
        var t = Array.prototype.filter.call(b.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0];
        if (!t) return;
        label = d.createElement("span");
        label.className = "st-btn__label";
        b.insertBefore(label, t);
        label.appendChild(t);
      }
      if (!label.getAttribute("data-text")) label.setAttribute("data-text", label.textContent.trim());
    });
  }

  // ---------- wordmarks: fill the container exactly, never overflow
  function fitWordmarks() {
    all(".st-wordmark__text, .st-wordmark-text").forEach(function (el) {
      if (el.getAttribute("data-st-fit") === "off") return;
      var box = el.parentElement; if (!box) return;
      var cs = getComputedStyle(box);
      var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (!(avail > 0)) return;
      if (!el.style.getPropertyValue("--st-chars")) el.style.setProperty("--st-chars", Math.max(1, el.textContent.trim().length));
      el.style.fontSize = "";
      el.style.maxWidth = "none";
      // iterate: optical-size axes and kerning make width non-linear in font size
      var fill = Math.min(1, num(el.getAttribute("data-st-fill"), 1)), target = avail * fill * 0.995;
      var fs = parseFloat(getComputedStyle(el).fontSize);
      for (var k = 0; k < 5 && fs > 0; k++) {
        var width = el.getBoundingClientRect().width;
        if (!(width > 0)) break;
        if (Math.abs(width - target) < 1 && width <= avail) break;
        fs = Math.floor(fs * (target / width) * 100) / 100;
        el.style.fontSize = fs + "px";
      }
      for (var g = 0; g < 4 && el.getBoundingClientRect().width > avail; g++) {
        fs = Math.floor(fs * 0.99 * 100) / 100;
        el.style.fontSize = fs + "px";
      }
      el.style.maxWidth = "";
    });
  }

  function start() {
    safe(initHeaders);
    safe(initRoll);
    safe(fitWordmarks);
    safe(initTabs);
    safe(initScrollers);
    safe(initMarquees);
    safe(function () {
      // counters lock their width, so measure with the real fonts
      var go = function () { safe(initCounters); }, once = false;
      var run = function () { if (!once) { once = true; go(); } };
      if (d.fonts && d.fonts.ready) { d.fonts.ready.then(run); setTimeout(run, 1500); } else run();
    });
    safe(initReveals);
    var rt = null;
    w.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { safe(fitWordmarks); }, 120); });
    safe(function () { if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { safe(fitWordmarks); }); });
    w.addEventListener("load", function () { safe(fitWordmarks); setTimeout(function () { safe(fitWordmarks); }, 600); });
    safe(function () { if (d.fonts && d.fonts.addEventListener) d.fonts.addEventListener("loadingdone", function () { safe(fitWordmarks); }); });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();
