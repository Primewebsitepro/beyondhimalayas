(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* header: transparent over hero, solid after scroll */
  var header = $('.site-header');
  var solidAlways = header && header.hasAttribute('data-solid');
  var lastY = window.scrollY;
  function onScroll() {
    if (!header) return;
    var y = window.scrollY;
    header.classList.toggle('is-solid', solidAlways || y > 40);
    /* hide while scrolling down, show again on any scroll up (and at the very top) */
    if (!document.documentElement.classList.contains('menu-open')) {
      if (y > 160 && y > lastY + 4) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 160) header.classList.remove('is-hidden');
      document.documentElement.classList.toggle('hdr-hidden', header.classList.contains('is-hidden'));
    }
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu */
  var toggle = $('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.documentElement.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.mobile-menu a').forEach(function (a) {
      a.addEventListener('click', function () { document.documentElement.classList.remove('menu-open'); });
    });
  }

  /* hero slider */
  var hero = $('.hero');
  if (hero) {
    var slides = $$('.hero-slide', hero), subs = $$('.hero-sub', hero);
    var count = $('.hero-count', hero), dots = $$('.hero-progress button', hero);
    var idx = 0, timer = null, DUR = 7000;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === idx); });
      dots.forEach(function (d, n) {
        d.classList.remove('is-active', 'is-done'); void d.offsetWidth;
        if (n < idx) d.classList.add('is-done'); else if (n === idx) d.classList.add('is-active');
      });
      if (count) count.textContent = ('0' + (idx + 1)).slice(-2) + ' / ' + ('0' + slides.length).slice(-2);
      subs.forEach(function (p, n) { p.classList.toggle('is-active', n === idx); });
    }
    function play() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { show(idx + 1); }, DUR); }
    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); play(); }); });
    show(0); play();
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else play(); });
  }

  /* search suggestions (same endpoint as the current site) */
  var sk = $('#search_key'), sg = $('#suggestionList');
  if (sk && sg) {
    var t;
    sk.addEventListener('input', function () {
      clearTimeout(t);
      var v = sk.value.trim();
      if (v.length < 2) { sg.classList.remove('is-open'); sg.innerHTML = ''; return; }
      t = setTimeout(function () {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', '/travel/getSelectList');
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        xhr.onload = function () {
          if (xhr.status !== 200 || !xhr.responseText.trim()) { sg.classList.remove('is-open'); return; }
          var tmp = document.createElement('div'); tmp.innerHTML = xhr.responseText;
          var items = $$('li, a, option', tmp).map(function (n) { return n.textContent.trim(); }).filter(Boolean);
          sg.innerHTML = ''; items.slice(0, 8).forEach(function (txt) {
            var a = document.createElement('a'); a.href = '#'; a.textContent = txt;
            a.addEventListener('click', function (e) { e.preventDefault(); sk.value = txt; sg.classList.remove('is-open'); sk.form.submit(); });
            sg.appendChild(a);
          });
          sg.classList.toggle('is-open', items.length > 0);
        };
        xhr.send('strng=' + encodeURIComponent(v));
      }, 220);
    });
    document.addEventListener('click', function (e) { if (!sg.contains(e.target) && e.target !== sk) sg.classList.remove('is-open'); });
  }

  /* side-arrow sliders (packages, reviews) */
  function slider(track, prev, next, cardSel) {
    if (!track) return;
    var step = function () { var c = $(cardSel, track); return c ? c.getBoundingClientRect().width + 24 : 320; };
    var state = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    };
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', state, { passive: true });
    window.addEventListener('resize', state);
    state();
  }
  slider($('.pk-track'), $('.pk-prev'), $('.pk-next'), '.pk-card');
  slider($('.rv-track'), $('.rv-prev'), $('.rv-next'), '.rv-card');
  $$('.rv-more').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.rv-card'), open = card.classList.toggle('is-open');
      btn.textContent = open ? 'Show less' : 'Read more';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* testimonials */
  var tItems = $$('.t-item');
  if (tItems.length) {
    var ti = 0, tc = $('.t-count');
    function tShow(i) {
      ti = (i + tItems.length) % tItems.length;
      tItems.forEach(function (el, n) { el.classList.toggle('is-active', n === ti); });
      if (tc) tc.textContent = ('0' + (ti + 1)).slice(-2) + ' / ' + ('0' + tItems.length).slice(-2);
    }
    var pv = $('.t-prev'), nx = $('.t-next');
    if (pv) pv.addEventListener('click', function () { tShow(ti - 1); });
    if (nx) nx.addEventListener('click', function () { tShow(ti + 1); });
    tShow(0);
  }

  /* home: tag blocks for smooth scroll-in (added by JS so no-JS visitors still see everything) */
  if (document.body.classList.contains('home')) {
    var tagged = [
      '.h-intro .intro-pic', '.h-intro h1', '.h-intro .intro-text', '.h-intro .arrow-link',
      '.xc', '.trip', '.dest', '.pk-card', '.post', '.h-head', '.rv-head', '.rv-wrap'
    ];
    tagged.forEach(function (sel) {
      $$(sel).forEach(function (el) {
        if (el.closest('.hero')) return;
        el.classList.add('reveal');
        var sib = Array.prototype.filter.call(el.parentNode.children, function (n) { return n.matches(sel); });
        var i = sib.indexOf(el);
        if (i > 0) el.style.transitionDelay = Math.min(i, 5) * 90 + 'ms';
      });
    });
  }

  /* package page: same smooth scroll-in */
  if (!document.body.classList.contains('home') && $('.detail-grid')) {
    ['.blk', '.review', '.sim', '.facts'].forEach(function (sel) {
      $$(sel).forEach(function (el, i) { el.classList.add('reveal'); if (i % 4) el.style.transitionDelay = (i % 4) * 90 + 'ms'; });
    });
  }

  /* reveal on scroll */
  var rv = $$('.reveal');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('is-in'); }); }

  /* package tabs: scroll-spy */
  var tabs = $$('.tabs a');
  if (tabs.length) {
    var targets = tabs.map(function (a) { return $(a.getAttribute('href')); });
    function spy() {
      var y = window.scrollY + 190, cur = 0;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top + window.scrollY <= y) cur = i; });
      tabs.forEach(function (a, i) { a.classList.toggle('is-active', i === cur); });
    }
    window.addEventListener('scroll', spy, { passive: true }); spy();
  }


  /* FAQ accordion: one answer open at a time */
  $$('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      $$('.faq details', d.parentNode).forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* itinerary: opening one day closes the others; "Expand all" still opens everything */
  var allBusy = false;
  $$('.itin details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open || allBusy) return;
      $$('.itin details').forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
  var ex = $('.itin-toggle');
  if (ex) ex.addEventListener('click', function () {
    var ds = $$('.itin details'), open = ds.some(function (d) { return !d.open; });
    allBusy = true;
    ds.forEach(function (d) { d.open = open; });
    ex.textContent = open ? 'Collapse all' : 'Expand all';
    setTimeout(function () { allBusy = false; }, 80);
  });

  /* booking box: same endpoint and field names as the current site's /packages/booking form (no prices shown) */
  var form = $('#myForm');
  if (form) {
    var dateIn = $('#date_picker'), dateOut = $('#date_from');
    function pad(n) { return ('0' + n).slice(-2); }
    function toDMY(v) { var p = v.split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : v; }
    if (dateIn && !dateIn.value) { var d = new Date(); dateIn.value = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); dateIn.min = dateIn.value; }
    function sync() { if (dateOut && dateIn) dateOut.value = toDMY(dateIn.value); }
    if (dateIn) dateIn.addEventListener('change', sync);
    sync();
    form.addEventListener('submit', sync);
  }
})();

