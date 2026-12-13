// BigInt remainder follows the dividend's sign, so normalize to Lean's Euclidean slot.
export function encodeSignedGrid(x, anchor) {
  if (anchor === 0n) return { quotient: 0n, remainder: 0n };
  const signedRemainder = x % anchor;
  const remainder = signedRemainder < 0n ? signedRemainder + anchor : signedRemainder;
  return { quotient: (x - remainder) / anchor, remainder };
}

const display = value => String(value).replace('-', '−');
const formatPair = ({ quotient, remainder }) => `(${display(quotient)}, ${display(remainder)})`;
const formatEquation = (x, anchor, { quotient, remainder }) =>
  `${display(x)} = ${anchor} × (${display(quotient)}) + ${remainder}`;

function sortedWithGaps(values) {
  const sorted = [...new Set(values)].sort((left, right) => left < right ? -1 : left > right ? 1 : 0);
  return sorted.flatMap((value, i) => i > 0 && value - sorted[i - 1] > 1n ? [null, value] : [value]);
}

function visibleSlots(anchor, selected, reflected) {
  if (anchor <= 12n) return Array.from({ length: Number(anchor) }, (_, i) => BigInt(i));
  const neighborhood = [0n, 1n, anchor - 2n, anchor - 1n, selected - 1n, selected,
    selected + 1n, reflected - 1n, reflected, reflected + 1n];
  return sortedWithGaps(neighborhood.filter(slot => 0n <= slot && slot < anchor));
}

function appendCell(row, tag, contents, scope) {
  const cell = document.createElement(tag);
  cell.textContent = contents;
  if (scope) cell.scope = scope;
  row.append(cell);
  return cell;
}

function renderGrid(table, anchor, selected, reflected) {
  table.replaceChildren();
  table.createCaption().textContent = 'Cell values by wave Q and slot r. Some waves or slots may be skipped.';
  const slots = visibleSlots(anchor, selected.remainder, reflected.remainder);
  const wave = selected.quotient;
  const waves = sortedWithGaps([wave - 1n, wave, wave + 1n, reflected.quotient, -1n, 0n]);

  const heading = table.createTHead().insertRow();
  appendCell(heading, 'th', 'Q / r', 'col');
  for (const slot of slots) {
    const cell = appendCell(heading, 'th', slot === null ? '…' : display(slot), 'col');
    if (slot === 0n) cell.classList.add('zero-slot');
    if (slot === null) cell.setAttribute('aria-label', 'Skipped slots');
  }

  const body = table.createTBody();
  for (const q of waves) {
    const row = body.insertRow();
    if (q === null) {
      const gap = appendCell(row, 'td', '⋯');
      gap.colSpan = slots.length + 1;
      gap.className = 'grid-gap';
      gap.setAttribute('aria-label', 'Skipped waves');
      continue;
    }
    appendCell(row, 'th', display(q), 'row');
    for (const slot of slots) {
      if (slot === null) {
        appendCell(row, 'td', '…').className = 'grid-gap';
        continue;
      }
      const text = display(anchor * q + slot);
      const cell = appendCell(row, 'td', text);
      if (slot === 0n) cell.classList.add('zero-slot');

      const isSelected = q === selected.quotient && slot === selected.remainder;
      const isReflected = q === reflected.quotient && slot === reflected.remainder;
      if (!isSelected && !isReflected) continue;
      if (isSelected && isReflected) {
        cell.classList.add('coincident');
        cell.setAttribute('aria-label', `${text}, x and its reflection`);
      } else {
        cell.classList.add(isSelected ? 'selected' : 'reflected');
        cell.setAttribute('aria-label', `${text}, ${isSelected ? 'x' : 'reflection of x'}`);
      }
    }
  }
}

function mountExplorer(form) {
  const integer = document.getElementById('grid-integer');
  const anchorInput = document.getElementById('grid-anchor');
  const inputCoordinate = document.getElementById('input-coordinate');
  const reflectedCoordinate = document.getElementById('reflected-coordinate');
  const inputEquation = document.getElementById('input-equation');
  const reflectedEquation = document.getElementById('reflected-equation');
  const rule = document.getElementById('grid-rule');
  const error = document.getElementById('grid-error');
  const result = document.getElementById('grid-result');
  const tableScroll = document.getElementById('grid-table-scroll');
  const table = document.getElementById('coordinate-table');
  const flip = document.getElementById('flip-integer');
  const stepButtons = form.querySelectorAll('[data-step]');

  function update() {
    const xText = integer.value.trim().replace('−', '-');
    const anchorText = anchorInput.value.trim();
    const validX = /^[+-]?\d{1,30}$/.test(xText);
    const validAnchor = /^\+?\d{1,30}$/.test(anchorText);
    integer.setAttribute('aria-invalid', String(!validX));
    anchorInput.setAttribute('aria-invalid', String(!validAnchor));
    flip.disabled = !validX;
    for (const step of stepButtons) step.disabled = !validX;

    error.hidden = validX && validAnchor;
    result.hidden = !error.hidden;
    if (!error.hidden) {
      error.textContent = !validX
        ? 'Enter a signed integer for x with up to 30 digits.'
        : 'Enter a nonnegative integer for A with up to 30 digits.';
      return;
    }

    const x = BigInt(xText);
    const anchor = BigInt(anchorText);
    const selected = encodeSignedGrid(x, anchor);
    const reflected = encodeSignedGrid(-x, anchor);
    inputCoordinate.textContent = formatPair(selected);
    reflectedCoordinate.textContent = formatPair(reflected);
    tableScroll.hidden = anchor === 0n;
    if (anchor === 0n) {
      inputEquation.textContent = `${display(x)} maps to the absorber.`;
      reflectedEquation.textContent = `${display(-x)} maps to the absorber.`;
      rule.textContent = 'At A = 0 both addresses collapse to (0, 0). Exact reconstruction applies when A is positive.';
      return;
    }

    inputEquation.textContent = formatEquation(x, anchor, selected);
    reflectedEquation.textContent = formatEquation(-x, anchor, reflected);
    rule.textContent = x === 0n
      ? 'The origin stays fixed. Its address (0, 0) is shared by x and its reflection.'
      : selected.remainder === 0n
        ? 'On slot zero, negate the wave index and keep the slot at zero.'
        : 'Off the zero slot, borrow one wave and complement the slot.';
    renderGrid(table, anchor, selected, reflected);
  }

  function changeInteger(next) {
    const text = String(next);
    if (text.replace('-', '').length <= 30) integer.value = text;
    update();
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  form.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.example !== undefined) {
      anchorInput.value = '12';
      changeInteger(button.dataset.example);
    } else if (button === flip || button.dataset.step !== undefined) {
      const x = BigInt(integer.value.trim().replace('−', '-'));
      changeInteger(button === flip ? -x : x + BigInt(button.dataset.step));
    }
  });
  update();
}

const explorer = globalThis.document?.getElementById('grid-explorer');
if (explorer) mountExplorer(explorer);
