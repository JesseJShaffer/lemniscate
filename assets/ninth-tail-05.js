// A local demonstration of two exact moves from 163 × 271.
(() => {
  const byId = id => document.getElementById(id);
  const range = byId('step');
  const choices = document.querySelectorAll('[data-factor]');
  const number = new Intl.NumberFormat('en-US');
  let fixed = 163;
  function draw() {
    const step = Number(range.value);
    const d = 163 + (fixed === 271 ? 2 * step : 0);
    const u = 271 + (fixed === 163 ? 2 * step : 0);
    const x = d * u;
    const move = x - 44173;
    const position = 210 + (x - 44100) * 0.28;
    byId('cursor').setAttribute('transform', 'translate(' + position + ' 0)');
    byId('place').setAttribute('x', position);
    byId('place').textContent = number.format(x);
    byId('pair').textContent = d + ' × ' + u + ' = ' + number.format(x);
    byId('movement').textContent = move === 0 ? 'Starting place' :
      (move > 0 ? '+' : '−') + number.format(Math.abs(move)) + ' places';
    const description = step === 0 ? 'Starting pair. Neither factor is a multiple of 2, 3, 5 or 7.' :
      x < 44100 ? (44100 - x) + ' below the first square.' :
      x > 44521 ? (x - 44521) + ' past the second square.' :
      'Inside, with 21 places left. The partner 273 is divisible by 3, so the screen has already removed this place.';
    byId('explain').textContent = description;
    const changing = fixed === 163 ? u : d;
    byId('step-name').textContent = 'Moving factor · ' + changing;
    range.setAttribute('aria-valuetext', changing + ', product ' + number.format(x));
  }
  function hold(p) {
    fixed = p;
    choices.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.factor) === p)));
    range.value = '0';
    draw();
  }
  choices.forEach(b => b.addEventListener('click', () => hold(Number(b.dataset.factor))));
  document.querySelector('[data-home]').addEventListener('click', () => hold(163));
  range.addEventListener('input', draw);
  hold(163);
  byId('experiment').hidden = false;
  byId('start-walk').href = '#experiment';
})();
