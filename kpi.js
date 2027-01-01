// Pure calculation functions for KPIs and chart datasets (no DOM code).

/**
 * Extracts sorted unique regions, categories, and years for filter dropdowns.
 */
function getFilterOptions(rows) {
  const regionSet = new Set();
  const categorySet = new Set();
  const yearSet = new Set();

  for (const row of rows) {
    if (row.region) {
      regionSet.add(row.region);
    }
    if (row.category) {
      categorySet.add(row.category);
    }
    if (row.year) {
      yearSet.add(row.year);
    }
  }

  const regions = Array.from(regionSet).sort();
  const categories = Array.from(categorySet).sort();
  const years = Array.from(yearSet).sort(function (a, b) {
    return b - a;
  });

  return { regions: regions, categories: categories, years: years };
}

/**
 * Returns rows matching the selected region, category, and year.
 */
function filterRows(rows, selectedRegion, selectedCategory, selectedYear) {
  return rows.filter(function (row) {
    const matchesRegion =
      selectedRegion === "all" || row.region === selectedRegion;
    const matchesCategory =
      selectedCategory === "all" || row.category === selectedCategory;
    const matchesYear =
      selectedYear === "all" || row.year === Number(selectedYear);

    return matchesRegion && matchesCategory && matchesYear;
  });
}

/**
 * Computes total revenue, total profit, and profit margin.
 * Returns 0 margin when total revenue is 0 to avoid division by zero.
 */
function calculateKpis(rows) {
  let totalRevenue = 0;
  let totalProfit = 0;

  for (const row of rows) {
    totalRevenue += row.sales;
    totalProfit += row.profit;
  }

  const profitMargin = totalRevenue === 0 ? 0 : totalProfit / totalRevenue;

  return {
    totalRevenue: totalRevenue,
    totalProfit: totalProfit,
    profitMargin: profitMargin
  };
}

/**
 * Aggregates revenue by YYYY-MM month key, sorted chronologically.
 */
function getMonthlyRevenue(rows) {
  const totalsByMonth = {};

  for (const row of rows) {
    const key = row.monthKey;
    totalsByMonth[key] = (totalsByMonth[key] || 0) + row.sales;
  }

  const labels = Object.keys(totalsByMonth).sort();
  const values = labels.map(function (month) {
    return totalsByMonth[month];
  });

  return { labels: labels, values: values };
}

/**
 * Aggregates revenue by product and returns the top N products sorted highest first.
 */
function getTopProductsByRevenue(rows, limit) {
  const maxItems = limit || 10;
  const totalsByProduct = {};

  for (const row of rows) {
    const name = row.productName;
    totalsByProduct[name] = (totalsByProduct[name] || 0) + row.sales;
  }

  const sortedEntries = Object.entries(totalsByProduct).sort(function (a, b) {
    return b[1] - a[1];
  });

  const topEntries = sortedEntries.slice(0, maxItems);

  return {
    labels: topEntries.map(function (entry) { return entry[0]; }),
    values: topEntries.map(function (entry) { return entry[1]; })
  };
}

/**
 * Aggregates revenue by region, sorted highest first.
 */
function getRevenueByRegion(rows) {
  const totalsByRegion = {};

  for (const row of rows) {
    const region = row.region;
    totalsByRegion[region] = (totalsByRegion[region] || 0) + row.sales;
  }

  const sortedEntries = Object.entries(totalsByRegion).sort(function (a, b) {
    return b[1] - a[1];
  });

  return {
    labels: sortedEntries.map(function (entry) { return entry[0]; }),
    values: sortedEntries.map(function (entry) { return entry[1]; })
  };
}
