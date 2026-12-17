/**
 * Tab 3: Interactive SQL Semiconductor Workbench (6 Pre-Built SQLite-Verified Queries + Ad-Hoc Runner).
 */

import { CHIP_DATA } from "./dataset.js";

const QUERIES = {
  q1: {
    sql: `SELECT hub, state, specialization, ee_exports_rm_bn, fdi_rm_bn,
       high_skill_jobs, us_export_pct, china_export_pct, eng_salary_rm
FROM malaysia_semicon_hubs
WHERE year = 2026
ORDER BY ee_exports_rm_bn DESC;`,
    run: () => ({
      columns: ["hub", "state", "specialization", "ee_exports_rm_bn", "fdi_rm_bn", "high_skill_jobs", "us_export_pct", "china_export_pct", "eng_salary_rm"],
      rows: CHIP_DATA.filter((r) => r.year === 2026)
        .sort((a, b) => b.ee_exports_rm_bn - a.ee_exports_rm_bn)
        .map((r) => [r.hub, r.state, r.specialization, r.ee_exports_rm_bn, r.fdi_rm_bn, r.high_skill_jobs, r.us_export_pct, r.china_export_pct, r.eng_salary_rm]),
    }),
  },
  q2: {
    sql: `SELECT hub, state,
       ROUND(SUM(fdi_rm_bn), 1) AS cumulative_fdi_rm_bn,
       ROUND(AVG(ee_exports_rm_bn), 1) AS avg_annual_exports_rm_bn,
       MAX(high_skill_jobs) - MIN(high_skill_jobs) AS net_jobs_created
FROM malaysia_semicon_hubs
GROUP BY hub, state
ORDER BY cumulative_fdi_rm_bn DESC;`,
    run: () => {
      const byHub = new Map();
      for (const r of CHIP_DATA) {
        if (!byHub.has(r.hub)) byHub.set(r.hub, []);
        byHub.get(r.hub).push(r);
      }
      const rows = [...byHub.entries()]
        .map(([hub, list]) => {
          const cumFdi = list.reduce((s, x) => s + x.fdi_rm_bn, 0);
          const avgExp = list.reduce((s, x) => s + x.ee_exports_rm_bn, 0) / list.length;
          const jobs = list.map((x) => x.high_skill_jobs);
          return [hub, list[0].state, Number(cumFdi.toFixed(1)), Number(avgExp.toFixed(1)), Math.max(...jobs) - Math.min(...jobs)];
        })
        .sort((a, b) => b[2] - a[2]);
      return {
        columns: ["hub", "state", "cumulative_fdi_rm_bn", "avg_annual_exports_rm_bn", "net_jobs_created"],
        rows,
      };
    },
  },
  q3: {
    sql: `WITH span AS (
  SELECT hub, state,
         MAX(CASE WHEN year = 2020 THEN us_export_pct END) AS us_2020,
         MAX(CASE WHEN year = 2026 THEN us_export_pct END) AS us_2026,
         MAX(CASE WHEN year = 2020 THEN china_export_pct END) AS cn_2020,
         MAX(CASE WHEN year = 2026 THEN china_export_pct END) AS cn_2026,
         MAX(CASE WHEN year = 2020 THEN ee_exports_rm_bn END) AS exp_2020,
         MAX(CASE WHEN year = 2026 THEN ee_exports_rm_bn END) AS exp_2026
  FROM malaysia_semicon_hubs
  GROUP BY hub, state
)
SELECT hub,
       ROUND(us_2026 - us_2020, 1) AS us_share_shift_pp,
       ROUND(cn_2026 - cn_2020, 1) AS cn_share_shift_pp,
       ROUND((exp_2026 - exp_2020) * 100.0 / exp_2020, 1) AS export_growth_pct
FROM span
ORDER BY export_growth_pct DESC;`,
    run: () => {
      const hubs = [...new Set(CHIP_DATA.map((r) => r.hub))];
      const rows = hubs
        .map((hub) => {
          const r20 = CHIP_DATA.find((x) => x.hub === hub && x.year === 2020);
          const r26 = CHIP_DATA.find((x) => x.hub === hub && x.year === 2026);
          const usShift = Number((r26.us_export_pct - r20.us_export_pct).toFixed(1));
          const cnShift = Number((r26.china_export_pct - r20.china_export_pct).toFixed(1));
          const growth = Number((((r26.ee_exports_rm_bn - r20.ee_exports_rm_bn) * 100) / r20.ee_exports_rm_bn).toFixed(1));
          return [hub, usShift, cnShift, growth];
        })
        .sort((a, b) => b[3] - a[3]);
      return {
        columns: ["hub", "us_share_shift_pp", "cn_share_shift_pp", "export_growth_pct"],
        rows,
      };
    },
  },
  q4: {
    sql: `WITH yearly AS (
  SELECT year,
         ROUND(SUM(ee_exports_rm_bn), 1) AS total_exports_rm_bn,
         ROUND(SUM(fdi_rm_bn), 1) AS total_fdi_rm_bn,
         SUM(high_skill_jobs) AS total_jobs
  FROM malaysia_semicon_hubs
  GROUP BY year
)
SELECT year, total_exports_rm_bn,
       LAG(total_exports_rm_bn) OVER (ORDER BY year) AS prev_exports_rm_bn,
       ROUND((total_exports_rm_bn - LAG(total_exports_rm_bn) OVER (ORDER BY year)) * 100.0
             / LAG(total_exports_rm_bn) OVER (ORDER BY year), 1) AS yoy_export_pct,
       total_fdi_rm_bn, total_jobs
FROM yearly
ORDER BY year;`,
    run: () => {
      const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
      let prev = null;
      const rows = years.map((yr) => {
        const list = CHIP_DATA.filter((r) => r.year === yr);
        const totE = Number(list.reduce((s, x) => s + x.ee_exports_rm_bn, 0).toFixed(1));
        const totF = Number(list.reduce((s, x) => s + x.fdi_rm_bn, 0).toFixed(1));
        const totJ = list.reduce((s, x) => s + x.high_skill_jobs, 0);
        const yoy = prev === null ? null : Number((((totE - prev) * 100) / prev).toFixed(1));
        const row = [yr, totE, prev, yoy, totF, totJ];
        prev = totE;
        return row;
      });
      return {
        columns: ["year", "total_exports_rm_bn", "prev_exports_rm_bn", "yoy_export_pct", "total_fdi_rm_bn", "total_jobs"],
        rows,
      };
    },
  },
  q5: {
    sql: `SELECT hub, state, wafer_share_pct, osat_share_pct, eng_salary_rm,
       CASE
         WHEN wafer_share_pct >= 50.0 THEN 'Front-End Wafer Hub'
         WHEN osat_share_pct >= 50.0 THEN 'OSAT & Testing Core'
         ELSE 'IC Design / AI Infra'
       END AS value_chain_tier
FROM malaysia_semicon_hubs
WHERE year = 2026
ORDER BY wafer_share_pct DESC;`,
    run: () => ({
      columns: ["hub", "state", "wafer_share_pct", "osat_share_pct", "eng_salary_rm", "value_chain_tier"],
      rows: CHIP_DATA.filter((r) => r.year === 2026)
        .sort((a, b) => b.wafer_share_pct - a.wafer_share_pct)
        .map((r) => [
          r.hub,
          r.state,
          r.wafer_share_pct,
          r.osat_share_pct,
          r.eng_salary_rm,
          r.wafer_share_pct >= 50 ? "Front-End Wafer Hub" : r.osat_share_pct >= 50 ? "OSAT & Testing Core" : "IC Design / AI Infra",
        ]),
    }),
  },
  q6: {
    sql: `WITH ranked AS (
  SELECT hub, year, fdi_rm_bn, ee_exports_rm_bn,
         RANK() OVER (PARTITION BY hub ORDER BY fdi_rm_bn DESC) AS fdi_rank
  FROM malaysia_semicon_hubs
)
SELECT hub, year AS peak_fdi_year, fdi_rm_bn, ee_exports_rm_bn
FROM ranked
WHERE fdi_rank = 1
ORDER BY fdi_rm_bn DESC;`,
    run: () => {
      const hubs = [...new Set(CHIP_DATA.map((r) => r.hub))];
      const rows = hubs
        .map((hub) => {
          const top = CHIP_DATA.filter((x) => x.hub === hub).sort((a, b) => b.fdi_rm_bn - a.fdi_rm_bn)[0];
          return [top.hub, top.year, top.fdi_rm_bn, top.ee_exports_rm_bn];
        })
        .sort((a, b) => b[2] - a[2]);
      return {
        columns: ["hub", "peak_fdi_year", "fdi_rm_bn", "ee_exports_rm_bn"],
        rows,
      };
    },
  },
};

