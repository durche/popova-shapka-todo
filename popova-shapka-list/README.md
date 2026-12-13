# ShapkaList — Popova Shapka group trip checklist

A shared packing/to-do list built with React + Vite, Express and SQLite.

## Requirements
- Node.js 18 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173. The Express API runs at http://localhost:4000 and creates `server/trip.sqlite` automatically.

## Features
- Add items, categories, quantities, who is bringing them, and notes
- Mark items as packed / not packed
- Filter by category or packed status
- Delete individual items or clear all packed items
- Progress, total items and remaining items counters
- SQLite persistence: items remain after restarting the app

## API
- `GET /api/items` — list items
- `POST /api/items` — create item
- `PATCH /api/items/:id` — update packed status
- `DELETE /api/items/:id` — delete item
- `DELETE /api/items` — delete all packed items

## Sharing with your group
The database is shared only when everyone uses the same running server. For a real group-accessible deployment, deploy the app and its persistent SQLite volume to a host, or switch to a hosted database. Do not use Vite's development server as a public production host.
