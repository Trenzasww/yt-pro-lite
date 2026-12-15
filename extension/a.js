(() => {
  const D = {
    dark: true, ads: true, shorts: true, clean: true, nocomments: false, fast: true,
    subs: 'foreign',            // off | foreign (solo si el idioma original no es es/en) | always
    maxMin: 0, lang: '',        // filtros de busqueda
    topics: ['motion graphics', 'after effects', 'tutorial']
  };
  let cfg = { ...D };
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const FLAGS = { ads: 'ytl-ads', shorts: 'ytl-shorts', clean: 'ytl-clean', nocomments: 'ytl-nocomments', fast: 'ytl-fast' };

  /* ---------- modo oscuro ---------- */
  function dark() {
    if (cfg.dark) {
      html.setAttribute('dark', '');
      try {
        const m = document.cookie.match(/(?:^|; )PREF=([^;]*)/);
        const p = new URLSearchParams(m ? m[1] : '');
        if (p.get('f6') !== '400') {
          p.set('f6', '400');
          document.cookie = 'PREF=' + p + '; domain=.youtube.com; path=/; max-age=31536000; secure';
        }
      } catch (e) {}
    }
  }
  function flags() {
    for (const k in FLAGS) html.classList.toggle(FLAGS[k], !!cfg[k]);
    dark();
  }

  /* ---------- idioma de un titulo (heuristica barata, sin red) ---------- */
  const ES = new Set('de la que el en y los se del las un por con una su para es al como más pero sus ya este porque esta entre cuando muy sin sobre también hasta hay donde desde todo nos todos uno les ni contra otros ese eso ante esto antes qué cómo mejor nuevo nueva'.split(' '));
  const EN = new Set('the of and to in is you that it for on with this are was be as at your how what from by or have not but all can will one more best new why my we do an when about if up out so'.split(' '));
  const NONLATIN = /[Ѐ-ӿ؀-ۿऀ-ॿ฀-๿぀-ヿ一-鿿가-힯]/;
  function guess(t) {
    if (NONLATIN.test(t)) return 'x';
    let es = /[ñáéíóú¿¡]/i.test(t) ? 2 : 0, en = 0;
    for (const w of t.toLowerCase().match(/[a-zñáéíóúü]+/g) || []) { if (ES.has(w)) es++; if (EN.has(w)) en++; }
    return es > en ? 'es' : en > es ? 'en' : '';
  }
  function dur(el) {
    const b = $('ytd-thumbnail-overlay-time-status-renderer #text, .badge-shape-wiz__text', el);
    if (!b) return 0;
    const p = b.textContent.trim().split(':').map(Number);
    if (p.some(isNaN) || p.length < 2) return 0;
    return p.reduce((a, n) => a * 60 + n, 0);
  }

  /* ---------- filtros de busqueda ---------- */
  function apply() {
    if (location.pathname !== '/results') return;
    const max = cfg.maxMin * 60;
    document.querySelectorAll('ytd-video-renderer').forEach((el) => {
      let hide = false;
      if (max) { const s = dur(el); if (s && s > max) hide = true; }
      if (!hide && cfg.lang) {
        const g = guess(($('#video-title', el) || {}).textContent || '');
        if (g && g !== cfg.lang) hide = true;
      }
      el.style.display = hide ? 'none' : '';
    });
  }

  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const chip = (label, on, fn) => { const c = mk('button', 'ytl-chip' + (on ? ' on' : ''), label); c.onclick = fn; return c; };
  const q = () => new URLSearchParams(location.search).get('search_query') || '';
  const hasTopic = (t) => q().toLowerCase().includes(t.toLowerCase());
  function topic(t) {
    let s = q();
    if (hasTopic(t)) s = s.replace(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '');
    else s += ' ' + t;
    location.assign('/results?search_query=' + encodeURIComponent(s.replace(/\s+/g, ' ').trim()));
  }
  function save(o) { Object.assign(cfg, o); chrome.storage.sync.set(o); render(); apply(); }

  function render() {
    const old = $('#ytl-bar');
    if (location.pathname !== '/results') { if (old) old.remove(); return; }
    const host = $('ytd-two-column-search-results-renderer #primary') || $('ytd-search #primary');
    if (!host) return;
    const b = mk('div'); b.id = 'ytl-bar';
    let r = mk('div', 'ytl-row'); r.append(mk('span', 'ytl-lab', 'Duración ≤'));
    const presets = [0, 5, 10, 20, 30, 60];
    presets.forEach((m) => r.append(chip(m ? m + ' min' : 'Todas', cfg.maxMin === m, () => save({ maxMin: m }))));
    const inp = mk('input', 'ytl-num'); inp.type = 'number'; inp.min = 0; inp.placeholder = 'min';
    inp.value = presets.includes(cfg.maxMin) ? '' : cfg.maxMin;
    inp.onchange = () => save({ maxMin: Math.max(0, +inp.value || 0) });
    r.append(inp); b.append(r);
    r = mk('div', 'ytl-row'); r.append(mk('span', 'ytl-lab', 'Tema'));
    cfg.topics.forEach((t) => r.append(chip(t, hasTopic(t), () => topic(t)))); b.append(r);
    r = mk('div', 'ytl-row'); r.append(mk('span', 'ytl-lab', 'Idioma'));
    [['', 'Todos'], ['es', 'Español'], ['en', 'English']].forEach(([v, l]) => r.append(chip(l, cfg.lang === v, () => save({ lang: v }))));
    b.append(r);
    old ? old.replaceWith(b) : host.prepend(b);
  }

  /* ---------- subtitulos y audio solo es/en ---------- */
  let doneFor = '';
  function langs() {
    if (location.pathname !== '/watch') return;
    const vid = new URLSearchParams(location.search).get('v');
    if (!vid || doneFor === vid) return;
    let n = 0;
    const t = setInterval(() => {
      const p = $('#movie_player');
      if (++n > 24) return clearInterval(t);
      if (!p || !p.getOption) return;
      try {
        if (p.loadModule) p.loadModule('captions');
        const list = p.getOption('captions', 'tracklist') || [];
        if (!list.length) return;
        doneFor = vid; clearInterval(t);
        if (cfg.subs !== 'off') {
          const asr = list.find((x) => x.kind === 'asr') || list[0];
          const orig = (asr.languageCode || '').slice(0, 2);
          if (cfg.subs === 'always' || (orig !== 'es' && orig !== 'en')) {
            const own = list.find((x) => /^es/.test(x.languageCode)) || list.find((x) => /^en/.test(x.languageCode));
            const track = own || Object.assign({}, asr, { translationLanguage: { languageCode: 'es', languageName: 'Español' } });
            p.setOption('captions', 'track', track);
            if (p.toggleSubtitlesOn) p.toggleSubtitlesOn();
          }
        }
        const at = (p.getAvailableAudioTracks && p.getAvailableAudioTracks()) || [];
        if (at.length > 1) {
          const s = (x) => { try { return JSON.stringify(x); } catch (e) { return ''; } };
          const cur = p.getAudioTrack && p.getAudioTrack();
          if (!/spanish|english|espa|ingl|"(es|en)[-."]/i.test(s(cur))) {
            const pick = (re) => at.find((x) => re.test(s(x)));
            const tr = pick(/spanish|espa[ñn]ol|"es[-."]/i) || pick(/english|ingl[eé]s|"en[-."]/i);
            if (tr) p.setAudioTrack(tr);
          }
        }
      } catch (e) {}
    }, 500);
  }

  /* ---------- saltar anuncios (solo trabaja cuando hay uno) ---------- */
  const SKIP = '.ytp-skip-ad-button,.ytp-ad-skip-button,.ytp-ad-skip-button-modern,.ytp-ad-skip-button-container button';
  let bound = null, obs = null, adTimer = 0, saved = null;
  function adTick(p) {
    const v = $('video.html5-main-video', p);
    if (cfg.ads && p.classList.contains('ad-showing')) {
      if (v) {
        if (!saved) saved = { m: v.muted, r: v.playbackRate };
        v.muted = true; v.playbackRate = 16;
        if (isFinite(v.duration) && v.duration > 0 && v.currentTime < v.duration - 0.1) v.currentTime = v.duration;
      }
      const b = $(SKIP, p); if (b) b.click();
      if (!adTimer) adTimer = setInterval(() => adTick(p), 400);
    } else {
      if (adTimer) { clearInterval(adTimer); adTimer = 0; }
      if (saved && v) { v.muted = saved.m; v.playbackRate = saved.r; }
      saved = null;
    }
  }
  function bindPlayer() {
    const p = document.getElementById('movie_player');
    if (!p || p === bound) return;
    bound = p;
    if (obs) obs.disconnect();
    obs = new MutationObserver(() => adTick(p));
    obs.observe(p, { attributes: true, attributeFilter: ['class'] });
    adTick(p);
  }

  /* ---------- arranque ---------- */
  let tm = 0;
  function sched() {
    if (tm) return;
    tm = setTimeout(() => {
      tm = 0;
      if (location.pathname === '/results') { if (!$('#ytl-bar')) render(); apply(); }
      bindPlayer();
    }, 300);
  }
  function nav() { dark(); render(); apply(); langs(); bindPlayer(); }

  chrome.storage.sync.get(D, (v) => {
    cfg = { ...D, ...v };
    flags();
    new MutationObserver(sched).observe(html, { childList: true, subtree: true });
    document.addEventListener('yt-navigate-finish', nav);
    document.addEventListener('DOMContentLoaded', nav);
    if (document.readyState !== 'loading') nav();
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'sync') return;
    for (const k in c) cfg[k] = c[k].newValue;
    flags(); render(); apply();
  });
})();
