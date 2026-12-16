/* ShortGridLadder. Each address has a fixed charge and exits at most once. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const fmt = new Intl.NumberFormat('en-US');
  const number = n => fmt.format(n);
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + number(Math.abs(n));
  const pulse = (p, x) => Math.floor(x / p) !== Math.floor((x - 1) / p);
  function cubeRoot(x) {
    let r = Math.floor(Math.cbrt(x));
    if ((r + 1) ** 3 <= x) r++;
    return r ** 3 > x ? r - 1 : r;
  }

  // At the largest input U = 400,040,000. All products are exact integers.
  function readShell(n) {
    const lo = n * n, hi = lo + 2 * n, b = cubeRoot(n), z = cubeRoot(hi);
    const labels = [0]; // index 0 precedes the first prime
    let early = 0;
    for (let p = 2; p <= z; ++p) {
      let clean = true;
      for (let i = 1; i < labels.length && labels[i] ** 2 <= p; ++i) {
        if (pulse(labels[i], p)) { clean = false; break; }
      }
      if (clean) labels.push(p);
      if (p <= b) early = labels.length - 1;
    }
    const part = new Uint32Array(2 * n).fill(1);
    const owner = new Uint16Array(2 * n);
    const marks = new Uint16Array(2 * n), squares = new Uint16Array(2 * n);
    // Reading each power separately retains the second 19 in 11 × 19² × 443.
    for (let j = 1; j < labels.length; ++j) {
      const p = labels[j];
      for (let power = p; power <= hi; power *= p) {
        for (let x = (Math.floor(lo / power) + 1) * power; x <= hi; x += power) {
          const i = x - lo - 1;
          part[i] *= p;
          if (!owner[i]) owner[i] = j;
        }
      }
    }
    for (let d = z + 1; d <= n; ++d) {
      const square = Math.floor(Math.sqrt(d)) ** 2 === d;
      for (let u = Math.floor(lo / d) + 1; u <= Math.floor(hi / d); ++u) {
        const i = d * u - lo - 1;
        ++marks[i];
        if (square) ++squares[i];
      }
    }
    // The bucket after the last prime holds the candidates that never exit.
    const groups = Array.from({length: labels.length + 1},
      () => ({places:0, marks:0, partners:0, squares:0}));
    for (let i = 0; i < part.length; ++i) {
      const x = lo + 1 + i, D = part[i], bucket = groups[owner[i] || labels.length];
      bucket.places++;
      bucket.marks += marks[i];
      bucket.squares += squares[i];
      if (n < D && D < x && x / D <= n) bucket.partners++;
    }
    const fixed = groups[labels.length].places;
    for (let i = labels.length - 1; i > 0; --i) {
      for (const key of Object.keys(groups[i])) groups[i][key] += groups[i + 1][key];
    }
    return {n, lo, hi, b, z, early, fixed, labels, readings:groups.slice(1)};
  }

  const step = byId('step'), field = byId('shell');
  const giveBack = byId('partners'), skipSquare = byId('squares');
  let shell;
  function draw() {
    const i = Number(step.value), row = shell.readings[i];
    const partners = giveBack.checked ? row.partners : 0;
    const squares = skipSquare.checked ? row.squares : 0;
    const margin = shell.fixed - row.marks + partners + squares;
    const stage = i ? 'through ' + shell.labels[i] : 'none yet';
    byId('step-name').textContent = stage;
    step.setAttribute('aria-valuetext', i ? 'Through prime ' + shell.labels[i] : 'Before the first prime');
    byId('back').disabled = i === 0;
    byId('next').disabled = i === shell.labels.length - 1;
    for (const [name, target] of [['first',0],['early',shell.early],['last', shell.labels.length-1]]) {
      byId(name).setAttribute('aria-pressed', String(i === target));
    }
    byId('candidate-count').textContent = number(shell.fixed);
    byId('mark-count').textContent = signed(-row.marks);
    byId('partner-count').textContent = signed(partners);
    byId('square-count').textContent = signed(squares);
    byId('margin').textContent = signed(margin);
    byId('margin').dataset.sign = margin > 0 ? 'positive' : margin < 0 ? 'negative' : 'zero';
    const exact = i === shell.labels.length - 1;
    const result = exact ? 'The final count is ' + number(margin) + (margin === 1 ? ' prime.' : ' primes.')
      : margin > 0 ? 'This certifies at least ' + number(margin) + (margin === 1 ? ' prime.' : ' primes.')
      : 'This step gives no guarantee yet.';
    byId('explain').textContent = number(row.places) + ' places remain on the grid. ' + result;
  }
  function go(index) { step.value = String(index); draw(); }
  function load(n) {
    if (!Number.isInteger(n) || n < 1 || n > 20000) return;
    shell = readShell(n);
    field.value = n;
    byId('bounds').textContent = number(n) + '² < x < ' + number(n + 1) + '²';
    step.max = shell.labels.length - 1;
    byId('early').textContent = 'Early stop · ' + shell.b;
    byId('last').textContent = 'Finish · ' + shell.z;
    for (const button of document.querySelectorAll('[data-n]')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.n) === n));
    }
    go(shell.early);
  }

  byId('choose').addEventListener('submit', event => {
    event.preventDefault();
    load(field.valueAsNumber);
  });
  for (const button of document.querySelectorAll('[data-n]')) {
    button.addEventListener('click', () => load(Number(button.dataset.n)));
  }
  step.addEventListener('input', draw);
  giveBack.addEventListener('change', draw);
  skipSquare.addEventListener('change', draw);
  byId('back').addEventListener('click', () => go(Number(step.value) - 1));
  byId('next').addEventListener('click', () => go(Number(step.value) + 1));
  byId('first').addEventListener('click', () => go(0));
  byId('early').addEventListener('click', () => go(shell.early));
  byId('last').addEventListener('click', () => go(shell.labels.length - 1));
  load(1326);
  byId('reader').hidden = false;
})();
