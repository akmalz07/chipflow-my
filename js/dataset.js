/**
 * Malaysia 5-Hub x 7-Year (2020-2026) Semiconductor Panel + US-China Tariff & Monte Carlo Engine.
 */

const RAW_CSV = `hub,state,year,fdi_rm_bn,ee_exports_rm_bn,high_skill_jobs,us_export_pct,china_export_pct,osat_share_pct,wafer_share_pct,eng_salary_rm,specialization
Bayan Lepas Tech Hub,Pulau Pinang,2020,14.2,185.0,142000,26.5,24.0,62.0,18.0,4400,OSAT & Equipment
Bayan Lepas Tech Hub,Pulau Pinang,2021,48.6,214.0,156000,27.8,23.2,60.5,19.5,4650,OSAT & Equipment
Bayan Lepas Tech Hub,Pulau Pinang,2022,22.4,248.0,168000,29.2,21.5,58.0,21.0,4920,OSAT & Equipment
Bayan Lepas Tech Hub,Pulau Pinang,2023,60.1,241.0,181000,30.5,20.1,56.5,22.5,5180,OSAT & Equipment
Bayan Lepas Tech Hub,Pulau Pinang,2024,38.5,264.0,192000,32.0,19.2,55.0,24.0,5450,OSAT & Equipment
Bayan Lepas Tech Hub,Pulau Pinang,2025,42.8,286.0,204000,33.4,18.4,53.5,25.5,5720,OSAT & Equipment
Bayan Lepas Tech Hub,Pulau Pinang,2026,46.2,308.0,216000,34.5,17.8,52.0,27.0,5980,OSAT & Equipment
Kulim Hi-Tech Park,Kedah,2020,6.8,54.0,34000,21.0,27.5,35.0,52.0,3950,SiC Wafer Fab & Power
Kulim Hi-Tech Park,Kedah,2021,38.4,66.0,41000,22.5,26.0,33.0,55.0,4180,SiC Wafer Fab & Power
Kulim Hi-Tech Park,Kedah,2022,19.2,79.0,47500,24.0,24.8,31.0,58.0,4420,SiC Wafer Fab & Power
Kulim Hi-Tech Park,Kedah,2023,28.7,83.0,53000,25.6,23.5,29.5,60.5,4680,SiC Wafer Fab & Power
Kulim Hi-Tech Park,Kedah,2024,31.4,95.0,59500,27.2,22.0,28.0,63.0,4950,SiC Wafer Fab & Power
Kulim Hi-Tech Park,Kedah,2025,34.9,108.0,65500,28.5,21.0,26.5,65.0,5220,SiC Wafer Fab & Power
Kulim Hi-Tech Park,Kedah,2026,38.6,121.0,72000,29.8,20.2,25.0,67.0,5490,SiC Wafer Fab & Power
Selangor IC Design Hub,Selangor,2020,8.4,78.0,58000,22.0,22.0,48.0,15.0,4600,IC Design & Packaging
Selangor IC Design Hub,Selangor,2021,11.2,89.0,62500,23.2,21.4,45.0,16.5,4820,IC Design & Packaging
Selangor IC Design Hub,Selangor,2022,13.6,102.0,67000,24.5,20.5,42.0,18.0,5080,IC Design & Packaging
Selangor IC Design Hub,Selangor,2023,16.8,105.0,72000,25.8,19.6,39.0,19.5,5360,IC Design & Packaging
Selangor IC Design Hub,Selangor,2024,21.5,118.0,78500,27.0,18.8,36.0,21.0,5680,IC Design & Packaging
Selangor IC Design Hub,Selangor,2025,24.8,131.0,85000,28.4,18.0,34.0,22.5,5980,IC Design & Packaging
Selangor IC Design Hub,Selangor,2026,28.2,144.0,91500,29.5,17.4,32.0,24.0,6280,IC Design & Packaging
Johor AI & JS-SEZ Hub,Johor,2020,5.2,49.0,39000,19.5,25.0,58.0,12.0,3850,AI Data Centers & EMS
Johor AI & JS-SEZ Hub,Johor,2021,8.1,56.0,43000,21.0,24.2,55.0,13.0,4050,AI Data Centers & EMS
Johor AI & JS-SEZ Hub,Johor,2022,18.5,67.0,49000,23.0,22.8,51.0,14.5,4320,AI Data Centers & EMS
Johor AI & JS-SEZ Hub,Johor,2023,24.9,72.0,56000,25.5,21.2,47.0,16.0,4620,AI Data Centers & EMS
Johor AI & JS-SEZ Hub,Johor,2024,33.6,86.0,64500,28.0,19.5,43.0,18.0,4950,AI Data Centers & EMS
Johor AI & JS-SEZ Hub,Johor,2025,39.4,101.0,73000,30.2,18.2,40.0,19.5,5280,AI Data Centers & EMS
Johor AI & JS-SEZ Hub,Johor,2026,44.8,116.0,82000,32.0,17.2,37.0,21.0,5620,AI Data Centers & EMS
Kuching Wafer & Power,Sarawak,2020,2.4,19.0,12500,18.0,29.0,25.0,62.0,3600,Analog Foundry & Solar
Kuching Wafer & Power,Sarawak,2021,3.5,22.5,14000,19.2,28.0,24.0,64.0,3780,Analog Foundry & Solar
Kuching Wafer & Power,Sarawak,2022,5.1,26.8,16000,20.5,26.8,23.0,66.0,3980,Analog Foundry & Solar
Kuching Wafer & Power,Sarawak,2023,6.8,29.2,18200,22.0,25.5,22.0,68.0,4200,Analog Foundry & Solar
Kuching Wafer & Power,Sarawak,2024,8.9,34.5,20800,23.5,24.2,21.0,70.0,4450,Analog Foundry & Solar
Kuching Wafer & Power,Sarawak,2025,10.6,39.8,23400,24.8,23.2,20.0,72.0,4700,Analog Foundry & Solar
Kuching Wafer & Power,Sarawak,2026,12.4,45.5,26200,26.0,22.4,19.0,74.0,4960,Analog Foundry & Solar`;

