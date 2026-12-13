// Homepage behaviour: profile picker, billboard animation, title rows built from
// the catalog in index.html, the details modal and the episode seasons.
// Without JS the page still shows every project (the catalog) and every role.
(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GENRES = { ai: 'AI', web: 'Web', mobile: 'Mobile', data: 'Data & ML' };
  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l15 8-15 8z"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ── Catalog → data ────────────────────────────────────────────────── */
  var titles = [].map.call(document.querySelectorAll('.catalog .title'), function (li) {
    return {
      id: li.id,
      title: li.querySelector('h3').textContent,
      desc: li.querySelector('.t-desc').textContent,
      tags: li.dataset.tags.split(' '),
      stack: [].map.call(li.querySelectorAll('.tags li'), function (t) { return t.textContent; }),
      links: [].map.call(li.querySelectorAll('.t-links a'), function (a) {
        return { href: a.getAttribute('href'), text: a.textContent, isCase: a.classList.contains('t-case') };
      }),
      h: li.dataset.h || 358,
      mono: li.dataset.mono || '',
      badge: li.dataset.badge || ''
    };
  });
  var byId = {};
  titles.forEach(function (t) { byId[t.id] = t; });

  function art(t, cls) {
    var a = el('span', 'art' + (cls ? ' ' + cls : ''));
    a.style.setProperty('--h', t.h);
    a.setAttribute('aria-hidden', 'true');
    a.appendChild(el('span', 'mono', t.mono));
    a.appendChild(el('span', 'r-badge', 'R'));
    a.appendChild(el('span', 'card-title', t.title));
    if (t.badge) a.appendChild(el('span', 'ribbon', t.badge));
    return a;
  }

  function statusOf(t) {
    if (t.badge) return t.badge;
    return t.links.length ? 'Open source' : 'Private';
  }

  /* ── Rows ──────────────────────────────────────────────────────────── */
  function landscapeCard(t) {
    var li = el('li');
    var b = el('button', 'card');
    b.type = 'button';
    b.dataset.open = t.id;
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-label', t.title + ' — more info');
    b.appendChild(art(t));

    var info = el('span', 'card-info');
    info.setAttribute('aria-hidden', 'true');
    var ciTop = el('span', 'ci-top');
    ciTop.innerHTML = '<span class="ci-icons"><i>' + ICON_PLAY + '</i><i>+</i></span>';
    var meta = el('span', 'ci-meta');
    meta.appendChild(el('span', 'match', statusOf(t)));
    meta.appendChild(el('span', 'hd', 'HD'));
    ciTop.appendChild(meta);
    info.appendChild(ciTop);
    var g = el('span', 'ci-genres');
    t.stack.slice(0, 3).forEach(function (s) { g.appendChild(el('span', null, s)); });
    info.appendChild(g);
    b.appendChild(info);

    li.appendChild(b);
    return li;
  }

  function top10Card(t, i) {
    var li = el('li');
    var b = el('button', 't10');
    b.type = 'button';
    b.dataset.open = t.id;
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-label', 'Number ' + (i + 1) + ': ' + t.title + ' — more info');
    var num = el('span', 't10-num' + (i === 9 ? ' is-ten' : ''), String(i + 1));
    num.setAttribute('aria-hidden', 'true');
    b.appendChild(num);
    b.appendChild(art(t, 'poster'));
    li.appendChild(b);
    return li;
  }

  document.querySelectorAll('.row[data-row]').forEach(function (row) {
    var kind = row.dataset.row, track = row.querySelector('.track');
    if (kind === 'top10') {
      titles.slice(0, 10).forEach(function (t, i) { track.appendChild(top10Card(t, i)); });
    } else {
      var want = kind.split(' ');
      titles.filter(function (t) {
        return t.tags.some(function (tag) { return want.indexOf(tag) !== -1; });
      }).forEach(function (t) { track.appendChild(landscapeCard(t)); });
    }
    row.hidden = false;
  });

  /* Row arrows + page indicators */
  var CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  document.querySelectorAll('.row').forEach(function (row) {
    var track = row.querySelector('.track'), viewport = row.querySelector('.row-viewport');
    var heading = row.querySelector('.row-title');
    var head = el('div', 'row-head');
    heading.parentNode.insertBefore(head, heading);
    head.appendChild(heading);
    var pages = el('div', 'row-pages');
    pages.setAttribute('aria-hidden', 'true');
    head.appendChild(pages);

    var prev = el('button', 'row-arrow prev'), next = el('button', 'row-arrow next');
    prev.type = next.type = 'button';
    prev.innerHTML = CHEVRON.replace('<svg', '<svg style="transform:scaleX(-1)"');
    next.innerHTML = CHEVRON;
    prev.setAttribute('aria-label', 'Scroll ' + heading.textContent + ' left');
    next.setAttribute('aria-label', 'Scroll ' + heading.textContent + ' right');
    viewport.appendChild(prev);
    viewport.appendChild(next);

    function step() {
      var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      return track.clientWidth - pad * 2;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }); });

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      prev.hidden = track.scrollLeft <= 4;
      next.hidden = track.scrollLeft >= max - 4;
      var count = max > 4 ? Math.min(8, Math.ceil(track.scrollWidth / Math.max(1, step()))) : 0;
      if (pages.childElementCount !== count) {
        pages.innerHTML = '';
        for (var i = 0; i < count; i++) pages.appendChild(el('span'));
      }
      if (count) {
        var cur = Math.round(track.scrollLeft / max * (count - 1));
        [].forEach.call(pages.children, function (s, i) { s.classList.toggle('is-on', i === cur); });
      }
    }
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ── Details modal ─────────────────────────────────────────────────── */
  var modal = document.querySelector('.modal');
  function linkEl(l, primary) {
    var a = el('a', primary ? 'btn btn-play' : 'm-link');
    a.href = l.href;
    if (/^https?:/.test(l.href)) a.rel = 'noopener';
    if (primary) a.innerHTML = ICON_PLAY;
    var external = /^https?:/.test(l.href);
    a.appendChild(document.createTextNode(l.text + (!primary && external ? ' ↗' : '')));
    return a;
  }

  function openTitle(id) {
    var t = byId[id];
    if (!t || !modal) return;
    var mArt = modal.querySelector('.m-art');
    mArt.style.setProperty('--h', t.h);
    mArt.querySelector('.mono').textContent = t.mono;
    modal.querySelector('#m-title').textContent = t.title;

    var actions = modal.querySelector('.m-actions');
    actions.innerHTML = '';
    var links = t.links.slice().sort(function (a, b) { return b.isCase - a.isCase; });
    if (links.length) {
      links.forEach(function (l, i) { actions.appendChild(linkEl(l, i === 0)); });
    } else {
      actions.appendChild(linkEl({
        href: 'mailto:rafaelchisom@gmail.com?subject=' + encodeURIComponent('Demo request: ' + t.title),
        text: 'Ask for a demo'
      }, true));
    }

    var meta = modal.querySelector('.m-meta');
    meta.innerHTML = '';
    meta.appendChild(el('span', 'match', statusOf(t)));
    t.tags.forEach(function (tag) { meta.appendChild(el('span', null, GENRES[tag] || tag)); });
    meta.appendChild(el('span', 'hd', 'HD'));
    modal.querySelector('.m-desc').textContent = t.desc;
    modal.querySelector('.m-stack').textContent = t.stack.join(', ');
    modal.querySelector('.m-genres').textContent = t.tags.map(function (g) { return GENRES[g] || g; }).join(', ');

    var grid = modal.querySelector('.m-grid'), more = modal.querySelector('.m-more');
    grid.innerHTML = '';
    var similar = titles.filter(function (o) {
      return o.id !== t.id && o.tags.some(function (g) { return t.tags.indexOf(g) !== -1; });
    }).slice(0, 6);
    similar.forEach(function (o) {
      var li = el('li'), b = el('button', 'mini');
      b.type = 'button';
      b.dataset.open = o.id;
      b.appendChild(art(o));
      var txt = el('span', 'mini-text');
      txt.appendChild(el('strong', null, o.title));
      txt.appendChild(el('span', null, o.desc.length > 120 ? o.desc.slice(0, 117).replace(/\s+\S*$/, '') + '…' : o.desc));
      b.appendChild(txt);
      li.appendChild(b);
      grid.appendChild(li);
    });
    more.hidden = !similar.length;

    if (!modal.open) {
      modal.showModal();
      document.body.classList.add('is-locked');
    }
    modal.scrollTop = 0;
    modal.querySelector('.m-close').focus();
  }

  if (modal) {
    modal.querySelector('.m-close').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', function () { document.body.classList.remove('is-locked'); });
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener && byId[opener.dataset.open]) {
      e.preventDefault();
      openTitle(opener.dataset.open);
    }
  });

  /* ── Seasons ───────────────────────────────────────────────────────── */
  var select = document.querySelector('.season-select');
  var seasons = document.querySelectorAll('.season');
  function showSeason(n) {
    seasons.forEach(function (s) { s.hidden = s.dataset.season !== String(n); });
    if (select) select.value = String(n);
  }
  if (select) {
    select.addEventListener('change', function () { showSeason(select.value); });
    showSeason(select.value);
  }
  function revealEpisode(id) {
    var ep = document.getElementById(id);
    if (!ep || !ep.classList.contains('ep')) return;
    showSeason(ep.closest('.season').dataset.season);
    ep.classList.add('is-flash');
    setTimeout(function () { ep.classList.remove('is-flash'); }, 2200);
  }
  document.querySelectorAll('[data-episode]').forEach(function (a) {
    a.addEventListener('click', function () { revealEpisode(a.dataset.episode); });
  });
  if (location.hash) revealEpisode(location.hash.slice(1));

  /* ── Top bar ───────────────────────────────────────────────────────── */
  var top = document.querySelector('.top');
  function onScroll() { top.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navLinks = document.querySelectorAll('.top nav a');
  if ('IntersectionObserver' in window) {
    var sections = [
      [document.querySelector('.billboard'), '#'],
      [document.getElementById('work'), '#work'],
      [document.getElementById('experience'), '#experience'],
      [document.getElementById('about'), '#skills'],
      [document.getElementById('contact'), '#contact']
    ];
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var href = e.target.dataset.nav;
        navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === href); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s[0]) { s[0].dataset.nav = s[1]; spy.observe(s[0]); } });
  }

  /* ── Who's watching? ───────────────────────────────────────────────── */
  var profiles = document.querySelector('.profiles');
  var intro = document.querySelector('.intro');
  var me = document.querySelector('.me');

  function applyProfile(name) {
    var btn = profiles && profiles.querySelector('[data-profile="' + name + '"]');
    document.querySelectorAll('.who').forEach(function (w) { w.textContent = name === 'Guest' ? 'you' : name; });
    if (btn && me) {
      var src = btn.querySelector('.avatar'), dst = me.querySelector('.avatar');
      dst.textContent = src.textContent;
      dst.style.setProperty('--h', src.style.getPropertyValue('--h'));
    }
  }

  function store(name) { try { sessionStorage.setItem('who', name); } catch (e) {} }
  var saved = null;
  try { saved = sessionStorage.getItem('who'); } catch (e) {}

  if (profiles && profiles.showModal) {
    profiles.querySelectorAll('[data-profile]').forEach(function (b) {
      b.addEventListener('click', function () {
        var first = !saved;
        saved = b.dataset.profile;
        store(saved);
        applyProfile(saved);
        profiles.close();
        if (first && !reduced && intro) {
          intro.classList.add('is-playing');
          setTimeout(function () { intro.classList.remove('is-playing'); }, 1700);
        }
      });
    });
    profiles.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
      if (!saved) { saved = 'Guest'; store(saved); applyProfile(saved); }
    });
    if (me) me.addEventListener('click', function () {
      profiles.showModal();
      document.body.classList.add('is-locked');
    });
    // Skip the picker when arriving on a deep link, such as a case study's "All projects".
    if (saved) applyProfile(saved);
    else if (location.hash && location.hash !== '#') { saved = 'Guest'; applyProfile(saved); }
    else { profiles.showModal(); document.body.classList.add('is-locked'); }
  }

  /* ── Billboard neural net ──────────────────────────────────────────── */
  var canvas = document.querySelector('.net');
  var toggle = document.querySelector('.motion-toggle');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var nodes = [], w = 0, h = 0, visible = true, paused = reduced, pointer = { x: -9999, y: -9999 };

    function resize() {
      var rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(90, Math.max(26, (w * h) / 15000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        // bias nodes to the right, away from the title
        var x = w * (.25 + .75 * Math.pow(Math.random(), .7));
        nodes.push({ x: x, y: Math.random() * h, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.6 + 1, hot: Math.random() < .18 });
      }
    }

    function draw(move) {
      ctx.clearRect(0, 0, w, h);
      var link = Math.min(160, Math.max(90, w / 9));
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        if (move) {
          var dx = pointer.x - a.x, dy = pointer.y - a.y, d = Math.hypot(dx, dy);
          if (d < 200 && d > 1) { a.vx += dx / d * .01; a.vy += dy / d * .01; }
          a.vx *= .992; a.vy *= .992;
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
        }
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], dd = Math.hypot(a.x - b.x, a.y - b.y);
          if (dd < link) {
            var near = Math.hypot(pointer.x - (a.x + b.x) / 2, pointer.y - (a.y + b.y) / 2) < 170;
            ctx.globalAlpha = (1 - dd / link) * (near ? .7 : .2);
            ctx.strokeStyle = near || (a.hot && b.hot) ? '#e50914' : '#ffffff';
            ctx.lineWidth = near ? 1.2 : .7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      nodes.forEach(function (n) {
        ctx.globalAlpha = n.hot ? .95 : .4;
        ctx.fillStyle = n.hot ? '#ff2a35' : '#ffffff';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.hot ? n.r + .9 : n.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function loop() {
      if (visible && !paused) draw(true);
      requestAnimationFrame(loop);
    }

    resize();
    draw(false);
    loop();
    window.addEventListener('resize', function () { resize(); draw(false); });
    var bb = document.querySelector('.billboard');
    bb.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    });
    bb.addEventListener('pointerleave', function () { pointer.x = pointer.y = -9999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
    }
    if (toggle) {
      function syncToggle() {
        toggle.dataset.paused = String(paused);
        toggle.setAttribute('aria-label', paused ? 'Play background animation' : 'Pause background animation');
      }
      toggle.addEventListener('click', function () { paused = !paused; syncToggle(); });
      syncToggle();
    }
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