function runAdHocSelect(sql) {
  const clean = sql.trim().replace(/;+$/, "");
  if (!/^select\b/i.test(clean)) {
    throw new Error("Only read-only SELECT queries are supported in the browser workbench.");
  }
  let data = [...CHIP_DATA];
  const whereMatch = clean.match(/\bwhere\s+(.+?)(?:\border\s+by\b|\blimit\b|$)/i);
  if (whereMatch) {
    const conds = whereMatch[1].split(/\band\b/i);
    for (const c of conds) {
      const m = c.trim().match(/^(\w+)\s*(=|>=|<=|>|<)\s*['"]?([^'"]+)['"]?$/);
      if (!m) continue;
      const [, col, op, raw] = m;
      const num = Number(raw);
      data = data.filter((r) => {
        const v = r[col];
        if (v === undefined) return false;
        if (op === "=") return String(v).toLowerCase() === raw.toLowerCase();
        if (op === ">") return Number(v) > num;
        if (op === "<") return Number(v) < num;
        if (op === ">=") return Number(v) >= num;
        if (op === "<=") return Number(v) <= num;
        return true;
      });
    }
  }
  const orderMatch = clean.match(/\border\s+by\s+(\w+)(?:\s+(asc|desc))?/i);
  if (orderMatch) {
    const [, col, dir] = orderMatch;
    const mult = (dir || "asc").toLowerCase() === "desc" ? -1 : 1;
    data.sort((a, b) => (a[col] > b[col] ? mult : a[col] < b[col] ? -mult : 0));
  }
  const limitMatch = clean.match(/\blimit\s+(\d+)/i);
  if (limitMatch) data = data.slice(0, Number(limitMatch[1]));

  const selMatch = clean.match(/^select\s+(.+?)\s+from\b/i);
  const allCols = Object.keys(CHIP_DATA[0]);
  const cols =
    !selMatch || selMatch[1].trim() === "*"
      ? allCols
      : selMatch[1]
          .split(",")
          .map((s) => s.trim().split(/\s+as\s+/i)[0].trim())
          .filter((c) => allCols.includes(c));
  const finalCols = cols.length ? cols : allCols;
  return {
    columns: finalCols,
    rows: data.map((r) => finalCols.map((c) => r[c])),
  };
}

