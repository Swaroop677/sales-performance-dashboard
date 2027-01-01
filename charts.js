let monthlyChart = null;
let topProductsChart = null;
let regionChart = null;

const SHORT_CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const FULL_CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

function formatCurrencyShort(value) {
  return SHORT_CURRENCY.format(Math.round(value));
}

function formatCurrencyFull(value) {
  return FULL_CURRENCY.format(Number(value));
}

function formatMonthLabel(monthKey) {
  const parts = String(monthKey).split("-");
  const year = parts[0];
  const monthIndex = Number(parts[1]) - 1;
  if (monthIndex >= 0 && monthIndex < 12) {
    return MONTH_NAMES[monthIndex] + " " + year;
  }
  return monthKey;
}

function destroyAllCharts() {
  if (monthlyChart) {
    monthlyChart.destroy();
    monthlyChart = null;
  }
  if (topProductsChart) {
    topProductsChart.destroy();
    topProductsChart = null;
  }
  if (regionChart) {
    regionChart.destroy();
    regionChart = null;
  }
}

function truncateLabel(text, maxLength) {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength - 3) + "...";
}

/**
 * Draws or replaces the Monthly Revenue line chart.
 */
function renderMonthlyChart(monthlyData) {
  const canvas = document.getElementById("monthly-revenue-chart");

  // Destroy previous instance so Chart.js does not reuse an active canvas
  if (monthlyChart) {
    monthlyChart.destroy();
  }

  const readableLabels = monthlyData.labels.map(formatMonthLabel);

  monthlyChart = new Chart(canvas, {
    type: "line",
    data: {
      labels: readableLabels,
      datasets: [{
        label: "Revenue",
        data: monthlyData.values,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.1)",
        fill: true,
        tension: 0.25
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (ctx) {
              return "Revenue: " + formatCurrencyFull(ctx.parsed.y);
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return formatCurrencyShort(value);
            }
          }
        }
      }
    }
  });
}

/**
 * Draws or replaces the Top 10 Products horizontal bar chart.
 */
function renderTopProductsChart(topProductsData) {
  const canvas = document.getElementById("top-products-chart");

  if (topProductsChart) {
    topProductsChart.destroy();
  }

  const fullNames = topProductsData.labels;
  const shortNames = fullNames.map(function (name) {
    return truncateLabel(name, 26);
  });

  topProductsChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: shortNames,
      datasets: [{
        label: "Revenue",
        data: topProductsData.values,
        backgroundColor: "#0ea5e9"
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: function (items) {
              const index = items[0].dataIndex;
              return fullNames[index];
            },
            label: function (ctx) {
              return "Revenue: " + formatCurrencyFull(ctx.parsed.x);
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return formatCurrencyShort(value);
            }
          }
        }
      }
    }
  });
}

/**
 * Draws or replaces the Revenue by Region bar chart.
 */
function renderRegionChart(regionData) {
  const canvas = document.getElementById("region-revenue-chart");

  if (regionChart) {
    regionChart.destroy();
  }

  regionChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: regionData.labels,
      datasets: [{
        label: "Revenue",
        data: regionData.values,
        backgroundColor: "#10b981"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (ctx) {
              return "Revenue: " + formatCurrencyFull(ctx.parsed.y);
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return formatCurrencyShort(value);
            }
          }
        }
      }
    }
  });
}

/**
 * Updates all three dashboard charts together.
 */
function renderAllCharts(monthlyData, topProductsData, regionData) {
  renderMonthlyChart(monthlyData);
  renderTopProductsChart(topProductsData);
  renderRegionChart(regionData);
}
