/**
 * Tab 1: Malaysia Semiconductor Hubs — 7-Yr Stacked Export Trend, Value-Chain Mix & Ledger.
 */

import { CHIP_DATA, HUB_COLORS } from "./dataset.js";

export function initHubsTab() {
  const yearSel = document.getElementById("hub-year");
  const kpiExp = document.getElementById("kpi-ee-exp");
  const kpiGrowth = document.getElementById("kpi-ee-growth");
  const kpiFdi = document.getElementById("kpi-ee-fdi");
  const kpiJobs = document.getElementById("kpi-ee-jobs");
  const kpiUs = document.getElementById("kpi-us-share");
  const kpiCn = document.getElementById("kpi-cn-share");
  const kpiPay = document.getElementById("kpi-eng-pay");

  const trendCanvas = document.getElementById("hub-trend-canvas");
  const mixCanvas = document.getElementById("hub-mix-canvas");
  const tbody = document.getElementById("hub-tbody");

  const hubOrder = Object.keys(HUB_COLORS);

  function drawStackedTrend(activeYear) {
    const ctx = trendCanvas.getContext("2d");
    const w = trendCanvas.width;
    const h = trendCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
    const padL = 56, padR = 18, padT = 32, padB = 34;
    const pw = w - padL - padR, ph = h - padT - padB;
    const maxY = 820;

    // Grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
    ctx.fillStyle = "#8ea4c8";
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    for (let v = 0; v <= 800; v += 200) {
      const y = padT + (1 - v / maxY) * ph;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillText(`RM${v}B`, padL - 6, y + 3);
    }

    const colW = pw / years.length;
    const barW = colW * 0.56;

    years.forEach((yr, idx) => {
      const x = padL + idx * colW + (colW - barW) / 2;
      let cum = 0;
      const yrRows = CHIP_DATA.filter((r) => r.year === yr);

      for (const hub of hubOrder) {
        const row = yrRows.find((r) => r.hub === hub);
        if (!row) continue;
        const yBot = padT + (1 - cum / maxY) * ph;
        cum += row.ee_exports_rm_bn;
        const yTop = padT + (1 - cum / maxY) * ph;
        ctx.fillStyle = HUB_COLORS[hub];
        ctx.globalAlpha = yr === activeYear ? 0.95 : 0.65;
        ctx.fillRect(x, yTop, barW, Math.max(1, yBot - yTop));
      }
      ctx.globalAlpha = 1;

      if (yr === activeYear) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.6;
        const yTop = padT + (1 - cum / maxY) * ph;
        ctx.strokeRect(x - 1, yTop - 1, barW + 2, padT + ph - yTop + 2);
      }

      ctx.fillStyle = yr === activeYear ? "#fff" : "#8ea4c8";
      ctx.textAlign = "center";
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(`RM${Math.round(cum)}B`, x + barW / 2, padT + (1 - cum / maxY) * ph - 6);
      ctx.fillText(String(yr), x + barW / 2, h - 10);
    });

    // Legend top
    let lx = padL;
    ctx.font = '600 9.5px "Inter", sans-serif';
    ctx.textAlign = "left";
    for (const hub of hubOrder) {
      const short = hub.split(" ")[0];
      ctx.fillStyle = HUB_COLORS[hub];
      ctx.fillRect(lx, 8, 9, 9);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(short, lx + 13, 16);
      lx += 78;
    }
  }

  function drawValueChainMix(rows) {
    const ctx = mixCanvas.getContext("2d");
    const w = mixCanvas.width;
    const h = mixCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 136, padR = 24, padT = 36, padB = 22;
    const pw = w - padL - padR;
    const rowH = (h - padT - padB) / rows.length;
    const barH = 22;

    // Legend
    ctx.font = '600 10px "Inter", sans-serif';
    const legs = [
      ["OSAT / ATP", "#38bdf8"],
      ["Front-End Wafer", "#a78bfa"],
      ["IC Design / AI Infra", "#34d399"],
    ];
    let lx = padL;
    for (const [lbl, col] of legs) {
      ctx.fillStyle = col;
      ctx.fillRect(lx, 10, 10, 10);
      ctx.fillStyle = "#cbd5e1";
      ctx.textAlign = "left";
      ctx.fillText(lbl, lx + 14, 19);
      lx += 128;
    }

    rows.forEach((r, idx) => {
      const y = padT + idx * rowH + (rowH - barH) / 2;
      const designPct = Math.max(0, 100 - r.osat_share_pct - r.wafer_share_pct);

      ctx.fillStyle = "#d8e6ff";
      ctx.font = '600 11px "Inter", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(`${r.state}`, padL - 10, y + barH / 2 - 5);
      ctx.fillStyle = "#8ea4c8";
      ctx.font = '500 9.5px "JetBrains Mono", monospace';
      ctx.fillText(`US ${r.us_export_pct}%`, padL - 10, y + barH / 2 + 8);

      const segs = [
        [r.osat_share_pct, "#38bdf8"],
        [r.wafer_share_pct, "#a78bfa"],
        [designPct, "#34d399"],
      ];
      let x = padL;
      for (const [pct, col] of segs) {
        const bw = (pct / 100) * pw;
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(x, y, bw, barH);
        ctx.globalAlpha = 1;
        if (pct >= 14) {
          ctx.fillStyle = "#040712";
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillText(`${Math.round(pct)}%`, x + bw / 2, y + barH / 2);
        }
        x += bw;
      }
    });
  }

  function render() {
    const yr = parseInt(yearSel.value, 10);
    const rows = CHIP_DATA.filter((r) => r.year === yr).sort((a, b) => b.ee_exports_rm_bn - a.ee_exports_rm_bn);
    const base20 = CHIP_DATA.filter((r) => r.year === 2020);

    const totExp = rows.reduce((s, r) => s + r.ee_exports_rm_bn, 0);
    const totExp20 = base20.reduce((s, r) => s + r.ee_exports_rm_bn, 0);
    const totFdi = rows.reduce((s, r) => s + r.fdi_rm_bn, 0);
    const totJobs = rows.reduce((s, r) => s + r.high_skill_jobs, 0);
    const wUs = rows.reduce((s, r) => s + r.us_export_pct * r.ee_exports_rm_bn, 0) / totExp;
    const wCn = rows.reduce((s, r) => s + r.china_export_pct * r.ee_exports_rm_bn, 0) / totExp;
    const avgPay = rows.reduce((s, r) => s + r.eng_salary_rm, 0) / rows.length;

    kpiExp.textContent = `RM ${totExp.toFixed(1)}B`;
    kpiGrowth.textContent = yr === 2020 ? "2020 baseline year" : `+${(((totExp - totExp20) / totExp20) * 100).toFixed(1)}% vs 2020`;
    kpiFdi.textContent = `RM ${totFdi.toFixed(1)}B`;
    kpiJobs.textContent = totJobs.toLocaleString();
    kpiUs.textContent = `${wUs.toFixed(1)}%`;
    kpiCn.textContent = `vs China share: ${wCn.toFixed(1)}%`;
    kpiPay.textContent = `RM ${Math.round(avgPay).toLocaleString()}`;

    drawStackedTrend(yr);
    drawValueChainMix(rows);

    tbody.innerHTML = "";
    for (const r of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${r.hub}</strong></td>
        <td>${r.state}</td>
        <td class="muted">${r.specialization}</td>
        <td class="cyan-txt"><strong>RM ${r.ee_exports_rm_bn.toFixed(1)}B</strong></td>
        <td class="emerald-txt">RM ${r.fdi_rm_bn.toFixed(1)}B</td>
        <td>${r.high_skill_jobs.toLocaleString()}</td>
        <td class="gold-txt">${r.us_export_pct}%</td>
        <td>${r.china_export_pct}%</td>
        <td>RM ${r.eng_salary_rm.toLocaleString()}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  document.getElementById("btn-export-chip-csv").addEventListener("click", () => {
    const cols = ["hub", "state", "year", "fdi_rm_bn", "ee_exports_rm_bn", "high_skill_jobs", "us_export_pct", "china_export_pct", "specialization"];
    const csv = [cols.join(","), ...CHIP_DATA.map((r) => cols.map((c) => r[c]).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "chipflow_malaysia_2020_2026.csv";
    a.click();
  });

  yearSel.addEventListener("change", render);
  render();
}