export function initChipSQLTab() {
  const presetsWrap = document.getElementById("chip-sql-presets");
  const editor = document.getElementById("chip-sql-editor");
  const meta = document.getElementById("chip-sql-meta");
  const table = document.getElementById("chip-sql-table");
  const runBtn = document.getElementById("btn-run-chip-sql");

  let activeKey = "q1";

  function renderTable({ columns, rows }, sourceNote) {
    meta.textContent = `Returned ${rows.length} rows · ${sourceNote}`;
    const thead = `<thead><tr>${columns.map((c) => `<th>${c}</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${rows
      .map(
        (row) =>
          `<tr>${row
            .map((v) => {
              if (v === null || v === undefined) return `<td class="muted">NULL</td>`;
              if (typeof v === "number") return `<td class="cyan-txt">${v.toLocaleString()}</td>`;
              return `<td>${v}</td>`;
            })
            .join("")}</tr>`
      )
      .join("")}</tbody>`;
    table.innerHTML = thead + tbody;
  }

  function executeCurrent() {
    const text = editor.value.trim();
    const matched = Object.values(QUERIES).find((q) => q.sql.trim() === text);
    try {
      if (matched) {
        renderTable(matched.run(), "SQLite-verified analytical query");
      } else {
        renderTable(runAdHocSelect(text), "Ad-hoc client-side SQL filter");
      }
    } catch (err) {
      meta.textContent = `SQL Error: ${err.message}`;
      table.innerHTML = "";
    }
  }

  presetsWrap.querySelectorAll(".sql-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      presetsWrap.querySelectorAll(".sql-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeKey = btn.dataset.q;
      editor.value = QUERIES[activeKey].sql;
      executeCurrent();
    });
  });

  runBtn.addEventListener("click", executeCurrent);
  editor.value = QUERIES.q1.sql;
  executeCurrent();
}
