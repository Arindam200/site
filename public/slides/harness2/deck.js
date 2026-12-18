// Harness² talk deck: keys, reveals, demo-video beats, presenter view.
// Keys: → / Space / PageDown next · ← / PageUp back · P presenter view · F fullscreen
//       B or . black screen · R replay the current demo beat · A show all reveals · Home / End
(() => {
  const qs = new URLSearchParams(location.search);
  const MODE = qs.has('presenter') ? 'presenter' : qs.has('thumb') ? 'thumb' : 'main';
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel('harness2-devfest') : null;
  const stage = document.querySelector('.stage');
  const slides = [...document.querySelectorAll('.slide')];
  const items = s => [...s.querySelectorAll('.r')];
  const titleOf = s => (s.querySelector('h1,h2')?.textContent || '').replace(/\s+/g, ' ').trim();

  if (MODE === 'presenter') return presenter();

  const pg = document.querySelector('.foot .pg');
  const fit = () => (stage.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`);
  addEventListener('resize', fit); fit();
  if (MODE === 'thumb' || qs.has('all')) document.body.classList.add('all');

  let i = 0, step = 0;

  // Load clips into memory: simple local servers (python http.server) can't serve byte ranges,
  // and without them Chrome refuses to seek. A blob URL is always seekable.
  document.querySelectorAll('video[data-src]').forEach(v => {
    const direct = () => { if (!v.src) v.src = v.dataset.src; };
    if (!location.protocol.startsWith('http')) return direct();
    fetch(v.dataset.src).then(r => (r.ok ? r.blob() : Promise.reject())).then(b => { v.src = URL.createObjectURL(b); }).catch(direct);
  });

  // ---- demo video: plays one beat per key press, pausing at data-stops
  let seg = 0, playing = false, raf = 0;
  const vid = () => slides[i].querySelector('video[data-stops]');
  const stopsOf = v => v.dataset.stops.split(',').map(Number);
  function markBeats(v) {
    const now = playing ? seg : seg - 1;
    slides[i].querySelectorAll('.beats li').forEach((li, k) => {
      li.classList.toggle('now', k === now);
      li.classList.toggle('done', k < now);
    });
  }
  function haltAt(v, t) {
    cancelAnimationFrame(raf); v.pause(); v.currentTime = t; playing = false; seg++; markBeats(v); send();
  }
  function playBeat(v) {
    const st = stopsOf(v);
    playing = true; markBeats(v); send();
    v.play().catch(() => {});
    const tick = () => {
      if (!playing) return;
      if (v.currentTime >= st[seg] - 0.03 || v.ended) return haltAt(v, Math.min(st[seg], v.duration || st[seg]));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  function enterVideo(v) {
    cancelAnimationFrame(raf); playing = false; seg = 0; v.pause();
    const st = stopsOf(v);
    if (document.body.classList.contains('all')) {
      const t = st[st.length - 2] || 0; seg = st.length - 1;   // show the fullest frame (end of the second-last beat)
      if (v.readyState >= 1) v.currentTime = t; else v.addEventListener('loadedmetadata', () => { v.currentTime = t; }, { once: true });
    }
    else v.currentTime = 0;
    markBeats(v);
  }
  // returns true if the key press was used by the video
  function videoNext() {
    const v = vid(); if (!v) return false;
    const st = stopsOf(v);
    if (playing) { haltAt(v, st[seg]); return true; }        // skip to the end of this beat
    if (seg < st.length) { playBeat(v); return true; }       // play the next beat
    return false;                                            // all beats shown: move on
  }
  function videoPrev() {
    const v = vid(); if (!v || seg === 0) return false;
    const st = stopsOf(v);
    cancelAnimationFrame(raf); playing = false; v.pause();
    seg = Math.max(0, seg - 1);
    v.currentTime = seg ? st[seg - 1] : 0;
    markBeats(v); send(); return true;
  }
  function replayBeat() {
    const v = vid(); if (!v) return;
    const st = stopsOf(v);
    if (!playing && seg > 0) seg--;
    cancelAnimationFrame(raf); playing = false;
    v.currentTime = seg ? st[seg - 1] : 0;
    playBeat(v);
  }

  // ---- slides
  function show(n, revealAll) {
    document.querySelectorAll('video').forEach(v => v.pause());
    i = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, k) => s.classList.toggle('active', k === i));
    const its = items(slides[i]);
    step = revealAll ? its.length : 0;
    its.forEach((e, k) => e.classList.toggle('on', k < step));
    const v = vid(); if (v) enterVideo(v);
    if (pg) pg.textContent = `DevFest Nepal 2026  ·  ${i + 1} / ${slides.length}`;
    stage.dataset.theme = slides[i].dataset.theme || '';
    if (MODE === 'main') history.replaceState(null, '', location.search + '#' + (i + 1));
    send();
  }
  function next() {
    if (videoNext()) return;
    const its = items(slides[i]);
    if (step < its.length) { its[step++].classList.add('on'); send(); } else if (i < slides.length - 1) show(i + 1);
  }
  function prev() {
    if (videoPrev()) return;
    if (step > 0) { items(slides[i])[--step].classList.remove('on'); send(); } else if (i > 0) show(i - 1, true);
  }
  function send() {
    if (!ch || MODE !== 'main') return;
    const v = vid();
    ch.postMessage({
      type: 'state', i, total: slides.length, step, steps: items(slides[i]).length,
      beat: v ? (playing ? seg : seg - 1) : null, beats: v ? stopsOf(v).length : 0, playing,
    });
  }
  function key(k) {
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) next();
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) prev();
    else if (k === 'Home') show(0);
    else if (k === 'End') show(slides.length - 1);
    else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('blk');
    else if (k === 'r' || k === 'R') replayBeat();
    else if (k === 'a') { document.body.classList.toggle('all'); show(i, document.body.classList.contains('all')); }
    else return false;
    return true;
  }

  if (MODE === 'thumb') {
    addEventListener('hashchange', () => show((parseInt(location.hash.slice(1)) || 1) - 1, true));
    show((parseInt(location.hash.slice(1)) || 1) - 1, true);
    return;
  }

  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'f') return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if (e.key === 'p' || e.key === 'P') return window.open(location.pathname + '?presenter', 'h2presenter', 'width=1280,height=800');
    if (key(e.key)) e.preventDefault();
  });
  addEventListener('click', e => { if (!e.target.closest('a')) next(); });
  if (ch) ch.onmessage = ({ data }) => { if (data.type === 'key') key(data.key); else if (data.type === 'hello') send(); };
  addEventListener('hashchange', () => { const n = (parseInt(location.hash.slice(1)) || 1) - 1; if (n !== i) show(n, document.body.classList.contains('all')); });
  show((parseInt(location.hash.slice(1)) || 1) - 1, document.body.classList.contains('all'));

  // ---- presenter view (same page, opened with ?presenter)
  function presenter() {
    document.body.classList.add('presenter');
    document.title = 'Presenter · ' + document.title;
    const base = location.pathname + '?thumb';
    document.body.insertAdjacentHTML('beforeend', `
      <div class="pv">
        <header><b id="pvNum">–</b><span class="chip2" id="pvChap"></span><span class="chip2" id="pvStep"></span><span class="chip2 beat" id="pvBeat" hidden></span>
          <span class="target" id="pvTarget"></span><span class="timer" id="pvTimer">00:00</span></header>
        <main><div class="pvNotes" id="pvNotes"><p>Waiting for the slides window… Keep it open in another window or on the projector.</p></div>
          <aside><p>Now</p><iframe id="pvCur" src="${base}#1"></iframe><p>Next</p><iframe id="pvNext" src="${base}#2"></iframe>
          <p id="pvNextTitle" style="text-transform:none;letter-spacing:0;font-size:16px;color:var(--g600)"></p></aside></main>
        <footer>→ / Space next · ← back · R replay demo beat · B black screen · T restart timer · keys here control the slides window</footer>
      </div>`);
    const $ = id => document.getElementById(id);
    let t0 = Date.now(), last = null;
    const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const secs = t => { const [m, s] = (t || '0:0').split(':').map(Number); return m * 60 + (s || 0); };
    function paint() {
      const el = (Date.now() - t0) / 1000;
      $('pvTimer').textContent = mmss(el);
      if (last) {
        const t = slides[last.i].dataset.t;
        const tg = $('pvTarget');
        tg.textContent = t ? `leave this slide by ${t}` : '';
        tg.className = 'target ' + (t ? (el <= secs(t) ? 'ok' : 'late') : '');
      }
    }
    setInterval(paint, 500);
    function render(s) {
      last = s;
      const sl = slides[s.i];
      $('pvNum').textContent = `${s.i + 1} / ${s.total}`;
      $('pvChap').textContent = sl.dataset.chap || '';
      $('pvStep').textContent = s.steps ? `reveal ${s.step} / ${s.steps}` : 'no reveals';
      const b = $('pvBeat');
      b.hidden = !s.beats;
      if (s.beats) b.textContent = s.beat < 0 ? `demo: press → to play beat 1 / ${s.beats}` : `demo beat ${s.beat + 1} / ${s.beats}${s.playing ? ' ▶ playing' : ' ❚❚ paused'}`;
      $('pvNotes').innerHTML = sl.querySelector('.notes')?.innerHTML || '<p>(no notes)</p>';
      $('pvCur').contentWindow.location.hash = String(s.i + 1);
      const nx = slides[s.i + 1];
      $('pvNext').style.visibility = nx ? 'visible' : 'hidden';
      if (nx) $('pvNext').contentWindow.location.hash = String(s.i + 2);
      $('pvNextTitle').textContent = nx ? titleOf(nx) : 'Last slide';
      paint();
    }
    if (ch) {
      ch.onmessage = ({ data }) => { if (data.type === 'state') render(data); };
      ch.postMessage({ type: 'hello' });
    }
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 't' || e.key === 'T') { t0 = Date.now(); paint(); return; }
      if (ch) ch.postMessage({ type: 'key', key: e.key });
      if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Backspace'].includes(e.key)) e.preventDefault();
    });
  }
})();
