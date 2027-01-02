// Step-by-step guided tour (Demo Mode) using live data from the loaded CSV.

let tourActive = false;
let tourStepIndex = 0;
let savedFilters = null;
let highlightedElement = null;

function buildTourSteps() {
  const kpis = calculateKpis(allSalesRows);
  const options = getFilterOptions(allSalesRows);
  const monthly = getMonthlyRevenue(allSalesRows);
  const topProducts = getTopProductsByRevenue(allSalesRows, 10);
  const regions = getRevenueByRegion(allSalesRows);

  // Find the peak month from the actual monthly revenue series
  let peakMonthLabel = "N/A";
  let peakMonthValue = 0;
  for (let i = 0; i < monthly.labels.length; i += 1) {
    if (monthly.values[i] > peakMonthValue) {
      peakMonthValue = monthly.values[i];
      peakMonthLabel = formatMonthLabel(monthly.labels[i]);
    }
  }

  const topProductName = topProducts.labels[0] || "N/A";
  const topProductValue = topProducts.values[0] || 0;
  const topRegionName = regions.labels[0] || "N/A";
  const topRegionValue = regions.values[0] || 0;

  return [
    {
      targetId: "page-header",
      title: "Welcome to the Sales Performance Dashboard",
      body:
        "This dashboard summarizes sales revenue, profit, and trends from your CSV file (" +
        allSalesRows.length.toLocaleString("en-US") +
        " orders). It answers: how is the business performing overall and across regions and products?"
    },
    {
      targetId: "filters-section",
      title: "Interactive Filters",
      body:
        "Slice the data across " +
        options.regions.length +
        " regions, " +
        options.categories.length +
        " categories, and " +
        options.years.length +
        " years, or click Reset filters. This answers: how do results change for a specific part of the business?"
    },
    {
      targetId: "kpi-revenue-card",
      title: "Total Revenue",
      body:
        "Shows total sales revenue across all loaded orders (currently " +
        formatMoney(kpis.totalRevenue) +
        "). It answers: how much money did sales bring in?"
    },
    {
      targetId: "kpi-profit-card",
      title: "Total Profit",
      body:
        "Shows total profit across all loaded orders (currently " +
        formatMoney(kpis.totalProfit) +
        "). It answers: how much money remained after costs?"
    },
    {
      targetId: "kpi-margin-card",
      title: "Profit Margin",
      body:
        "Calculated as Total Profit divided by Total Revenue (" +
        formatMoney(kpis.totalProfit) +
        " / " +
        formatMoney(kpis.totalRevenue) +
        " = " +
        formatPercent(kpis.profitMargin) +
        "). It answers: how much profit is earned per dollar of sales?"
    },
    {
      targetId: "chart-monthly-card",
      title: "Monthly Revenue",
      body:
        "Tracks revenue month by month, peaking in " +
        peakMonthLabel +
        " at " +
        formatMoney(peakMonthValue) +
        ". It answers: are sales growing, shrinking, or seasonal over time?"
    },
    {
      targetId: "chart-products-card",
      title: "Top 10 Products by Revenue",
      body:
        "Ranks the 10 highest-earning products, led by \"" +
        topProductName +
        "\" at " +
        formatMoney(topProductValue) +
        ". It answers: which products drive the most revenue?"
    },
    {
      targetId: "chart-region-card",
      title: "Revenue by Region",
      body:
        "Compares revenue across regions, with " +
        topRegionName +
        " leading at " +
        formatMoney(topRegionValue) +
        ". It answers: which regions contribute the most sales?"
    },
    {
      targetId: null,
      title: "How This Dashboard Works",
      body:
        "Data flows in five steps inside your browser: CSV (data/superstore.csv) \u2192 parsing (data.js + PapaParse) \u2192 filtering (kpi.js) \u2192 calculations (kpi.js) \u2192 charts (charts.js + Chart.js). All " +
        allSalesRows.length.toLocaleString("en-US") +
        " rows are processed locally with no backend."
    }
  ];
}

function clearHighlight() {
  if (highlightedElement) {
    highlightedElement.classList.remove("tour-highlight");
    highlightedElement = null;
  }
}

function renderTourStep() {
  const steps = buildTourSteps();
  const step = steps[tourStepIndex];

  clearHighlight();

  if (step.targetId) {
    const target = document.getElementById(step.targetId);
    if (target) {
      target.classList.add("tour-highlight");
      highlightedElement = target;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center"
      });
    }
  }

  document.getElementById("tour-step-count").textContent =
    "Step " + (tourStepIndex + 1) + " of " + steps.length;
  document.getElementById("tour-title").textContent = step.title;
  document.getElementById("tour-body").textContent = step.body;

  const backBtn = document.getElementById("tour-back-btn");
  const nextBtn = document.getElementById("tour-next-btn");

  backBtn.disabled = tourStepIndex === 0;
  nextBtn.textContent = tourStepIndex === steps.length - 1 ? "Finish" : "Next";
}

function saveUserFilters() {
  return {
    region: document.getElementById("region-filter").value,
    category: document.getElementById("category-filter").value,
    year: document.getElementById("year-filter").value
  };
}

function restoreUserFilters(filters) {
  if (!filters) {
    return;
  }
  document.getElementById("region-filter").value = filters.region;
  document.getElementById("category-filter").value = filters.category;
  document.getElementById("year-filter").value = filters.year;
  updateDashboard();
}

function startTour() {
  if (allSalesRows.length === 0) {
    return;
  }

  // Save current filters and temporarily show all data so every card and chart is visible
  savedFilters = saveUserFilters();
  resetFilters();

  tourActive = true;
  tourStepIndex = 0;

  document.getElementById("tour-backdrop").classList.remove("hidden");
  document.getElementById("tour-popup").classList.remove("hidden");

  renderTourStep();
  document.getElementById("tour-next-btn").focus();
}

function endTour() {
  if (!tourActive) {
    return;
  }

  tourActive = false;
  clearHighlight();

  document.getElementById("tour-backdrop").classList.add("hidden");
  document.getElementById("tour-popup").classList.add("hidden");

  restoreUserFilters(savedFilters);
  savedFilters = null;

  document.getElementById("take-tour-btn").focus();
}

function enableDemoTour() {
  const tourBtn = document.getElementById("take-tour-btn");
  if (!tourBtn) {
    return;
  }

  tourBtn.disabled = allSalesRows.length === 0;

  tourBtn.addEventListener("click", startTour);
  document.getElementById("tour-exit-btn").addEventListener("click", endTour);
  document.getElementById("tour-backdrop").addEventListener("click", endTour);

  document.getElementById("tour-back-btn").addEventListener("click", function () {
    if (tourStepIndex > 0) {
      tourStepIndex -= 1;
      renderTourStep();
    }
  });

  document.getElementById("tour-next-btn").addEventListener("click", function () {
    const steps = buildTourSteps();
    if (tourStepIndex < steps.length - 1) {
      tourStepIndex += 1;
      renderTourStep();
    } else {
      endTour();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && tourActive) {
      endTour();
    }
  });
}
