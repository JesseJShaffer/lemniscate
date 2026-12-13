/* ============================================================================
   Modular Coordinate Grid Explorer — ExactFlickerTheorem
   Exact integer arithmetic for #010 GridCoord A, #013 WaveShearQuotientWitness,
   Modular Signature (Q, r) mod d Display & Q / r / Both Pattern Filters,
   Vertical Factorial/Primorial Lighthouses, Diagonal Prime Shears,
   Disjoint LPF Pvens (q > 2), Staggered Species Births (p^2, pq, p^3, q^2),
   Anchored Wave-0 Bisection, Legendre Shell Reflection, and OMC Goldbach Mirror.
   ============================================================================ */
(() => {
  const $ = id => document.getElementById(id);

  const PRIMES = [];
  (() => {
    const lim = 2000;
    const comp = new Uint8Array(lim + 1);
    for (let i = 2; i <= lim; i++) {
      if (!comp[i]) {
        PRIMES.push(i);
        for (let j = i * i; j <= lim; j += i) comp[j] = 1;
      }
    }
  })();

  const OWNER_COLORS = {
    2: '#465e85',
    3: '#7c6aa8',
    5: '#f5b942',
    7: '#38e8ff',
    11: '#ff5e8a',
    13: '#a78bfa',
    17: '#fb923c',
    19: '#2dd4bf',
    23: '#f472b6',
    29: '#60a5fa',
    31: '#facc15',
  };
  function ownerColor(q) {
    if (OWNER_COLORS[q]) return OWNER_COLORS[q];
    const h = (q * 137) % 360;
    return `hsl(${h}, 76%, 62%)`;
  }
  function residueColor(r, d) {
    if (r === 0) return '#f5b942';
    const h = Math.round(((r / Math.max(1, d)) * 280 + 185) % 360);
    return `hsl(${h}, 82%, 64%)`;
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = a % b; a = b; b = t; }
    return a;
  }

  function factorize(n) {
    if (n === 0) return { kind: 'zero', lpf: 0, gpf: 0, cof: 0, factors: [], species: 'ZERO', prime: false };
    if (n === 1) return { kind: 'unit', lpf: 1, gpf: 1, cof: 1, factors: [], species: 'UNIT', prime: false };
    let x = n;
    const factors = [];
    for (let i = 0; i < PRIMES.length; i++) {
      const p = PRIMES[i];
      if (p * p > x) break;
      if (x % p === 0) {
        let e = 0;
        while (x % p === 0) { x = Math.floor(x / p); e++; }
        factors.push([p, e]);
      }
    }
    if (x > 1) {
      let d = 2003;
      while (d * d <= x) {
        if (x % d === 0) {
          let e = 0;
          while (x % d === 0) { x = Math.floor(x / d); e++; }
          factors.push([d, e]);
        }
        d += 2;
      }
      if (x > 1) factors.push([x, 1]);
    }
    const totalOmega = factors.reduce((s, [, e]) => s + e, 0);
    const lpf = factors[0][0];
    const gpf = factors[factors.length - 1][0];
    const prime = totalOmega === 1;
    let species = 'PA (Prime)';
    if (!prime) {
      if (factors.length === 1 && factors[0][1] === 2) species = 'SQ-A (p²)';
      else if (factors.length === 1 && factors[0][1] === 3) species = 'C-A (p³)';
      else if (factors.length === 1) species = `POW-${factors[0][1]} (p^${factors[0][1]})`;
      else if (totalOmega === 2) species = 'P-2 (p·q)';
      else if (totalOmega === 3 && factors.length === 3) species = 'P-3 (p·q·r)';
      else if (totalOmega === 3) species = 'SQ-MIX (p²·q)';
      else species = `Ω=${totalOmega} (ω=${factors.length})`;
    }
    return { kind: prime ? 'prime' : 'comp', lpf, gpf, cof: Math.floor(n / lpf), factors, species, prime };
  }

  function nextPrimeAfter(p) {
    for (const q of PRIMES) if (q > p) return q;
    return p + 2;
  }

  function anchorType(A) {
    const f = factorize(A);
    const primorials = { 2: '2# = P₁#', 6: '3# = P₂# = 3!', 30: '5# = P₃#', 210: '7# = P₄#' };
    const factorials = { 6: '3! = 3#', 24: '4!', 120: '5!', 720: '6!' };
    const korials = { 12: '4!/2! (4-Rail)', 42: '7!/5!', 60: '5!/2! (K-orial)', 84: '2·42', 168: '8!/5!' };
    const label = primorials[A] || factorials[A] || korials[A] || `Custom A = ${A}`;
    let phi = A;
    for (const [p] of f.factors) phi = Math.floor(phi / p) * (p - 1);
    const headPrimes = f.factors.map(([p]) => p);
    const facStr = f.factors.map(([p, e]) => e === 1 ? `${p}` : `${p}^${e}`).join('·');
    return { label, phi, headPrimes, facStr, hasPowers: f.factors.some(([, e]) => e >= 2) };
  }

  // Parse a flexible integer pattern like "0", "1,5,7,11", "5..12", "0, 3..5"
  function parseIntPattern(spec) {
    const parts = String(spec || '').split(/[\s,;]+/).filter(Boolean);
    const exact = new Set();
    const ranges = [];
    for (const part of parts) {
      const m = part.match(/^(\d+)\.\.(\d+)$/);
      if (m) {
        const a = Number(m[1]), b = Number(m[2]);
        ranges.push([Math.min(a, b), Math.max(a, b)]);
      } else if (/^\d+$/.test(part)) {
        exact.add(Number(part));
      }
    }
    return v => {
      if (exact.has(v)) return true;
      for (const [a, b] of ranges) if (v >= a && v <= b) return true;
      return false;
    };
  }

  const state = {
    A: 24,
    tStart: 0,
    tRows: 12,
    tracedPrime: 5,
    showLighthouse: true,
    unitOnly: false,
    showShearRays: true,
    mode: 'lpf', // 'lpf' | 'raw'
    showSpeciesBirth: true,
    showBisection: true,
    showChiral: false,
    overlay: 'none', // 'none' | 'legendre' | 'goldbach'
    legN: 12,
    gbE: 120,
    // NEW: Modular Signature (Q, r) display & filter state
    cellDisplay: 'n', // 'n' | 'qr' | 'q' | 'r'
    sigD: 7,
    syncDToP: false,
    qrFilter: 'off', // 'off' | 'q' | 'r' | 'both'
    qRule: 'ge_d', // 'list' | 'ge_d' | 'prime' | 'odd' | 'even'
    qVal: '5..15',
    rRule: 'zero', // 'list' | 'zero' | 'coprime' | 'nonzero'
    rVal: '0',
    hoveredX: null,
    selectedX: 35,
  };

  const PRESETS = [
    {
      id: 'fac24',
      label: 'A=24 (4!) · Lighthouse & 5/7 Shears',
      gold: true,
      patch: { A: 24, tStart: 0, tRows: 12, tracedPrime: 5, showLighthouse: true, unitOnly: false, showShearRays: true, mode: 'lpf', showSpeciesBirth: true, showBisection: true, showChiral: false, overlay: 'none', cellDisplay: 'n', sigD: 5, qrFilter: 'off', selectedX: 35 }
    },
    {
      id: 'qr_mod7',
      label: '(Q,r) mod 7 · Diagonal Quotients',
      gold: true,
      patch: { A: 24, tStart: 0, tRows: 10, tracedPrime: 7, showLighthouse: true, unitOnly: false, showShearRays: true, mode: 'lpf', showSpeciesBirth: true, showBisection: true, showChiral: false, overlay: 'none', cellDisplay: 'qr', sigD: 7, syncDToP: true, qrFilter: 'r', rRule: 'zero', rVal: '0', selectedX: 49 }
    },
    {
      id: 'qr_sqonset',
      label: '(Q,r) mod 5 · Both: Q≥5 & r=0',
      gold: true,
      patch: { A: 24, tStart: 0, tRows: 10, tracedPrime: 5, showLighthouse: true, unitOnly: false, showShearRays: true, mode: 'lpf', showSpeciesBirth: true, showBisection: true, showChiral: false, overlay: 'none', cellDisplay: 'qr', sigD: 5, syncDToP: true, qrFilter: 'both', qRule: 'ge_d', qVal: '5..40', rRule: 'zero', rVal: '0', selectedX: 25 }
    },
    {
      id: 'qr_mod12',
      label: '(Q,r) mod 12 · Four-Rail r∈{1,5,7,11}',
      patch: { A: 30, tStart: 0, tRows: 10, tracedPrime: 0, showLighthouse: false, unitOnly: false, showShearRays: false, mode: 'lpf', showSpeciesBirth: false, showBisection: true, showChiral: false, overlay: 'none', cellDisplay: 'r', sigD: 12, syncDToP: false, qrFilter: 'r', rRule: 'list', rVal: '1,5,7,11', selectedX: 37 }
    },
    {
      id: 'qr_qprime',
      label: '(Q,r) mod 7 · Prime Cofactors (Q prime & r=0)',
      patch: { A: 24, tStart: 0, tRows: 12, tracedPrime: 7, showLighthouse: true, unitOnly: false, showShearRays: true, mode: 'lpf', showSpeciesBirth: true, showBisection: true, showChiral: false, overlay: 'none', cellDisplay: 'qr', sigD: 7, syncDToP: true, qrFilter: 'both', qRule: 'prime', rRule: 'zero', rVal: '0', selectedX: 77 }
    },
    {
      id: 'dead30',
      label: 'First Dead 30-Wave (t=360)',
      patch: { A: 30, tStart: 357, tRows: 7, tracedPrime: 7, showLighthouse: true, unitOnly: true, showShearRays: false, mode: 'lpf', showSpeciesBirth: false, showBisection: false, showChiral: false, overlay: 'none', cellDisplay: 'n', sigD: 7, qrFilter: 'off', selectedX: 10801 }
    },
    {
      id: 'leg12',
      label: 'Legendre Shell (12²..13²)',
      patch: { A: 24, tStart: 5, tRows: 5, tracedPrime: 7, showLighthouse: true, unitOnly: false, showShearRays: false, mode: 'lpf', showSpeciesBirth: false, showBisection: false, showChiral: false, overlay: 'legendre', legN: 12, cellDisplay: 'n', sigD: 7, qrFilter: 'off', selectedX: 156 }
    },
    {
      id: 'gb120',
      label: 'Goldbach OMC Mirror (E=120)',
      patch: { A: 24, tStart: 0, tRows: 6, tracedPrime: 5, showLighthouse: true, unitOnly: false, showShearRays: false, mode: 'lpf', showSpeciesBirth: false, showBisection: true, showChiral: false, overlay: 'goldbach', gbE: 120, cellDisplay: 'n', sigD: 5, qrFilter: 'off', selectedX: 53 }
    },
  ];

  let layout = { cols: [], cellW: 40, cellH: 40, padL: 62, padT: 42, padR: 20, padB: 18 };

  function makeQRMatcher() {
    if (state.qrFilter === 'off') return null;
    const d = state.sigD;
    const qPat = parseIntPattern(state.qVal);
    const rPat = parseIntPattern(state.rVal);

    const checkQ = Q => {
      if (state.qRule === 'ge_d') return Q >= d;
      if (state.qRule === 'prime') return factorize(Q).prime;
      if (state.qRule === 'odd') return Q % 2 === 1;
      if (state.qRule === 'even') return Q % 2 === 0;
      return qPat(Q);
    };
    const checkR = r => {
      if (state.rRule === 'zero') return r === 0;
      if (state.rRule === 'coprime') return gcd(r, d) === 1;
      if (state.rRule === 'nonzero') return r !== 0;
      return rPat(r);
    };

    return n => {
      const Q = Math.floor(n / d);
      const r = n % d;
      if (state.qrFilter === 'q') return checkQ(Q);
      if (state.qrFilter === 'r') return checkR(r);
      return checkQ(Q) && checkR(r);
    };
  }

  function syncControlsFromState() {
    $('geA').value = state.A;
    $('geTStart').value = state.tStart;
    $('geTRows').value = state.tRows;
    $('geLighthouse').checked = state.showLighthouse;
    $('geUnitOnly').checked = state.unitOnly;
    $('geShearRays').checked = state.showShearRays;
    $('geMode').value = state.mode;
    $('geBirth').checked = state.showSpeciesBirth;
    $('geBisection').checked = state.showBisection;
    $('geChiral').checked = state.showChiral;
    $('geOverlay').value = state.overlay;
    $('geLegN').value = state.legN;
    $('geGbE').value = state.gbE;
    $('geLegWrap').style.display = state.overlay === 'legendre' ? 'grid' : 'none';
    $('geGbWrap').style.display = state.overlay === 'goldbach' ? 'grid' : 'none';

    // (Q, r) controls
    $('geSigD').value = state.sigD;
    $('geSyncD').checked = state.syncDToP;
    $('geQRule').value = state.qRule;
    $('geQVal').value = state.qVal;
    $('geRRule').value = state.rRule;
    $('geRVal').value = state.rVal;

    document.querySelectorAll('#geDispBtns .ge-seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.disp === state.cellDisplay)
    );
    document.querySelectorAll('#geFilterBtns .ge-seg-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.filt === state.qrFilter)
    );

    const showQ = state.qrFilter === 'q' || state.qrFilter === 'both';
    const showR = state.qrFilter === 'r' || state.qrFilter === 'both';
    $('geQRuleWrap').style.display = showQ ? 'grid' : 'none';
    $('geQValWrap').style.display = (showQ && state.qRule === 'list') ? 'grid' : 'none';
    $('geRRuleWrap').style.display = showR ? 'grid' : 'none';
    $('geRValWrap').style.display = (showR && state.rRule === 'list') ? 'grid' : 'none';
  }

  function renderPrimeBar() {
    const bar = $('gePrimeBar');
    const primeChoices = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
    let html = `<span class="ge-prime-bar-label">Trace Source Prime p:</span>`;
    html += `<button type="button" class="ge-p-pill ${state.tracedPrime === 0 ? 'active' : ''}" data-p="0">None</button>`;
    for (const p of primeChoices) {
      const isHead = state.A % p === 0;
      const cls = `ge-p-pill ${isHead ? 'head-p' : ''} ${state.tracedPrime === p ? 'active' : ''}`;
      html += `<button type="button" class="${cls}" data-p="${p}" title="${isHead ? 'Divides anchor A (vertical Lighthouse beam!)' : 'Coprime to A (diagonal shear ray!)'}">${p}${isHead ? '∣A' : ''}</button>`;
    }
    bar.innerHTML = html;
    bar.querySelectorAll('.ge-p-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tracedPrime = Number(btn.dataset.p);
        if (state.syncDToP && state.tracedPrime >= 2) {
          state.sigD = state.tracedPrime;
          $('geSigD').value = state.sigD;
        }
        renderAll();
      });
    });
  }

  function drawGrid() {
    const canvas = $('geCanvas');
    const ctx = canvas.getContext('2d');
    const A = state.A;
    const t0 = state.tStart;
    const rows = state.tRows;
    const d = state.sigD;
    const cols = [];
    for (let r = 0; r < A; r++) {
      if (!state.unitOnly || gcd(r, A) === 1) cols.push(r);
    }

    const isSigView = state.cellDisplay !== 'n';
    const cellW = isSigView
      ? (cols.length <= 24 ? 46 : cols.length <= 48 ? 38 : 32)
      : (cols.length <= 24 ? 38 : cols.length <= 48 ? 30 : 24);
    const cellH = isSigView ? (rows <= 12 ? 42 : 36) : (rows <= 12 ? 36 : 30);
    const padL = 62, padT = 42, padR = 20, padB = 18;
    const W = padL + cols.length * cellW + padR;
    const H = padT + rows * cellH + padB;
    layout = { cols, cellW, cellH, padL, padT, padR, padB, W, H };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#050912';
    ctx.fillRect(0, 0, W, H);

    const colIndexOf = new Map();
    cols.forEach((r, ci) => colIndexOf.set(r, ci));

    const legLo = state.legN * state.legN;
    const legHi = (state.legN + 1) * (state.legN + 1);
    const legT = state.legN * (state.legN + 1);
    const legU = state.legN * (state.legN + 2);
    const gbE = state.gbE;
    const qrMatcher = makeQRMatcher();

    // 1. Vertical Lighthouse shafts (d | A) & Chiral column tinting
    for (let ci = 0; ci < cols.length; ci++) {
      const r = cols[ci];
      const x0 = padL + ci * cellW;
      const g = gcd(r, A);
      if (state.showLighthouse && g > 1) {
        const isZeroCol = r === 0;
        const grad = ctx.createLinearGradient(0, padT, 0, padT + rows * cellH);
        grad.addColorStop(0, isZeroCol ? 'rgba(245, 185, 66, 0.24)' : 'rgba(245, 185, 66, 0.10)');
        grad.addColorStop(1, isZeroCol ? 'rgba(245, 185, 66, 0.08)' : 'rgba(245, 185, 66, 0.03)');
        ctx.fillStyle = grad;
        ctx.fillRect(x0, padT, cellW, rows * cellH);
      } else if (state.showChiral && g === 1 && A % 4 === 0) {
        ctx.fillStyle = (r % 4 === 1) ? 'rgba(56, 232, 255, 0.06)' : 'rgba(245, 185, 66, 0.06)';
        ctx.fillRect(x0, padT, cellW, rows * cellH);
      }
    }

    // 2. Column & Row headers
    ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let ci = 0; ci < cols.length; ci++) {
      const r = cols[ci];
      const cx = padL + ci * cellW + cellW / 2;
      const isUnit = gcd(r, A) === 1;
      ctx.fillStyle = isUnit ? '#38e8ff' : (r === 0 ? '#f5b942' : '#5e769e');
      ctx.fillText(String(r), cx, 16);
      if (isUnit) {
        ctx.fillStyle = (A % 4 === 0 && state.showChiral) ? (r % 4 === 1 ? '#38e8ff' : '#f5b942') : 'rgba(56,232,255,0.45)';
        ctx.fillRect(padL + ci * cellW + 4, 28, cellW - 8, 2);
      } else if (state.showLighthouse) {
        ctx.fillStyle = 'rgba(245,185,66,0.45)';
        ctx.fillRect(padL + ci * cellW + 7, 28, cellW - 14, 2);
      }
    }
    ctx.textAlign = 'right';
    for (let ri = 0; ri < rows; ri++) {
      const t = t0 + ri;
      const cy = padT + ri * cellH + cellH / 2;
      ctx.fillStyle = t === 0 ? '#f5b942' : '#7a93bd';
      ctx.fillText(`t=${t}`, padL - 10, cy);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6680ad';
    ctx.fillText('r→', 8, 16);

    const pTrace = state.tracedPrime;
    const qNext = pTrace >= 2 ? nextPrimeAfter(pTrace) : 0;
    const rayPts = [];
    const ownerCounts = new Map();
    let visPrimes = 0, visComps = 0, totalCells = 0, qrMatches = 0, deadRows = [];

    // 3. Draw individual grid cells
    for (let ri = 0; ri < rows; ri++) {
      const t = t0 + ri;
      const y0 = padT + ri * cellH;
      for (let ci = 0; ci < cols.length; ci++) {
        const rSlot = cols[ci];
        const x0 = padL + ci * cellW;
        const n = A * t + rSlot;
        const Q = Math.floor(n / d);
        const rem = n % d;
        const f = factorize(n);
        totalCells++;

        if (f.prime) visPrimes++;
        else if (f.kind === 'comp') {
          visComps++;
          ownerCounts.set(f.lpf, (ownerCounts.get(f.lpf) || 0) + 1);
        }

        const isDivByTraced = pTrace >= 2 && n > 0 && n % pTrace === 0;
        if (isDivByTraced) rayPts.push({ n, cx: x0 + cellW / 2, cy: y0 + cellH / 2, lpf: f.lpf, prime: f.prime });

        const qrMatched = qrMatcher ? qrMatcher(n) : true;
        if (qrMatcher && qrMatched) qrMatches++;

        // Base colors
        let bg = '#0b1324';
        let border = '#172540';
        let textCol = '#90a6cc';
        let subCol = '#6680ad';

        if (state.cellDisplay === 'q' && (!qrMatcher || qrMatched)) {
          bg = (Q % 2 === 0) ? 'rgba(56, 232, 255, 0.10)' : 'rgba(167, 139, 250, 0.11)';
          border = f.prime ? '#34d399' : (Q % 2 === 0 ? 'rgba(56,232,255,0.45)' : 'rgba(167,139,250,0.45)');
          textCol = (Q % 2 === 0) ? '#9df3ff' : '#d7c6ff';
        } else if (state.cellDisplay === 'r' && (!qrMatcher || qrMatched)) {
          const rc = residueColor(rem, d);
          bg = rem === 0 ? 'rgba(245, 185, 66, 0.18)' : 'rgba(15, 25, 46, 0.90)';
          border = rc;
          textCol = rc;
        } else if (f.kind === 'zero' || f.kind === 'unit') {
          bg = '#11182b';
          border = '#233454';
          textCol = '#6680ad';
        } else if (f.prime) {
          bg = 'rgba(52, 211, 153, 0.22)';
          border = '#34d399';
          textCol = '#eafff6';
        } else {
          if (state.mode === 'lpf') {
            const c = ownerColor(f.lpf);
            const isHeadOwn = A % f.lpf === 0;
            bg = isHeadOwn ? 'rgba(20, 31, 54, 0.72)' : 'rgba(18, 29, 52, 0.92)';
            border = isHeadOwn ? '#243757' : c;
            textCol = isHeadOwn ? '#7891ba' : '#dcebff';
          } else {
            if (isDivByTraced && n > pTrace) {
              bg = 'rgba(56, 232, 255, 0.20)';
              border = '#38e8ff';
              textCol = '#ffffff';
            } else {
              bg = '#0c1528';
              border = '#1b2c4c';
              textCol = '#62789e';
            }
          }
        }

        // Apply (Q, r) filter dimming / glowing highlight
        let overlayRing = null;
        if (qrMatcher) {
          if (qrMatched) {
            overlayRing = state.qrFilter === 'both' ? '#f5b942' : (state.qrFilter === 'q' ? '#a78bfa' : '#38e8ff');
            if (!f.prime && state.cellDisplay !== 'r') {
              bg = state.qrFilter === 'both'
                ? 'rgba(245, 185, 66, 0.20)'
                : (state.qrFilter === 'q' ? 'rgba(167, 139, 250, 0.18)' : 'rgba(56, 232, 255, 0.18)');
            }
            textCol = '#ffffff';
            subCol = '#b9d4f7';
          } else {
            bg = 'rgba(6, 10, 19, 0.92)';
            border = '#101a2e';
            textCol = '#2a3a57';
            subCol = '#1e2c44';
          }
        }

        // Overlay highlights (Legendre or Goldbach)
        if (state.overlay === 'legendre') {
          if (n > legLo && n < legHi) {
            overlayRing = (n === legT) ? '#f5b942' : (n === legU ? '#ff5e8a' : 'rgba(56, 232, 255, 0.55)');
          } else {
            bg = 'rgba(6, 10, 19, 0.88)';
            textCol = '#2d3f60';
            subCol = '#202e47';
          }
        } else if (state.overlay === 'goldbach') {
          if (n >= 2 && n <= gbE - 2) {
            const partner = gbE - n;
            const pf = factorize(partner);
            if (f.prime && pf.prime) {
              bg = 'rgba(52, 211, 153, 0.38)';
              border = '#34d399';
              overlayRing = '#34d399';
              textCol = '#ffffff';
            }
          } else {
            bg = 'rgba(6, 10, 19, 0.88)';
            textCol = '#2d3f60';
            subCol = '#202e47';
          }
        }

        const pad = 2;
        ctx.fillStyle = bg;
        ctx.fillRect(x0 + pad, y0 + pad, cellW - pad * 2, cellH - pad * 2);

        if (f.kind === 'comp' && state.mode === 'lpf' && (!qrMatcher || qrMatched)) {
          ctx.fillStyle = ownerColor(f.lpf);
          ctx.fillRect(x0 + pad, y0 + pad, cellW - pad * 2, 3);
        }

        ctx.strokeStyle = overlayRing || border;
        ctx.lineWidth = overlayRing ? 1.8 : 1;
        ctx.strokeRect(x0 + pad + 0.5, y0 + pad + 0.5, cellW - pad * 2 - 1, cellH - pad * 2 - 1);

        if (n === state.selectedX || n === state.hoveredX) {
          ctx.strokeStyle = n === state.selectedX ? '#ffffff' : '#38e8ff';
          ctx.lineWidth = 2.2;
          ctx.strokeRect(x0 + 1, y0 + 1, cellW - 2, cellH - 2);
        }

        // Cell typography: n mode vs Modular Signature (Q, r) / Q / r modes
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (state.cellDisplay === 'n') {
          ctx.fillStyle = textCol;
          const label = String(n);
          ctx.font = label.length >= 5
            ? '600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace'
            : label.length === 4
            ? '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace'
            : '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillText(label, x0 + cellW / 2, y0 + cellH / 2 + 1);
        } else {
          // Top subtle integer n
          ctx.fillStyle = subCol;
          ctx.font = '600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillText(String(n), x0 + cellW / 2, y0 + 12);

          // Main modular signature line
          let sigText = '';
          if (state.cellDisplay === 'qr') sigText = `${Q},${rem}`;
          else if (state.cellDisplay === 'q') sigText = `Q${Q}`;
          else sigText = `r${rem}`;
          ctx.fillStyle = textCol;
          ctx.font = sigText.length >= 6
            ? '700 8.5px ui-monospace, SFMono-Regular, Menlo, monospace'
            : '700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillText(sigText, x0 + cellW / 2, y0 + cellH - 12);
        }

        // Staggered Species Birth Markers (p^2, p*q, p^3, q^2)
        if (state.showSpeciesBirth && pTrace >= 2 && (!qrMatcher || qrMatched)) {
          let tag = null, tagCol = null;
          if (n === pTrace * pTrace) { tag = 'p²'; tagCol = '#f5b942'; }
          else if (n === pTrace * qNext) { tag = 'pq'; tagCol = '#38e8ff'; }
          else if (n === pTrace * pTrace * pTrace) { tag = 'p³'; tagCol = '#a78bfa'; }
          else if (n === qNext * qNext) { tag = 'q²'; tagCol = '#ff5e8a'; }
          if (tag) {
            ctx.strokeStyle = tagCol;
            ctx.lineWidth = 2.2;
            ctx.strokeRect(x0 + 1.5, y0 + 1.5, cellW - 3, cellH - 3);
            ctx.fillStyle = tagCol;
            ctx.fillRect(x0 + cellW - 15, y0 + 2, 13, 10);
            ctx.fillStyle = '#060a13';
            ctx.font = '700 8px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.fillText(tag, x0 + cellW - 8.5, y0 + 7.5);
          }
        }
      }

      if (t >= 1) {
        let actualRowPrimes = 0;
        for (let r = 0; r < A; r++) if (factorize(A * t + r).prime) actualRowPrimes++;
        if (actualRowPrimes === 0) {
          deadRows.push(t);
          ctx.strokeStyle = '#ff5e8a';
          ctx.lineWidth = 2;
          ctx.strokeRect(padL - 1, y0 + 1, cols.length * cellW + 2, cellH - 2);
        }
      }
    }

    // 4. Wave-0 Frozen Anchor / Wave-Tail Bisection Line
    if (state.showBisection && t0 === 0 && rows > 1) {
      const yBis = padT + cellH;
      ctx.save();
      ctx.strokeStyle = '#f5b942';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(padL - 4, yBis);
      ctx.lineTo(padL + cols.length * cellW + 4, yBis);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#f5b942';
      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('WAVE 0 FROZEN ANCHOR  ▲  |  ▼  SYMBOLIC WAVE TAILS (t ≥ 1)', padL + cols.length * cellW, yBis - 5);
      ctx.restore();
    }

    // 5. Diagonal Shear Rays for traced prime p
    if (state.showShearRays && pTrace >= 2 && rayPts.length >= 2) {
      ctx.save();
      const isHead = A % pTrace === 0;
      ctx.strokeStyle = isHead ? 'rgba(245, 185, 66, 0.72)' : 'rgba(56, 232, 255, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash(state.mode === 'raw' ? [5, 4] : []);
      for (let i = 0; i + 1 < rayPts.length; i++) {
        const a = rayPts[i], b = rayPts[i + 1];
        const dx = Math.abs(b.cx - a.cx);
        const dy = Math.abs(b.cy - a.cy);
        if (dx <= cellW * Math.max(4, pTrace + 1) && dy <= cellH * 2.5) {
          ctx.beginPath();
          ctx.moveTo(a.cx, a.cy);
          ctx.lineTo(b.cx, b.cy);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      for (const pt of rayPts) {
        const isOwned = !pt.prime && pt.lpf === pTrace;
        ctx.beginPath();
        ctx.arc(pt.cx, pt.cy, isOwned ? 4.2 : 2.8, 0, Math.PI * 2);
        ctx.fillStyle = pt.prime ? '#34d399' : (isOwned ? '#f5b942' : 'rgba(56,232,255,0.55)');
        ctx.fill();
        ctx.strokeStyle = '#050912';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Live Reflection / Mirror Arc
    const focusX = state.hoveredX ?? state.selectedX;
    if (focusX !== null && (state.overlay === 'legendre' || state.overlay === 'goldbach')) {
      let partner = null;
      let arcCol = '#38e8ff';
      if (state.overlay === 'legendre' && focusX > legLo && focusX < legHi && focusX !== legT && focusX !== legU) {
        partner = 2 * legT - focusX;
        arcCol = '#f5b942';
      } else if (state.overlay === 'goldbach' && focusX >= 2 && focusX <= gbE - 2) {
        partner = gbE - focusX;
        arcCol = (factorize(focusX).prime && factorize(partner).prime) ? '#34d399' : '#38e8ff';
      }
      if (partner !== null && partner >= 0) {
        const getCenter = val => {
          const t = Math.floor(val / A), r = val % A;
          const ri = t - t0;
          const ci = colIndexOf.get(r);
          if (ri < 0 || ri >= rows || ci === undefined) return null;
          return { cx: padL + ci * cellW + cellW / 2, cy: padT + ri * cellH + cellH / 2 };
        };
        const p1 = getCenter(focusX), p2 = getCenter(partner);
        if (p1 && p2) {
          ctx.save();
          ctx.strokeStyle = arcCol;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(p1.cx, p1.cy);
          ctx.quadraticCurveTo((p1.cx + p2.cx) / 2, (p1.cy + p2.cy) / 2 - 22, p2.cx, p2.cy);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Header & (Q, r) match counter
    const aInfo = anchorType(A);
    const minN = A * t0, maxN = A * (t0 + rows) - 1;
    $('geStageHead').innerHTML = `
      <span>Anchor <strong>A = ${A}</strong> (${aInfo.label} = ${aInfo.facStr}) · φ(A) = ${aInfo.phi} · Signature mod <strong>d = ${d}</strong></span>
      <span>Window <strong>[${minN.toLocaleString()}, ${maxN.toLocaleString()}]</strong> · ${visPrimes} primes · ${visComps} composites${deadRows.length ? ' · <strong style="color:var(--coral)">DEAD WAVE t=' + deadRows.join(',') + '</strong>' : ''}</span>`;

    if (qrMatcher) {
      const fLabel = state.qrFilter === 'both' ? 'Q & r' : state.qrFilter.toUpperCase();
      $('geQRMatchPill').textContent = `Filter (${fLabel} mod ${d}): ${qrMatches} / ${totalCells} cells match`;
    } else {
      $('geQRMatchPill').textContent = `Showing all ${totalCells} cells · n = ${d}·Q + r`;
    }

    renderOwnerBars(ownerCounts, visComps);
    renderOverlayLedger();
  }

  function renderOwnerBars(ownerCounts, totalComps) {
    const sorted = [...ownerCounts.entries()].sort((a, b) => a[0] - b[0]);
    const sumOwners = sorted.reduce((s, [, c]) => s + c, 0);
    const top = sorted.slice(0, 10);
    let html = '';
    for (const [q, cnt] of top) {
      const pct = totalComps ? (100 * cnt / totalComps).toFixed(1) : '0.0';
      const col = ownerColor(q);
      html += `
        <div class="ge-owner-row">
          <span style="color:${col}">LPF ${q}</span>
          <div class="ge-bar-track"><div class="ge-bar-fill" style="width:${pct}%;background:${col}"></div></div>
          <span style="text-align:right;color:var(--text-primary)">${cnt}</span>
        </div>`;
    }
    if (sorted.length > 10) {
      const rest = sorted.slice(10).reduce((s, [, c]) => s + c, 0);
      html += `<div class="scope-note">+ ${sorted.length - 10} larger LPF owners (${rest} composites)</div>`;
    }
    $('geOwnerBars').innerHTML = html || '<div class="scope-note">No composites in visible selection.</div>';
    $('geOwnerSum').textContent = `Disjoint sum ∑ |H_q^LPF| = ${sumOwners} = ${totalComps} composites (0 overlap)`;
  }

  function renderInspector() {
    const n = state.hoveredX ?? state.selectedX;
    if (n === null || n < 0) return;
    const A = state.A;
    const d = state.sigD;
    const t = Math.floor(n / A);
    const rSlot = n % A;
    const Q = Math.floor(n / d);
    const rem = n % d;
    const qInfo = factorize(Q);
    const f = factorize(n);
    const gA = gcd(n, A);
    const chi4 = n % 2 === 0 ? '0 (even)' : (n % 4 === 1 ? '+1 (1 mod 4)' : '−1 (3 mod 4)');
    const facStr = f.factors.length
      ? f.factors.map(([p, e]) => e === 1 ? `${p}` : `${p}^${e}`).join(' × ')
      : (n === 0 ? '0' : '1 (unit)');
    const shearStr = `${A}·${t} + ${rSlot} = ${d}·${Q} + ${rem}`;

    $('geInspNum').textContent = n.toLocaleString();
    $('geInspBadges').innerHTML = `
      <span class="pill ${f.prime ? 'emerald' : f.kind === 'comp' ? 'gold' : 'violet'}">${f.species}</span>
      <span class="pill cyan">(Q=${Q}, r=${rem}) mod ${d}</span>
      <span class="pill ${gA === 1 ? 'cyan' : 'gold'}">${gA === 1 ? 'Unit U_A' : 'Lighthouse gcd=' + gA}</span>`;

    let extraRow = '';
    if (state.tracedPrime >= 2) {
      const p = state.tracedPrime, q = nextPrimeAfter(p);
      if (n === p * p) extraRow = `<dt>Species Birth</dt><dd style="color:var(--gold)">p² = ${p}² (SQ-A onset)</dd>`;
      else if (n === p * q) extraRow = `<dt>Species Birth</dt><dd style="color:var(--cyan)">p·q = ${p}·${q} (P-2 shadow)</dd>`;
      else if (n === p * p * p) extraRow = `<dt>Species Birth</dt><dd style="color:var(--violet)">p³ = ${p}³ (C-A cubic)</dd>`;
      else if (n === q * q) extraRow = `<dt>Species Birth</dt><dd style="color:var(--coral)">q² = ${q}² (next square)</dd>`;
    }

    $('geInspKV').innerHTML = `
      <dt>#010 GridCoord</dt><dd>(t=${t}, r=${rSlot}) mod ${A}</dd>
      <dt>(Q, r) Signature</dt><dd style="color:var(--gold)">Q=${Q} (${qInfo.prime ? 'prime' : qInfo.species}), r=${rem} mod ${d}</dd>
      <dt>#013 Wave–Shear</dt><dd>${shearStr}</dd>
      <dt>Factorization</dt><dd>${facStr}</dd>
      <dt>LPF / Cofactor</dt><dd>${f.kind === 'comp' ? `q=${f.lpf}, u=${f.cof}` : (f.prime ? `self (${n})` : '—')}</dd>
      <dt>GPF · Mod-12</dt><dd>${f.gpf || '—'} · ${n % 12} mod 12 · χ₄=${chi4}</dd>
      ${extraRow}`;
  }

  function renderOverlayLedger() {
    const box = $('geOverlayCard');
    if (state.overlay === 'none') {
      const d = state.sigD;
      const p = state.tracedPrime;
      if (state.cellDisplay !== 'n' || state.qrFilter !== 'off') {
        const gAD = gcd(state.A, d);
        const stepR = state.A % d;
        const stepQ = Math.floor(state.A / d);
        $('geOverlayTitle').textContent = `Modular Signature Transport (mod d = ${d})`;
        $('geOverlayBody').textContent =
          `Exact #013 coordinate map: n = ${state.A}·t + r_slot = ${d}·Q + r\n` +
          `Advancing 1 wave row (+${state.A}):\n` +
          `• ΔQ = +${stepQ} (plus +1 quotient carry when r + ${stepR} ≥ ${d})\n` +
          `• Δr ≡ +${stepR} (mod ${d}) · period = ${d / gAD} waves\n` +
          `${gAD === d ? '• d ∣ A ⇒ ZERO residue drift (vertical Lighthouse columns!)' : '• d ∤ A ⇒ diagonal phase shear & quotient carry staircases!'}`;
      } else if (p >= 2) {
        const q = nextPrimeAfter(p);
        const minNext = Math.min(p * q, p * p * p);
        $('geOverlayTitle').textContent = `Staggered Birth Ledger (p = ${p})`;
        $('geOverlayBody').textContent =
          `p = ${p}, next prime q = ${q}\n` +
          `• p² = ${p * p}  (first proper LPF-${p} composite / SQ-A)\n` +
          `• p·q = ${p * q} (first mixed P-2; resolved by p-shadow!)\n` +
          `• min(pq, p³) = ${minNext} (1st LPF-${p} after p²)\n` +
          `• q² = ${q * q}  (1st composite escaping bank ≤ ${p})\n` +
          `Anchor A=${state.A}: ${state.A % p === 0 ? 'p ∣ A ⇒ VERTICAL LIGHTHOUSE BEAM' : 'p ∤ A ⇒ DIAGONAL SHEAR RAY'}`;
      } else {
        $('geOverlayTitle').textContent = 'Select a Source Prime, (Q, r) Filter, or Overlay';
        $('geOverlayBody').textContent = 'Switch Cell Display to (Q, r), Q, or r to inspect exact Quotient–Remainder patterns across the grid, or select a prime pill / overlay mode.';
      }
      box.style.display = 'block';
      return;
    }

    if (state.overlay === 'legendre') {
      const N = state.legN;
      const lo = N * N, hi = (N + 1) * (N + 1), T = N * (N + 1), U = N * (N + 2);
      let primes = 0, comps = 0, leftP = 0, rightP = 0;
      for (let x = lo + 1; x < hi; x++) {
        if (factorize(x).prime) {
          primes++;
          if (x < T) leftP++; else if (x > T) rightP++;
        } else comps++;
      }
      $('geOverlayTitle').textContent = `Legendre Shell (${N}², ${N + 1}²)`;
      $('geOverlayBody').textContent =
        `Open Shell: (${lo}, ${hi}) · width = ${2 * N}\n` +
        `Pronic Midpoint T = ${N}·${N + 1} = ${T} (composite)\n` +
        `Top Boundary   U = ${N}·${N + 2} = ${U} (composite)\n` +
        `Oppermann Split: (${lo}, ${T}] has ${leftP} primes · (${T}, ${hi}) has ${rightP} primes\n` +
        `Total Primes = ${primes} · Composites = ${comps}\n` +
        `Hover any arm cell T−r to highlight reflected partner T+r!`;
      return;
    }

    if (state.overlay === 'goldbach') {
      const E = state.gbE;
      const half = Math.floor(E / 2);
      let Wwin = 0, Plow = 0, Pup = 0, Amiss = 0, CC = 0, WE = 0;
      for (let a = 3; a <= half; a += 2) {
        const b = E - a;
        Wwin++;
        const pa = factorize(a).prime, pb = factorize(b).prime;
        if (pa) Plow++;
        if (pb) Pup++;
        if (pa && pb) WE++;
        else if (pa && !pb) Amiss++;
        else if (!pa && !pb) CC++;
      }
      const law1 = Plow === WE + Amiss;
      const law2 = WE === Plow + Pup - Wwin + CC;
      $('geOverlayTitle').textContent = `Goldbach OMC 6-Tuple (E = ${E})`;
      $('geOverlayBody').textContent =
        `Window a ∈ [3, ${half}] odd · E = a + (E − a)\n` +
        `|W_win| = ${Wwin}  |P_low| = ${Plow}  |P_up| = ${Pup}\n` +
        `|A_miss| = ${Amiss}  |CC| = ${CC}  W(E) [PA–PA] = ${WE}\n` +
        `Law 1: |P_low| = W(E) + |A_miss| → ${Plow} = ${WE}+${Amiss} (${law1 ? 'EXACT' : 'ERR'})\n` +
        `Law 2: W(E) = |P_low|+|P_up|−|W_win|+|CC| → ${WE} (${law2 ? 'EXACT' : 'ERR'})\n` +
        `Hover any cell a to trace its Goldbach mirror chord to E − a!`;
    }
  }

  function cellAtPointer(ev) {
    const canvas = $('geCanvas');
    const rect = canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const ci = Math.floor((x - layout.padL) / layout.cellW);
    const ri = Math.floor((y - layout.padT) / layout.cellH);
    if (ci < 0 || ci >= layout.cols.length || ri < 0 || ri >= state.tRows) return null;
    return state.A * (state.tStart + ri) + layout.cols[ci];
  }

  function renderPresets() {
    const wrap = $('gePresets');
    wrap.innerHTML = PRESETS.map(p =>
      `<button type="button" class="ge-preset-btn ${p.gold ? 'gold-preset' : ''}" data-preset="${p.id}">${p.label}</button>`
    ).join('');
    wrap.querySelectorAll('.ge-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = PRESETS.find(x => x.id === btn.dataset.preset);
        if (!p) return;
        Object.assign(state, p.patch);
        state.hoveredX = null;
        wrap.querySelectorAll('.ge-preset-btn').forEach(b => b.classList.toggle('active', b === btn));
        syncControlsFromState();
        renderAll();
      });
    });
  }

  function renderAll() {
    renderPrimeBar();
    drawGrid();
    renderInspector();
  }

  const canvas = $('geCanvas');
  canvas.addEventListener('mousemove', ev => {
    const val = cellAtPointer(ev);
    if (val !== state.hoveredX) {
      state.hoveredX = val;
      drawGrid();
      renderInspector();
    }
  });
  canvas.addEventListener('mouseleave', () => {
    if (state.hoveredX !== null) {
      state.hoveredX = null;
      drawGrid();
      renderInspector();
    }
  });
  canvas.addEventListener('click', ev => {
    const val = cellAtPointer(ev);
    if (val !== null) {
      state.selectedX = val;
      drawGrid();
      renderInspector();
    }
  });

  $('geA').addEventListener('change', () => {
    state.A = Math.max(4, Math.min(210, Math.floor(Number($('geA').value) || 24)));
    $('geA').value = state.A;
    if (state.A >= 120) { state.unitOnly = true; $('geUnitOnly').checked = true; }
    renderAll();
  });
  $('geTStart').addEventListener('change', () => {
    state.tStart = Math.max(0, Math.min(5000, Math.floor(Number($('geTStart').value) || 0)));
    $('geTStart').value = state.tStart;
    renderAll();
  });
  $('geTRows').addEventListener('change', () => {
    state.tRows = Math.max(3, Math.min(24, Math.floor(Number($('geTRows').value) || 12)));
    $('geTRows').value = state.tRows;
    renderAll();
  });
  $('geStepPrev').addEventListener('click', () => {
    state.tStart = Math.max(0, state.tStart - Math.max(1, Math.floor(state.tRows / 2)));
    $('geTStart').value = state.tStart;
    renderAll();
  });
  $('geStepNext').addEventListener('click', () => {
    state.tStart = Math.min(5000, state.tStart + Math.max(1, Math.floor(state.tRows / 2)));
    $('geTStart').value = state.tStart;
    renderAll();
  });

  for (const [id, key] of [
    ['geLighthouse', 'showLighthouse'],
    ['geUnitOnly', 'unitOnly'],
    ['geShearRays', 'showShearRays'],
    ['geBirth', 'showSpeciesBirth'],
    ['geBisection', 'showBisection'],
    ['geChiral', 'showChiral'],
  ]) {
    $(id).addEventListener('change', () => {
      state[key] = $(id).checked;
      renderAll();
    });
  }
  $('geMode').addEventListener('change', () => { state.mode = $('geMode').value; renderAll(); });
  $('geOverlay').addEventListener('change', () => {
    state.overlay = $('geOverlay').value;
    syncControlsFromState();
    renderAll();
  });
  $('geLegN').addEventListener('change', () => {
    state.legN = Math.max(3, Math.min(80, Math.floor(Number($('geLegN').value) || 12)));
    $('geLegN').value = state.legN;
    state.tStart = Math.max(0, Math.floor((state.legN * state.legN) / state.A) - 1);
    $('geTStart').value = state.tStart;
    renderAll();
  });
  $('geGbE').addEventListener('change', () => {
    let e = Math.max(10, Math.min(600, Math.floor(Number($('geGbE').value) || 120)));
    if (e % 2 !== 0) e++;
    state.gbE = e;
    $('geGbE').value = e;
    state.tStart = 0;
    state.tRows = Math.min(20, Math.max(4, Math.ceil((e + 1) / state.A)));
    syncControlsFromState();
    renderAll();
  });

  // NEW: (Q, r) Display & Filter event bindings
  document.querySelectorAll('#geDispBtns .ge-seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.cellDisplay = btn.dataset.disp;
      syncControlsFromState();
      renderAll();
    });
  });
  document.querySelectorAll('#geFilterBtns .ge-seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.qrFilter = btn.dataset.filt;
      syncControlsFromState();
      renderAll();
    });
  });
  $('geSigD').addEventListener('change', () => {
    state.sigD = Math.max(2, Math.min(210, Math.floor(Number($('geSigD').value) || 7)));
    $('geSigD').value = state.sigD;
    state.syncDToP = false;
    $('geSyncD').checked = false;
    renderAll();
  });
  $('geSyncD').addEventListener('change', () => {
    state.syncDToP = $('geSyncD').checked;
    if (state.syncDToP && state.tracedPrime >= 2) {
      state.sigD = state.tracedPrime;
      $('geSigD').value = state.sigD;
    }
    renderAll();
  });
  $('geQRule').addEventListener('change', () => {
    state.qRule = $('geQRule').value;
    syncControlsFromState();
    renderAll();
  });
  $('geQVal').addEventListener('input', () => {
    state.qVal = $('geQVal').value;
    renderAll();
  });
  $('geRRule').addEventListener('change', () => {
    state.rRule = $('geRRule').value;
    syncControlsFromState();
    renderAll();
  });
  $('geRVal').addEventListener('input', () => {
    state.rVal = $('geRVal').value;
    renderAll();
  });

  renderPresets();
  syncControlsFromState();
  document.querySelector('.ge-preset-btn')?.classList.add('active');
  renderAll();
})();
