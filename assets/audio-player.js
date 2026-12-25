/* ============================================================================
   lemniscate.shaffer.one — Shared Randomized Observatory Soundtrack Player
   Self-contained, zero external dependencies, Fisher-Yates shuffled playlist
   ============================================================================ */
(() => {
  'use strict';

  if (document.getElementById('eft-audio-dock')) return;

  const STORAGE_KEY = 'eft_observatory_audio_v1';

  const TRACKS = [
    {
      id: 'lemniscate-spine',
      title: 'Lemniscate Spine',
      subtitle: 'Ambient · 2:05',
      duration: '2:05',
      src: 'assets/audio/lemniscate-spine-ambient.mp3'
    },
    {
      id: 'chasing-shadows-pop',
      title: 'Chasing Shadows (Synth)',
      subtitle: 'Synth-Pop · 2:21',
      duration: '2:21',
      src: 'assets/audio/chasing-shadows-synthpop.mp3'
    },
    {
      id: 'chasing-shadows-ballad',
      title: 'Chasing Shadows (Ballad)',
      subtitle: 'Ballad · 2:34',
      duration: '2:34',
      src: 'assets/audio/chasing-shadows-ballad.mp3'
    },
    {
      id: 'digital-dream-grid',
      title: 'Digital Dream',
      subtitle: 'Grid Anthem · 3:00',
      duration: '3:00',
      src: 'assets/audio/digital-dream-grid.mp3'
    },
    {
      id: 'folding-the-dawn',
      title: 'Folding the Dawn',
      subtitle: 'Phoenix Anime Theme · 4:10',
      duration: '4:10',
      src: 'assets/audio/folding-the-dawn.m4a'
    }
  ];

  function shuffleIndices(n, avoidFirst) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    if (typeof avoidFirst === 'number' && n > 1 && arr[0] === avoidFirst) {
      const swapIdx = 1 + Math.floor(Math.random() * (n - 1));
      const tmp = arr[0];
      arr[0] = arr[swapIdx];
      arr[swapIdx] = tmp;
    }
    return arr;
  }

  function isValidQueue(q) {
    if (!Array.isArray(q) || q.length !== TRACKS.length) return false;
    const seen = new Set();
    for (const idx of q) {
      if (!Number.isInteger(idx) || idx < 0 || idx >= TRACKS.length || seen.has(idx)) {
        return false;
      }
      seen.add(idx);
    }
    return true;
  }

  function loadState() {
    const fallback = {
      queue: shuffleIndices(TRACKS.length),
      pos: 0,
      time: 0,
      playing: true,
      userPaused: false,
      volume: 0.72,
      muted: false,
      mode: 'pill' // 'pill' | 'expanded' | 'mini'
    };
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      const queue = isValidQueue(parsed.queue) ? parsed.queue : fallback.queue;
      const pos = Number.isInteger(parsed.pos) && parsed.pos >= 0 && parsed.pos < TRACKS.length
        ? parsed.pos
        : 0;
      const time = typeof parsed.time === 'number' && Number.isFinite(parsed.time) && parsed.time >= 0
        ? parsed.time
        : 0;
      const volume = typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.min(1, Math.max(0, parsed.volume))
        : fallback.volume;
      const mode = parsed.mode === 'expanded' || parsed.mode === 'mini' ? parsed.mode : 'pill';
      const userPaused = Boolean(parsed.userPaused);
      return {
        queue,
        pos,
        time,
        playing: !userPaused,
        userPaused,
        volume,
        muted: Boolean(parsed.muted),
        mode
      };
    } catch (_) {
      return fallback;
    }
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const whole = Math.floor(sec);
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return m + ':' + (s < 10 ? '0' + s : String(s));
  }

  function isMainLandingPage() {
    if (document.querySelector('main.landing')) return true;
    const p = (window.location.pathname || '').replace(/\/+$/, '');
    return p === '' || p === '/lemniscate' || /(?:^|\/)index\.html$/i.test(p);
  }

  const isLanding = isMainLandingPage();
  const state = loadState();
  const audio = new Audio();
  audio.preload = (isLanding || state.userPaused) ? 'none' : 'auto';
  audio.volume = state.volume;
  audio.muted = state.muted;

  let isSeeking = false;
  let lastSavedSec = -1;
  let pendingSeekTime = state.time > 0 ? state.time : 0;
  let waitingForGesture = false;

  function saveState() {
    try {
      const payload = {
        queue: state.queue,
        pos: state.pos,
        time: Number.isFinite(audio.currentTime) && audio.currentTime > 0 ? audio.currentTime : state.time,
        playing: state.playing,
        userPaused: state.userPaused,
        volume: state.volume,
        muted: state.muted,
        mode: state.mode
      };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage quota/privacy mode failures
    }
  }

  function currentTrackIndex() {
    return state.queue[state.pos];
  }

  function currentTrack() {
    return TRACKS[currentTrackIndex()];
  }

  // Build floating observatory audio dock
  const dock = document.createElement('aside');
  dock.id = 'eft-audio-dock';
  dock.className = 'eft-audio-dock';
  dock.setAttribute('aria-label', 'Observatory Soundtrack Player');

  dock.innerHTML = [
    '<div class="eft-audio-panel" id="eftAudioPanel">',
    '  <div class="eft-audio-panel-head">',
    '    <span class="eft-audio-badge">Soundtrack · Random Shuffle</span>',
    '    <div class="eft-audio-head-actions">',
    '      <button type="button" class="eft-audio-btn text-pill" id="eftAudioReshuffle" title="Pick a random track">Shuffle</button>',
    '      <button type="button" class="eft-audio-btn" id="eftAudioCollapse" aria-label="Collapse soundtrack drawer" title="Collapse">▾</button>',
    '    </div>',
    '  </div>',
    '  <div class="eft-audio-progress-wrap">',
    '    <span class="eft-audio-time" id="eftAudioCur">0:00</span>',
    '    <input type="range" class="eft-audio-range" id="eftAudioSeek" min="0" max="1000" value="0" aria-label="Seek track position">',
    '    <span class="eft-audio-time end" id="eftAudioDur">0:00</span>',
    '  </div>',
    '  <div class="eft-audio-vol-row">',
    '    <div class="eft-audio-vol-group">',
    '      <button type="button" class="eft-audio-btn" id="eftAudioMute" aria-label="Mute or unmute" title="Mute / Unmute">🔊</button>',
    '      <input type="range" class="eft-audio-range" id="eftAudioVol" min="0" max="100" value="72" aria-label="Volume">',
    '    </div>',
    '  </div>',
    '  <ul class="eft-audio-tracklist" id="eftAudioList" aria-label="Soundtrack playlist"></ul>',
    '</div>',
    '<div class="eft-audio-pill">',
    '  <button type="button" class="eft-audio-btn primary" id="eftAudioPlay" aria-label="Play randomized soundtrack" title="Play / Pause">▶</button>',
    '  <div class="eft-audio-eq" aria-hidden="true"><span></span><span></span><span></span></div>',
    '  <div class="eft-audio-info" id="eftAudioInfo" role="button" tabindex="0" title="Open soundtrack controls">',
    '    <span class="eft-audio-title" id="eftAudioTitle"></span>',
    '    <span class="eft-audio-sub" id="eftAudioSub"></span>',
    '  </div>',
    '  <button type="button" class="eft-audio-btn eft-audio-next" id="eftAudioNext" aria-label="Next random track" title="Next random track">⏭</button>',
    '  <button type="button" class="eft-audio-btn eft-audio-expand" id="eftAudioExpand" aria-label="Show tracklist and controls" title="Tracklist &amp; volume">▴</button>',
    '  <button type="button" class="eft-audio-btn eft-audio-minimize" id="eftAudioMinimize" aria-label="Minimize player" title="Minimize">–</button>',
    '  <button type="button" class="eft-audio-btn eft-audio-restore" id="eftAudioRestore" aria-label="Restore soundtrack bar" title="Restore soundtrack bar">♪</button>',
    '</div>'
  ].join('\n');

  document.body.appendChild(dock);

  // Mount a quick Play/Pause button in the top-right corner of the sticky header
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.id = 'eftAudioTopToggle';
  topBtn.className = 'eft-audio-top-btn';
  topBtn.setAttribute('aria-label', 'Play or pause soundtrack');
  topBtn.innerHTML =
    '<span class="eft-audio-top-icon" aria-hidden="true">▶</span>' +
    '<span class="eft-audio-top-label">Music</span>';
  const siteNav = document.querySelector('header.site-nav');
  const siteNavRight = siteNav ? siteNav.querySelector('.site-nav-right') : null;
  if (siteNavRight) {
    siteNavRight.appendChild(topBtn);
  } else if (siteNav) {
    siteNav.appendChild(topBtn);
  } else {
    topBtn.classList.add('eft-audio-top-fallback');
    document.body.appendChild(topBtn);
  }
  const elTopIcon = topBtn.querySelector('.eft-audio-top-icon');
  const elTopLabel = topBtn.querySelector('.eft-audio-top-label');

  const elPlay = document.getElementById('eftAudioPlay');
  const elNext = document.getElementById('eftAudioNext');
  const elExpand = document.getElementById('eftAudioExpand');
  const elCollapse = document.getElementById('eftAudioCollapse');
  const elMinimize = document.getElementById('eftAudioMinimize');
  const elRestore = document.getElementById('eftAudioRestore');
  const elReshuffle = document.getElementById('eftAudioReshuffle');
  const elInfo = document.getElementById('eftAudioInfo');
  const elTitle = document.getElementById('eftAudioTitle');
  const elSub = document.getElementById('eftAudioSub');
  const elCur = document.getElementById('eftAudioCur');
  const elDur = document.getElementById('eftAudioDur');
  const elSeek = document.getElementById('eftAudioSeek');
  const elMute = document.getElementById('eftAudioMute');
  const elVol = document.getElementById('eftAudioVol');
  const elList = document.getElementById('eftAudioList');

  // Render soundtrack playlist
  const trackButtons = TRACKS.map((track, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'eft-audio-track-btn';
    btn.dataset.idx = String(idx);
    btn.innerHTML =
      '<span class="eft-audio-track-name">' + track.title + '</span>' +
      '<span class="eft-audio-track-meta">' + track.subtitle + '</span>';
    btn.addEventListener('click', () => {
      const qIdx = state.queue.indexOf(idx);
      if (qIdx >= 0) {
        state.pos = qIdx;
      } else {
        state.queue = shuffleIndices(TRACKS.length);
        state.pos = state.queue.indexOf(idx);
      }
      pendingSeekTime = 0;
      state.time = 0;
      state.userPaused = false;
      clearGestureUnlock();
      loadCurrentTrack(true);
    });
    li.appendChild(btn);
    elList.appendChild(li);
    return btn;
  });

  function applyModeClass() {
    dock.classList.toggle('is-expanded', state.mode === 'expanded');
    dock.classList.toggle('is-mini', state.mode === 'mini');
    elExpand.textContent = state.mode === 'expanded' ? '▾' : '▴';
    elExpand.setAttribute('aria-expanded', String(state.mode === 'expanded'));
  }

  function updateVolumeUI() {
    elVol.value = String(Math.round(state.volume * 100));
    elMute.textContent = state.muted || state.volume === 0 ? '🔇' : '🔊';
  }

  function updateTrackUI() {
    const track = currentTrack();
    const playingNow = !audio.paused && !audio.ended;
    dock.classList.toggle('is-playing', playingNow);
    elPlay.textContent = playingNow ? '❚❚' : '▶';
    elPlay.setAttribute('aria-label', playingNow ? 'Pause soundtrack' : 'Play randomized soundtrack');
    topBtn.classList.toggle('is-playing', playingNow);
    topBtn.setAttribute('aria-pressed', String(playingNow));
    topBtn.setAttribute('aria-label', playingNow ? 'Pause soundtrack' : 'Play randomized soundtrack');
    topBtn.title = playingNow ? ('Pause: ' + track.title) : ('Play random soundtrack (' + track.title + ')');
    elTopIcon.textContent = playingNow ? '❚❚' : '▶';
    elTopLabel.textContent = playingNow ? 'Pause' : 'Music';
    elTitle.textContent = track.title;
    elSub.textContent = playingNow
      ? 'Playing · Shuffle ' + (state.pos + 1) + '/' + TRACKS.length
      : (waitingForGesture
        ? 'Soundtrack ready · tap anywhere or ▶'
        : (isLanding ? 'Quiet on Home · Click ▶ to play' : 'Paused · Click ▶ to resume'));
    elDur.textContent = Number.isFinite(audio.duration) && audio.duration > 0
      ? formatTime(audio.duration)
      : track.duration;
    const curIdx = currentTrackIndex();
    for (let i = 0; i < trackButtons.length; i++) {
      trackButtons[i].classList.toggle('is-current', i === curIdx);
    }
  }

  function clearGestureUnlock() {
    if (!waitingForGesture) return;
    waitingForGesture = false;
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
    window.removeEventListener('touchstart', onFirstGesture, true);
  }

  function onFirstGesture(ev) {
    if (!waitingForGesture || state.userPaused) {
      clearGestureUnlock();
      return;
    }
    const target = ev && ev.target;
    if (target && (target.closest && (target.closest('#eftAudioPlay') || target.closest('#eftAudioTopToggle') || target.closest('#eftAudioMute')))) {
      return;
    }
    clearGestureUnlock();
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        state.playing = true;
        state.userPaused = false;
        updateTrackUI();
        saveState();
      }).catch(() => {
        armGestureUnlock();
      });
    }
  }

  function armGestureUnlock() {
    if (waitingForGesture || state.userPaused) return;
    waitingForGesture = true;
    window.addEventListener('pointerdown', onFirstGesture, true);
    window.addEventListener('keydown', onFirstGesture, true);
    window.addEventListener('touchstart', onFirstGesture, true);
    updateTrackUI();
  }

  function loadCurrentTrack(autoplay) {
    const track = currentTrack();
    audio.src = track.src;
    elCur.textContent = formatTime(pendingSeekTime);
    elSeek.value = '0';
    updateTrackUI();
    if (autoplay && !state.userPaused) {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          clearGestureUnlock();
          state.playing = true;
          updateTrackUI();
          saveState();
        }).catch(() => {
          // Browser blocked unmuted autoplay prior to interaction; auto-start on first tap/click/key
          state.playing = true;
          armGestureUnlock();
          saveState();
        });
      }
    } else {
      saveState();
    }
  }

  function playNextRandom() {
    const prevTrack = currentTrackIndex();
    if (state.pos + 1 < state.queue.length) {
      state.pos += 1;
    } else {
      state.queue = shuffleIndices(TRACKS.length, prevTrack);
      state.pos = 0;
    }
    pendingSeekTime = 0;
    state.time = 0;
    state.userPaused = false;
    clearGestureUnlock();
    loadCurrentTrack(true);
  }

  function reshuffleNow() {
    const prevTrack = currentTrackIndex();
    state.queue = shuffleIndices(TRACKS.length, prevTrack);
    state.pos = 0;
    pendingSeekTime = 0;
    state.time = 0;
    state.userPaused = false;
    clearGestureUnlock();
    loadCurrentTrack(true);
  }

  function togglePlay() {
    if (audio.paused) {
      state.userPaused = false;
      clearGestureUnlock();
      if (!audio.src) {
        loadCurrentTrack(true);
        return;
      }
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          state.playing = true;
          updateTrackUI();
          saveState();
        }).catch(() => {
          state.playing = false;
          updateTrackUI();
        });
      }
    } else {
      clearGestureUnlock();
      audio.pause();
      state.playing = false;
      state.userPaused = true;
      state.time = audio.currentTime || 0;
      updateTrackUI();
      saveState();
    }
  }

  elPlay.addEventListener('click', togglePlay);
  topBtn.addEventListener('click', togglePlay);
  elNext.addEventListener('click', playNextRandom);
  elReshuffle.addEventListener('click', reshuffleNow);

  function toggleDrawer() {
    state.mode = state.mode === 'expanded' ? 'pill' : 'expanded';
    applyModeClass();
    saveState();
  }

  elExpand.addEventListener('click', toggleDrawer);
  elCollapse.addEventListener('click', () => {
    state.mode = 'pill';
    applyModeClass();
    saveState();
  });
  elInfo.addEventListener('click', toggleDrawer);
  elInfo.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      toggleDrawer();
    }
  });

  elMinimize.addEventListener('click', () => {
    state.mode = 'mini';
    applyModeClass();
    saveState();
  });
  elRestore.addEventListener('click', () => {
    state.mode = 'pill';
    applyModeClass();
    saveState();
  });

  elMute.addEventListener('click', () => {
    state.muted = !state.muted;
    audio.muted = state.muted;
    updateVolumeUI();
    saveState();
  });

  elVol.addEventListener('input', () => {
    const v = Number(elVol.value) / 100;
    state.volume = Math.min(1, Math.max(0, v));
    audio.volume = state.volume;
    if (state.volume > 0 && state.muted) {
      state.muted = false;
      audio.muted = false;
    }
    updateVolumeUI();
    saveState();
  });

  elSeek.addEventListener('input', () => {
    isSeeking = true;
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const target = (Number(elSeek.value) / 1000) * audio.duration;
      elCur.textContent = formatTime(target);
    }
  });

  elSeek.addEventListener('change', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(elSeek.value) / 1000) * audio.duration;
      state.time = audio.currentTime;
      saveState();
    }
    isSeeking = false;
  });

  audio.addEventListener('loadedmetadata', () => {
    if (pendingSeekTime > 0 && Number.isFinite(audio.duration) && pendingSeekTime < audio.duration - 1) {
      try {
        audio.currentTime = pendingSeekTime;
      } catch (_) {}
    }
    pendingSeekTime = 0;
    updateTrackUI();
  });

  audio.addEventListener('timeupdate', () => {
    if (!isSeeking && Number.isFinite(audio.duration) && audio.duration > 0) {
      elSeek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
      elCur.textContent = formatTime(audio.currentTime);
      elDur.textContent = formatTime(audio.duration);
    }
    const whole = Math.floor(audio.currentTime || 0);
    if (whole !== lastSavedSec) {
      lastSavedSec = whole;
      state.time = audio.currentTime || 0;
      saveState();
    }
  });

  audio.addEventListener('play', () => {
    state.playing = true;
    updateTrackUI();
    saveState();
  });

  audio.addEventListener('pause', () => {
    if (!audio.ended) {
      state.playing = false;
      state.time = audio.currentTime || 0;
      updateTrackUI();
      saveState();
    }
  });

  audio.addEventListener('ended', () => {
    playNextRandom();
  });

  audio.addEventListener('error', () => {
    state.playing = false;
    updateTrackUI();
  });

  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);

  // Initialize UI: stay quietly paused on the main landing screen unless clicked,
  // and auto-start on all other screens until the visitor explicitly presses Pause.
  applyModeClass();
  updateVolumeUI();
  loadCurrentTrack(!isLanding && !state.userPaused);

  window.EFT_AUDIO = {
    playTrack(trackId) {
      const idx = TRACKS.findIndex((t) => t.id === trackId);
      if (idx < 0) return false;
      const qIdx = state.queue.indexOf(idx);
      if (qIdx >= 0) {
        state.pos = qIdx;
      } else {
        state.queue = shuffleIndices(TRACKS.length);
        state.pos = state.queue.indexOf(idx);
      }
      pendingSeekTime = 0;
      state.time = 0;
      state.userPaused = false;
      clearGestureUnlock();
      loadCurrentTrack(true);
      return true;
    },
    pause() {
      if (!audio.paused) {
        audio.pause();
        state.playing = false;
        state.userPaused = true;
        state.time = audio.currentTime || 0;
        clearGestureUnlock();
        updateTrackUI();
        saveState();
      }
    }
  };

  // Mutual exclusion + viewport-safe alignment for all header dropdown menus (Labs, Vaults, Journal)
  function positionDropdown(detailsEl) {
    const drop = detailsEl.querySelector('.site-nav-dropdown');
    if (!drop) return;
    if (detailsEl.classList.contains('site-nav-group-menu')) {
      drop.style.left = '0px';
      drop.style.right = 'auto';
      const rect = drop.getBoundingClientRect();
      const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
      if (rect.right > vw - 10) {
        const shift = Math.min(rect.right - (vw - 10), rect.left - 10);
        drop.style.left = (-Math.max(0, Math.round(shift))) + 'px';
      }
    } else if (siteNav) {
      const navRect = siteNav.getBoundingClientRect();
      drop.style.top = Math.round(navRect.bottom + 6) + 'px';
    }
  }

  document.querySelectorAll('details.site-nav-menu').forEach((menu) => {
    menu.addEventListener('toggle', () => {
      if (!menu.open) return;
      document.querySelectorAll('details.site-nav-menu[open]').forEach((other) => {
        if (other !== menu) other.removeAttribute('open');
      });
      positionDropdown(menu);
    });
  });

  window.addEventListener('resize', () => {
    document.querySelectorAll('details.site-nav-menu[open]').forEach(positionDropdown);
  });

  // Close open nav dropdowns when clicking outside or pressing Escape
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.site-nav-menu[open]').forEach((el) => {
      if (!el.contains(e.target)) el.removeAttribute('open');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('details.site-nav-menu[open]').forEach((el) => el.removeAttribute('open'));
    }
  });
})();
