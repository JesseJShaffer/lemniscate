(() => {
  'use strict';
  const panel = document.getElementById('trip');
  const switches = panel.querySelectorAll('[data-scale]');
  const number = n => n.toLocaleString('en-US');
  const show = (id, text) => { document.getElementById(id).textContent = text; };
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }
  function read(g) {
    // Every input and intermediate is an exact integer below 2^53.
    const x = 299 * g * g;
    const N = Math.floor(Math.sqrt(x));
    if (!Number.isSafeInteger(x) || N*N >= x || x >= (N+1)*(N+1)) return;
    switches.forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.scale) === g)));
    show('scale', number(g));
    show('address', number(x));
    show('low', number(N) + '²');
    show('high', number(N+1) + '²');
    show('position', number(x-N*N) + ' steps past the lower square.');
    document.getElementById('pin').style.left = ((x-N*N)/(2*N+1)*100) + '%';
    for (const [side,a,b] of [['l',g,10*g],['r',8*g,11*g]]) {
      const common = gcd(2*a*b,x);
      show('cell-' + side, '(' + number(a) + ', ' + number(b) + ')');
      show('ratio-' + side, number(2*a*b/common) + '/' + number(x/common));
    }
    show('lift', number(Math.floor(Math.sqrt((N*N+2*N)/299))) + '²');
  }
  switches.forEach(button => button.addEventListener('click', () => read(Number(button.dataset.scale))));
  panel.querySelector('fieldset').hidden = false;
  read(115663);
})();
