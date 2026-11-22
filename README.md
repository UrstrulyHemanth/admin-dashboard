# Admin Dashboard – User Analytics & CSS Generator
React (Vite) + Node/Express. Data is simulated and persisted to server/db.json.

## Run (Node 18+)
    npm run install:all
    npm run dev          # API :4000, UI http://localhost:5173

## Production
    npm run build && npm start   # everything on http://localhost:4000

## Structure
    server/data.js    sample GeoIP table, IP validation, request generator
    server/index.js   REST API, JSON persistence
    client/src/       App shell, api.js (fetch + polling hook), charts.jsx, components.jsx, pages/*
