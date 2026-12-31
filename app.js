let allSalesRows = [];

function formatMoney(amount) {
  return "$" + amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatPercent(ratio) {
  return (ratio * 100).toFixed(1) + "%";
}

function showError(message) {
  const banner = document.getElementById("status-banner");
  banner.textContent = message;
  banner.className = "status-banner error";

  document.getElementById("kpi-section").classList.add("hidden");
  document.getElementById("charts-section").classList.add("hidden");
}

function populateSelect(selectElement, options, defaultLabel) {
  selectElement.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "all";
  defaultOption.textContent = defaultLabel;
  selectElement.appendChild(defaultOption);

  for (const value of options) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = String(value);
    selectElement.appendChild(option);
  }
}

function updateKpiCards(kpis) {
  document.getElementById("kpi-revenue").textContent = formatMoney(kpis.totalRevenue);
  document.getElementById("kpi-profit").textContent = formatMoney(kpis.totalProfit);
  document.getElementById("kpi-margin").textContent = formatPercent(kpis.profitMargin);
}

/**
 * Filters rows based on current dropdown values and refreshes KPIs and charts.
 */
function updateDashboard() {
  const selectedRegion = document.getElementById("region-filter").value;
  const selectedYear = document.getElementById("year-filter").value;
  const emptyState = document.getElementById("empty-state");

  const filtered = filterRows(allSalesRows, selectedRegion, selectedYear);

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
  }

  const kpis = calculateKpis(filtered);
  updateKpiCards(kpis);

  const monthlyData = getMonthlyRevenue(filtered);
  const topProductsData = getTopProductsByRevenue(filtered, 10);
  const regionData = getRevenueByRegion(filtered);

  renderAllCharts(monthlyData, topProductsData, regionData);
}

async function initDashboard() {
  try {
    allSalesRows = await loadSalesData();

    const options = getFilterOptions(allSalesRows);
    const regionSelect = document.getElementById("region-filter");
    const yearSelect = document.getElementById("year-filter");

    populateSelect(regionSelect, options.regions, "All Regions");
    populateSelect(yearSelect, options.years, "All Years");

    regionSelect.addEventListener("change", updateDashboard);
    yearSelect.addEventListener("change", updateDashboard);

    updateDashboard();
  } catch (error) {
    showError(error.message);
  }
}

document.addEventListener("DOMContentLoaded", initDashboard);
