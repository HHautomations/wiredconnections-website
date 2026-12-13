/*
  Behaviour for the whole page. Order: company details, then things that must work without
  animation (breaker tabs, before/after switch, form), then motion.
  Motion uses GSAP + ScrollTrigger and is skipped entirely for visitors who ask for reduced motion.
*/
(function () {
  'use strict';
  var root = document.documentElement;
  var cfg = window.SITE || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  // Without the animation library the page must still show everything.
  if (!hasGsap || reduce) root.classList.remove('js');

  /* ---------- Company details from site-config.js ---------- */
  $$('[data-cfg]').forEach(function (el) { var v = cfg[el.dataset.cfg]; if (v) el.textContent = v; });
  $$('[data-cfg-href]').forEach(function (el) {
    var k = el.dataset.cfgHref, v = cfg[k]; if (!v) return;
    el.href = k === 'phone' ? 'tel:' + v.replace(/[^\d+]/g, '') : 'mailto:' + v;
  });
  // Anything that depends on a detail left empty in site-config.js is hidden, wording and icon included.
  $$('[data-needs]').forEach(function (el) { el.hidden = !cfg[el.dataset.needs]; });
  if (cfg.name) document.title = 'Fire Safety and Security Systems | ' + cfg.name;
  $('#year').textContent = new Date().getFullYear();

  // Reviews and accreditations appear only when real entries exist.
  if (cfg.reviews && cfg.reviews.length) {
    var row = $('#reviewsRow');
    cfg.reviews.forEach(function (r) {
      var fig = document.createElement('figure'); fig.className = 'review';
      var q = document.createElement('blockquote'); q.textContent = '“' + r.quote + '”';
      var who = document.createElement('figcaption'); who.className = 'review__who'; who.textContent = r.name;
      if (r.detail) { var d = document.createElement('span'); d.textContent = r.detail; who.appendChild(d); }
      fig.appendChild(q); fig.appendChild(who); row.appendChild(fig);
    });
    $('#reviews').hidden = false;
  }
  if (cfg.accreditations && cfg.accreditations.length) {
    cfg.accreditations.forEach(function (a) { var li = document.createElement('li'); li.textContent = a; $('#accredList').appendChild(li); });
    $('#accred').hidden = false;
  }

  /* ---------- Services: breakers behave as tabs ---------- */
  var tabs = $$('.mcb'), panels = $$('.panel');
  function selectService(key, focus) {
    tabs.forEach(function (t) {
      var on = t.id === 'tab-' + key;
      t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach(function (p) {
      var on = p.id === 'panel-' + key; p.hidden = !on; p.classList.toggle('is-on', on);
      if (on && hasGsap && !reduce) {
        gsap.fromTo(p.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power3.out', overwrite: true });
        gsap.fromTo($$('li', p), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .45, stagger: .05, delay: .12, ease: 'power3.out', overwrite: true });
      }
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectService(t.id.slice(4)); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (n === null) return; e.preventDefault();
      selectService(tabs[(n + tabs.length) % tabs.length].id.slice(4), true);
    });
  });
  $$('[data-open]').forEach(function (a) { a.addEventListener('click', function () { selectService(a.dataset.open); }); });

  /* ---------- Before and after: jobs and the wall switch ---------- */
  var JOBS = [
    { key: 'hall', shape: 2.11, name: 'Function hall lighting and sound',
      before: ['Old fittings and patchy light across the hall.', 'Function hall with dated ceiling lights'],
      after: ['New LED panels and wall speakers, with an even, bright room.', 'The same hall with new LED panel lighting and wall speakers'] },
    { key: 'menu-green', shape: 2.75, name: 'Takeaway menu screens',
      before: ['A printed lightbox menu above the counter.', 'Printed lightbox menu above a takeaway counter'],
      after: ['Four digital menu screens in its place.', 'Four digital menu screens above the same counter'] },
    { key: 'menu-kebab', shape: 2.15, name: 'Counter menu wall',
      before: ['Six printed menu panels.', 'Six printed menu panels above a counter'],
      after: ['Three large screens that read clearly from the door.', 'Three large menu screens above the same counter'] },
    { key: 'menu-stone', shape: 2.2, name: 'Feature wall screens',
      before: ['A bare stone wall part way through the refit.', 'Bare stone-effect wall during a shop refit'],
      after: ['Three screens, new downlights and colour-wash lighting.', 'Three wall screens with downlights and coloured feature lighting'] },
    { key: 'fascia', shape: 2.35, name: 'Promotional display run',
      before: ['Small lightbox panels along the counter.', 'Row of small lightbox panels above a counter'],
      after: ['A run of large display screens.', 'Row of large display screens above the same counter'] }
  ];
  var stage = $('#stage'), rocker = $('#rocker'), imgB = $('#imgBefore'), imgA = $('#imgAfter'), cap = $('#jobCaption'), jobsEl = $('#jobs');
  var job = JOBS[0], flipTimer = null;
  function setState(after, flash) {
    rocker.setAttribute('aria-pressed', after);
    stage.classList.toggle('is-after', after);
    cap.textContent = (after ? job.after : job.before)[0];
    if (after && flash && !reduce) { stage.classList.remove('flash'); void stage.offsetWidth; stage.classList.add('flash'); }
  }
  function setJob(j, auto) {
    job = j; clearTimeout(flipTimer);
    stage.style.aspectRatio = j.shape;
    imgB.src = 'assets/img/' + j.key + '-before.webp'; imgB.alt = j.before[1];
    imgA.src = 'assets/img/' + j.key + '-after.webp'; imgA.alt = j.after[1];
    $$('.job', jobsEl).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.key === j.key); });
    if (reduce) { setState(true, false); return; }
    setState(false, false);
    // Show how it was found, then switch the result on, as a hint that the switch works.
    if (auto) flipTimer = setTimeout(function () { setState(true, true); }, 900);
  }
  JOBS.forEach(function (j) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'job'; b.dataset.key = j.key; b.textContent = j.name;
    b.addEventListener('click', function () { setJob(j, true); });
    jobsEl.appendChild(b);
  });
  rocker.addEventListener('click', function () { clearTimeout(flipTimer); setState(rocker.getAttribute('aria-pressed') !== 'true', true); });
  setJob(JOBS[0], false);
  // First time the picture scrolls into view, switch it on.
  if ('IntersectionObserver' in window && !reduce) {
    var seen = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { seen.disconnect(); flipTimer = setTimeout(function () { setState(true, true); }, 700); }
    }, { threshold: .6 });
    seen.observe(stage);
  }

  /* ---------- Enquiry form ---------- */
  var form = $('#form'), note = $('#formNote');
  function check(input) {
    var field = input.closest('.field'), err = $('.field__err', field); if (!err) return true;
    var ok = input.value.trim() !== '' && (input.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()));
    field.classList.toggle('is-bad', !ok); err.hidden = ok; input.setAttribute('aria-invalid', !ok);
    return ok;
  }
  $$('input[required], textarea[required]', form).forEach(function (i) {
    i.addEventListener('blur', function () { if (i.value) check(i); });
    i.addEventListener('input', function () { if (i.closest('.field').classList.contains('is-bad')) check(i); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var req = $$('input[required], textarea[required]', form), bad = req.filter(function (i) { return !check(i); });
    note.className = 'form__note'; note.textContent = '';
    if (bad.length) { bad[0].focus(); return; }
    var data = { name: form.name.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(), message: form.message.value.trim() };
    if (!cfg.formEndpoint) {
      // No form service set: hand the message to the visitor's own email app.
      var body = data.message + '\n\n' + data.name + '\n' + data.email + (data.phone ? '\n' + data.phone : '');
      window.location.href = 'mailto:' + (cfg.email || '') + '?subject=' + encodeURIComponent('Quote request from ' + data.name) + '&body=' + encodeURIComponent(body);
      note.classList.add('is-ok'); note.textContent = 'Your email app should now be open with the message ready to send.';
      return;
    }
    var btn = $('.form__send', form), label = $('.form__send-label', form);
    btn.disabled = true; label.textContent = 'Sending';
    fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error('Send failed'); form.reset(); note.classList.add('is-ok'); note.textContent = 'Thank you. Your enquiry has been sent and we will be in touch shortly.'; })
      .catch(function () { note.classList.add('is-bad'); note.textContent = 'Sorry, that did not send. Please call ' + (cfg.phone || 'us') + ' or email ' + (cfg.email || 'us') + '.'; })
      .then(function () { btn.disabled = false; label.textContent = 'Send enquiry'; });
  });

  /* ---------- Wires from the cable into each breaker ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var CORES = ['#7b4a2b', '#17181a', '#8b9197', '#1e5fbf', '#2f8f46'];
  var wires = $('#wires'), wrap = $('#boardWrap'), wireClip = null, wireH = 0;
  function svgEl(name, attrs) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function buildWires() {
    var board = $('#board'), W = wrap.clientWidth;
    var H = board.offsetTop + board.clientTop + tabs[0].offsetTop + 2, cx = W / 2, split = 40;
    var shown = wireClip ? +wireClip.getAttribute('height') / (wireH + 60) : (hasGsap && !reduce ? 0 : 1);
    wireH = H;
    while (wires.firstChild) wires.removeChild(wires.firstChild);
    wires.setAttribute('viewBox', '0 0 ' + W + ' ' + H); wires.style.height = H + 'px';
    var defs = svgEl('defs', {}), cp = svgEl('clipPath', { id: 'wireClip' });
    wireClip = svgEl('rect', { x: -20, y: -50, width: W + 40, height: (H + 60) * shown });
    cp.appendChild(wireClip); defs.appendChild(cp); wires.appendChild(defs);
    var g = svgEl('g', { 'clip-path': 'url(#wireClip)', fill: 'none', 'stroke-linecap': 'round' });
    tabs.forEach(function (t, i) {
      var x = board.offsetLeft + board.clientLeft + t.offsetLeft + t.offsetWidth / 2, sx = cx + (i - 2) * 3.4;
      var d = 'M' + sx + ' ' + split + 'C' + sx + ' ' + (split + (H - split) * .6) + ' ' + x + ' ' + (split + (H - split) * .3) + ' ' + x + ' ' + H;
      g.appendChild(svgEl('path', { d: d, stroke: CORES[i], 'stroke-width': 5 }));
      if (i === 4) g.appendChild(svgEl('path', { d: d, stroke: '#f2c300', 'stroke-width': 5, 'stroke-dasharray': '6 7', 'stroke-linecap': 'butt' }));
    });
    g.appendChild(svgEl('path', { d: 'M' + cx + ' -50V' + split, stroke: '#131517', 'stroke-width': 22 }));
    wires.appendChild(g);
  }
  buildWires();
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(buildWires, 150); });

  if (!hasGsap || reduce) return;

  /* =====================  MOTION  ===================== */
  gsap.registerPlugin(ScrollTrigger);

  // Smooth wheel scrolling, kept in step with ScrollTrigger.
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = $(a.getAttribute('href')); if (!target || !lenis) return;
      e.preventDefault(); lenis.scrollTo(target, { offset: target.id === 'top' ? 0 : -40, duration: 1.2 });
    });
  });

  // Header: solid once the page moves, tucked away while reading downwards.
  var nav = $('#nav');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) {
    var y = s.scroll();
    nav.classList.toggle('is-stuck', y > 20);
    nav.classList.toggle('is-hidden', s.direction === 1 && y > 500);
  } });

  // Hero: the cable runs from the plug to the stripped end, then the five cores open.
  var sheath = $('#heroSheath'), sheen = $('#heroSheen'), coreEls = $$('#heroCores .core');
  var len = sheath.getTotalLength();
  gsap.set([sheath, sheen], { strokeDasharray: len, strokeDashoffset: len, opacity: 0 });
  coreEls.forEach(function (c) {
    var w = $('.core__wire', c), l = w.getTotalLength();
    gsap.set(w, { strokeDasharray: l, strokeDashoffset: l, opacity: 0 });
    gsap.set($$('.core__tip, .core__stripe', c), { opacity: 0 });
  });
  gsap.set('.cable', { visibility: 'visible' });
  gsap.set(['.hero__sub', '.hero__cta'], { autoAlpha: 0, y: 18 });
  var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro
    .to('.hero__title .line > span', { y: 0, duration: 1, stagger: .12, ease: 'power4.out' }, .1)
    .to(['.hero__sub', '.hero__cta'], { autoAlpha: 1, y: 0, duration: .8, stagger: .1 }, .55)
    .from('#heroPlug', { x: -40, opacity: 0, duration: .6 }, .2)
    .set([sheath, sheen], { opacity: 1 }, .45)
    .to([sheath, sheen], { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut' }, .45)
    .set('#heroCores .core__wire', { opacity: 1 }, 2.2)
    .to('#heroCores .core__wire', { strokeDashoffset: 0, duration: .5, stagger: .06, ease: 'power2.out' }, 2.2)
    .to('#heroCores .core__stripe', { opacity: 1, duration: .2 }, 2.7)
    .to('#heroCores .core__tip', { opacity: 1, duration: .25, stagger: .05 }, 2.55);

  // The cores fan wider as the page scrolls and lean a little towards the pointer.
  var fan = { open: 0, sway: 0 };
  function applyFan() {
    coreEls.forEach(function (c) { c.setAttribute('transform', 'rotate(' + (parseFloat(c.dataset.spread) * fan.open * 18 + fan.sway * 6).toFixed(2) + ')'); });
  }
  gsap.to(fan, { open: 1, ease: 'none', onUpdate: applyFan, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: .6 } });
  gsap.to('.hero__art', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  var swayTo = gsap.quickTo(fan, 'sway', { duration: .8, ease: 'power3.out', onUpdate: applyFan });
  $('.hero').addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') swayTo((e.clientY / window.innerHeight - .5) * 2); });

  // Pictures wipe in from the bottom edge; text blocks rise into place.
  $$('[data-reveal-img]').forEach(function (el) {
    var imgs = $$('img', el);
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    gsap.fromTo(imgs, { scale: 1.18 }, { scale: 1, duration: 1.5, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  ScrollTrigger.batch('[data-reveal]', { start: 'top 88%', once: true, onEnter: function (els) {
    gsap.fromTo(els, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' });
  } });
  gsap.set('[data-reveal]', { opacity: 0 });

  // Services: the cable feeds the board as it comes into view, then the breakers drop onto the rail.
  gsap.to({ p: 0 }, { p: 1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top 85%', end: 'top 35%', scrub: .5 },
    onUpdate: function () { if (wireClip) wireClip.setAttribute('height', (wireH + 60) * this.targets()[0].p); } });
  gsap.fromTo('.mcb', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#board', start: 'top 80%', once: true } });

  // Recent work: on a wide screen the section holds still while the photos travel sideways.
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', function () {
    var work = $('#work'), track = $('#workTrack');
    work.classList.add('is-pinned');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var pan = gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: work, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    // Each photo drifts slightly inside its frame as it crosses the screen.
    $$('.shot img', track).forEach(function (img) {
      gsap.fromTo(img, { objectPosition: '30% 50%' }, { objectPosition: '70% 50%', ease: 'none',
        scrollTrigger: { trigger: img, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true } });
    });
    return function () { work.classList.remove('is-pinned'); gsap.set(track, { clearProps: 'transform' }); };
  });

  // Why us: the statement inks in word by word as it is read.
  var st = $('#statement');
  st.innerHTML = st.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  gsap.fromTo($$('.w', st), { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 82%', end: 'bottom 48%', scrub: .4 } });

  // Footer mark settles in last.
  gsap.from('.foot__mark', { x: -30, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.foot', start: 'top 90%', once: true } });

  window.addEventListener('load', function () { buildWires(); ScrollTrigger.refresh(); });
})();
