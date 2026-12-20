// Two watches. Early counts and integer-contact histograms from moon.json
// and split.json. Ranks are zero-based. No external assets or arithmetic library.
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const narrow = window.matchMedia('(max-width: 700px)');
  const trail = document.querySelector('.trail-list');
  trail.open = !narrow.matches;
  narrow.addEventListener('change', () => { trail.open = !narrow.matches; });
  const img = el('scene');
  const scenes = [
    [img.getAttribute('src'),img.alt],
    ['assets/council-of-four-lanterns.webp','The Council of the Four Lanterns at night.'],
    ['assets/kurama-hero.webp','Kurama with golden tails above the coordinate grid.']
  ];
  function buttons(group, action) {
    const box = document.querySelector(group);
    const all = [...box.querySelectorAll('button')];
    all.forEach((button,index) => button.addEventListener('click', () => {
      all.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
      action(index);
    }));
    box.hidden = false;
  }
  buttons('.scenes',i=>{img.src=scenes[i][0];img.alt=scenes[i][1];});
  const boards = [
    {early:[23,28,1,1], deleted:[8,28,1,1], full:[9,16,5,1,2,0,0,0], split:[9,14,4,0,1,0,0,0]},
    {early:[2418,2248,13,286], deleted:[228,2248,13,286], full:[241,472,230,54,42,3,0,0], split:[241,464,219,51,34,2,0,0]},
    {early:[33339,31483,122,4419], deleted:[2583,31483,122,4419], full:[2705,5288,2701,776,570,23,38,0], split:[2705,5144,2549,677,474,18,30,0]}
  ];
  const gcd = (a,b) => b===0n ? (a<0n ? -a : a) : gcd(b,a%b);
  const show = (n,d) => {
    const g = gcd(n,d);
    return (n/g).toLocaleString('en-US').replace('-','−')+(d===g?'':'/'+(d/g).toLocaleString('en-US'));
  };
  const sum = (pop,f) => pop.reduce((s,x,i)=>s+BigInt(x)*f(BigInt(i)),0n);
  function choices(mode,h) {
    if(mode===0) return [[]];
    if(mode===1) {
      const s=sum(h,m=>m), v=sum(h,m=>m*m);
      const a=s ? Number(v/s) : 1;
      return [[a,a+1]];
    }
    if(mode===5) return [[1,2,3,4,5,6]];
    const list=[];
    if(mode===4) {
      for(let j=1;j<=7;j+=2) list.push([1,2,3,4,5,6,7].filter(a=>a!==j));
    } else {
      for(let a=1;a<=4;a++) for(let b=a+2;b<=6;b++) list.push([a,a+1,b,b+1]);
    }
    return list;
  }
  function price(h,mode) {
    const offered=choices(mode,h).map(roots=>({
      roots, n:sum(h,m=>roots.reduce((p,r)=>p*(m-BigInt(r)),1n)),
      d:roots.reduce((p,r)=>p*BigInt(r),1n)
    }));
    return offered.reduce((a,b)=>a.n*b.d<=b.n*a.d?a:b);
  }
  const notes=[
    'Charge once for every eligible divisor contact, even when the divisor is composite. The same address can appear several times.',
    'One quadratic erases two adjacent ranks. The early square still gives a rank-two row only one ninth.',
    'Two quadratics work together. The frame checks all ten eligible pairs of pairs and keeps the lowest charge.',
    'Keep the quartic charge. The cubic now gives a whole credit at early rank two, restoring eight ninths on each such row.',
    'Test four ways to silence six ranks. The best of these happens to be exact on each of the three examples.',
    'Screen the cofactor on its own scale. The six fixed roots now cover every positive rank left on a fresh board after the screen.'
  ];
  let mode=1;
  function render(){
    const board=boards[el('boardPick').selectedIndex], empty=el('erase').checked;
    const k=empty?board.deleted:board.early, h=mode===5?board.split:board.full;
    const credit=mode>=3?sum(k,j=>1n-j+j*(j-1n)-2n*j*(j-1n)*(j-2n)/3n):sum(k,j=>((j-1n)*(j-3n))**2n);
    const den=mode>=3?1n:9n, bill=price(h,mode);
    const num=credit*bill.d-bill.n*den, div=den*bill.d;
    el('early').textContent=show(credit,den);
    el('late').textContent=show(bill.n,bill.d);
    el('balance').textContent=show(num,div);
    el('explain').textContent=notes[mode];
    el('verdict').textContent=empty ? (num<=0n?'Quiet. The prime-deleted board earns no positive guarantee.':'False alarm on the empty board.') :
      mode===5 ? 'Exact count on this board · '+show(num,div)+' primes.' :
      num>0n ? 'This step guarantees at least '+show((num+div-1n)/div,1n)+' primes.' :
      'Inconclusive. A nonpositive lower bound cannot tell us whether the board is empty.';
    el('counts').textContent='Early ranks 0–3 · '+k.join(' / ')+'. Late ranks 0–7 · '+h.join(' / ')+'.';
    el('roots').textContent=bill.roots.length?'Ranks silenced by this price · '+bill.roots.join(', ')+'.':'All contacts are charged.';
  }
  buttons('.methods',i=>{mode=i;render();});
  el('boardPick').addEventListener('change',render);
  el('erase').addEventListener('change',render);
  render();
  el('bench').hidden=false;
})();
