"""Unit tests verifying Malaysia semicon CSV, 6 SQLite queries, tariff model & Monte Carlo."""

from pathlib import Path
import unittest

from chip_lab.analytics import (
    build_sqlite_db,
    load_semicon_data,
    monte_carlo_export_impact,
    run_sql_query,
    simulate_tariff_scenario,
)

SQL_FILE = Path(__file__).resolve().parent.parent / "sql" / "semicon_queries.sql"


class TestChipFlowMY(unittest.TestCase):
    def test_csv_panel_integrity(self) -> None:
        rows = load_semicon_data()
        # 5 hubs x 7 years (2020-2026) = 35 rows
        self.assertEqual(len(rows), 35)
        self.assertEqual(len({r["hub"] for r in rows}), 5)
        self.assertEqual({r["year"] for r in rows}, {2020, 2021, 2022, 2023, 2024, 2025, 2026})

    def test_all_six_sql_queries_in_sqlite(self) -> None:
        raw = SQL_FILE.read_text(encoding="utf-8")
        stmts = []
        for chunk in raw.split(";"):
            lines = [ln for ln in chunk.splitlines() if not ln.strip().startswith("--")]
            s = "\n".join(lines).strip()
            if s:
                stmts.append(s)
        self.assertEqual(len(stmts), 6)

        conn = build_sqlite_db()
        try:
            for idx, stmt in enumerate(stmts, 1):
                res = run_sql_query(stmt, conn)
                self.assertGreater(res["row_count"], 0, f"SQL Q{idx} returned 0 rows")
        finally:
            conn.close()

    def test_china_plus_one_vs_direct_tariff_shock(self) -> None:
        windfall = simulate_tariff_scenario(us_tariff_on_china_pct=60, us_tariff_on_malaysia_pct=0, ai_demand_boost_pct=12)
        self.assertGreater(windfall["delta_exports_rm_bn"], 40.0)
        self.assertEqual(windfall["verdict"], "NET CHINA+1 WINDFALL")

        shock = simulate_tariff_scenario(
            us_tariff_on_china_pct=50,
            us_tariff_on_malaysia_pct=30,
            ai_demand_boost_pct=-5,
            export_controls_strict=True,
        )
        self.assertLess(shock["delta_exports_rm_bn"], -40.0)
        self.assertEqual(shock["verdict"], "TARIFF SHOCK DOWNSIDE")

    def test_monte_carlo_ordering(self) -> None:
        mc = monte_carlo_export_impact(n_runs=1000, seed=11)
        self.assertLess(mc["p05_downside_rm_bn"], mc["mean_exports_rm_bn"])
        self.assertGreater(mc["p95_upside_rm_bn"], mc["mean_exports_rm_bn"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
