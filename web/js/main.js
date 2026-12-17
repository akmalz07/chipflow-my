/**
 * ChipFlow MY entry point — tab switcher and module bootstrap.
 */

import { initHubsTab } from "./hubs-ui.js";
import { initTariffTab } from "./tariff-sim-ui.js";
import { initChipSQLTab } from "./sql-brief-ui.js";

function setupTabs() {
  const buttons = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".tab-panel");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        p.classList.toggle("active", p.id === `tab-${target}`);
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  initHubsTab();
  initTariffTab();
  initChipSQLTab();
});
