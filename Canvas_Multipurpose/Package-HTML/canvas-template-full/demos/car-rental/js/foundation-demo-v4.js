/*!
 * Canvas Foundation Demo v4 · CanvasBuilder
 * Working, animated demos wired from markup: estimators, calculators, booking
 * totals, finders (all of v1, unchanged) and SCENES: a product, a process or
 * a data story playing itself on a timeline. Layout and styling stay in the
 * site's own CSS. Load once, after the Canvas bundles:
 *   <script src="https://assets.cnvs.site/js/foundation-demo-v4.js" defer></script>
 *
 * v4 (2026-11-02, scene craft): the cursor aims beside a label instead of
 * covering it (data-scene-aim="x,y" fractions overrides); text: rolls the
 * old words out and the new in (data-scene-instant keeps the v3 swap);
 * counts sit in a slot (tabular figures, width of the final value); a loop
 * resets behind a short fade of the animated parts instead of rewinding in
 * view; new actions open (a row grows into place and pushes the rows below)
 * and in with data-scene-stagger="ms" (children arrive one after another).
 *
 * estimate / finder: exactly as foundation-demo-v1.js (see its header).
 *
 * scene      data-demo="scene" on the container. The markup is the FINAL
 *            state (complete and readable without this file, and what
 *            reduced-motion visitors see). Any element inside takes a script:
 *              data-scene="<ms> <action>[:<arg>]; <ms> <action>…"
 *            actions
 *              in | out          fade and rise in / out (starts hidden for in;
 *                                with data-scene-stagger="ms" the element's
 *                                children arrive one after another)
 *              show | hide       appear / disappear without motion
 *              class:x | -class:x  add / remove a class (state changes)
 *              type:text         typewriter with a blinking caret (no text:
 *                                the element's own text)
 *              text:text         change the text: the old rolls out, the new
 *                                rolls in (data-scene-instant: at once)
 *              open              grow from no height into place, pushing the
 *                                rows below; the content fades in after
 *              count:a>b         count a number up or down (data-scene-format
 *                                currency | int | number | percent; container
 *                                data-demo-currency and data-demo-locale)
 *              fill:a>b          animate --scene-fill from a to b (0..100,
 *                                use it as a width, height or rotation)
 *              var:--name:a>b    animate ANY custom property of this element
 *                                from a to b (a plain number; the site's CSS
 *                                decides what it moves: calc(var(--x) * 1deg))
 *              draw              draw an SVG path or line (stroke)
 *              press             a 260ms press (is-pressed), a ripple and
 *                                the cursor's click
 *              cursor            glide the mock cursor to this element (the
 *                                engine draws one unless [data-scene-cursor]
 *                                exists; it shows a hand over buttons and
 *                                links, an I-beam over text fields)
 *              hover | -hover    add / remove is-hover (a hover state)
 *              drag:dx,dy        drag this element into place from dx,dy
 *                                pixels away, the cursor holding it
 *              focus | -focus    add / remove is-focus
 *              scroll            scroll this box to its end (a chat thread)
 *            data-scene-dur="ms" on an element sets its count/fill/draw/type
 *            duration. Container options: data-scene-hold (ms at the end,
 *            default 2400), data-scene-loop="false", data-scene-autoplay=
 *            "false" (waits for a [data-scene-play] button),
 *            data-scene-label (its accessible name).
 *            Controls inside: [data-scene-play] starts or restarts,
 *            [data-scene-pause] toggles pause (aria-pressed).
 *            It plays while at least a third of it is on screen, pauses on
 *            hover and keyboard focus, restarts from the top when it comes
 *            back into view, and never runs for prefers-reduced-motion.
 * State hooks for CSS: [data-scene-ready], [data-scene-playing],
 * [data-scene-paused] on the container; [data-scene-off] on a hidden
 * element; .is-pressed, .is-focus.
 *
 * Contract: never throws; a demo must never break a page.
 */
