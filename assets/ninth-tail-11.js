// v402, panel.prepare(273). Only the pre-screened host addresses are inputs.
// Each packet, divisor, mark and fraction below is reconstructed in the browser.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const N = 273, W = 30;
  const hosts = [
    74551,74561,74567,74573,74587,74593,74597,74603,74609,74611,74623,
    74629,74653,74687,74693,74699,74707,74713,74717,74719,74729,74731,
    74747,74759,74761,74771,74779,74797,74803,74807,74819,74821,74827,
    74831,74839,74843,74849,74857,74861,74863,74869,74873,74887,74891,
    74897,74903,74909,74923,74929,74933,74941,74951,74959,74969,74981,
    74999,75011,75013,75017,75029,75037,75041,75059
  ];
  const firstWave = Math.floor(N * N / W) + 1;
  const limit = Math.floor((N + 1) ** 2 / W);
  const rows = hosts.map(x => {
    const wave = Math.floor(x / W);
    const copies = [wave - 1, wave].filter(t => t >= firstWave && t + 2 <= limit).length;
    const short = [];
    let late = 1;
    for (let d = 2; d <= N; d++) {
      if (x % d !== 0) continue;
      if (2 * d <= N) short.push(d);
      else late = d;
    }
    return {copies, short, late};
  });

  // Use exact fractions throughout. Only the two displayed readings are rounded.
  function plus([a, b], [c, d]) {
    const top = a*d + b*c, bottom = b*d;
    let u = top, v = bottom;
    while (v) [u, v] = [v, u % v];
    return [top / u, bottom / u];
  }
  function decimal([a, b]) {
    const base = 10n ** 12n;
    const k = (2n*a*base + b) / (2n*b);
    return String(k / base) + '.' + String(k % base).padStart(12, '0');
  }
  const cuts = [1];
  for (let i = 2; cuts[cuts.length - 1] < Math.floor(N/2); i++) {
    cuts.push(Math.min(i * cuts[cuts.length - 1], Math.floor(N/2)));
  }
  const readings = cuts.map(cut => {
    let light = [0n, 1n], marked = 0, held = 0;
    for (const {copies, short, late} of rows) {
      const visible = short.filter(p => p <= cut);
      if (visible.length) marked += copies;
      if (visible.length === 2) held += copies;
      // On these screened hosts every short divisor is prime.
      const g = visible.reduce((v, p) => v * BigInt(p), 1n);
      light = plus(light, [BigInt(copies), BigInt(late)**2n * g**4n]);
    }
    return {light, marked, held};
  });
  const start = byId('start'), end = byId('end');
  const presets = document.querySelectorAll('[data-pair]');
  const marks = cuts.map((cut, i) => {
    const label = i === cuts.length - 1 ? '136 · end' : (i+1) + '! · ' + cut;
    for (const select of [start,end]) select.add(new Option(label, i));
    const dot = document.createElement('span');
    dot.textContent = cut;
    byId('staff').append(dot);
    return dot;
  });
  function show(i, j) {
    start.value = i;
    end.value = j;
    for (const button of presets) {
      button.setAttribute('aria-pressed', String(button.dataset.pair === [i,j].join(',')));
    }
    marks.forEach((dot, k) => {
      dot.className = k === i || k === j ? 'edge' : k > i && k < j ? 'between' : '';
    });
    const a = readings[i], b = readings[j];
    const first = b.marked - a.marked;
    const cost = 3 * first + b.held - a.held;
    const signed = String(cost).replace('-', '−');
    byId('first').textContent = first;
    byId('held').textContent = a.held + ' → ' + b.held;
    byId('net').textContent = signed;
    byId('bill').textContent = '3 × ' + first + ' + ' + b.held + ' − ' + a.held + ' = ' + signed;
    const change = b.held - a.held;
    byId('story-step').textContent = change < 0 ? 'Two tokens come back from 74,803.' :
      change === 4 ? 'Two tokens stay behind for 74,803 and two for 74,849.' :
      change === 2 ? 'The tokens for 74,803 come back. Two stay behind for 74,849.' :
      first ? 'The first bells ring. The Librarian keeps no tokens.' :
      i === j ? 'Both readings come from the same place.' : 'No bells have sounded yet.';
    const [top, bottom] = plus(a.light, [-b.light[0], b.light[1]]);
    const rounded = (2n * top + bottom) / (2n * bottom);
    byId('loss').textContent = 'Rounded drop in light · ' + rounded;
    byId('values').textContent = 'At ' + cuts[i] + ' ≈ ' + decimal(a.light) +
      '\nAt ' + cuts[j] + ' ≈ ' + decimal(b.light) + '\nDrop ≈ ' + decimal([top,bottom]);
  }
  start.onchange = () => show(start.selectedIndex, Math.max(start.selectedIndex, end.selectedIndex));
  end.onchange = () => show(Math.min(start.selectedIndex, end.selectedIndex), end.selectedIndex);
  for (const button of presets) button.onclick = () => show(...button.dataset.pair.split(',').map(Number));
  show(4, 5);
  byId('bench').hidden = false;

  // N = 30. The normalized even-factor control keeps two copies of each address.
  const lamps = document.querySelector('.lamp-live');
  const limits = lamps.querySelectorAll('[data-cut]');
  function lightAt(cut) {
    for (const button of limits) button.setAttribute('aria-pressed', String(+button.dataset.cut === cut));
    let light = [0n, 1n];
    for (const x of [923,949]) {
      let g = 1n;
      for (let p = 2; p <= cut; p++) if (x % p === 0) g *= BigInt(p);
      light = plus(light, [2n, g**4n]);
    }
    const [a,b] = light;
    const bright = 2n * a > b;
    lamps.classList.toggle('dim', !bright);
    byId('lamp-result').textContent = (b === 1n ? String(a) : a + '/' + b.toLocaleString('en-US')) +
      (bright ? ' > ½ · False light' : ' < ½ · No false light');
  }
  for (const button of limits) button.onclick = () => lightAt(+button.dataset.cut);
  lightAt(9);
  lamps.hidden = false;
  const note = byId('weights');
  function openNote() { if (location.hash === '#weights') note.open = true; }
  window.addEventListener('hashchange', openNote);
  openNote();
})();
