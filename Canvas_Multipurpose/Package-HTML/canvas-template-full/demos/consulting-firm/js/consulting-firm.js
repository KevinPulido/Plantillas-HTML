(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var rows = document.querySelectorAll('.ha-row');
  var hover = document.querySelector('.ha-hover');
  if (hover) {
    var himg = hover.querySelector('img');
    var band = document.getElementById('practices');
    rows.forEach(function (r) { r.setAttribute('tabindex', '0'); });
    if (fine) {
      rows.forEach(function (r) {
        r.addEventListener('focus', function () {
          himg.src = r.getAttribute('data-img');
          himg.alt = r.getAttribute('data-alt') || '';
          var b = r.getBoundingClientRect();
          hover.style.transform = 'translate(' + (b.left + b.width * 0.55) + 'px,' + Math.max(8, b.top - 120) + 'px)';
          hover.classList.add('is-on');
        });
        r.addEventListener('blur', function () { hover.classList.remove('is-on'); });
        r.addEventListener('mouseenter', function () {
          himg.src = r.getAttribute('data-img');
          himg.alt = r.getAttribute('data-alt') || '';
          hover.classList.add('is-on');
        });
        r.addEventListener('mouseleave', function () { hover.classList.remove('is-on'); });
        r.addEventListener('mousemove', function (e) {
          hover.style.transform = 'translate(' + (e.clientX + 24) + 'px,' + (e.clientY - 200) + 'px)';
        });
      });
    } else {
      rows.forEach(function (r) {
        r.addEventListener('click', function () {
          var open = r.classList.contains('is-open');
          rows.forEach(function (x) { x.classList.remove('is-open'); });
          if (!open) r.classList.add('is-open');
        });
      });
    }
  }

  var deck = document.querySelector('[data-deck]');
  if (deck) {
    var cards = Array.prototype.slice.call(deck.querySelectorAll('.ha-qcard'));
    var order = cards.slice();
    var count = document.querySelector('[data-count]');
    var paint = function () {
      order.forEach(function (c, i) {
        c.style.setProperty('--pos', i);
        c.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
        c.setAttribute('tabindex', i === 0 ? '0' : '-1');
      });
      if (count) count.textContent = (cards.indexOf(order[0]) + 1) + ' of ' + cards.length;
    };
    var next = function () { order.push(order.shift()); paint(); };
    paint();
    var front = function (c) {
      var i = order.indexOf(c);
      if (i > 0) { order.splice(i, 1); order.unshift(c); paint(); }
    };
    var prev = function () { order.unshift(order.pop()); paint(); };
    var wide = window.matchMedia('(min-width: 768px)');
    cards.forEach(function (c) {
      c.addEventListener('mouseenter', function () { if (wide.matches && fine) front(c); });
      c.addEventListener('focus', function () { if (wide.matches) front(c); });
      c.setAttribute('role', 'button');
      c.addEventListener('click', function () { if (wide.matches) front(c); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); front(c); } });
    });
    var btn = document.querySelector('[data-next]');
    if (btn) btn.addEventListener('click', next);
    var pbtn = document.querySelector('[data-prev]');
    if (pbtn) pbtn.addEventListener('click', prev);
    var sx = null;
    deck.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', function (e) {
      if (sx !== null && Math.abs(e.changedTouches[0].clientX - sx) > 40) next();
      sx = null;
    });
  }

  var toggles = document.querySelectorAll('.ha-faq .toggle');
  var photo = document.getElementById('faq-photo');
  var cap = document.getElementById('faq-cap');
  toggles.forEach(function (t) {
    var head = t.querySelector('.toggle-header');
    head.addEventListener('click', function () {
      setTimeout(function () {
        if (t.classList.contains('toggle-active')) {
          toggles.forEach(function (o) {
            if (o !== t && o.classList.contains('toggle-active')) o.querySelector('.toggle-header').click();
          });
          if (photo) {
            photo.style.opacity = 0;
            setTimeout(function () {
              photo.src = t.getAttribute('data-img');
              photo.alt = t.querySelector('.toggle-title').textContent;
              if (cap) cap.textContent = t.getAttribute('data-cap');
              photo.style.opacity = 1;
            }, reduce ? 0 : 200);
          }
        }
      }, 30);
    });
  });

  var form = document.getElementById('template-contactform');
  if (form) {
    var steps = form.querySelectorAll('.ha-step');
    var cur = 0;
    var back = form.querySelector('[data-back]');
    var nextBtn = form.querySelector('[data-next-step]');
    var send = form.querySelector('#cta-close');
    var label = form.querySelector('[data-plabel]');
    var bar = form.querySelector('[data-pbar]');
    var show = function () {
      steps.forEach(function (s, i) { s.classList.toggle('is-on', i === cur); });
      label.textContent = 'Step ' + (cur + 1) + ' of 3';
      bar.style.width = ((cur + 1) / 3 * 100) + '%';
      back.hidden = cur === 0;
      nextBtn.hidden = cur === steps.length - 1;
      send.hidden = cur !== steps.length - 1;
    };
    var valid = function () {
      var ok = true;
      steps[cur].querySelectorAll('[required]').forEach(function (f) {
        if (!f.checkValidity()) { f.reportValidity(); ok = false; }
      });
      return ok;
    };
    nextBtn.addEventListener('click', function () { if (valid() && cur < 2) { cur++; show(); } });
    back.addEventListener('click', function () { if (cur > 0) { cur--; show(); } });
    show();
    var thanks = document.querySelector('.ha-thanks');
    var obs = new MutationObserver(function () {
      var res = document.querySelector('.ha-formcard .form-result');
      if (res && res.textContent.trim() && res.querySelector('.theme-success, .sb-msg, .success')) {
        form.hidden = true; res.hidden = true; thanks.hidden = false;
      }
    });
    var r = document.querySelector('.ha-formcard .form-result');
    if (r) obs.observe(r, { childList: true, subtree: true });
  }
})();
