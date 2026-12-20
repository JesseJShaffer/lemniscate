// Reconstruct each checked host's short divisors. All six addresses fit in exact JS integers.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const address = get('address'), play = get('sound'), cuts = get('cuts');
  const bells = Array.from(document.querySelectorAll('.bell-line > div'));
  const weights = [3, 0, -1, 0], pitches = [392, 494, 587];
  const fmt = n => n.toLocaleString('en-US').replace('-', '−');
  const Engine = window.AudioContext || window.webkitAudioContext;
  let audio, marks, steps, timer, bus;
  for (const bell of bells) {
    bell.insertAdjacentHTML('afterbegin',
      '<svg viewBox="0 0 100 108" focusable="false"><path class="cord" d="M50 0V18"/>' +
      '<circle cx="50" cy="21" r="6"/><circle cx="50" cy="87" r="8"/>' +
      '<path d="M16 83Q26 74 26 51A24 24 0 0 1 74 51Q74 74 84 83Q50 94 16 83Z"/>' +
      '<path d="M23 72Q50 78 77 72M29 43Q50 39 71 43"/><text x="50" y="65">·</text></svg>');
  }
  function show(i) {
    const s = steps[i];
    Array.from(cuts.children).forEach((el, k) => el.setAttribute('aria-pressed', String(i === k)));
    bells.forEach((el, k) => {
      el.className = k < s.before ? 'past' : k < s.after ? 'struck' : '';
      el.querySelector('text').textContent = k < s.after ? fmt(marks[k]) : '·';
    });
    const fresh = marks.slice(s.before, s.after).map(fmt);
    const cost = weights[s.after] - weights[s.before];
    const reading = fresh.length ? fresh.join(', ') : 'no new divisors';
    get('fact-step').textContent = fmt(s.from) + ' → ' + fmt(s.to) + '   ·   ' +
      (s.clipped ? 'clipped   ·   ' : '') + reading;
    get('mark-balance').textContent = 'Marks ' + s.before + ' → ' + s.after +
      '   ·   Score ' + fmt(weights[s.before]) + ' → ' + fmt(weights[s.after]) +
      '   (' + (cost > 0 ? '+' : '') + fmt(cost) + ')';
  }
  function stop() {
    clearTimeout(timer);
    if (bus) bus.disconnect();
    bus = null;
    play.textContent = marks?.length ? 'Hear the crossings' : 'No crossings';
  }
  function read() {
    stop();
    const x = Number(address.value), n = Math.floor(Math.sqrt(x)), cap = Math.floor(n / 2);
    marks = [];
    for (let d = 2; d <= cap; d++) if (x % d === 0) marks.push(d);
    steps = [];
    cuts.replaceChildren();
    for (let k = 2, from = 1; from < cap; k++) {
      const to = Math.min(cap, from * k), i = steps.length;
      steps.push({from, to, clipped: from * k > cap, before: marks.filter(d => d <= from).length,
        after: marks.filter(d => d <= to).length});
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = fmt(to);
      button.setAttribute('aria-label', 'Divisor limit ' + fmt(to));
      button.addEventListener('click', () => { stop(); show(i); });
      cuts.append(button);
      from = to;
    }
    get('shell').textContent = 'N = ' + fmt(n) + '   ·   Limit ' + fmt(cap);
    play.hidden = !Engine;
    play.disabled = !marks.length;
    stop();
    const first = steps.findIndex(s => s.after > 0);
    show(first < 0 ? steps.length - 1 : first);
  }
  function ring(k, time) {
    for (const [overtone, volume] of [[1, 0.075], [2.01, 0.017], [3.98, 0.006]]) {
      const note = audio.createOscillator(), gain = audio.createGain();
      note.frequency.value = pitches[k] * overtone;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.45);
      note.connect(gain).connect(bus);
      note.start(time);
      note.stop(time + 1.5);
    }
  }
  play.addEventListener('click', async () => {
    if (bus) { stop(); return; }
    try {
      if (!audio) audio = new Engine();
      const current = audio.createGain();
      bus = current;
      bus.connect(audio.destination);
      play.textContent = 'Stop bells';
      await audio.resume();
      if (current !== bus) return;
      const sounding = steps.map((s, i) => i).filter(i => steps[i].after > steps[i].before);
      function beat() {
        const i = sounding.shift(), s = steps[i], time = audio.currentTime + 0.02;
        show(i);
        for (let k = s.before; k < s.after; k++) ring(k, time);
        timer = setTimeout(sounding.length ? beat : stop, sounding.length ? 1150 : 1570);
      }
      beat();
    } catch {
      stop();
      play.hidden = true;
      get('shell').append(' · Audio unavailable');
    }
  });
  address.addEventListener('change', read);
  window.addEventListener('pagehide', stop);
  read();
  get('instrument').hidden = false;
})();
