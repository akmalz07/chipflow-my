/**
 * Tab 2: US-China Tariff War & "China+1" Stress-Test + 1,000-Run Monte Carlo Distribution.
 */

import { HUB_COLORS, runChipMonteCarlo, runTariffScenario } from "./dataset.js";

const PRESETS = {
  windfall: { cn: 60, my: 0, cap: 65, ai: 15, ctrl: false },
  baseline: { cn: 25, my: 0, cap: 55, ai: 10, ctrl: false },
  universal: { cn: 60, my: 24, cap: 55, ai: 5, ctrl: false },
  controls: { cn: 60, my: 25, cap: 40, ai: 0, ctrl: true },
};

export function initTariffTab() {
  const presetSel = document.getElementById("tariff-preset");
  const slCn = document.getElementById("tf-cn");
  const slMy = document.getElementById("tf-my");
  const slCap = document.getElementById("tf-cap");
  const slAi = document.getElementById("tf-ai");
  const chkCtrl = document.getElementById("tf-ctrl");

  const valCn = document.getElementById("tf-cn-val");
  const valMy = document.getElementById("tf-my-val");
  const valCap = document.getElementById("tf-cap-val");
  const valAi = document.getElementById("tf-ai-val");

  const verdictEl = document.getElementById("tf-verdict");
  const verdictSub = document.getElementById("tf-verdict-sub");
  const verdictCard = document.getElementById("tf-verdict-card");
  const newExpEl = document.getElementById("tf-new-exp");
  const deltaExpEl = document.getElementById("tf-delta-exp");
  const newFdiEl = document.getElementById("tf-new-fdi");
  const deltaFdiEl = document.getElementById("tf-delta-fdi");
  const p05El = document.getElementById("tf-mc-p05");
  const p95El = document.getElementById("tf-mc-p95");
  const mcBadge = document.getElementById("chip-mc-badge");

  const hubCanvas = document.getElementById("tariff-hub-canvas");
  const mcCanvas = document.getElementById("tariff-mc-canvas");

  function getParams() {
    return {
      usCnPct: Number(slCn.value),
      usMyPct: Number(slMy.value),
      capture: Number(slCap.value) / 100,
      aiBoostPct: Number(slAi.value),
      strictControls: chkCtrl.checked,
    };
  }

  function syncLabels() {
    valCn.textContent = `${slCn.value}%`;
    valMy.textContent = `${slMy.value}%`;
    valCap.textContent = `${slCap.value}%`;
    const ai = Number(slAi.value);
    valAi.textContent = `${ai >= 0 ? "+" : ""}${ai}%`;
  }

  function drawHubImpact(res) {
    const ctx = hubCanvas.getContext("2d");
    const w = hubCanvas.width;
    const h = hubCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const rows = [...res.hubs].sort((a, b) => b.delta_exports_rm_bn - a.delta_exports_rm_bn);
    const padL = 138, padR = 54, padT = 30, padB = 30;
    const pw = w - padL - padR;
    const ph = h - padT - padB;
    const maxAbs = Math.max(25, ...rows.map((r) => Math.abs(r.delta_exports_rm_bn))) * 1.18;
    const zeroX = padL + pw * 0.45;
    const scale = Math.min(zeroX - padL, padL + pw - zeroX) / maxAbs;

    // Vertical grid & zero axis
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    const step = maxAbs > 60 ? 30 : maxAbs > 30 ? 15 : 10;
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = "#8ea4c8";
    ctx.textAlign = "center";
    for (let v = -Math.floor(maxAbs / step) * step; v <= maxAbs; v += step) {
      const x = zeroX + v * scale;
      if (x < padL - 4 || x > w - padR + 4) continue;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, h - padB);
      ctx.stroke();
      ctx.fillText(`${v >= 0 ? "+" : ""}${v}B`, x, h - 10);
    }

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(zeroX, padT - 4);
    ctx.lineTo(zeroX, h - padB);
    ctx.stroke();

    const rowH = ph / rows.length;
    const barH = Math.min(28, rowH * 0.56);

    rows.forEach((r, idx) => {
      const y = padT + idx * rowH + (rowH - barH) / 2;
      const d = r.delta_exports_rm_bn;
      const bw = Math.abs(d) * scale;
      const bx = d >= 0 ? zeroX : zeroX - bw;

      // Hub label
      ctx.fillStyle = "#d8e6ff";
      ctx.font = '600 11px "Inter", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.state, padL - 12, y + barH / 2 - 6);
      ctx.fillStyle = HUB_COLORS[r.hub] || "#8ea4c8";
      ctx.font = '500 9.5px "JetBrains Mono", monospace';
      ctx.fillText(r.hub.split(" ").slice(0, 2).join(" "), padL - 12, y + barH / 2 + 8);

      // Diverging bar
      ctx.fillStyle = d >= 0 ? "#34d399" : "#fb7185";
      ctx.globalAlpha = 0.88;
      ctx.fillRect(bx, y, Math.max(2, bw), barH);
      ctx.globalAlpha = 1;

      // Value tag
      ctx.fillStyle = d >= 0 ? "#34d399" : "#fb7185";
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      const sign = d >= 0 ? "+" : "";
      if (d >= 0) {
        ctx.textAlign = "left";
        ctx.fillText(`${sign}RM${d.toFixed(1)}B (${sign}${r.net_pct.toFixed(1)}%)`, bx + bw + 6, y + barH / 2);
      } else {
        ctx.textAlign = "right";
        const tx = Math.max(padL + 4, bx - 6);
        ctx.fillText(`${sign}RM${d.toFixed(1)}B`, tx, y + barH / 2);
      }
    });

    // Top note
    ctx.fillStyle = "#8ea4c8";
    ctx.font = '600 10px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("← Export Contraction", padL, 14);
    ctx.textAlign = "right";
    ctx.fillText("China+1 Export Gain →", w - padR, 14);
  }

  function drawMonteCarlo(mc, baseExp) {
    const ctx = mcCanvas.getContext("2d");
    const w = mcCanvas.width;
    const h = mcCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 44, padR = 20, padT = 34, padB = 34;
    const pw = w - padL - padR;
    const ph = h - padT - padB;

    const minV = Math.min(mc.min, baseExp - 15);
    const maxV = Math.max(mc.max, baseExp + 15);
    const span = Math.max(10, maxV - minV);
    const bins = 28;
    const counts = new Uint32Array(bins);
    for (let i = 0; i < mc.samples.length; i++) {
      const b = Math.min(bins - 1, Math.max(0, Math.floor(((mc.samples[i] - minV) / span) * bins)));
      counts[b]++;
    }
    const maxC = Math.max(1, ...counts);
    const bw = pw / bins;

    // Horizontal grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * ph;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    // Bars
    for (let b = 0; b < bins; b++) {
      const binMid = minV + ((b + 0.5) / bins) * span;
      const bh = (counts[b] / maxC) * ph;
      const x = padL + b * bw;
      const y = padT + ph - bh;
      if (binMid < mc.p05) ctx.fillStyle = "rgba(251, 113, 133, 0.85)";
      else if (binMid > mc.p95) ctx.fillStyle = "rgba(52, 211, 153, 0.85)";
      else ctx.fillStyle = "rgba(56, 189, 248, 0.72)";
      ctx.fillRect(x + 1, y, Math.max(2, bw - 2), bh);
    }

    const xOf = (val) => padL + ((val - minV) / span) * pw;

    const markers = [
      { val: baseExp, col: "#f59e0b", lbl: `Base ${Math.round(baseExp)}B`, dy: 12 },
      { val: mc.p05, col: "#fb7185", lbl: `P5 ${Math.round(mc.p05)}B`, dy: 24 },
      { val: mc.mean, col: "#ffffff", lbl: `Mean ${Math.round(mc.mean)}B`, dy: 12 },
      { val: mc.p95, col: "#34d399", lbl: `P95 ${Math.round(mc.p95)}B`, dy: 24 },
    ];

    for (const m of markers) {
      const x = xOf(m.val);
      ctx.strokeStyle = m.col;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + ph);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = m.col;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = x > w - 85 ? "right" : x < padL + 60 ? "left" : "center";
      ctx.fillText(m.lbl, x, m.dy);
    }

    // X-axis ticks
    ctx.fillStyle = "#8ea4c8";
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    for (let i = 0; i <= 4; i++) {
      const val = minV + (i / 4) * span;
      ctx.fillText(`RM${Math.round(val)}B`, padL + (i / 4) * pw, h - 10);
    }
  }

  function render() {
    syncLabels();
    const p = getParams();
    const res = runTariffScenario(p);
    const mc = runChipMonteCarlo({ ...p, nRuns: 1000 });

    const signE = res.deltaExp >= 0 ? "+" : "";
    const signF = res.deltaFdi >= 0 ? "+" : "";

    verdictEl.textContent =
      res.deltaExp >= 15 ? "WINDFALL" : res.deltaExp >= -10 ? "BALANCED" : "DOWNSIDE";
    verdictEl.className = `kpi-value mono ${
      res.deltaExp >= 15 ? "emerald-txt" : res.deltaExp >= -10 ? "gold-txt" : "rose-txt"
    }`;
    verdictSub.textContent =
      res.deltaExp >= 15
        ? "Net China+1 beneficiary"
        : res.deltaExp >= -10
        ? "Tariff & diversion roughly offset"
        : "Direct MY tariff/controls dominate";
    verdictCard.style.borderColor =
      res.deltaExp >= 15
        ? "rgba(52,211,153,0.45)"
        : res.deltaExp >= -10
        ? "rgba(245,158,11,0.45)"
        : "rgba(251,113,133,0.5)";

    newExpEl.textContent = `RM ${res.newExp.toFixed(1)}B`;
    deltaExpEl.textContent = `${signE}RM ${res.deltaExp.toFixed(1)}B (${signE}${res.deltaExpPct.toFixed(1)}%)`;
    newFdiEl.textContent = `RM ${res.newFdi.toFixed(1)}B`;
    deltaFdiEl.textContent = `${signF}RM ${res.deltaFdi.toFixed(1)}B inflow shift`;
    p05El.textContent = `RM ${Math.round(mc.p05)}B`;
    p95El.textContent = `RM ${Math.round(mc.p95)}B`;
    mcBadge.textContent = `Expected: RM ${mc.mean.toFixed(1)}B`;

    drawHubImpact(res);
    drawMonteCarlo(mc, res.baseExp);
  }

  presetSel.addEventListener("change", () => {
    const cfg = PRESETS[presetSel.value];
    if (!cfg) return;
    slCn.value = cfg.cn;
    slMy.value = cfg.my;
    slCap.value = cfg.cap;
    slAi.value = cfg.ai;
    chkCtrl.checked = cfg.ctrl;
    render();
  });

  [slCn, slMy, slCap, slAi, chkCtrl].forEach((el) => el.addEventListener("input", render));
  document.getElementById("btn-rerun-chip-mc").addEventListener("click", render);

  render();
}
