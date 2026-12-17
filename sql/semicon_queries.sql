-- ChipFlow MY: Production SQL Semiconductor & Trade Analytics Queries (SQLite / PostgreSQL)
-- Table: malaysia_semicon_hubs (5 Malaysia semiconductor hubs x 7 years, 2020-2026)

-- Q1: 2026 Malaysia Semiconductor Hubs Leaderboard (Exports, FDI & US Exposure)
SELECT
    hub,
    state,
    specialization,
    ee_exports_rm_bn,
    fdi_rm_bn,
    high_skill_jobs,
    us_export_pct,
    china_export_pct,
    eng_salary_rm
FROM malaysia_semicon_hubs
WHERE year = 2026
ORDER BY ee_exports_rm_bn DESC;

-- Q2: Cumulative China+1 FDI Inflows by Hub (2020 to 2026) using GROUP BY
SELECT
    hub,
    state,
    ROUND(SUM(fdi_rm_bn), 1) AS cumulative_fdi_rm_bn,
    ROUND(AVG(ee_exports_rm_bn), 1) AS avg_annual_exports_rm_bn,
    MAX(high_skill_jobs) - MIN(high_skill_jobs) AS net_jobs_created
FROM malaysia_semicon_hubs
GROUP BY hub, state
ORDER BY cumulative_fdi_rm_bn DESC;

-- Q3: Trade Realignment Shift (US vs China Export Share, 2020 -> 2026) using CTE
WITH span AS (
    SELECT
        hub,
        state,
        MAX(CASE WHEN year = 2020 THEN us_export_pct END) AS us_2020,
        MAX(CASE WHEN year = 2026 THEN us_export_pct END) AS us_2026,
        MAX(CASE WHEN year = 2020 THEN china_export_pct END) AS cn_2020,
        MAX(CASE WHEN year = 2026 THEN china_export_pct END) AS cn_2026,
        MAX(CASE WHEN year = 2020 THEN ee_exports_rm_bn END) AS exp_2020,
        MAX(CASE WHEN year = 2026 THEN ee_exports_rm_bn END) AS exp_2026
    FROM malaysia_semicon_hubs
    GROUP BY hub, state
)
SELECT
    hub,
    ROUND(us_2026 - us_2020, 1) AS us_share_shift_pp,
    ROUND(cn_2026 - cn_2020, 1) AS cn_share_shift_pp,
    ROUND((exp_2026 - exp_2020) * 100.0 / exp_2020, 1) AS export_growth_pct
FROM span
ORDER BY export_growth_pct DESC;

-- Q4: National Annual E&E Export & FDI Trajectory with YoY Growth (LAG Window)
WITH yearly AS (
    SELECT
        year,
        ROUND(SUM(ee_exports_rm_bn), 1) AS total_exports_rm_bn,
        ROUND(SUM(fdi_rm_bn), 1) AS total_fdi_rm_bn,
        SUM(high_skill_jobs) AS total_jobs
    FROM malaysia_semicon_hubs
    GROUP BY year
)
SELECT
    year,
    total_exports_rm_bn,
    LAG(total_exports_rm_bn) OVER (ORDER BY year) AS prev_exports_rm_bn,
    ROUND(
        (total_exports_rm_bn - LAG(total_exports_rm_bn) OVER (ORDER BY year)) * 100.0
        / LAG(total_exports_rm_bn) OVER (ORDER BY year),
        1
    ) AS yoy_export_pct,
    total_fdi_rm_bn,
    total_jobs
FROM yearly
ORDER BY year;

-- Q5: Front-End Wafer Moving Up the Value Chain (Kulim & Kuching vs OSAT Hubs, 2026)
SELECT
    hub,
    state,
    wafer_share_pct,
    osat_share_pct,
    eng_salary_rm,
    CASE
        WHEN wafer_share_pct >= 50.0 THEN 'Front-End Wafer Hub'
        WHEN osat_share_pct >= 50.0 THEN 'OSAT & Testing Core'
        ELSE 'IC Design / AI Infra'
    END AS value_chain_tier
FROM malaysia_semicon_hubs
WHERE year = 2026
ORDER BY wafer_share_pct DESC;

-- Q6: Top FDI Year for Each Malaysian Semiconductor Hub (RANK Window Function)
WITH ranked AS (
    SELECT
        hub,
        year,
        fdi_rm_bn,
        ee_exports_rm_bn,
        RANK() OVER (PARTITION BY hub ORDER BY fdi_rm_bn DESC) AS fdi_rank
    FROM malaysia_semicon_hubs
)
SELECT hub, year AS peak_fdi_year, fdi_rm_bn, ee_exports_rm_bn
FROM ranked
WHERE fdi_rank = 1
ORDER BY fdi_rm_bn DESC;
