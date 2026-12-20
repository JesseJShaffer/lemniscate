// The fixed N = 71 example, using the same lower screen on both arms.
(() => {
  'use strict';
  const root = 71, lo = root * root, hi = lo + 2 * root;
  const screen = n => [2, 3, 5, 7].every(p => n % p !== 0);
  const shaft = document.getElementById('shaft');
  const show = (d, selected) => {
    for (const button of shaft.children) button.setAttribute('aria-pressed', String(button === selected));
    const partners = [], hits = [];
    for (let u = Math.floor(lo / d) + 1; d * u <= hi; u++) {
      partners.push(u);
      if (screen(u) && (d % 12 === 1 || u % 12 === 1)) hits.push(u);
    }
    document.getElementById('hits').textContent = 'Ring ' + d + ' · ' + hits.length +
      (hits.length === 1 ? ' crossing' : ' crossings');
    document.getElementById('partners').textContent = hits.length
      ? hits.map(u => d + ' × ' + u + ' = ' + (d * u).toLocaleString('en-US')).join('   /   ')
      : 'No accepted partner';
    document.getElementById('aside-ring').textContent = 'Partners in range are ' + partners.join(', ') +
      '. Both factors must clear 2, 3, 5 and 7. At least one must leave remainder 1 modulo 12.';
  };
  for (let d = Math.floor(root / 2) + 1; d <= root; d++) {
    if (!screen(d)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = d;
    button.setAttribute('aria-label', 'Ring ' + d);
    button.addEventListener('click', () => show(d, button));
    shaft.append(button);
  }
  shaft.firstElementChild.click();
  document.getElementById('ring-bench').hidden = false;
})();

