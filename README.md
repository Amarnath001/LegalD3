# Legal Analytics Dashboard

Interactive legal analytics dashboard built with React, TypeScript, D3, and SVG. The app helps explore litigation trends by outcome, judge, court, and filing timeline using responsive charts and a searchable case table.

## Features

- Global filter panel (Practice Area, Court, Year, Outcome) with instant dashboard updates
- KPI cards for total cases, settlement rate, average damages, and average duration
- D3 + SVG visualizations:
  - Case outcomes bar chart
  - Case filing timeline line chart
  - Judge plaintiff win rate horizontal bar chart
- Tooltip interactions and smooth transitions on filter changes
- Searchable case table with outcome badges and formatted currency
- Empty states across charts/table for no-match filter scenarios
- Responsive layout tuned for desktop, tablet, and mobile

## Tech Stack

- React
- TypeScript
- D3.js
- SVG
- Vite
- Plain CSS

## Why This Project Matters

Legal analytics products are often data-dense and hard to scan. This project demonstrates how to convert complex litigation datasets into clear, interactive, and decision-friendly visual interfaces. It focuses on practical UX patterns used in real analytics products: global filtering, trend visualization, sortable summaries, and discoverable tabular search.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Resume Bullet

- Built a portfolio-grade legal analytics dashboard with React, TypeScript, and D3, featuring global cross-filtering, responsive SVG visualizations, tooltip-driven interactions, and searchable case intelligence tables.

## Future Improvements

- Add URL-synced filters and search params for shareable views
- Add drill-down modals for judge/court detail pages
- Add export actions (CSV/PDF snapshot)
- Add automated tests for helper functions and component rendering
- Add dark mode theme and accessibility contrast presets
