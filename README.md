# ChipFlow MY 🇲🇾 — US–China Tariff War & Malaysia Semiconductor Supply Chain Analytics

An end-to-end **Data Analytics & Economic Policy Case Study** analyzing Malaysia's semiconductor hubs (**Bayan Lepas / Pulau Pinang**, **Kulim Hi-Tech Park / Kedah**, **Selangor IC Design Hub**, **Johor AI & JS-SEZ**, and **Kuching Wafer & Power**) under the US–China tech tariff war and **"China+1"** supply-chain diversification strategy.

**Live Interactive Dashboard:** https://akmalz07.github.io/chipflow-my/

## Business Problem & Executive Findings

Malaysia accounts for **~13% of global semiconductor assembly, testing, and packaging (ATP/OSAT)** and **E&E represents ~40% of Malaysia's total exports**. This project quantifies Malaysia's geopolitical tightrope:

1. **Penang + Kulim = Twin Northern Silicon Engine**: Bayan Lepas anchors Malaysia's E&E export scale (`RM 308B` in 2026), while Kulim Hi-Tech Park has aggressively moved upstream into **front-end SiC power wafer fabrication** (`67%` wafer share, `RM 38.6B` annual FDI).
2. **The Tariff Arbitrage Tightrope**: Under a wide US tariff gap (`60%` US tariff on China, `0%` direct tariff on Malaysia + AI chip demand), Malaysia captures a **+RM 118.3B China+1 export windfall**. However, a **25% direct US tariff on Malaysian chips** plus strict export controls flips the outcome to a **−RM 73.9B export contraction**.
3. **Value-Chain Upgrading (National Semiconductor Strategy — NSS)**: Selangor IC Design commands Malaysia's highest chip engineer compensation (`RM 6,280` avg), while Johor JS-SEZ captures AI data-center capex—diversifying Malaysia beyond lower-margin backend assembly.

## Analytics Stack & Architecture

- **Structured Panel Dataset (`data/malaysia_semicon_hubs.csv`)**: 5 hubs × 7 years (2020–2026) covering E&E exports, approved FDI, high-skill engineering jobs, US vs. China export shares, OSAT vs. wafer fab mix, and average engineering salaries.
- **Production SQL (`sql/semicon_queries.sql`)**: 6 SQLite-verified analytical queries using `GROUP BY`, CTEs (`WITH`), `LAG()` YoY growth, `RANK() OVER (PARTITION BY ...)`, and `CASE WHEN` value-chain tiers.
- **Python & NumPy Risk Engine (`chip_lab/`)**: Tariff diversion/contraction elasticity model + 1,000-run Monte Carlo export distribution (`5%` downside / `95%` upside) + CLI (`python -m chip_lab.cli`).
- **Executive BI Dashboard (`web/`)**: Zero-build interactive web dashboard (Hubs & FDI, US–China Tariff Stress-Tester + Monte Carlo Histogram, and Interactive SQL Workbench).

## Quickstart

```bash
# Run CLI analytics summary
python -m chip_lab.cli

# Launch local dashboard + SQLite JSON API (http://127.0.0.1:8086)
python app.py

# Run full unit & server integration tests
python -m unittest discover -s tests -v
```
