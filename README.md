# Sales Performance Dashboard

A plain HTML, CSS, and JavaScript dashboard that reads Superstore sales data from a CSV file in the browser and displays KPIs and interactive charts.

## Setup

1. Create a `data/` folder in the project root (if it does not exist yet).
2. Place your CSV file at `data/superstore.csv`.
3. Make sure the CSV includes these required columns:
   - `Order Date`
   - `Region`
   - `Category`
   - `Product Name`
   - `Sales`
   - `Profit`

> **Note:** If you are using the Superstore CSV dataset, the figures shown in the dashboard are sample data for practice and demonstration.

## How to Run

Browsers block `fetch()` requests to local files (`file://`), so serve the project with Python's built-in HTTP server from the project root:

```bash
python -m http.server
```

*(On macOS or Linux, if `python` is not found, use `python3 -m http.server`.)*

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Demo Mode

Click **Take a tour** in the header to start a 9-step guided walkthrough of the dashboard. Use **Next**, **Back**, and **Exit** (or press `Esc`) to navigate. The tour uses live numbers from your loaded CSV and restores your previous filter selections when it ends.

## What Each File Does

- `index.html` — Page structure, Region/Category/Year filter dropdowns, Reset filters button, active filters summary, KPI cards, chart canvases, and CDN script tags (PapaParse `5.4.1` and Chart.js `4.4.7`).
- `style.css` — Responsive layout (laptop and phone), accessible focus outlines, card styling, and loading/error/empty-state banners.
- `data.js` — Fetches `data/superstore.csv`, handles UTF-8 / Windows-1252 encoding, validates required headers, and normalizes rows.
- `kpi.js` — Pure calculation functions for filtering rows, computing KPIs, and aggregating chart data (no DOM code).
- `charts.js` — Creates and updates the three Chart.js charts (Monthly Revenue with readable month labels, Top 10 Products sorted highest to lowest with shortened axis labels and full-name tooltips, and Revenue by Region sorted highest to lowest).
- `demo.js` — Powers the step-by-step "Take a tour" walkthrough using live data and restores user filters on exit.
- `app.js` — Connects the filters and Reset button to `data.js`, `kpi.js`, and `charts.js`, and manages loading, error, and empty states without leaving stale charts.
- `README.md` — Setup, run instructions, and file overview.
