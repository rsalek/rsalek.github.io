"use strict";
const slider = document.getElementById("cache-hits");
const count = document.getElementById("cache-count");
const total = document.getElementById("cache-total");
function render() {
  const h = Number(slider.value);
  const baseline = 10 * (22000 + 2000 * 3) / 1e6;
  const billed = (10 * (2000 + 2000 * 3) + (10 - h) * 20000 * 1.25 + h * 20000 * 0.03) / 1e6;
  const pct = (billed / baseline - 1) * 100;
  count.textContent = String(h);
  total.textContent = "With caching: $" + billed.toFixed(4) + " (" + Math.abs(pct).toFixed(1) + "% " + (pct > 0 ? "higher" : "lower") + ")";
}
slider.addEventListener("input", render);
render();
document.getElementById("cache-controls").hidden = false;