(function () {
  "use strict";
  var w = window, d = document;
  if (w.__fndDemo3) return;
  w.__fndDemo3 = true;

  var reduce = !!(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var DAY = 864e5;

  function $all(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function safe(fn) { try { fn(); } catch (e) { /* a demo must never break a page */ } }
  function show(el, on) { if (on) el.removeAttribute("hidden"); else el.setAttribute("hidden", ""); }
  function num(x) { var n = parseFloat(String(x == null ? "" : x).replace(/[^0-9eE.+-]/g, "")); return isFinite(n) ? n : 0; }
  function esc(s) { return w.CSS && w.CSS.escape ? w.CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"); }
  function iso(days) { return new Date(days * DAY).toISOString().slice(0, 10); }
  function today() { var t = new Date(); return Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / DAY); }
  function dayOf(value) { var ms = Date.parse(value); return isFinite(ms) ? Math.round(ms / DAY) : null; }

  /* ── expressions: a tiny arithmetic parser (no eval) ─────────────────── */
  var FN = {
    min: Math.min, max: Math.max, abs: Math.abs, ceil: Math.ceil, floor: Math.floor, pow: Math.pow,
    round: function (x, n) { var f = Math.pow(10, n || 0); return Math.round(x * f) / f; },
    clamp: function (x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }
  };
  function compile(src) {
    var s = String(src || ""), i = 0;
    function ws() { while (i < s.length && /\s/.test(s.charAt(i))) i++; }
    function fail() { throw new Error("bad expression"); }
    function bin(a, b, op) {
      return function (e) {
        var x = a(e), y = b(e);
        switch (op) {
          case "+": return x + y;
          case "-": return x - y;
          case "*": return x * y;
          case "/": return y === 0 ? 0 : x / y;
          case ">": return x > y ? 1 : 0;
          case "<": return x < y ? 1 : 0;
          case ">=": return x >= y ? 1 : 0;
          case "<=": return x <= y ? 1 : 0;
          default: return x === y ? 1 : 0;
        }
      };
    }
    function primary() {
      ws();
      var c = s.charAt(i), m;
      if (c === "(") { i++; var v = compare(); ws(); if (s.charAt(i) !== ")") fail(); i++; return v; }
      if (c === "-") { i++; var p = primary(); return function (e) { return -p(e); }; }
      if (c === "+") { i++; return primary(); }
      if ((m = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(s.slice(i)))) { i += m[0].length; var n = parseFloat(m[0]); return function () { return n; }; }
      if ((m = /^[A-Za-z_]\w*/.exec(s.slice(i)))) {
        i += m[0].length;
        var name = m[0];
        ws();
        if (s.charAt(i) === "(") {
          i++;
          var args = [];
          ws();
          if (s.charAt(i) !== ")") {
            for (;;) { args.push(compare()); ws(); if (s.charAt(i) === ",") { i++; continue; } break; }
          }
          if (s.charAt(i) !== ")" || !FN.hasOwnProperty(name)) fail();
          i++;
          var f = FN[name];
          return function (e) { return f.apply(null, args.map(function (a) { return a(e); })); };
        }
        return function (e) { var v = e[name]; return typeof v === "number" && isFinite(v) ? v : 0; };
      }
      fail();
    }
    function term() {
      var l = primary();
      for (;;) { ws(); var c = s.charAt(i); if (c !== "*" && c !== "/") return l; i++; l = bin(l, primary(), c); }
    }
    function sum() {
      var l = term();
      for (;;) { ws(); var c = s.charAt(i); if (c !== "+" && c !== "-") return l; i++; l = bin(l, term(), c); }
    }
    function compare() {
      var l = sum();
      ws();
      var m = /^(>=|<=|==|>|<)/.exec(s.slice(i));
      if (!m) return l;
      i += m[0].length;
      return bin(l, sum(), m[0]);
    }
    var out = compare();
    ws();
    if (i < s.length) fail();
    return function (e) { var v = out(e); return typeof v === "number" && isFinite(v) ? v : 0; };
  }
  var cache = typeof WeakMap === "function" ? new WeakMap() : null;
  function exprOf(el, attr, fallback) {
    var src = el.getAttribute(attr) || fallback || "0";
    var hit = cache && cache.get(el);
    if (hit && hit.src === src) return hit.fn;
    var fn;
    try { fn = compile(src); } catch (e) { fn = function () { return NaN; }; }
    if (cache) cache.set(el, { src: src, fn: fn });
    return fn;
  }

  /* ── formatting ──────────────────────────────────────────────────────── */
  function format(v, el, root) {
    var currency = root.getAttribute("data-demo-currency");
    var kind = el.getAttribute("data-demo-format") || (currency ? "currency" : "number");
    var digits = el.hasAttribute("data-demo-digits") ? Math.max(0, Math.min(6, num(el.getAttribute("data-demo-digits")))) : null;
    var locale = root.getAttribute("data-demo-locale") || d.documentElement.lang || undefined;
    try {
      if (kind === "raw") return String(Math.round(v * 100) / 100);
      if (kind === "int") return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Math.round(v));
      if (kind === "percent") return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: digits == null ? 0 : digits }).format(v / 100);
      if (kind === "currency") {
        var dg = digits == null ? (Math.abs(v) < 100 && Math.round(v) !== v ? 2 : 0) : digits;
        return new Intl.NumberFormat(locale, { style: "currency", currency: currency || "USD", minimumFractionDigits: dg, maximumFractionDigits: dg }).format(v);
      }
      return new Intl.NumberFormat(locale, { maximumFractionDigits: digits == null ? (Math.abs(v) < 10 ? 1 : 0) : digits }).format(v);
    } catch (e) {
      return String(Math.round(v));
    }
  }

  /* ── estimate ────────────────────────────────────────────────────────── */
  function readValues(root) {
    var vars = {};
    $all("[data-demo-in]", root).forEach(function (el) {
      var name = el.getAttribute("data-demo-in");
      var type = (el.type || "").toLowerCase();
      if (!name) return;
      if (type === "radio") {
        if (el.checked) vars[name] = num(el.value);
        else if (!vars.hasOwnProperty(name)) vars[name] = 0;
        return;
      }
      if (type === "checkbox") {
        vars[name] = (vars[name] || 0) + (el.checked ? (el.value === "on" ? 1 : num(el.value)) : 0);
        return;
      }
      if (type === "date") { var day = dayOf(el.value); vars[name] = day == null ? 0 : day; return; }
      vars[name] = num(el.value);
    });
    return vars;
  }
  function inputNamed(root, name) {
    var list = $all('[data-demo-in="' + esc(name) + '"]', root);
    return list.filter(function (x) { return (x.type || "").toLowerCase() === "number"; })[0] || list[0] || null;
  }
  function estimate(root) {
    // Dates: fill relative defaults, keep "after" inputs after their anchor.
    var now = today();
    $all('input[type="date"][data-demo-in]', root).forEach(function (el) {
      var rel = el.getAttribute("data-demo-today");
      if (rel != null && !el.value) el.value = iso(now + Math.round(num(rel)));
      if (rel != null && !el.min) el.min = iso(now);
    });
    function keepOrder() {
      $all('input[type="date"][data-demo-after]', root).forEach(function (el) {
        var anchor = inputNamed(root, el.getAttribute("data-demo-after"));
        var a = anchor && dayOf(anchor.value);
        if (a == null) return;
        el.min = iso(a + 1);
        var v = dayOf(el.value);
        if (v == null || v <= a) el.value = iso(a + Math.max(1, Math.round(num(el.getAttribute("data-demo-gap")) || 1)));
      });
    }
    // Steppers.
    $all("[data-demo-step]", root).forEach(function (b) {
      if (b.tagName === "BUTTON" && !b.getAttribute("type")) b.setAttribute("type", "button");
      b.addEventListener("click", function (e) {
        e.preventDefault();
        var input = inputNamed(root, b.getAttribute("data-demo-step"));
        if (!input) return;
        var by = b.hasAttribute("data-demo-by") ? num(b.getAttribute("data-demo-by")) : 1;
        var lo = input.min !== "" && input.min != null ? num(input.min) : -Infinity;
        var hi = input.max !== "" && input.max != null ? num(input.max) : Infinity;
        input.value = String(Math.min(hi, Math.max(lo, num(input.value) + by)));
        update();
      });
    });
    var outputs = $all("[data-demo-out]", root);
    var live = $all("[data-demo-result]", root);
    if (!live.length && outputs[0]) live = [outputs[0]];
    live.forEach(function (el) { if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite"); });
    var timers = [];
    function update() {
      safe(keepOrder);
      var vars = readValues(root);
      outputs.forEach(function (el, k) {
        var name = el.getAttribute("data-demo-out");
        var v = exprOf(el, "data-demo-calc", name)(vars);
        if (!isFinite(v)) return;
        if (name) vars[name] = v;
        var text = format(v, el, root);
        if (el.textContent !== text) {
          el.textContent = text;
          if (el.tagName === "OUTPUT") el.value = text;
          if (!reduce) {
            el.setAttribute("data-demo-updated", "");
            clearTimeout(timers[k]);
            timers[k] = setTimeout(function () { el.removeAttribute("data-demo-updated"); }, 400);
          }
        }
      });
      $all("[data-demo-plural]", root).forEach(function (el) { show(el, exprOf(el, "data-demo-plural")(vars) !== 1); });
      $all("[data-demo-if]", root).forEach(function (el) { show(el, exprOf(el, "data-demo-if")(vars) !== 0); });
      $all('input[type="range"]', root).forEach(function (el) {
        var lo = num(el.min || 0), hi = num(el.max || 100);
        el.style.setProperty("--demo-fill", (hi > lo ? ((num(el.value) - lo) / (hi - lo)) * 100 : 0) + "%");
      });
      $all("[data-demo-step]", root).forEach(function (b) {
        var input = inputNamed(root, b.getAttribute("data-demo-step"));
        if (!input) return;
        var by = b.hasAttribute("data-demo-by") ? num(b.getAttribute("data-demo-by")) : 1;
        var v = num(input.value);
        b.disabled = (by < 0 && input.min !== "" && v <= num(input.min)) || (by > 0 && input.max !== "" && v >= num(input.max));
      });
    }
    root.addEventListener("input", function () { safe(update); });
    root.addEventListener("change", function () { safe(update); });
    safe(update);
  }

  /* ── finder ──────────────────────────────────────────────────────────── */
  function finder(root) {
    var options = $all("[data-demo-option]", root);
    if (!options.length) return;
    var holder = options[0].parentElement;
    if (holder && !holder.hasAttribute("aria-live")) holder.setAttribute("aria-live", "polite");
    function run() {
      var answers = {};
      $all("[data-demo-in]", root).forEach(function (el) {
        var type = (el.type || "").toLowerCase();
        if ((type === "radio" || type === "checkbox") && !el.checked) return;
        answers[el.getAttribute("data-demo-in")] = String(el.value).trim().toLowerCase();
      });
      // An option whose conditions are ALL met wins (the more specific one
      // first); otherwise the one meeting the most; the first wins a tie.
      var best = options[0], top = -1;
      options.forEach(function (o) {
        var met = 0, total = 0;
        (o.getAttribute("data-demo-when") || "").trim().split(/\s+/).forEach(function (c) {
          var at = c.indexOf(":");
          if (at < 1) return;
          total++;
          var key = c.slice(0, at), vals = c.slice(at + 1).toLowerCase().split("|");
          if (answers.hasOwnProperty(key) && vals.indexOf(answers[key]) !== -1) met++;
        });
        var score = (total && met === total ? 100 : 0) + met;
        if (score > top) { top = score; best = o; }
      });
      options.forEach(function (o) {
        show(o, o === best);
        if (o === best) o.setAttribute("data-demo-active", ""); else o.removeAttribute("data-demo-active");
      });
    }
    root.addEventListener("change", function () { safe(run); });
    safe(run);
  }


  /* ── scene: a timeline played from markup ─────────────────────────────── */
  var SCENE_CSS =
    "[data-demo=scene] [data-scene-off]{opacity:0!important;visibility:hidden!important}" +
    "[data-demo=scene] .fnd-scene-anim{transition:opacity .45s cubic-bezier(.2,.7,.2,1),transform .45s cubic-bezier(.2,.7,.2,1)}" +
    "[data-demo=scene] .fnd-scene-rise{opacity:0;transform:translateY(10px)}" +
    "[data-demo=scene] [data-scene-cursor]{position:absolute;left:0;top:0;pointer-events:none;z-index:5;transition:transform .7s cubic-bezier(.3,.7,.2,1)}" +
    "[data-demo=scene] .is-pressed{transform:scale(.96);transition:transform .12s}" +
    "[data-demo=scene] .fnd-scene-ripple{position:absolute;border-radius:50%;pointer-events:none;background:currentColor;opacity:.25;transform:scale(0);animation:fnd-scene-ripple .6s ease-out forwards}" +
    "@keyframes fnd-scene-ripple{to{transform:scale(2.6);opacity:0}}" +
    ".fnd-scene-cursor{width:22px;height:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}" +
    ".fnd-scene-cursor svg{position:absolute;left:0;top:0;width:22px;height:26px;transition:opacity .15s}" +
    ".fnd-scene-cursor .c-hand,.fnd-scene-cursor .c-text{opacity:0}" +
    ".fnd-scene-cursor.is-hand .c-arrow,.fnd-scene-cursor.is-text .c-arrow{opacity:0}" +
    ".fnd-scene-cursor.is-hand .c-hand,.fnd-scene-cursor.is-text .c-text{opacity:1}" +
    ".fnd-scene-cursor::after{content:'';position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;border:2px solid currentColor;opacity:0;transform:scale(.4)}" +
    ".fnd-scene-cursor.is-clicking svg{transform:scale(.86);transform-origin:2px 2px}" +
    ".fnd-scene-cursor.is-clicking::after{animation:fnd-scene-click .45s ease-out}" +
    "@keyframes fnd-scene-click{0%{opacity:.6;transform:scale(.4)}100%{opacity:0;transform:scale(1.8)}}" +
    "[data-demo=scene] .is-typing::after{content:'';display:inline-block;width:2px;height:1em;margin-left:2px;vertical-align:-.12em;background:currentColor;animation:fnd-scene-caret 1s steps(1) infinite}" +
    "@keyframes fnd-scene-caret{50%{opacity:0}}" +
    "[data-demo=scene] .fnd-scene-fade{transition:opacity .3s ease!important;opacity:0!important}" +
    "[data-demo=scene] .fnd-scene-slot{font-variant-numeric:tabular-nums}" +
    "@media (prefers-reduced-motion:reduce){.fnd-scene-cursor{display:none}}";
  var CURSOR_SVG =
    '<svg class="c-arrow" viewBox="0 0 22 26" aria-hidden="true"><path d="M2 2 L2 21 L7.2 16.4 L10.6 24 L14 22.5 L10.7 15 L18 15 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
    '<svg class="c-hand" viewBox="0 0 22 26" aria-hidden="true"><path d="M8 3.5c0-1.2 2.2-1.2 2.2 0V11c0-1 2-1 2 0v1c0-1 2-1 2 0v1c0-1 2-1 2 0v5.5c0 3-2 5.5-5.2 5.5H10c-2.2 0-3.3-1-4.4-2.6L2.9 16c-.7-1.1.9-2.3 1.8-1.2L8 18V3.5z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
    '<svg class="c-text" viewBox="0 0 22 26" aria-hidden="true"><path d="M7 3h3.5M11.5 3H15M11 3v20M7 23h3.5M11.5 23H15" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M7 3h3.5M11.5 3H15M11 3v20M7 23h3.5M11.5 23H15" stroke="#111" stroke-width="1.5" stroke-linecap="round"/></svg>';
  function sceneStyles() {
    if (d.getElementById("fnd-scene-css")) return;
    var st = d.createElement("style");
    st.id = "fnd-scene-css";
    st.textContent = SCENE_CSS;
    (d.head || d.documentElement).appendChild(st);
  }

  function parseScript(el) {
    var out = [];
    String(el.getAttribute("data-scene") || "").split(";").forEach(function (part) {
      var m = /^\s*(\d+)\s+(-?[a-z]+)(?::([\s\S]*))?\s*$/i.exec(part);
      if (!m) return;
      out.push({ el: el, t: +m[1], act: m[2].toLowerCase(), arg: m[3] == null ? null : m[3].trim(), done: false });
    });
    return out;
  }

  function sceneFormat(v, el, root) {
    var f = el.getAttribute("data-scene-format") || (root.hasAttribute("data-demo-currency") ? "currency" : "int");
    var locale = root.getAttribute("data-demo-locale") || undefined;
    var digits = el.hasAttribute("data-demo-digits") ? +el.getAttribute("data-demo-digits") : null;
    try {
      if (f === "currency") return new Intl.NumberFormat(locale, { style: "currency", currency: root.getAttribute("data-demo-currency") || "USD", maximumFractionDigits: digits == null ? 0 : digits, minimumFractionDigits: digits == null ? 0 : digits }).format(v);
      if (f === "percent") return new Intl.NumberFormat(locale, { maximumFractionDigits: digits == null ? 0 : digits }).format(v) + "%";
      if (f === "number") return new Intl.NumberFormat(locale, { maximumFractionDigits: digits == null ? 1 : digits }).format(v);
    } catch (e) { /* fall through */ }
    return String(Math.round(v));
  }

  function range(arg) {
    var m = /^\s*(-?[\d.]+)\s*%?\s*>\s*(-?[\d.]+)\s*%?\s*$/.exec(arg || "");
    return m ? [+m[1], +m[2]] : null;
  }
  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3); }
  // "--name:a>b" -> { name, from, to }
  function varArg(arg) {
    var m = /^\s*(--[a-z0-9-]+)\s*:\s*(-?[\d.]+)\s*>\s*(-?[\d.]+)\s*$/i.exec(arg || "");
    return m ? { name: m[1], from: +m[2], to: +m[3] } : null;
  }

  function scene(root) {
    sceneStyles();
    if (!root.hasAttribute("aria-label") && root.hasAttribute("data-scene-label")) root.setAttribute("aria-label", root.getAttribute("data-scene-label"));
    if (!root.hasAttribute("role")) root.setAttribute("role", "group");
    if (getComputedStyle(root).position === "static") root.style.position = "relative";
    var steps = [];
    $all("[data-scene]", root).forEach(function (el) { steps = steps.concat(parseScript(el)); });
    if (!steps.length) return;
    steps.sort(function (a, b) { return a.t - b.t; });
    // Custom properties a scene animates: cleared on reset and at the end, so
    // the site's own CSS value (the final state) applies when nothing plays.
    steps.forEach(function (s) {
      var v = s.act === "var" ? varArg(s.arg) : null;
      if (v) { s.el.__fndVars = s.el.__fndVars || []; if (s.el.__fndVars.indexOf(v.name) === -1) s.el.__fndVars.push(v.name); }
    });
    var cursor = root.querySelector("[data-scene-cursor]");
    var drawn = false;
    if (!cursor && steps.some(function (s) { return s.act === "cursor" || s.act === "drag"; })) {
      cursor = d.createElement("span");
      cursor.setAttribute("data-scene-cursor", "");
      cursor.setAttribute("aria-hidden", "true");
      cursor.className = "fnd-scene-cursor";
      cursor.innerHTML = CURSOR_SVG;
      root.appendChild(cursor);
      drawn = true;
    }
    var hold = root.hasAttribute("data-scene-hold") ? +root.getAttribute("data-scene-hold") : 2400;
    var loop = root.getAttribute("data-scene-loop") !== "false";
    var autoplay = root.getAttribute("data-scene-autoplay") !== "false";
    // The final state, remembered once (the markup).
    var finals = [];
    steps.forEach(function (s) {
      var el = s.el;
      if (finals.indexOf(el) === -1) { finals.push(el); el.__fndFinal = { text: el.textContent, cls: el.className, textual: false }; }
      // Only elements whose WORDS animate get their text reset (v3 reset every
      // scripted element's text, flattening a card or list played with in).
      if (s.act === "type" || s.act === "text" || s.act === "count") el.__fndFinal.textual = true;
    });
    function durOf(s, fallback) { return s.el.hasAttribute("data-scene-dur") ? +s.el.getAttribute("data-scene-dur") : fallback; }

    function toStart() {
      finals.forEach(function (el) {
        var f = el.__fndFinal;
        if (f.textual && el.textContent !== f.text) el.textContent = f.text;
        if (typeof el.className === "string") el.className = f.cls;
        if (el.__fndVars) el.__fndVars.forEach(function (n) { el.style.removeProperty(n); });
        el.removeAttribute("data-scene-off");
        el.classList.remove("fnd-scene-rise", "is-pressed", "is-focus", "is-hover", "is-typing");
        if (el.__fndDrag) { el.style.transform = ""; el.__fndDrag = null; }
        uncollapse(el);
        el.classList.remove("fnd-scene-fade");
        Array.prototype.slice.call(el.children).forEach(function (c) { c.classList.remove("fnd-scene-rise"); });
      });
      finals.forEach(function (el) { el.__fndSeen = {}; });
      steps.forEach(function (s) {
        s.done = false;
        var el = s.el, first = !el.__fndSeen[s.act];
        el.__fndSeen[s.act] = true;
        if (!first) return;
        switch (s.act) {
          case "in":
            el.classList.add("fnd-scene-anim", "fnd-scene-rise"); el.setAttribute("data-scene-off", "");
            if (+el.getAttribute("data-scene-stagger") > 0) Array.prototype.slice.call(el.children).forEach(function (c) { c.classList.add("fnd-scene-anim", "fnd-scene-rise"); });
            break;
          case "open": collapse(el); break;
          case "show": el.setAttribute("data-scene-off", ""); break;
          case "type": el.textContent = el.getAttribute("data-scene-from") || ""; break;
          case "text": el.textContent = el.getAttribute("data-scene-from") || el.textContent; break;
          case "count": var r = range(s.arg); if (r) { slot(el, r); el.textContent = sceneFormat(r[0], el, root); } break;
          case "fill": var q = range(s.arg); if (q) el.style.setProperty("--scene-fill", q[0] + "%"); break;
          case "var": var vv = varArg(s.arg); if (vv) el.style.setProperty(vv.name, String(vv.from)); break;
          case "class": if (s.arg) el.classList.remove(s.arg); break;
          case "-class": if (s.arg) el.classList.add(s.arg); break;
          case "drag":
            var dm = /^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*$/.exec(s.arg || "");
            if (dm) { el.__fndDrag = [+dm[1], +dm[2]]; el.style.transform = "translate(" + dm[1] + "px," + dm[2] + "px)"; }
            break;
          case "draw":
            try { var len = el.getTotalLength ? el.getTotalLength() : 0; el.style.strokeDasharray = len; el.style.strokeDashoffset = len; } catch (e) { /* not a path */ }
            break;
        }
      });
      if (cursor) {
        var rb = root.getBoundingClientRect();
        cursor.style.transform = drawn ? "translate(" + Math.round(rb.width * 0.82) + "px," + Math.round(rb.height * 0.9) + "px)" : "translate(-40px,-40px)";
        cursor.classList.remove("is-hand", "is-text", "is-clicking");
      }
    }

    function cursorKind(el) {
      if (el.matches("input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]), textarea, [contenteditable], [data-scene-text]")) return "is-text";
      if (el.matches("a, button, label, select, summary, [role=button], .button, .btn, [data-scene-hand]") || el.closest("a, button, .button, .btn")) return "is-hand";
      return "";
    }
    // Aim beside the words, never on them: 85% across, 60% down (a wide
    // field: 40px from its right edge); data-scene-aim="x,y" overrides.
    function aimOf(el, a) {
      var m = /^\s*([\d.]+)\s*,\s*([\d.]+)\s*$/.exec(el.getAttribute("data-scene-aim") || "");
      if (m) return [a.width * +m[1], a.height * +m[2]];
      if (a.width < 32 || a.height < 16) return [a.width / 2, a.height / 2];
      return [a.width > 260 ? a.width - 40 : a.width * 0.85, a.height * 0.6];
    }
    function moveCursor(el, dx, dy) {
      if (!cursor) return;
      var a = el.getBoundingClientRect(), b = root.getBoundingClientRect(), p = aimOf(el, a);
      cursor.style.transform = "translate(" + Math.round(a.left - b.left + p[0] + (dx || 0)) + "px," + Math.round(a.top - b.top + p[1] + (dy || 0)) + "px)";
      cursor.classList.remove("is-hand", "is-text");
      var k = cursorKind(el);
      if (k) cursor.classList.add(k);
    }
    function click() {
      if (!cursor) return;
      cursor.classList.remove("is-clicking");
      void cursor.offsetWidth;
      cursor.classList.add("is-clicking");
      setTimeout(function () { cursor.classList.remove("is-clicking"); }, 460);
    }
    function ripple(el) {
      var r = d.createElement("span"), a = el.getBoundingClientRect();
      r.className = "fnd-scene-ripple";
      var size = Math.max(a.width, a.height);
      r.style.width = r.style.height = size + "px";
      r.style.left = (a.width - size) / 2 + "px";
      r.style.top = (a.height - size) / 2 + "px";
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.style.overflow = el.style.overflow || "hidden";
      el.appendChild(r);
      setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 650);
    }

    // A count sits in a slot as wide as its widest value, in tabular figures,
    // so the figures around it never shift while it counts.
    function slot(el, r) {
      el.classList.add("fnd-scene-slot");
      if (el.__fndSlot) return;
      el.__fndSlot = true;
      if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
      var widest = 0;
      [r[0], r[1]].forEach(function (v) { el.textContent = sceneFormat(v, el, root); widest = Math.max(widest, el.getBoundingClientRect().width); });
      if (widest > 0) el.style.minWidth = Math.ceil(widest) + "px";
    }
    // Text changes move: the old words roll up and out, the new roll in.
    function rollText(el, text) {
      if (el.textContent === text) return;
      if (el.hasAttribute("data-scene-instant") || !el.animate) { el.textContent = text; return; }
      var out = el.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-0.45em)" }], { duration: 160, easing: "cubic-bezier(.4,0,1,1)" });
      out.onfinish = function () {
        el.textContent = text;
        el.animate([{ opacity: 0, transform: "translateY(0.45em)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
    }
    // A row grows into place (the rows below move with it), then its content
    // fades in. Collapsed = no height, padding, margin or border at all.
    var COLLAPSE = ["height", "paddingTop", "paddingBottom", "marginTop", "marginBottom", "borderTopWidth", "borderBottomWidth"];
    // The markup's own inline values are the final state: remembered once and
    // put back, never cleared.
    function inlineOf(el) {
      if (!el.__fndInline) {
        el.__fndInline = {};
        COLLAPSE.concat(["boxSizing", "overflow", "opacity"]).forEach(function (k) { el.__fndInline[k] = el.style[k]; });
      }
      return el.__fndInline;
    }
    function collapse(el) {
      inlineOf(el);
      el.style.boxSizing = "border-box"; el.style.overflow = "hidden"; el.style.opacity = "0";
      COLLAPSE.forEach(function (k) { el.style[k] = "0px"; });
    }
    function uncollapse(el) {
      if (!el.__fndInline) return;
      var o = el.__fndInline;
      Object.keys(o).forEach(function (k) { el.style[k] = o[k]; });
    }
    function openRow(el) {
      uncollapse(el);
      var cs = getComputedStyle(el), to = { height: el.getBoundingClientRect().height + "px" };
      COLLAPSE.slice(1).forEach(function (k) { to[k] = cs[k]; });
      if (!el.animate) return;
      var from = {};
      COLLAPSE.forEach(function (k) { from[k] = "0px"; });
      el.style.boxSizing = "border-box"; el.style.overflow = "hidden";
      var grow = el.animate([from, to], { duration: 360, easing: "cubic-bezier(.2,.7,.2,1)" });
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 120, fill: "backwards", easing: "ease-out" });
      grow.onfinish = function () { uncollapse(el); };
    }

    // Fire a step once; continuous steps (type/count/fill/draw) run on each frame.
    function fire(s, now) {
      var el = s.el, k = now - s.t;
      switch (s.act) {
        case "in": {
          el.removeAttribute("data-scene-off"); void el.offsetWidth; el.classList.remove("fnd-scene-rise");
          var gap = +el.getAttribute("data-scene-stagger") || 0;
          if (gap > 0) Array.prototype.slice.call(el.children).forEach(function (c, i) { setTimeout(function () { c.classList.remove("fnd-scene-rise"); }, 60 + i * gap); });
          s.done = true; break;
        }
        case "out": el.classList.add("fnd-scene-anim", "fnd-scene-rise"); s.done = true; break;
        case "show": el.removeAttribute("data-scene-off"); s.done = true; break;
        case "hide": el.setAttribute("data-scene-off", ""); s.done = true; break;
        case "class": if (s.arg) el.classList.add(s.arg); s.done = true; break;
        case "-class": if (s.arg) el.classList.remove(s.arg); s.done = true; break;
        case "text": rollText(el, s.arg != null ? s.arg : el.__fndFinal.text); s.done = true; break;
        case "open": openRow(el); s.done = true; break;
        case "focus": el.classList.add("is-focus"); s.done = true; break;
        case "-focus": el.classList.remove("is-focus"); s.done = true; break;
        case "press": el.classList.add("is-pressed"); ripple(el); click(); setTimeout(function () { el.classList.remove("is-pressed"); }, 260); s.done = true; break;
        case "hover": el.classList.add("is-hover"); s.done = true; break;
        case "-hover": el.classList.remove("is-hover"); s.done = true; break;
        case "drag": {
          var dg = el.__fndDrag, ddur = durOf(s, 900);
          if (!dg) { s.done = true; break; }
          var dp = ease(k / ddur), x = dg[0] * (1 - dp), y = dg[1] * (1 - dp);
          el.style.transform = "translate(" + x + "px," + y + "px)";
          if (cursor) {
            cursor.style.transition = "none";
            moveCursor(el);
            if (k >= ddur) { setTimeout(function () { cursor.style.transition = ""; }, 30); }
          }
          if (k >= ddur) { el.style.transform = ""; el.__fndDrag = null; s.done = true; }
          break;
        }
        case "cursor": moveCursor(el); s.done = true; break;
        case "scroll": try { el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); } catch (e) { el.scrollTop = el.scrollHeight; } s.done = true; break;
        case "type": {
          var full = s.arg != null ? s.arg : el.__fndFinal.text, per = durOf(s, 0) ? durOf(s, 0) / Math.max(1, full.length) : 38;
          var n = Math.min(full.length, Math.floor(k / per) + 1);
          el.textContent = full.slice(0, n);
          el.classList.add("is-typing");
          if (n >= full.length) { s.done = true; setTimeout(function () { el.classList.remove("is-typing"); }, 700); }
          break;
        }
        case "count": {
          var r = range(s.arg), dur = durOf(s, 900);
          if (!r) { s.done = true; break; }
          var p = ease(k / dur);
          el.textContent = sceneFormat(r[0] + (r[1] - r[0]) * p, el, root);
          if (k >= dur) s.done = true;
          break;
        }
        case "fill": {
          var q = range(s.arg), fd = durOf(s, 700);
          if (!q) { s.done = true; break; }
          el.style.setProperty("--scene-fill", (q[0] + (q[1] - q[0]) * ease(k / fd)) + "%");
          if (k >= fd) s.done = true;
          break;
        }
        case "var": {
          var va = varArg(s.arg), vd = durOf(s, 800);
          if (!va) { s.done = true; break; }
          el.style.setProperty(va.name, String(Math.round((va.from + (va.to - va.from) * ease(k / vd)) * 1000) / 1000));
          if (k >= vd) s.done = true;
          break;
        }
        case "draw": {
          var dd = durOf(s, 1200), len = parseFloat(el.style.strokeDasharray) || 0;
          el.style.strokeDashoffset = String(len * (1 - ease(k / dd)));
          if (k >= dd) s.done = true;
          break;
        }
        default: s.done = true;
      }
    }

    var end = steps.reduce(function (m, s) {
      var extra = s.act === "count" ? durOf(s, 900) : s.act === "fill" ? durOf(s, 700) : s.act === "draw" ? durOf(s, 1200) : s.act === "drag" ? durOf(s, 900) : s.act === "var" ? durOf(s, 800) : s.act === "open" ? 400 : s.act === "text" ? 400 : s.act === "type" ? (durOf(s, 0) || 38 * ((s.arg != null ? s.arg : s.el.textContent) || "").length) : 0;
      return Math.max(m, s.t + extra);
    }, 0);

    var clock = 0, last = 0, raf = 0, playing = false, paused = false, inView = false, hover = false, pinned = false, resetting = false;
    function frame(ts) {
      if (!playing) return;
      var dt = last ? Math.min(100, ts - last) : 0;
      last = ts;
      if (!paused && !hover && !pinned && !resetting) clock += dt;
      steps.forEach(function (s) { if (!s.done && clock >= s.t) safe(function () { fire(s, clock); }); });
      if (clock >= end + hold && !resetting) {
        if (loop && inView) {
          // Reset behind a short fade of what the scene animates, so nothing
          // visibly rewinds; the frame around it stays.
          resetting = true;
          finals.forEach(function (el) { el.classList.add("fnd-scene-fade"); });
          setTimeout(function () {
            clock = 0; safe(toStart); resetting = false;
            finals.forEach(function (el) { if (el.animate && !el.hasAttribute("data-scene-off")) safe(function () { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease-out" }); }); });
          }, 320);
        }
        else { stop(false); return; }
      }
      raf = w.requestAnimationFrame(frame);
    }
    function start() {
      if (reduce) return;
      w.cancelAnimationFrame(raf);
      safe(toStart);
      clock = 0; last = 0; playing = true; resetting = false;
      root.setAttribute("data-scene-playing", "");
      raf = w.requestAnimationFrame(frame);
    }
    function stop(toEnd) {
      playing = false;
      w.cancelAnimationFrame(raf);
      root.removeAttribute("data-scene-playing");
      if (toEnd) safe(function () { finals.forEach(function (el) { if (el.__fndFinal.textual) el.textContent = el.__fndFinal.text; if (typeof el.className === "string") el.className = el.__fndFinal.cls; el.removeAttribute("data-scene-off"); if (el.__fndDrag) { el.style.transform = ""; el.__fndDrag = null; } if (el.__fndVars) el.__fndVars.forEach(function (n) { el.style.removeProperty(n); }); uncollapse(el); el.classList.remove("fnd-scene-fade"); }); });
    }
    root.addEventListener("mouseenter", function () { hover = true; });
    root.addEventListener("mouseleave", function () { hover = false; });
    root.addEventListener("focusin", function () { hover = true; });
    root.addEventListener("focusout", function () { hover = false; });
    $all("[data-scene-play]", root).forEach(function (b) { b.addEventListener("click", function () { pinned = false; paused = false; start(); }); });
    $all("[data-scene-pause]", root).forEach(function (b) {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        pinned = !pinned;
        b.setAttribute("aria-pressed", pinned ? "true" : "false");
        if (pinned) root.setAttribute("data-scene-paused", ""); else root.removeAttribute("data-scene-paused");
      });
    });
    if (reduce) return;
    if (!("IntersectionObserver" in w)) { if (autoplay) start(); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        inView = e.isIntersecting && e.intersectionRatio >= 0.33;
        if (inView && autoplay && !playing) start();
        if (!inView && playing) stop(true);
      });
    }, { threshold: [0, 0.33, 0.6] }).observe(root);
  }

  function init() {
    $all('[data-demo="estimate"]:not([data-demo-ready])').forEach(function (root) {
      root.setAttribute("data-demo-ready", "");
      safe(function () { estimate(root); });
    });
    $all('[data-demo="finder"]:not([data-demo-ready])').forEach(function (root) {
      root.setAttribute("data-demo-ready", "");
      safe(function () { finder(root); });
    });
    $all('[data-demo="scene"]:not([data-scene-ready])').forEach(function (root) {
      root.setAttribute("data-scene-ready", "");
      safe(function () { scene(root); });
    });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init);
  else init();
})();
