// The compass always starts from one of four positive pairs.
// All products and ratios are integers until we draw the SVG.
(() => {
  const panel = document.getElementById('compass');
  if (!panel) return;
  const origin = panel.querySelector('#origin');
  const moves = [...panel.querySelectorAll('[data-move]')];
  const el = id => panel.querySelector('#' + id);
  const print = n => n.toLocaleString('en-US').replace('-', '−');
  function fraction(a, b) {
    let g = a < 0n ? -a : a;
    let r = b;
    while (r > 0n) [g, r] = [r, g % r];
    return print(a / g) + (b === g ? '' : '/' + print(b / g));
  }
  function draw(mode) {
    const [a, b] = origin.value.split(',').map(BigInt);
    let d = a, u = b;
    if (mode === 'scale') { d *= 7n; u *= 7n; }
    if (mode === 'square') { d *= a; u *= b; }
    if (mode === 'swap') [d, u] = [u, d];
    const product = d * u;
    const X = u * u - d * d, Y = -2n * product, norm = u * u + d * d;
    const t = fraction(u - d, u + d);
    const east = fraction(X, norm), north = fraction(Y, norm);
    // The four starting pairs have product below 50,000, so all roots
    // after the permitted moves are smaller than 50,000.
    let lo = 0n, hi = 50000n;
    while (lo + 1n < hi) {
      const mid = (hi + lo) / 2n;
      if (mid * mid <= product) lo = mid; else hi = mid;
    }
    const delta = product - lo * lo;
    const label = print(d) + ' × ' + print(u) + ' = ' + print(product);
    const place = delta === 0n ? 'On the square ' + print(lo) + '²' :
      (delta === 1n ? 'One place' : print(delta) + ' places') + ' above ' + print(lo) + '²';
    const messages = {
      start: 'The gold point gives two coordinates. Square both factors and the next reading will be ' + east + '.',
      swap: 'The product stays put. The reading and horizontal coordinate reverse sign. The height stays the same.',
      scale: 'The point stays put. Both factors grew sevenfold, so the product grew by 49 and is divisible by 7.',
      square: 'The new reading, ' + t + ', was the original horizontal coordinate. The product now lands exactly on a square.'
    };
    el('pair').textContent = label;
    el('where').textContent = place;
    el('angle').textContent = t;
    el('east').textContent = east;
    el('north').textContent = north;
    el('explain').textContent = d === u ?
      'Equal factors give the bottom point (0, −1). Their product is a square, so it lies outside every open gap.' :
      messages[mode];

    const px = (165 + 120 * Number(X) / Number(norm)).toFixed(4);
    const py = (144 - 120 * Number(Y) / Number(norm)).toFixed(4);
    el('bead').setAttribute('cx', px);
    el('bead').setAttribute('cy', py);
    el('radius').setAttribute('d', 'M165 144L' + px + ' ' + py);
    el('guides').setAttribute('d', 'M' + px + ' 144V' + py + 'H165');
    el('dial-desc').textContent = label + '. Point on the lower semicircle at X = ' + east + ' and Y = ' + north + '.';
    moves.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.move === mode)));
  }
  moves.forEach(btn => btn.addEventListener('click', () => draw(btn.dataset.move)));
  origin.addEventListener('change', () => draw('start'));
  draw('start');
  panel.querySelector('.choices').hidden = false;
})();
