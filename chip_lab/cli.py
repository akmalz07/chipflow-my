"""CLI Executive Report for ChipFlow MY (`python -m chip_lab.cli`)."""

from __future__ import annotations

from .analytics import build_sqlite_db, monte_carlo_export_impact, run_sql_query, simulate_tariff_scenario


def run_demo() -> None:
    print("=" * 72)
    print("  CHIPFLOW MY — US-China Tariff War & Malaysia Semiconductor Analytics")
    print("=" * 72)

    conn = build_sqlite_db()
    q = run_sql_query(
        """
        SELECT hub, state, ee_exports_rm_bn, fdi_rm_bn, us_export_pct
        FROM malaysia_semicon_hubs WHERE year = 2026 ORDER BY ee_exports_rm_bn DESC
        """,
        conn,
    )
    print("\n[1] 2026 Malaysia Semiconductor Hubs (Penang, Kulim, Selangor, Johor, Kuching)")
    for r in q["rows"]:
        print(
            f"    {r['hub']:23s} ({r['state']:12s}) | Exports RM {r['ee_exports_rm_bn']:5.1f}B | "
            f"FDI RM {r['fdi_rm_bn']:4.1f}B | US Share {r['us_export_pct']}%"
        )

    windfall = simulate_tariff_scenario(us_tariff_on_china_pct=60, us_tariff_on_malaysia_pct=0, ai_demand_boost_pct=15)
    shock = simulate_tariff_scenario(us_tariff_on_china_pct=60, us_tariff_on_malaysia_pct=25, ai_demand_boost_pct=0, export_controls_strict=True)
    print("\n[2] US-China Tariff Scenarios (Malaysia Total E&E Exports)")
    print(
        f"    China+1 Windfall (60% CN / 0% MY) : RM {windfall['base_exports_rm_bn']}B -> "
        f"RM {windfall['new_exports_rm_bn']}B (+RM {windfall['delta_exports_rm_bn']}B, {windfall['verdict']})"
    )
    print(
        f"    Direct MY Tariff (25% MY + Ctrl)  : RM {shock['base_exports_rm_bn']}B -> "
        f"RM {shock['new_exports_rm_bn']}B ({shock['delta_exports_rm_bn']}B, {shock['verdict']})"
    )

    mc = monte_carlo_export_impact(us_tariff_on_china_mean=60, us_tariff_on_my_mean=12, n_runs=1000)
    print("\n[3] 1,000-Run Monte Carlo E&E Export Outlook")
    print(
        f"    Base: RM {mc['base_exports_rm_bn']}B | Expected: RM {mc['mean_exports_rm_bn']}B | "
        f"5% Downside VaR: RM {mc['p05_downside_rm_bn']}B | 95% Upside: RM {mc['p95_upside_rm_bn']}B"
    )
    print("\nLaunch the interactive BI Studio with: python app.py\n")


if __name__ == "__main__":
    run_demo()