export const HUB_COLORS = {
  "Bayan Lepas Tech Hub": "#38bdf8",
  "Kulim Hi-Tech Park": "#a78bfa",
  "Selangor IC Design Hub": "#34d399",
  "Johor AI & JS-SEZ Hub": "#f59e0b",
  "Kuching Wafer & Power": "#fb7185",
};

export const CHIP_DATA = (() => {
  const lines = RAW_CSV.trim().split("\n");
  const headers = lines[0].split(",");
  const strCols = new Set(["hub", "state", "specialization"]);
  return lines.slice(1).map((line) => {
    const vals = line.split(",");
    const r = {};
    headers.forEach((h, i) => {
      r[h] = strCols.has(h) ? vals[i] : Number(vals[i]);
    });
    return r;
  });
})();

export function runTariffScenario({ usCnPct, usMyPct, capture, aiBoostPct, strictControls }) {
  const rows = CHIP_DATA.filter((r) => r.year === 2026);
  const gap = Math.max(0, usCnPct - usMyPct) / 100;
  const directMy = Math.max(0, usMyPct) / 100;
  const aiCycle = aiBoostPct / 100;

  let baseExp = 0, newExp = 0, baseFdi = 0, newFdi = 0;
  const hubs = rows.map((r) => {
    const usSh = r.us_export_pct / 100;
    const cnSh = r.china_export_pct / 100;
    const osatW = r.osat_share_pct / 100;

    const divPct = gap * capture * (0.20 + 0.14 * osatW);
    const lossPct = directMy * usSh * 1.35;
    const ctrlPct = strictControls ? 0.28 * cnSh : 0.04 * cnSh * (usCnPct / 100);
    const aiPct = aiCycle * (r.specialization.includes("AI") || r.specialization.includes("IC") ? 0.55 : 0.38);

    const netPct = divPct + aiPct - lossPct - ctrlPct;
    const expAfter = Math.max(1, r.ee_exports_rm_bn * (1 + netPct));
    const fdiAfter = Math.max(0.5, r.fdi_rm_bn * (1 + divPct * 1.65 - directMy * 0.95 + aiPct * 0.6));

    baseExp += r.ee_exports_rm_bn;
    newExp += expAfter;
    baseFdi += r.fdi_rm_bn;
    newFdi += fdiAfter;

    return {
      ...r,
      new_exports_rm_bn: expAfter,
      delta_exports_rm_bn: expAfter - r.ee_exports_rm_bn,
      net_pct: netPct * 100,
      new_fdi_rm_bn: fdiAfter,
    };
  });

  const deltaExp = newExp - baseExp;
  const deltaFdi = newFdi - baseFdi;
  const verdict = deltaExp >= 15 ? "NET CHINA+1 WINDFALL" : deltaExp >= -10 ? "RESILIENT / BALANCED" : "TARIFF SHOCK DOWNSIDE";
  return {
    baseExp,
    newExp,
    deltaExp,
    deltaExpPct: (deltaExp / Math.max(1, baseExp)) * 100,
    baseFdi,
    newFdi,
    deltaFdi,
    verdict,
    hubs,
  };
}

function gauss() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function runChipMonteCarlo({ usCnPct, usMyPct, capture, aiBoostPct, strictControls, nRuns = 1000 }) {
  const rows = CHIP_DATA.filter((r) => r.year === 2026);
  const totals = new Float64Array(nRuns);
  let sum = 0;

  for (let s = 0; s < nRuns; s++) {
    const tCn = Math.max(0, Math.min(120, usCnPct + gauss() * 14));
    const tMy = Math.max(0, Math.min(45, usMyPct + gauss() * 6.5));
    const aiD = Math.max(-20, Math.min(40, aiBoostPct + gauss() * 8)) / 100;
    const gap = Math.max(0, tCn - tMy) / 100;
    const dMy = tMy / 100;

    let tot = 0;
    for (const r of rows) {
      const usSh = r.us_export_pct / 100;
      const cnSh = r.china_export_pct / 100;
      const osatW = r.osat_share_pct / 100;
      const aiW = r.specialization.includes("AI") || r.specialization.includes("IC") ? 0.55 : 0.38;
      const net =
        gap * capture * (0.20 + 0.14 * osatW) +
        aiD * aiW -
        dMy * usSh * 1.35 -
        (strictControls ? 0.28 * cnSh : 0.04 * cnSh * (tCn / 100));
      tot += r.ee_exports_rm_bn * (1 + net);
    }
    totals[s] = tot;
    sum += tot;
  }

  const sorted = Float64Array.from(totals).sort();
  return {
    samples: sorted,
    mean: sum / nRuns,
    p05: sorted[Math.floor(nRuns * 0.05)],
    p95: sorted[Math.floor(nRuns * 0.95)],
    min: sorted[0],
    max: sorted[nRuns - 1],
  };
}
