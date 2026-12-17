"""Malaysia Semiconductor Hub Analytics, SQLite Engine & US-China Tariff Stress-Tester."""

from __future__ import annotations

import csv
from pathlib import Path
import sqlite3
from typing import Dict, List, Optional
import numpy as np

DATA_CSV = Path(__file__).resolve().parent.parent / "data" / "malaysia_semicon_hubs.csv"


def load_semicon_data(csv_path: Path = DATA_CSV) -> List[Dict[str, object]]:
    rows: List[Dict[str, object]] = []
    with open(csv_path, "r", encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            rows.append(
                {
                    "hub": r["hub"],
                    "state": r["state"],
                    "year": int(r["year"]),
                    "fdi_rm_bn": float(r["fdi_rm_bn"]),
                    "ee_exports_rm_bn": float(r["ee_exports_rm_bn"]),
                    "high_skill_jobs": int(r["high_skill_jobs"]),
                    "us_export_pct": float(r["us_export_pct"]),
                    "china_export_pct": float(r["china_export_pct"]),
                    "osat_share_pct": float(r["osat_share_pct"]),
                    "wafer_share_pct": float(r["wafer_share_pct"]),
                    "eng_salary_rm": float(r["eng_salary_rm"]),
                    "specialization": r["specialization"],
                }
            )
    return rows


def build_sqlite_db(rows: Optional[List[Dict[str, object]]] = None) -> sqlite3.Connection:
    data = rows if rows is not None else load_semicon_data()
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE malaysia_semicon_hubs (
            hub TEXT NOT NULL,
            state TEXT NOT NULL,
            year INTEGER NOT NULL,
            fdi_rm_bn REAL NOT NULL,
            ee_exports_rm_bn REAL NOT NULL,
            high_skill_jobs INTEGER NOT NULL,
            us_export_pct REAL NOT NULL,
            china_export_pct REAL NOT NULL,
            osat_share_pct REAL NOT NULL,
            wafer_share_pct REAL NOT NULL,
            eng_salary_rm REAL NOT NULL,
            specialization TEXT NOT NULL
        )
        """
    )
    conn.executemany(
        """
        INSERT INTO malaysia_semicon_hubs VALUES (
            :hub, :state, :year, :fdi_rm_bn, :ee_exports_rm_bn, :high_skill_jobs,
            :us_export_pct, :china_export_pct, :osat_share_pct, :wafer_share_pct,
            :eng_salary_rm, :specialization
        )
        """,
        data,
    )
    conn.commit()
    return conn


def run_sql_query(sql: str, conn: Optional[sqlite3.Connection] = None) -> Dict[str, object]:
    cleaned = sql.strip().rstrip(";")
    first = cleaned.split()[0].upper() if cleaned else ""
    if first not in ("SELECT", "WITH"):
        raise ValueError("Only read-only SELECT / WITH queries are permitted.")
    own = conn is None
    db = conn if conn is not None else build_sqlite_db()
    try:
        cur = db.execute(cleaned)
        cols = [d[0] for d in cur.description] if cur.description else []
        res = [dict(r) for r in cur.fetchall()]
        return {"columns": cols, "rows": res, "row_count": len(res)}
    finally:
        if own:
            db.close()


def simulate_tariff_scenario(
    year: int = 2026,
    us_tariff_on_china_pct: float = 50.0,      # 0% to 100%
    us_tariff_on_malaysia_pct: float = 0.0,    # 0% to 40% direct US tariff risk on MY chips
    china_plus_one_capture: float = 0.65,      # 0.0 to 1.0 (how well MY captures diverted orders)
    ai_demand_boost_pct: float = 12.0,         # -15% to +35% global AI/data-center demand cycle
    export_controls_strict: bool = False,      # strict US AI-chip transshipment/China controls
) -> Dict[str, object]:
    """Model China+1 trade diversion gains vs. direct US tariff & export-control drag across 5 hubs."""
    rows = [r for r in load_semicon_data() if r["year"] == year]
    tariff_gap = max(0.0, us_tariff_on_china_pct - us_tariff_on_malaysia_pct) / 100.0
    direct_my = max(0.0, us_tariff_on_malaysia_pct) / 100.0
    ai_cycle = ai_demand_boost_pct / 100.0

    hub_results = []
    base_exports = 0.0
    new_exports = 0.0
    base_fdi = 0.0
    new_fdi = 0.0

    for r in rows:
        us_share = r["us_export_pct"] / 100.0
        cn_share = r["china_export_pct"] / 100.0
        osat_w = r["osat_share_pct"] / 100.0

        # 1. China+1 Trade Diversion Gain (stronger when tariff gap is wide & hub has OSAT/AI capacity)
        diversion_pct = tariff_gap * china_plus_one_capture * (0.20 + 0.14 * osat_w)

        # 2. Direct US Tariff Loss on Malaysia's US-bound exports (price elasticity ~1.35)
        direct_loss_pct = direct_my * us_share * 1.35

        # 3. Export Controls / China Supply-Chain Drag
        control_drag_pct = (0.28 * cn_share) if export_controls_strict else (0.04 * cn_share * (us_tariff_on_china_pct / 100.0))

        # 4. Global AI Server & Data Center Demand Cycle
        ai_gain_pct = ai_cycle * (0.55 if "AI" in r["specialization"] or "IC" in r["specialization"] else 0.38)

        net_pct = diversion_pct + ai_gain_pct - direct_loss_pct - control_drag_pct
        exp_after = max(1.0, r["ee_exports_rm_bn"] * (1.0 + net_pct))
        fdi_after = max(0.5, r["fdi_rm_bn"] * (1.0 + diversion_pct * 1.65 - direct_my * 0.95 + ai_gain_pct * 0.6))

        base_exports += r["ee_exports_rm_bn"]
        new_exports += exp_after
        base_fdi += r["fdi_rm_bn"]
        new_fdi += fdi_after

        hub_results.append(
            {
                "hub": r["hub"],
                "state": r["state"],
                "base_exports_rm_bn": round(r["ee_exports_rm_bn"], 1),
                "new_exports_rm_bn": round(exp_after, 1),
                "delta_exports_rm_bn": round(exp_after - r["ee_exports_rm_bn"], 2),
                "net_pct": round(net_pct * 100.0, 1),
                "base_fdi_rm_bn": round(r["fdi_rm_bn"], 1),
                "new_fdi_rm_bn": round(fdi_after, 1),
            }
        )

    delta_exp = new_exports - base_exports
    delta_fdi = new_fdi - base_fdi
    verdict = "NET CHINA+1 WINDFALL" if delta_exp >= 15 else ("RESILIENT / BALANCED" if delta_exp >= -10 else "TARIFF SHOCK DOWNSIDE")

    return {
        "year": year,
        "base_exports_rm_bn": round(base_exports, 1),
        "new_exports_rm_bn": round(new_exports, 1),
        "delta_exports_rm_bn": round(delta_exp, 1),
        "delta_exports_pct": round((delta_exp / max(1.0, base_exports)) * 100.0, 2),
        "base_fdi_rm_bn": round(base_fdi, 1),
        "new_fdi_rm_bn": round(new_fdi, 1),
        "delta_fdi_rm_bn": round(delta_fdi, 1),
        "verdict": verdict,
        "hubs": hub_results,
    }


def monte_carlo_export_impact(
    us_tariff_on_china_mean: float = 55.0,
    us_tariff_on_my_mean: float = 10.0,
    china_plus_one_capture: float = 0.65,
    ai_demand_mean: float = 10.0,
    n_runs: int = 1000,
    seed: Optional[int] = 42,
) -> Dict[str, float]:
    """1,000-run Monte Carlo distribution of Malaysia total E&E exports (RM Billion)."""
    rng = np.random.default_rng(seed)
    rows = [r for r in load_semicon_data() if r["year"] == 2026]
    base_exp = np.array([r["ee_exports_rm_bn"] for r in rows])
    us_sh = np.array([r["us_export_pct"] / 100.0 for r in rows])
    cn_sh = np.array([r["china_export_pct"] / 100.0 for r in rows])
    osat_w = np.array([r["osat_share_pct"] / 100.0 for r in rows])
    ai_w = np.array([0.55 if ("AI" in r["specialization"] or "IC" in r["specialization"]) else 0.38 for r in rows])

    t_cn = np.clip(rng.normal(us_tariff_on_china_mean, 14.0, size=n_runs), 0.0, 120.0)
    t_my = np.clip(rng.normal(us_tariff_on_my_mean, 7.5, size=n_runs), 0.0, 50.0)
    ai_d = np.clip(rng.normal(ai_demand_mean, 8.0, size=n_runs), -20.0, 40.0) / 100.0

    gap = np.maximum(0.0, t_cn - t_my) / 100.0
    my_t = t_my / 100.0

    net = (
        gap[:, None] * china_plus_one_capture * (0.20 + 0.14 * osat_w[None, :])
        + ai_d[:, None] * ai_w[None, :]
        - my_t[:, None] * us_sh[None, :] * 1.35
        - 0.04 * cn_sh[None, :] * (t_cn[:, None] / 100.0)
    )
    totals = np.sum(base_exp[None, :] * (1.0 + net), axis=1)

    return {
        "base_exports_rm_bn": round(float(np.sum(base_exp)), 1),
        "mean_exports_rm_bn": round(float(np.mean(totals)), 1),
        "p05_downside_rm_bn": round(float(np.percentile(totals, 5)), 1),
        "p95_upside_rm_bn": round(float(np.percentile(totals, 95)), 1),
    }
