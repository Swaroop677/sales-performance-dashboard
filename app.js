let allSalesRows = [];

const MONEY_FORMAT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function formatMoney(amount) {
  return MONEY_FORMAT.format(amount);
}

function formatPercent(ratio) {
  return (ratio * 100).toFixed(1) + "%";
}

function showError(message) {
  const banner = document.getElementById("status-banner");
  banner.textContent = message;
  banner.className = "status-banner error";
  banner.setAttribute("role", "alert");

  destroyAllCharts();
  document.getElementById("filters-section").classList.add("hidden");
  document.getElementById("kpi-section").classList.add("hidden");
  document.getElementById("charts-section").classList.add("hidden");
}

function hideStatusBanner() {
  const banner = document.getElementById("status-banner");
  banner.className = "status-banner hidden";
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

function updateActiveFiltersSummary(region, category, year) {
  const activeParts = [];
  if (region !== "all") {
    activeParts.push("Region: " + region);
  }
  if (category !== "all") {
    activeParts.push("Category: " + category);
  }
  if (year !== "all") {
    activeParts.push("Year: " + year);
  }

  const summary = document.getElementById("active-filters");
  const resetBtn = document.getElementById("reset-filters-btn");

  if (activeParts.length === 0) {
    summary.textContent = "Active filters: None (showing all data)";
    resetBtn.disabled = true;
  } else {
    summary.textContent = "Active filters: " + activeParts.join(" | ");
    resetBtn.disabled = false;
  }
}

/**
 * Filters rows based on current dropdown values and refreshes KPIs and charts.
 */
function updateDashboard() {
  const selectedRegion = document.getElementById("region-filter").value;
  const selectedCategory = document.getElementById("category-filter").value;
  const selectedYear = document.getElementById("year-filter").value;
  const emptyState = document.getElementById("empty-state");
  const chartsSection = document.getElementById("charts-section");

  updateActiveFiltersSummary(selectedRegion, selectedCategory, selectedYear);

  const filtered = filterRows(
    allSalesRows,
    selectedRegion,
    selectedCategory,
    selectedYear
  );

  const kpis = calculateKpis(filtered);
  updateKpiCards(kpis);

  // Hide charts and destroy old instances when no rows match so no blank/stale chart shows
  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    chartsSection.classList.add("hidden");
    destroyAllCharts();
    return;
  }

  emptyState.classList.add("hidden");
  chartsSection.classList.remove("hidden");

  const monthlyData = getMonthlyRevenue(filtered);
  const topProductsData = getTopProductsByRevenue(filtered, 10);
  const regionData = getRevenueByRegion(filtered);

  renderAllCharts(monthlyData, topProductsData, regionData);
}

function resetFilters() {
  document.getElementById("region-filter").value = "all";
  document.getElementById("category-filter").value = "all";
  document.getElementById("year-filter").value = "all";
  updateDashboard();
}

async function initDashboard() {
  try {
    allSalesRows = await loadSalesData();
    hideStatusBanner();
    document.getElementById("kpi-section").classList.remove("hidden");

    const options = getFilterOptions(allSalesRows);
    const regionSelect = document.getElementById("region-filter");
    const categorySelect = document.getElementById("category-filter");
    const yearSelect = document.getElementById("year-filter");

    populateSelect(regionSelect, options.regions, "All Regions");
    populateSelect(categorySelect, options.categories, "All Categories");
    populateSelect(yearSelect, options.years, "All Years");

    regionSelect.addEventListener("change", updateDashboard);
    categorySelect.addEventListener("change", updateDashboard);
    yearSelect.addEventListener("change", updateDashboard);
    document
      .getElementById("reset-filters-btn")
      .addEventListener("click", resetFilters);

    updateDashboard();
    enableDemoTour();
  } catch (error) {
    showError(error.message);
  }
}

document.addEventListener("DOMContentLoaded", initDashboard);
