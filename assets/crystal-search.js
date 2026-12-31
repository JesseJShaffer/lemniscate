/* Local index for the immutable declarations in crystal-explorer.html.
   No new data format or network request. The browser keeps the original
   mapShapeTerm, input normalization and renderDecls, including pagination. */
(function (root) {
  'use strict';
  const pairSlot = (a, b) => Math.imul((a << 16) | b, 0x9e3779b1) >>> 22;
  const charSlot = a => 1024 + ((a ^ (a >>> 8)) & 255);

  function create(decls, modules, mapShapeTerm) {
    const size = decls.length;
    const words = Math.ceil(size / 32);
    const hay = new Array(size);
    let postings = null;
    let built = 0, normalized = 0, characters = 0, inspected = 0;

    function text(i) {
      if (hay[i] === undefined) {
        const d = decls[i], m = modules.get(d.m);
        // Fold the complete string in one operation, as in the site. Keep
        // JS's default array-to-string conversion for the pillars field.
        hay[i] = (d.n + ' ' + d.s + ' ' + (d.a || '') + ' ' + (d.c || '') +
          ' ' + (d.o || '') + ' ' + (m ? m.import_path + ' ' + (m.pillars || '') : '')).toLowerCase();
        normalized++;
        characters += hay[i].length;
      }
      return hay[i];
    }

    // Only completed 32-row words are consulted. Rows pending indexing
    // are read by the same exact verifier, so queries never have to wait.
    function build(count = size) {
      if (built === size) return true;
      if (!postings) postings = new Uint32Array(1280 * words);
      const limit = Math.min(size, built + Math.max(1, Math.ceil(count / 32)) * 32);
      for (; built < limit; built++) {
        const s = text(built), word = built >>> 5, bit = 1 << (built & 31);
        let last = 0;
        for (let k = 0; k < s.length; k++) {
          const c = s.charCodeAt(k);
          postings[charSlot(c) * words + word] |= bit;
          if (k) postings[pairSlot(last, c) * words + word] |= bit;
          last = c;
        }
      }
      return built === size;
    }

    // A substring hit implies that every sampled code-unit pair occurs.
    // Sampling and hash collisions can admit extra rows, never remove a hit.
    function slots(term) {
      if (term.length === 1) return [charSlot(term.charCodeAt(0)) * words];
      const offsets = [];
      const stride = Math.max(1, Math.ceil((term.length - 1) / 32));
      for (let i = 1; i < term.length; i += stride) {
        offsets.push(pairSlot(term.charCodeAt(i-1), term.charCodeAt(i)) * words);
      }
      return offsets;
    }

    function mask(offsets, word) {
      let bits = -1;
      for (let i = 0; i < offsets.length && bits; i++) bits &= postings[offsets[i] + word];
      return bits;
    }

    // Pass the site's existing trimmed/lowercased, whitespace-split terms.
    function query(terms, corpus = '', role = '') {
      inspected = 0;
      const result = [];
      const plan = terms.map(raw => {
        const mapped = mapShapeTerm(raw);
        return { raw, mapped, plain: slots(raw), alias: raw === mapped ? null : slots(mapped) };
      });
      for (let word = 0; word < words; word++) {
        let bits = -1;
        if (word * 32 < built) {
          for (let k = 0; k < plan.length && bits; k++) {
            const p = plan[k];
            let any = mask(p.plain, word);
            if (p.alias) any |= mask(p.alias, word);
            bits &= any;
          }
        }
        while (bits) {
          const i = word * 32 + 31 - Math.clz32(bits & -bits);
          bits &= bits - 1;
          if (i >= size) break;
          const d = decls[i];
          if (role && d.r !== role) continue;
          if (corpus) {
            const mod = modules.get(d.m);
            if (!mod || mod.corpus !== corpus) continue;
          }
          if (plan.length) {
            inspected++;
            const s = text(i);
            let ok = true;
            for (let k = 0; k < plan.length; k++) {
              const p = plan[k];
              if (!s.includes(p.raw) && !(p.alias && s.includes(p.mapped))) {
                ok = false;
                break;
              }
            }
            if (!ok) continue;
          }
          result.push(d);
        }
      }
      return result;
    }

    let scheduled = false;
    function warmIdle(host) {
      if (scheduled || built === size) return;
      scheduled = true;
      function step() {
        if (build(256)) scheduled = false;
        else schedule();
      }
      function schedule() {
        if (typeof host.requestIdleCallback === 'function') host.requestIdleCallback(step);
        else host.setTimeout(step, 16);
      }
      schedule();
    }

    const stats = () => ({
      built, normalized, characters, inspected, postingBytes: postings ? postings.byteLength : 0,
    });
    return { query, build, warmIdle, stats };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = create;
  else root.createCrystalSearch = create;
})(typeof window === 'undefined' ? globalThis : window);
