// The controls bound x and E to 10⁶ and the primorial comparison to 13!.
// All of the integer calculations below stay within Number's exact range.
export function primeFactors(n) {
  const factors = [];
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
    if (n % p !== 0) continue;
    let exponent = 0;
    do {
      n /= p;
      exponent++;
    } while (n % p === 0);
    factors.push({ p, exponent });
  }
  if (n > 1) factors.push({ p: n, exponent: 1 });
  return factors;
}

export const isPrime = n => n >= 2 && primeFactors(n)[0].p === n;
export const qr = (n, m) => ({ q: Math.floor(n / m), r: n % m });
const mod = (n, m) => ((n % m) + m) % m;

export function complementCell(e, x, m) {
  const target = qr(e, m);
  const source = qr(x, m);
  const borrow = Number(target.r < source.r);
  const c = e - x;
  const q = target.q - source.q - borrow;
  const r = mod(target.r - source.r, m);
  const defect = mod(-r, m);
  const { q: eQ, r: eR } = qr(q, m);
  return { c, target, source, borrow, q, r, defect, eQ, eR };
}

export const shearX = (anchor, start, m) => anchor + m - start;
const headPrimes = [2, 3, 5, 7, 11, 13];
export const primorial = head => headPrimes.filter(p => p <= head).reduce((a, p) => a * p, 1);
export const factorial = n => Array.from({ length: n }, (_, i) => i + 1).reduce((a, k) => a * k, 1);
export function phasePeriod(m, w) {
  let a = m;
  let b = w;
  while (b !== 0) [a, b] = [b, a % b];
  return m / a;
}

const MIN_X = 2;
const MAX_X = 1_000_000;
const COLUMNS = 25;
const PAN = 12;
const MAX_ANCHOR = MAX_X / 2;
const lastStart = MAX_X - COLUMNS + 1;
const format = n => n.toLocaleString('en-US');
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const centeredStart = x => clamp(x - PAN, MIN_X, lastStart);
const integerRange = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => first + i);
const pair = ({ q, r }) => `(${format(q)}, ${format(r)})`;

