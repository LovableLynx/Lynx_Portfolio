// Scroll fun, on every page:
// - a bug crawls along the top of the screen as you scroll, and gets caught at the bottom
// - cards and sections drop in like paper as they come into view
// - section titles get a red pen underline, pass/fail labels land like a stamp
// - home page numbers count up, the journey line fills in red as you read
// Nothing is hidden if this script does not run.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // ---- the bug on the top line ----
  var bar = document.createElement('div');
  bar.className = 'scroll-run';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML =
    '<div class="scroll-line"></div>' +
    '<div class="scroll-bug"><svg viewBox="0 0 40 40">' +
    '<g class="legs"><path d="M12 14 L5 10 M12 20 L4 20 M12 26 L5 30 M28 14 L35 10 M28 20 L36 20 M28 26 L35 30"/></g>' +
    '<ellipse class="body" cx="20" cy="21" rx="8" ry="10"/><circle class="head" cx="20" cy="9" r="4.5"/>' +
    '<path class="tick" d="M12 21 L18 27 L29 14"/></svg></div>' +
    '<div class="scroll-note"></div>';
  document.body.appendChild(bar);
  var line = bar.querySelector('.scroll-line'), bug = bar.querySelector('.scroll-bug'), note = bar.querySelector('.scroll-note');
  var lastY = scrollY, stopT = 0, done = false;

  var nav = document.querySelector('nav');
  function onScroll() {
    if (nav) { var nb = nav.getBoundingClientRect().bottom; root.style.setProperty('--navh', Math.max(0, nb) + 'px'); }
    var max = root.scrollHeight - innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    line.style.transform = 'scaleX(' + p + ')';
    bug.style.left = 'calc(' + (p * 100) + '% - ' + (p * 22) + 'px)';
    bug.classList.toggle('back', scrollY < lastY);
    lastY = scrollY;
    if (!reduce) { bug.classList.add('moving'); clearTimeout(stopT); stopT = setTimeout(function () { bug.classList.remove('moving'); }, 160); }
    var end = max > 40 && p > 0.985;
    if (end !== done) {
      done = end;
      bar.classList.toggle('done', end);
      note.textContent = end ? 'page checked. bug caught.' : '';
    }
    timeline();
  }

  // ---- journey: red line fills down the timeline ----
  var tl = document.querySelector('.timeline');
  function timeline() {
    if (!tl) return;
    var r = tl.getBoundingClientRect();
    var f = (innerHeight * 0.6 - r.top) / r.height;
    tl.style.setProperty('--tl', Math.min(1, Math.max(0, f)));
  }

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  if (reduce || !('IntersectionObserver' in window)) return;

  // ---- drop in like paper ----
  var sel = '.section-head, .cs, .card, .step, .tl-item, .art-card, .count-item, .tool-group, .profile-block, .cta, .bench, .filter-bar';
  var items = [].slice.call(document.querySelectorAll(sel));
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      seen.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  items.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (!el.getClientRects().length) return; // not shown at this screen size
    if (r.top < innerHeight && r.bottom > 0) return; // already on screen: leave it alone
    // stagger items that sit side by side
    var sib = el.parentElement ? [].slice.call(el.parentElement.children).filter(function (c) { return c.matches(sel); }) : [];
    var i = sib.indexOf(el);
    el.style.setProperty('--d', (i > 0 ? (i % 4) * 90 : 0) + 'ms');
    el.style.setProperty('--r', (i % 2 ? 1.2 : -1.2) + 'deg');
    el.classList.add('rv');
    seen.observe(el);
  });

  // ---- red pen under section titles ----
  document.querySelectorAll('.section-head h2, .cta h2').forEach(function (h) {
    h.insertAdjacentHTML('beforeend', '<svg class="pen" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 8 C 40 3, 80 11, 120 6 S 180 4, 197 7"/></svg>');
    h.classList.add('pen-under');
  });
  var pens = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('inked'); pens.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.pen-under').forEach(function (h) { pens.observe(h); });

  // ---- pass/fail labels land like a stamp ----
  var stamps = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('stamped'); stamps.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.verdict').forEach(function (v) {
    var r = v.getBoundingClientRect();
    if (r.top < innerHeight) return;
    v.classList.add('stamp');
    stamps.observe(v);
  });

  // ---- numbers count up (whole numbers only; the final value is the real one) ----
  var counts = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      counts.unobserve(e.target);
      var el = e.target, to = +el.dataset.to, t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - t0) / 900);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step); else el.textContent = el.dataset.to;
      })(t0);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.count-num').forEach(function (n) {
    var t = n.textContent.trim();
    if (!/^\d+$/.test(t)) return;
    n.dataset.to = t;
    counts.observe(n);
  });
})();
