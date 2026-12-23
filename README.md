# Kurashi Project Planner

A React-based daily planner with a Tabulator data grid and JSON filesystem storage.

## Features

- Daily plan entry
- Actual work tracking
- Uncertain task notes
- Log / notes field per row
- Save and load planner data from `data/plan.json`
- Editable datagrid with row add/delete

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development frontend with backend proxy:
   ```bash
   npm run dev
   ```

3. For production build:
   ```bash
   npm run build
   npm start
   ```

The backend listens on `http://localhost:3000` and the Vite frontend runs on `http://localhost:5173` during development.
