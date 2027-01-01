const CSV_PATH = "data/superstore.csv";

const REQUIRED_COLUMNS = [
  "Order Date",
  "Region",
  "Category",
  "Product Name",
  "Sales",
  "Profit"
];

/**
 * Decodes raw file bytes as UTF-8, falling back to Windows-1252.
 * Superstore CSV exports often contain Windows-1252 characters (such as
 * smart quotes or accented letters) that fail strict UTF-8 decoding.
 */
function decodeCsvBytes(buffer) {
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch (error) {
    text = new TextDecoder("windows-1252").decode(buffer);
  }

  // Strip UTF-8 BOM if present so the first header matches cleanly
  if (text.charCodeAt(0) === 0xfeff) {
    return text.slice(1);
  }
  return text;
}

/**
 * Parses a date string (supports YYYY-MM-DD and M/D/YYYY) into year and YYYY-MM key.
 */
function parseOrderDate(dateString) {
  if (!dateString) {
    return null;
  }

  const trimmed = String(dateString).trim();

  // Handle ISO format: YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(trimmed)) {
    const parts = trimmed.split("-");
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    if (year > 0 && month >= 1 && month <= 12) {
      return {
        year: year,
        monthKey: `${year}-${String(month).padStart(2, "0")}`
      };
    }
  }

  // Handle US Superstore format: M/D/YYYY or MM/DD/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
    const parts = trimmed.split("/");
    const month = Number(parts[0]);
    const year = Number(parts[2]);
    if (year > 0 && month >= 1 && month <= 12) {
      return {
        year: year,
        monthKey: `${year}-${String(month).padStart(2, "0")}`
      };
    }
  }

  // Fallback to native Date parsing for other valid date strings
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const year = parsed.getFullYear();
  const month = parsed.getMonth() + 1;
  return {
    year: year,
    monthKey: `${year}-${String(month).padStart(2, "0")}`
  };
}

/**
 * Converts a currency or numeric string (e.g. "$1,234.50") to a number.
 */
function parseNumber(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  if (!value) {
    return 0;
  }
  const cleaned = String(value).replace(/[$,\s]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

/**
 * Verifies that all expected columns exist in the parsed CSV headers.
 */
function validateHeaders(headers) {
  if (!Array.isArray(headers) || headers.length === 0) {
    throw new Error("The CSV file appears to be empty or has no header row.");
  }

  const missing = REQUIRED_COLUMNS.filter(function (col) {
    return !headers.includes(col);
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required column(s): ${missing.join(", ")}. ` +
      `Found headers: ${headers.join(", ")}.`
    );
  }
}

/**
 * Fetches, decodes, validates, and normalizes rows from data/superstore.csv.
 */
async function loadSalesData() {
  let response;
  try {
    response = await fetch(CSV_PATH);
  } catch (networkError) {
    throw new Error(
      `Could not load ${CSV_PATH}. Make sure you are running a local server (e.g. python -m http.server).`
    );
  }

  if (!response.ok) {
    throw new Error(
      `Could not find ${CSV_PATH} (HTTP ${response.status}). Place your CSV file at ${CSV_PATH}.`
    );
  }

  const buffer = await response.arrayBuffer();
  const csvText = decodeCsvBytes(buffer);

  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: function (header) {
      return header.trim();
    }
  });

  if (parsed.errors && parsed.errors.length > 0 && parsed.data.length === 0) {
    throw new Error(`Failed to parse CSV: ${parsed.errors[0].message}`);
  }

  validateHeaders(parsed.meta.fields);

  const normalizedRows = [];
  for (const row of parsed.data) {
    const dateInfo = parseOrderDate(row["Order Date"]);
    if (!dateInfo) {
      continue;
    }

    normalizedRows.push({
      year: dateInfo.year,
      monthKey: dateInfo.monthKey,
      region: String(row["Region"] || "Unknown").trim(),
      category: String(row["Category"] || "Unknown").trim(),
      productName: String(row["Product Name"] || "Unknown").trim(),
      sales: parseNumber(row["Sales"]),
      profit: parseNumber(row["Profit"])
    });
  }

  return normalizedRows;
}
