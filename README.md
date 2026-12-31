# Sales Performance Dashboard

A plain HTML, CSS, and JavaScript dashboard that reads Superstore sales data from a CSV file in the browser and displays KPIs and interactive charts.

## Setup

1. Create a `data/` folder in the project root (if it does not exist yet).
2. Place your CSV file at `data/superstore.csv`.
3. Make sure the CSV includes these required columns:
   - `Order Date`
   - `Region`
   - `Product Name`
   - `Sales`
   - `Profit`

## How to Run

Browsers block `fetch()` requests to local files (`file://`), so serve the project with Python's built-in HTTP server from the project root:

```bash
python -m http.server
```

*(On macOS or Linux, if `python` is not found, use `python3 -m http.server`.)*

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## What Each File Does

- `index.html` — Page structure, filter dropdowns, KPI cards, chart canvases, and CDN script tags (PapaParse `5.4.1` and Chart.js `4.4.7`).
- `style.css` — Layout, responsive grid, card styling, and error/empty-state banners.
- `data.js` — Fetches `data/superstore.csv`, handles UTF-8 / Windows-1252 encoding, validates required headers, and normalizes rows.
- `kpi.js` — Pure calculation functions for filtering rows, computing KPIs, and aggregating chart data (no DOM code).
- `charts.js` — Creates and updates the three Chart.js charts (Monthly Revenue, Top 10 Products, Revenue by Region).
- `app.js` — Connects the dropdown filters to `data.js`, `kpi.js`, and `charts.js`, and handles errors and empty states.
- `README.md` — Setup, run instructions, and file overview.
