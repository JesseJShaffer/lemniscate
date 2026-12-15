/* The Ninth Tail, 15 December 2026. One fixed shell, evaluated entirely in the browser. */
(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const fmt = n => n.toLocaleString("en-US");
  const pulse = (d, x) => Math.floor(x / d) - Math.floor((x - 1) / d);
  const ensure = ok => { if (!ok) throw new Error("Inconsistent shell read"); };
  const n = 210, b = 5, z = 35, high = n * n + 2 * n;
  const stop = Math.floor(Math.sqrt(Math.floor(high / (b + 1))));
  // On a 30-unit, a divisor in (5,35] cannot be composite. Keep every power.
  function read(x) {
    const small = [], hits = [];
    let v = x;
    for (let d = b + 1; d <= z; ++d) {
      for (let j = 0; j < 16 && pulse(d, v); ++j) { small.push(d); v /= d; }
    }
    const lower = x / v, unit = Number(lower === 1);
    for (let d = z + 1; d <= n; ++d) if (pulse(d, x)) hits.push(d);
    const early = hits.filter(d => pulse(d, lower));
    const partner = lower > n && lower < x ? [v] : [];
    const mirrored = [];
    if (lower > 1 && lower <= z) {
      for (let d = z + 1; d <= stop && d * d <= v; ++d) {
        if (!pulse(d, v)) continue;
        const r = v / d;
        mirrored.push(d);
        if (r !== d && r <= n) mirrored.push(r);
        break;
      }
    }
    const returned = early.concat(partner, mirrored);
    ensure(new Set(returned).size === returned.length && returned.every(d => hits.includes(d)));
    const score = unit - hits.length + returned.length;
    // Independent reference. No part of the reconstruction uses these labels.
    const factors = [];
    let rem = x;
    for (let p = 2; p * p <= rem; ++p) {
      for (let j = 0; j < 16 && rem % p === 0; ++j) { factors.push(p); rem /= p; }
    }
    if (rem > 1) factors.push(rem);
    ensure(score === Number(factors.length === 1));
    ensure(small.join() === factors.filter(p => p <= z).join());
    let why;
    if (score) why = "The small check leaves this place open. No grid divisor reaches it. One prime stays on the list.";
    else if (unit) why = "The small check leaves this place open. The divisor " + hits[0] + " crosses it off once.";
    else if (mirrored.length) why = "Remove " + lower + ". The remainder is " + fmt(v) + " = " + mirrored[0] +
      " × " + (v / mirrored[0]) + ". Restore each distinct grid divisor once.";
    else if (!returned.length) why = "The check found " + small[0] + " first. There is no grid mark to restore.";
    else why = "The small part is " + small.join(" × ") + " = " + fmt(lower) + ". " +
      (early.length ? "It contains " + early.join(" and ") + " as " + (early.length === 1 ? "a divisor. " : "divisors. ") : "") +
      (partner.length ? "The remaining partner is " + v + "." : "");
    return {x, factors, hits, unit, returned, score, why, tally: [unit, hits.length, early.length, partner.length, mirrored.length, score]};
  }
  const rows = [], slots = [];
  for (let r = 1; r < 30; ++r) if ([2, 3, 5].every(p => !pulse(p, r))) slots.push(r);
  for (let w = 1470; w < 1484; ++w) {
    for (const r of slots) rows.push(read(30 * w + r));
  }
  const totals = rows.reduce((t, a) => t.map((v, i) => v + a.tally[i]), [0, 0, 0, 0, 0, 0]);
  ensure(rows.length === 112 && totals.join() === "65,54,9,6,12,38");
  const buttons = [], matrix = el("matrix");
  function label(value) {
    const cell = document.createElement("span");
    cell.textContent = value;
    matrix.append(cell);
  }
  function select(i, focus) {
    const row = rows[i], x = row.x;
    buttons.forEach((button, j) => {
      button.setAttribute("aria-pressed", String(j === i));
      button.tabIndex = j === i ? 0 : -1;
    });
    el("wave").textContent = "Wave " + fmt(Math.floor(x / 30)) + "  ·  Slot " + x % 30 + "  ·  Offset +" + (x - n * n);
    el("identity").textContent = fmt(x) + (row.score ? " is prime" : " = " + row.factors.map(fmt).join(" × "));
    el("product").textContent = "On the 210-ruler, " + Math.floor(x / n) + " × 210 + " + (x % n) + " = " + fmt(x) + ".";
    el("unit").textContent = row.unit ? "Yes" : "No";
    el("digits").textContent = row.hits.join(", ") || "None";
    el("restore").textContent = row.returned.length;
    el("tally").textContent = row.unit + " − " + row.hits.length + " + " + row.returned.length + " = " + row.score;
    el("why").textContent = row.why;
    if (focus) buttons[i].focus({preventScroll:true});
  }
  label("Wave");
  slots.forEach(label);
  rows.forEach((row, i) => {
    if (i % 8 === 0) label(Math.floor(row.x / 30));
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = row.score ? "dot prime" : "dot";
    btn.setAttribute("aria-label", fmt(row.x) + (row.score ? " prime" : " composite"));
    btn.title = fmt(row.x);
    btn.addEventListener("click", () => select(i, false));
    btn.addEventListener("keydown", e => {
      const move = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-8, ArrowDown:8}[e.key];
      if (!move) return;
      e.preventDefault();
      if (rows[i + move]) select(i + move, true);
    });
    buttons.push(btn);
    matrix.append(btn);
  });
  for (const btn of document.querySelectorAll("[data-address]")) {
    btn.addEventListener("click", () => select(rows.findIndex(row => row.x === Number(btn.dataset.address)), false));
  }
  select(rows.findIndex(row => row.x === 44149), false);
  el("explorer").hidden = false;
})();
