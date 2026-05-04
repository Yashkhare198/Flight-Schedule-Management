# Flight Schedule Management Table

A high‑performance operations tool for viewing, searching, filtering, and managing flight data. Built with **React**, **TypeScript**, **Material UI**, and **react-window** for virtual scrolling.

## Features

- ✅ **Virtual scrolling** – Smoothly handles 200+ flight records using `react-window`.
- ✅ **Inline editing** – Edit date (`startDate` / `endDate`), time (`std` / `sta`), and `status` directly in the table. Simulated async save (800ms delay, 20% random failure). Loading indicator during save, automatic revert on error + visual error feedback.
- ✅ **Status toggle** – Instant switch between _Active_ / _Inactive_ (local state updated immediately).
- ✅ **Delete flights** – Single delete per row or bulk delete via multi‑selection + “Delete Selected” button.
- ✅ **Advanced filters** (all combined with **AND** logic): Date range (overlap logic), days of operation (multi‑select Monday–Sunday), Status, Airline (AOC), Body type. “Clear All” button resets every filter at once.
- ✅ **Live search** – By flight number, origin, or destination, works simultaneously with all active filters.
- ✅ **Fully client‑side** – JSON loaded once on mount; all operations are local state (no backend required).
- ✅ **Modern UI** – Gradient header, custom scrollbars, hover animations, responsive layout (Material UI).

## Tech Stack

React 18+ (TypeScript) / Vite / Material UI / react-window

## Setup Instructions

```bash
git clone https://github.com/your-username/flight-schedule-table.git && cd flight-schedule-table && npm install && npm run dev
```

Open http://localhost:5173. For production: npm run build.

Project Structure -

src/
├── components/ (FilterBar.tsx, FlightTable.tsx)
├── data/flights.json
├── hooks/useFlights.ts
├── types/flight.ts
├── App.tsx
├── main.tsx
└── index.css