/* Google Maps embeds do not refit after a resize (rotation, device change): reload them once the size settles. */
(function () {
  var frames = document.querySelectorAll('.map iframe');
  if (!frames.length) return;
  var w = window.innerWidth, t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      if (Math.abs(window.innerWidth - w) < 40) return;
      w = window.innerWidth;
      frames.forEach(function (f) { var s = f.getAttribute('src'); f.setAttribute('src', s); });
    }, 400);
  });
})();

/* Travel trade enquiry: opens the visitor's email app with the details filled in. */
(function () {
  var f = document.getElementById('tt-form');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var kinds = Array.prototype.map.call(f.querySelectorAll('input[name="partnership"]:checked'), function (c) { return c.value; }).join(', ');
    var body = 'Full name: ' + v('tt-name') + '\nCompany name: ' + v('tt-company') + '\nBusiness email: ' + v('tt-email') + '\nCountry: ' + v('tt-country') +
      '\nNature of partnership: ' + kinds + '\n\nRequirements:\n' + v('tt-msg');
    window.location.href = 'mailto:travel@beyondhimalaya.com?subject=' + encodeURIComponent('Travel trade partnership enquiry') + '&body=' + encodeURIComponent(body);
  });
})();

/* lead tracking: sends GA4 / Google Ads events for calls, emails, WhatsApp chats and form submits (only when gtag is on the page) */
(function () {
  function ev(name, label) { if (typeof window.gtag === "function") window.gtag("event", name, { event_category: "lead", event_label: label }); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.indexOf("tel:") === 0) ev("click_to_call", h);
    else if (h.indexOf("mailto:") === 0) ev("click_email", h);
    else if (h.indexOf("wa.me") > -1) ev("click_whatsapp", h);
  }, true);
  document.addEventListener("submit", function (e) { var f = e.target; ev("generate_lead", (f && f.getAttribute("action")) || location.pathname); }, true);
})();
