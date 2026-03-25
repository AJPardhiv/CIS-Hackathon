# ChainPulse AI

ChainPulse AI is a hackathon-ready smart supply chain monitoring and dynamic rerouting system.
It simulates real-time logistics operations, proactively detects disruptions, and recommends alternate routes.

## Stack

- Frontend: React + Vite + Tailwind CSS + Leaflet + Framer Motion
- Backend: Node.js + Express REST API
- AI/Logic: Lightweight risk scoring service (JS), mirrored in Python module
- Data: Static JSON files (in-memory simulation state)

## Project Structure

- `frontend/`: Interactive Batman-inspired dashboard and map UI
- `backend/`: REST API, risk engine, simulation and rerouting logic
- `ai/risk_model.py`: Python equivalent of risk scoring formula

## Features

- Live map with route polylines and shipment markers
- Risk scoring: `Risk = Traffic*0.4 + Weather*0.4 + DelayHistory*0.2`
- Status thresholds:
  - 0-40 SAFE
  - 41-70 WARNING
  - 71-100 CRITICAL
- Simulation controls:
  - Traffic spike
  - Storm
  - Roadblock
- Dynamic reroute recommendations when risk is critical
- Apply reroute action to switch route and reduce risk
- Auto-refresh polling every 5 seconds

## API Endpoints

- `GET /health`
- `GET /api/shipments`
- `POST /api/simulate`
  - body: `{ "type": "traffic" | "weather" | "roadblock" }`
- `GET /api/reroute/:shipmentId`
- `POST /api/reroute/:shipmentId/apply`

## Run Locally

### 1. Install dependencies

From project root:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Start both frontend and backend

From project root:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Demo Flow

1. Open dashboard and observe default risk colors across routes.
2. Click **Simulate Storm**.
3. Weather scores increase, critical routes turn red, and reroute suggestions appear.
4. Click **Apply Reroute** for a critical shipment.
5. Route path updates, risk lowers, and status returns toward safe/warning.

## Testing Checklist

- Validate `GET /api/shipments` returns computed risk and suggestions.
- Validate `POST /api/simulate` changes state and impacts risk/status.
- Validate `GET /api/reroute/:shipmentId` handles both suggestion and no-route cases.
- Validate `POST /api/reroute/:shipmentId/apply` updates route and lowers risk.
- Validate frontend auto-refresh updates every 5 seconds.

## Notes

- State is intentionally in-memory for quick hackathon demo speed.
- Static JSON seeds are loaded on server start and then mutated by simulation endpoints.
- No heavy ML dependency; focus is explainable risk and operational clarity.
