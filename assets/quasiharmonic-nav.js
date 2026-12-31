/* ============================================================================
   lemniscate.shaffer.one — Quasiharmonic Top Navigation & Pinched-Flip Emblem
   Pure vanilla JS, zero external dependencies, prefers-reduced-motion safe.
   Inspired by the det J > 0 quasi-harmonic wave mesh (dragon-lens-lab.html)
   and G197's Gerono pinched-flip lemniscate X=(x^2-1)/(x^2+1), Y=X*2x/(x^2+1).
   Canonical attribution: The Ouroboros ("Because I keep going"), Kirara,
   Kurama, and the Tanuki Librarian.
   ============================================================================ */
(function () {
  "use strict";

  const REDUCED_MOTION =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initPinchedFlipEmblem() {
    const icon = document.querySelector(".site-brand-icon");
    if (!icon || icon.dataset.qhReady === "1") return;
    const wrap = document.createElement("span");
    wrap.className = "qh-emblem-wrap";
    wrap.setAttribute("aria-hidden", "true");

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "-26 -15 52 30");
    svg.setAttribute("class", "qh-emblem");
    svg.setAttribute("focusable", "false");

    const defs = document.createElementNS(svgNS, "defs");
    const grad = document.createElementNS(svgNS, "linearGradient");
    grad.setAttribute("id", "qhLemnGrad");
    grad.setAttribute("x1", "0%");
    grad.setAttribute("y1", "50%");
    grad.setAttribute("x2", "100%");
    grad.setAttribute("y2", "50%");
    [
      ["0%", "#a78bfa"],
      ["48%", "#38e8ff"],
      ["52%", "#f5b942"],
      ["100%", "#e89b3c"]
    ].forEach(([off, col]) => {
      const st = document.createElementNS(svgNS, "stop");
      st.setAttribute("offset", off);
      st.setAttribute("stop-color", col);
      grad.appendChild(st);
    });
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Exact Gerono lemniscate Y^2 = X^2(1 - X^2) sampled via rational parameter x
    const pts = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const X = Math.cos(t);
      const Y = Math.sin(t) * Math.cos(t);
      pts.push((i === 0 ? "M" : "L") + (X * 22).toFixed(2) + " " + (Y * 21).toFixed(2));
    }
    const loop = document.createElementNS(svgNS, "path");
    loop.setAttribute("d", pts.join(" ") + " Z");
    loop.setAttribute("fill", "none");
    loop.setAttribute("stroke", "url(#qhLemnGrad)");
    loop.setAttribute("stroke-width", "3.1");
    loop.setAttribute("stroke-linejoin", "round");
    svg.appendChild(loop);

    // 0! = 1 pinch marker at (0, 0)
    const pinch = document.createElementNS(svgNS, "circle");
    pinch.setAttribute("cx", "0");
    pinch.setAttribute("cy", "0");
    pinch.setAttribute("r", "2.6");
    pinch.setAttribute("fill", "#fef3c7");
    pinch.setAttribute("stroke", "#a78bfa");
    pinch.setAttribute("stroke-width", "1.1");
    svg.appendChild(pinch);

    wrap.appendChild(svg);
    icon.replaceWith(wrap);
    wrap.dataset.qhReady = "1";
  }

  function initFlippingReleasePill() {
    const pill = document.querySelector(".site-brand-sub");
    if (!pill || pill.dataset.qhReady === "1") return;
    pill.dataset.qhReady = "1";

    const raw = pill.getAttribute("data-qh-labels");
    const labels = raw
      ? raw.split("|").map(s => s.trim()).filter(Boolean)
      : ["EFT v5.0.0 · CC v2.8", "Core v2.4.0 · 33 Mods", "Phoenix Slabs 1–5"];
    let idx = 0;
    let paused = false;

    pill.setAttribute("title", "Click to cycle release badges");
    pill.setAttribute("role", "button");
    pill.setAttribute("tabindex", "0");

    function cycleNext() {
      if (REDUCED_MOTION) {
        idx = (idx + 1) % labels.length;
        pill.textContent = labels[idx];
        return;
      }
      pill.classList.add("qh-pill-turning");
      window.setTimeout(() => {
        idx = (idx + 1) % labels.length;
        pill.textContent = labels[idx];
        pill.classList.remove("qh-pill-turning");
      }, 220);
    }

    pill.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopPropagation();
      cycleNext();
    });
    pill.addEventListener("keydown", ev => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        cycleNext();
      }
    });
    pill.addEventListener("mouseenter", () => { paused = true; });
    pill.addEventListener("mouseleave", () => { paused = false; });

    if (!REDUCED_MOTION && labels.length > 1) {
      window.setInterval(() => {
        if (!paused && !document.hidden) cycleNext();
      }, 6500);
    }
  }

  function initQuasiharmonicCanvas() {
    if (REDUCED_MOTION) return;
    const nav = document.querySelector("body.obs-v5 .site-nav");
    if (!nav || nav.querySelector(".qh-nav-canvas")) return;

    const canvas = document.createElement("canvas");
    canvas.className = "qh-nav-canvas";
    canvas.setAttribute("aria-hidden", "true");
    nav.insertBefore(canvas, nav.firstChild);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let pointerX = -999;
    let pointerActive = false;
    let rafId = 0;
    let lastDraw = 0;
    const FRAME_MS = 42; // ~24 fps gentle atmospheric motion

    function resize() {
      const rect = nav.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(300, Math.floor(rect.width));
      H = Math.max(44, Math.floor(rect.height));
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    nav.addEventListener("pointermove", ev => {
      const rect = nav.getBoundingClientRect();
      pointerX = ev.clientX - rect.left;
      pointerActive = true;
    }, { passive: true });
    nav.addEventListener("pointerleave", () => { pointerActive = false; }, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    resize();

    const strands = [
      { freq: 1.0,  phase: 0.0,  amp: 0.24, speed: 0.00055, color: "rgba(167, 139, 250, 0.24)", lw: 1.15 },
      { freq: 1.618, phase: 1.3, amp: 0.20, speed: -0.00041, color: "rgba(245, 185, 66, 0.22)", lw: 1.05 },
      { freq: 2.303, phase: 2.7, amp: 0.14, speed: 0.00033, color: "rgba(56, 232, 255, 0.14)", lw: 0.85 },
      { freq: 0.693, phase: 4.1, amp: 0.26, speed: -0.00027, color: "rgba(232, 155, 60, 0.15)", lw: 0.9 }
    ];

    function render(ts) {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden || ts - lastDraw < FRAME_MS) return;
      lastDraw = ts;

      ctx.clearRect(0, 0, W, H);
      const midY = H * 0.52;
      const segs = Math.min(84, Math.max(36, Math.floor(W / 18)));

      for (let s = 0; s < strands.length; s++) {
        const st = strands[s];
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const x = u * W;
          const wave =
            Math.sin(u * Math.PI * 2 * st.freq + ts * st.speed + st.phase) *
            Math.cos(u * Math.PI * (s % 2 === 0 ? 1.0 : 1.7) - ts * st.speed * 0.6);
          let pull = 0;
          if (pointerActive) {
            const dx = (x - pointerX) / 110;
            pull = Math.exp(-dx * dx) * (s % 2 === 0 ? -5.5 : 5.5);
          }
          const y = midY + wave * H * st.amp + pull;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = st.color;
        ctx.lineWidth = st.lw;
        ctx.stroke();
      }
    }

    rafId = window.requestAnimationFrame(render);
    window.addEventListener("pagehide", () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    });
  }

  function initDropdownMenus() {
    const menus = Array.from(document.querySelectorAll("details.site-nav-menu"));
    if (!menus.length) return;

    const closeTimers = new WeakMap();
    const FOLD_CLOSE_MS = 270;
    const SVG_NS = "http://www.w3.org/2000/svg";
    const FACET_NAMES = [
      "top-trap",
      "wing-tl",
      "wing-tr",
      "bot-trap",
      "wing-bl",
      "wing-br"
    ];

    function svgEl(tag, attrs) {
      const el = document.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(k => el.setAttribute(k, String(attrs[k])));
      }
      return el;
    }

    function addGrad(defs, id, x1, y1, x2, y2, stops) {
      const g = svgEl("linearGradient", { id, x1, y1, x2, y2 });
      stops.forEach(([off, col, op]) => {
        const st = svgEl("stop", { offset: off, "stop-color": col });
        if (op !== undefined) st.setAttribute("stop-opacity", String(op));
        g.appendChild(st);
      });
      defs.appendChild(g);
    }

    function makeFacetSvg(w, h, mIdx, tag, drawFn) {
      const svg = svgEl("svg", {
        viewBox: "0 0 " + w + " " + h,
        width: w,
        height: h,
        focusable: "false"
      });
      const defs = svgEl("defs");
      const mainId = "oriMain" + mIdx + tag;
      const wingId = "oriWing" + mIdx + tag;
      const edgeId = "oriEdge" + mIdx + tag;
      addGrad(defs, mainId, "0%", "0%", "100%", "100%", [
        ["0%", "#161d3a", "0.97"],
        ["52%", "#11162c", "0.97"],
        ["100%", "#231932", "0.96"]
      ]);
      addGrad(defs, wingId, "0%", "0%", "100%", "100%", [
        ["0%", "#261e45", "0.96"],
        ["100%", "#181d38", "0.96"]
      ]);
      addGrad(defs, edgeId, "0%", "0%", "100%", "100%", [
        ["0%", "#a78bfa", "0.88"],
        ["50%", "#fde68a", "0.92"],
        ["100%", "#f5b942", "0.85"]
      ]);
      svg.appendChild(defs);
      drawFn(svg, mainId, wingId, edgeId);
      return svg;
    }

    function buildOrigamiRig(menu) {
      if (REDUCED_MOTION) return null;
      let rig = menu.querySelector(":scope > .qh-origami-rig");
      if (rig) return rig;
      rig = document.createElement("div");
      rig.className = "qh-origami-rig";
      rig.setAttribute("aria-hidden", "true");
      FACET_NAMES.forEach(name => {
        const f = document.createElement("div");
        f.className = "qh-ori-facet qh-ori-" + name;
        rig.appendChild(f);
      });
      menu.appendChild(rig);
      return rig;
    }

    function setTiming(el, delay, dur, revDelay, revDur) {
      el.style.setProperty("--f-delay", delay + "ms");
      el.style.setProperty("--f-dur", dur + "ms");
      el.style.setProperty("--f-rev-delay", revDelay + "ms");
      el.style.setProperty("--f-rev-dur", revDur + "ms");
    }

    function syncOrigamiRig(menu, mIdx) {
      if (REDUCED_MOTION) return;
      const drop = menu.querySelector(":scope > .site-nav-dropdown");
      const rig = buildOrigamiRig(menu);
      if (!drop || !rig) return;

      const W = Math.max(240, Math.round(drop.offsetWidth));
      const H = Math.max(160, Math.round(drop.offsetHeight));
      const items = drop.querySelectorAll(".site-nav-drop-item").length;
      const nMid = items >= 7 ? 4 : 3;
      const key = W + "x" + H + "x" + nMid;
      if (rig.dataset.dim === key) return;
      rig.dataset.dim = key;

      const dx = 78;
      const dy = 44;
      const midH = Math.max(48, H - 2 * dy);

      rig.style.width = W + "px";
      rig.style.height = H + "px";

      const setFacet = (name, posCss, w, h, tag, timing, drawFn) => {
        const f = rig.querySelector(".qh-ori-" + name);
        if (!f) return;
        f.style.top = posCss.top !== undefined ? posCss.top + "px" : "auto";
        f.style.bottom = posCss.bottom !== undefined ? posCss.bottom + "px" : "auto";
        f.style.left = posCss.left !== undefined ? posCss.left + "px" : "auto";
        f.style.right = posCss.right !== undefined ? posCss.right + "px" : "auto";
        f.style.width = w + "px";
        f.style.height = h + "px";
        setTiming(f, timing[0], timing[1], timing[2], timing[3]);
        while (f.firstChild) f.removeChild(f.firstChild);
        f.appendChild(makeFacetSvg(w, h, mIdx, tag, drawFn));
      };

      setFacet("top-trap", { top: 0, left: 0 }, W, dy, "tt", [0, 92, 206, 58], (svg, mainId, _wingId, edgeId) => {
        svg.appendChild(svgEl("polygon", {
          points: dx + ",0 " + (W - dx) + ",0 " + W + "," + dy + " 0," + dy,
          fill: "url(#" + mainId + ")",
          stroke: "url(#" + edgeId + ")",
          "stroke-width": "1.4",
          "stroke-linejoin": "round"
        }));
      });

      setFacet("wing-tl", { top: 0, left: 0 }, dx, dy, "tl", [66, 92, 174, 56], (svg, _mainId, wingId, edgeId) => {
        svg.appendChild(svgEl("polygon", {
          points: "0,0 " + dx + ",0 0," + dy,
          fill: "url(#" + wingId + ")",
          stroke: "url(#" + edgeId + ")",
          "stroke-width": "1.2",
          "stroke-linejoin": "round"
        }));
        svg.appendChild(svgEl("line", {
          x1: dx, y1: 0, x2: 0, y2: dy,
          stroke: "#fde68a",
          "stroke-width": "1.45"
        }));
      });

      setFacet("wing-tr", { top: 0, right: 0 }, dx, dy, "tr", [66, 92, 174, 56], (svg, _mainId, wingId, edgeId) => {
        svg.appendChild(svgEl("polygon", {
          points: "0,0 " + dx + ",0 " + dx + "," + dy,
          fill: "url(#" + wingId + ")",
          stroke: "url(#" + edgeId + ")",
          "stroke-width": "1.2",
          "stroke-linejoin": "round"
        }));
        svg.appendChild(svgEl("line", {
          x1: 0, y1: 0, x2: dx, y2: dy,
          stroke: "#fde68a",
          "stroke-width": "1.45"
        }));
      });

      Array.from(rig.querySelectorAll(".qh-ori-mid-pleat")).forEach(el => el.remove());
      const botTrapEl = rig.querySelector(".qh-ori-bot-trap");
      const openStep = nMid === 4 ? 46 : 62;
      const openDur = nMid === 4 ? 86 : 92;
      const revStep = nMid === 4 ? 27 : 38;
      const revDur = nMid === 4 ? 54 : 58;

      for (let i = 0; i < nMid; i++) {
        const y0 = dy + Math.round((midH * i) / nMid);
        const y1 = dy + Math.round((midH * (i + 1)) / nMid);
        const ph = Math.max(12, y1 - y0);
        const pleat = document.createElement("div");
        pleat.className = "qh-ori-facet qh-ori-mid-pleat";
        pleat.style.top = y0 + "px";
        pleat.style.left = "0px";
        pleat.style.width = W + "px";
        pleat.style.height = ph + "px";
        setTiming(
          pleat,
          122 + i * openStep,
          openDur,
          64 + (nMid - 1 - i) * revStep,
          revDur
        );
        const isEven = i % 2 === 0;
        const fillCol = isEven ? "rgba(19, 25, 50, 0.97)" : "rgba(33, 22, 46, 0.97)";
        const creaseCol = isEven ? "#f5b942" : "#a78bfa";
        const dashCol = isEven ? "rgba(167,139,250,0.28)" : "rgba(245,185,66,0.25)";
        const midX = Math.round(W / 2);
        const svg = makeFacetSvg(W, ph, mIdx, "mp" + i, (s, _mainId, _wingId, edgeId) => {
          s.appendChild(svgEl("polygon", {
            points: "0,0 " + W + ",0 " + W + "," + ph + " 0," + ph,
            fill: fillCol,
            stroke: "url(#" + edgeId + ")",
            "stroke-width": "1.2",
            "stroke-linejoin": "round"
          }));
          s.appendChild(svgEl("line", {
            x1: 1, y1: 0.8, x2: W - 1, y2: 0.8,
            stroke: creaseCol,
            "stroke-width": "1.6",
            "stroke-opacity": "0.9"
          }));
          s.appendChild(svgEl("line", {
            x1: 0, y1: ph, x2: midX, y2: 0,
            stroke: dashCol,
            "stroke-width": "0.95",
            "stroke-dasharray": "4 3"
          }));
          s.appendChild(svgEl("line", {
            x1: W, y1: ph, x2: midX, y2: 0,
            stroke: dashCol,
            "stroke-width": "0.95",
            "stroke-dasharray": "4 3"
          }));
          s.appendChild(svgEl("line", {
            x1: dx, y1: 0, x2: W - dx, y2: ph,
            stroke: "rgba(56,232,255,0.14)",
            "stroke-width": "0.85",
            "stroke-dasharray": "3 3"
          }));
        });
        pleat.appendChild(svg);
        if (botTrapEl) rig.insertBefore(pleat, botTrapEl);
        else rig.appendChild(pleat);
      }

      setFacet("bot-trap", { bottom: 0, left: 0 }, W, dy, "bt", [305, 82, 28, 58], (svg, mainId, _wingId, edgeId) => {
        svg.appendChild(svgEl("polygon", {
          points: "0,0 " + W + ",0 " + (W - dx) + "," + dy + " " + dx + "," + dy,
          fill: "url(#" + mainId + ")",
          stroke: "url(#" + edgeId + ")",
          "stroke-width": "1.4",
          "stroke-linejoin": "round"
        }));
      });

      setFacet("wing-bl", { bottom: 0, left: 0 }, dx, dy, "bl", [352, 76, 0, 54], (svg, _mainId, wingId, edgeId) => {
        svg.appendChild(svgEl("polygon", {
          points: "0,0 0," + dy + " " + dx + "," + dy,
          fill: "url(#" + wingId + ")",
          stroke: "url(#" + edgeId + ")",
          "stroke-width": "1.2",
          "stroke-linejoin": "round"
        }));
        svg.appendChild(svgEl("line", {
          x1: 0, y1: 0, x2: dx, y2: dy,
          stroke: "#fde68a",
          "stroke-width": "1.45"
        }));
      });

      setFacet("wing-br", { bottom: 0, right: 0 }, dx, dy, "br", [352, 76, 0, 54], (svg, _mainId, wingId, edgeId) => {
        svg.appendChild(svgEl("polygon", {
          points: dx + ",0 " + dx + "," + dy + " 0," + dy,
          fill: "url(#" + wingId + ")",
          stroke: "url(#" + edgeId + ")",
          "stroke-width": "1.2",
          "stroke-linejoin": "round"
        }));
        svg.appendChild(svgEl("line", {
          x1: dx, y1: 0, x2: 0, y2: dy,
          stroke: "#fde68a",
          "stroke-width": "1.45"
        }));
      });
    }

    function cancelClose(menu) {
      const id = closeTimers.get(menu);
      if (id !== undefined) {
        window.clearTimeout(id);
        closeTimers.delete(menu);
      }
      menu.classList.remove("qh-folding");
    }

    function foldClose(menu, mIdx) {
      if (!menu.open) {
        cancelClose(menu);
        return;
      }
      if (REDUCED_MOTION) {
        cancelClose(menu);
        menu.open = false;
        return;
      }
      if (menu.classList.contains("qh-folding")) return;
      syncOrigamiRig(menu, mIdx);
      menu.classList.add("qh-folding");
      const id = window.setTimeout(() => {
        closeTimers.delete(menu);
        menu.classList.remove("qh-folding");
        menu.open = false;
      }, FOLD_CLOSE_MS);
      closeTimers.set(menu, id);
    }

    menus.forEach((menu, mIdx) => {
      const drop = menu.querySelector(".site-nav-dropdown");
      if (drop) {
        Array.from(drop.children).forEach((child, idx) => {
          child.style.setProperty("--fold-i", String(idx));
        });
      }

      const summary = menu.querySelector(":scope > summary");
      if (summary) {
        summary.addEventListener("click", ev => {
          if (menu.open) {
            ev.preventDefault();
            if (menu.classList.contains("qh-folding")) cancelClose(menu);
            else foldClose(menu, mIdx);
          }
        });
      }

      menu.addEventListener("toggle", () => {
        if (menu.open) {
          cancelClose(menu);
          syncOrigamiRig(menu, mIdx);
          menus.forEach((other, oIdx) => {
            if (other !== menu && other.open) foldClose(other, oIdx);
          });
        } else {
          cancelClose(menu);
        }
      });
    });

    document.addEventListener("click", ev => {
      menus.forEach((menu, mIdx) => {
        if (menu.open && !menu.contains(ev.target)) foldClose(menu, mIdx);
      });
    });

    document.addEventListener("keydown", ev => {
      if (ev.key === "Escape") {
        menus.forEach((menu, mIdx) => {
          if (menu.open) foldClose(menu, mIdx);
        });
      }
    });
  }

  function boot() {
    initPinchedFlipEmblem();
    initFlippingReleasePill();
    initQuasiharmonicCanvas();
    initDropdownMenus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