function mount() {
  const get = id => document.getElementById(id);
  const form = get('grid-settings');
  const table = get('signature-matrix');
  const anchorForm = get('anchor-settings');
  const state = {
    x: 23, e: 60, m: 5, ceiling: 13, start: centeredStart(30),
    head: 5, multiple: 1, offset: 7, shearStart: 5,
  };
  const goComplement = get('go-complement');
  const number = id => Number(get(id).value);
  const checked = id => get(id).checked;
  const anchor = () => primorial(state.head) * state.multiple;
  const rowValues = () => integerRange(2, state.ceiling).filter(m => get('grid-rows').value === 'full' || isPrime(m));
  const complementVisible = () => state.x >= 2 && state.e - state.x >= 2;

  function updateInputs() {
    get('grid-x').value = state.x;
    get('grid-e').value = state.e;
  }

  function renderMatrix(rows, a, w, c) {
    const xValues = integerRange(state.start, state.start + COLUMNS - 1);
    const activeX = clamp(state.x, xValues[0], xValues.at(-1));
    const showQ = get('grid-display').value === 'qr';
    const drawOMC = checked('layer-omc') && c >= 2;
    const drawShear = checked('layer-shear');
    const drawLighthouse = checked('layer-lighthouse');
    const columnStyle = x => [
      x === state.x && 'selected-column',
      drawOMC && x === c && 'complement-column',
      drawLighthouse && x === a && 'anchor-column',
    ].filter(Boolean).join(' ');

    get('grid-range').textContent =
      `Integers ${format(xValues[0])}–${format(xValues.at(-1))} · ${rows.length} modulus rows`;
    const heading = xValues.map(x => `<th scope="col" class="${columnStyle(x)}">${format(x)}</th>`).join('');
    const body = rows.map(m => {
      const cells = xValues.map(x => {
        const { q, r } = qr(x, m);
        const selected = x === state.x && m === state.m;
        const tabStop = x === activeX && m === state.m;
        const styles = [
          columnStyle(x),
          r === 0 && m < x && 'proper-zero',
          m === x && 'self-zero',
          drawLighthouse && x % w === 0 && w % m === 0 && 'locked-phase',
          drawShear && m >= state.shearStart && shearX(a, state.shearStart, m) === x && 'shear-cell',
        ].filter(Boolean).join(' ');
        return `<td class="${styles}"><button class="matrix-cell" type="button" tabindex="${tabStop ? 0 : -1}"
          aria-label="x ${x}, modulus ${m}, quotient ${q}, remainder ${r}" aria-pressed="${selected}"
          data-x="${x}" data-m="${m}">${showQ ? `<span>${format(q)}</span><b>${r}</b>` : r}</button></td>`;
      }).join('');
      return `<tr><th scope="row"${m === state.m ? ' class="active-modulus"' : ''}>${m}</th>${cells}</tr>`;
    }).join('');
    table.classList.toggle('show-quotient', showQ);
    table.innerHTML = `<thead><tr><th scope="col"><var>m</var> / <var>x</var></th>${heading}</tr></thead><tbody>${body}</tbody>`;
    const [previous, next] = document.querySelectorAll('[data-pan]');
    previous.disabled = state.start === MIN_X;
    next.disabled = state.start === lastStart;
  }

  function renderInspector(a, w) {
    const { x, m } = state;
    const cell = qr(x, m);
    const next = qr(x + 1, m + 1);
    const grid = qr(x, a);
    const factorStatus = cell.r !== 0 ? 'Nonzero remainder'
      : m === x ? 'Self row · quotient 1'
      : 'Proper zero · divides x';
    const phaseStatus = w % m === 0 ? 'Repeats every W'
      : a % m === 0 ? 'Zero at this anchor'
      : 'Anchor phase is nonzero';
    const neighbor = cell.q > 0 && cell.q === next.q
      ? `Same Q = ${format(cell.q)}. The remainder drops by Q − 1 = ${format(cell.q - 1)}.`
      : cell.q === next.q ? 'Both quotients are zero. The positive-quotient shear rule starts at Q = 1.'
      : `The quotient changes from ${format(cell.q)} to ${format(next.q)}. This step crosses a quotient boundary.`;
    get('inspector').innerHTML = `
      <div class="inspector-coordinate"><span>Integer ${format(x)} · modulus ${m}</span><strong>${pair(cell)}</strong><small>Quotient Q, remainder r</small></div>
      <p class="lab-equation">${format(x)} = ${m} × ${format(cell.q)} + ${cell.r}</p>
      <dl class="lab-facts">
        <dt>Divisibility</dt><dd>${factorStatus}</dd>
        <dt>Wave, slot at anchor A</dt><dd>${pair(grid)} · A = ${format(a)}</dd>
        <dt>Lighthouse row</dt><dd>${phaseStatus}</dd>
        <dt>Next diagonal cell</dt><dd>(${format(x + 1)}, ${m + 1}) has (Q, r) = ${pair(next)}. ${neighbor}</dd>
      </dl>`;
    goComplement.disabled = !complementVisible();
  }

  function renderOMC(c) {
    const { x, e, m } = state;
    const output = get('omc-details');
    if (c < 2) {
      output.innerHTML = '<h3>Complement outside the candidate range</h3><p>Select an integer from 2 through E − 2 to inspect a pair with both endpoints at least 2.</p>';
      return;
    }
    const lower = Math.min(x, c);
    const upper = Math.max(x, c);
    const mid = e / 2;
    const radius = mid - lower;
    const reflected = complementCell(e, x, m);
    const upperCell = complementCell(e, lower, m);
    const lowerPrime = isPrime(lower);
    const upperFactors = primeFactors(upper);
    const upperPrime = upperFactors[0].p === upper;
    const owners = upperFactors.filter(({ p }) => p * p <= upper).map(({ p }) => p);
    const outcome = !lowerPrime ? 'The lower arm is composite. This pair is outside the prime-source carrier.'
      : upperPrime ? 'Both arms are prime. This pair is a Goldbach witness for the selected target.'
      : `Prime source ${format(lower)} meets a composite complement. First owner ${owners[0]} divides ${format(upper)}.`;
    const route = lower === upper ? 'Diagonal pair (R = 0)'
      : lower === 2 ? 'Canonical boundary source (p = 2)'
      : `Midpoint ${format(mid)} · radius ${format(radius)}`;
    const depth = upperFactors.find(({ p }) => p === m)?.exponent ?? 0;
    const epsilon = Number(upperCell.defect > 0);
    output.innerHTML = `
      <h3>${format(lower)} + ${format(upper)} = ${format(e)}</h3>
      <p class="lab-muted">${route}. ${outcome}</p>
      <p class="lab-equation">r<sub>E−x</sub> ≡ ${reflected.target.r} − ${reflected.source.r} ≡ ${reflected.r} (mod ${m})</p>
      <p>Selected ${format(x)} reflects to ${format(c)}. In row ${m}, its reflected quotient is
        ${format(reflected.target.q)} − ${format(reflected.source.q)} − ${reflected.borrow} = ${format(reflected.q)}.
        ${reflected.borrow ? 'Borrow one row modulus to make the remainder nonnegative.' : 'This row needs no borrow.'}</p>
      <details open><summary>Upper complement fiber · ${format(upper)}</summary>
        <p>Defect δ = (−r) mod m = ${upperCell.defect}. Reconstruct the upper arm as
          ${m} × (${format(upperCell.q)} + ${epsilon}) − ${upperCell.defect} = ${format(upper)}.</p>
        <p>Second digit split: ${m}² × ${format(upperCell.eQ)} + ${m} × ${upperCell.eR} + ${upperCell.r} = ${format(upper)}.
          ${isPrime(m) ? `Prime exponent ν<sub>${m}</sub> = ${depth}.` : 'Prime-exponent depth is read on prime rows.'}</p>
        <p>Active square-root owners: <strong>${owners.length ? owners.join(', ') : 'none'}</strong>.</p>
      </details>`;
  }

  function renderShear(a) {
    const p = state.shearStart;
    const m = Math.max(state.m, p);
    const x = shearX(a, p, m);
    get('shear-details').innerHTML = `<h3>Ray through (${format(a)}, ${p})</h3>
      <p class="lab-equation">x = ${format(a)} + (m − ${p})</p>
      <p>At modulus ${m}, the ray lands on ${format(x)}. The difference x − m is
        ${format(x)} − ${m} = ${format(a - p)}.</p>
      <p class="lab-muted">A ray marks equal x − m. A zero on the ray is an exact divisibility hit only at cells where the displayed remainder is zero.</p>`;
  }

  function renderLighthouse(a, w) {
    const { head, offset: s, m, x } = state;
    const f = factorial(head);
    const rows = integerRange(2, state.ceiling);
    const locks = rows.filter(d => w % d === 0);
    const extra = rows.filter(d => w % d !== 0 && a % d === 0);
    const minus = a - s;
    const plus = a + s;
    const period = phasePeriod(m, w);
    get('advance-wave').disabled = x + w > MAX_X;
    const comparison = a % m === 0
      ? `The two remainders are (−${s}) mod ${m} and ${s} mod ${m}. ${s < m ? `Here s < m, so the left remainder is m − s = ${m - s}.` : 'The offset spans at least one full row period.'}`
      : `This row sees A mod ${m} = ${a % m}. The two phases are that anchor phase shifted by ±${s}.`;
    get('lighthouse-details').innerHTML = `
      <h3>A = ${format(a)} · W = ${format(w)}</h3>
      <p class="lab-muted">Head primes ${headPrimes.filter(p => p <= head).join(' × ')}. Compared with ${head}! = ${format(f)}.</p>
      <dl class="lab-facts">
        <dt>Rows through ${state.ceiling} that repeat every W</dt><dd>${locks.join(', ')}</dd>
        <dt>Extra zero rows at A</dt><dd>${extra.length ? extra.join(', ') : 'None through this ceiling'}</dd>
        <dt>Active row m = ${m}</dt><dd>W mod m = ${w % m} · A mod m = ${a % m} · ${head}! mod m = ${f % m}</dd>
        <dt>Phase after one primorial wave</dt><dd>r(${format(x)}) = ${x % m} and r(${format(x + w)}) = ${(x + w) % m}. The row repeats after ${period} ${period === 1 ? 'wave' : 'waves'}.</dd>
      </dl>
      <p class="lab-equation">[${format(minus)}, ${format(a)}, ${format(plus)}] mod ${m} = [${minus % m}, ${a % m}, ${plus % m}]</p>
      <p>${comparison}</p>`;
  }

  function render(focus = false) {
    const rows = rowValues();
    if (!rows.includes(state.m)) state.m = rows[0];
    const w = primorial(state.head);
    const a = anchor();
    const c = state.e - state.x;
    const shearMax = Math.min(state.ceiling, a);
    state.shearStart = Math.min(state.shearStart, shearMax);
    get('shear-start').innerHTML = integerRange(2, shearMax).map(p =>
      `<option value="${p}"${p === state.shearStart ? ' selected' : ''}>${p}</option>`).join('');

    renderMatrix(rows, a, w, c);
    renderInspector(a, w);
    renderOMC(c);
    renderShear(a);
    renderLighthouse(a, w);
    if (focus) {
      const current = table.querySelector('.matrix-cell[tabindex="0"]');
      current.focus({ preventScroll: true });
      current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function selectX(x) {
    state.x = x;
    state.start = centeredStart(x);
    updateInputs();
  }

  function updateAnchorLimits() {
    const w = primorial(number('head-prime'));
    const multiple = get('anchor-multiple');
    multiple.max = Math.floor(MAX_ANCHOR / w);
    const offset = get('mirror-offset');
    const validMultiple = clamp(number('anchor-multiple'), 1, Number(multiple.max));
    offset.max = Math.min(w * validMultiple - 2, MAX_X - w * validMultiple);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    state.ceiling = number('grid-ceiling');
    state.e = number('grid-e');
    selectX(number('grid-x'));
    render();
  });

  document.querySelectorAll('#grid-rows, #grid-display, .lab-overlays input').forEach(control =>
    control.addEventListener('change', () => render()));
  document.querySelectorAll('[data-pan]').forEach(button => button.addEventListener('click', () => {
    state.start = clamp(state.start + Number(button.dataset.pan) * PAN, MIN_X, lastStart);
    render();
  }));
  document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => {
    state.e = 60;
    const primePair = button.dataset.preset === 'pair';
    state.m = primePair ? 5 : 7;
    state.ceiling = Math.max(state.ceiling, state.m);
    get('grid-ceiling').value = state.ceiling;
    selectX(primePair ? 23 : 11);
    if (primePair) state.start = centeredStart(30);
    render();
  }));

  table.addEventListener('click', event => {
    const cell = event.target.closest('.matrix-cell');
    if (!cell) return;
    state.x = Number(cell.dataset.x);
    state.m = Number(cell.dataset.m);
    updateInputs();
    render(true);
  });
  table.addEventListener('keydown', event => {
    const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const delta = offsets[event.key];
    const cell = event.target.closest('.matrix-cell');
    if (!delta || !cell) return;
    event.preventDefault();
    const rows = rowValues();
    const x = clamp(Number(cell.dataset.x) + delta[0], state.start, state.start + COLUMNS - 1);
    const rowIndex = clamp(rows.indexOf(Number(cell.dataset.m)) + delta[1], 0, rows.length - 1);
    table.querySelector(`[data-x="${x}"][data-m="${rows[rowIndex]}"]`).click();
  });

  get('shear-start').addEventListener('change', event => {
    state.shearStart = Number(event.target.value);
    render();
  });
  goComplement.addEventListener('click', () => {
    selectX(state.e - state.x);
    render();
  });
  get('head-prime').addEventListener('change', () => {
    updateAnchorLimits();
    for (const id of ['anchor-multiple', 'mirror-offset']) {
      const input = get(id);
      if (Number(input.value) > Number(input.max)) input.value = input.max;
    }
    updateAnchorLimits();
  });
  get('anchor-multiple').addEventListener('input', updateAnchorLimits);
  anchorForm.addEventListener('submit', event => {
    event.preventDefault();
    state.head = number('head-prime');
    state.multiple = number('anchor-multiple');
    state.offset = number('mirror-offset');
    state.start = centeredStart(anchor());
    render();
  });
  get('go-anchor').addEventListener('click', () => {
    selectX(anchor());
    render();
  });
  get('advance-wave').addEventListener('click', () => {
    selectX(state.x + primorial(state.head));
    render();
  });
  get('use-anchor-target').addEventListener('click', () => {
    const a = anchor();
    state.e = 2 * a;
    selectX(a - state.offset);
    if (state.offset <= PAN) state.start = centeredStart(a);
    render();
  });

  updateAnchorLimits();
  render();
}

if (globalThis.document?.getElementById('signature-matrix')) mount();
