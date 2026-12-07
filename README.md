# Roadwatch frontend

React + Vite dashboard for camera-assisted road monitoring. It contains no Python backend or inference code. The default `mock` mode is visibly labelled and its seeded/periodic sample events are not AI results.

## Run locally

```sh
npm install
npm run dev
```

Camera and geolocation browser APIs require `localhost` or HTTPS and user permission. Set `VITE_DETECTION_MODE=backend` to enable HTTP/WebSocket calls. Copy `.env.example` to `.env.local` and set the backend origin and routes for your environment. `VITE_CAPTURE_FPS` defaults to `2`.

## Frontend layout

- `src/components/`: reusable header, statistics, camera panel, Leaflet map, and history list.
- `src/hooks/`: camera lifecycle, GPS watch, frame sampling, and detection socket lifecycle.
- `src/services/`: mock/backend HTTP adapter and WebSocket adapter.
- `src/utils/`: JPEG extraction and nearest GPS reading helpers.
- `src/App.jsx`: page-level state; detection events are deduplicated by ID and drive counts, history, and markers.

## Proposed backend contract

- `POST /api/detect`: `multipart/form-data` fields `frame` (JPEG), `capturedAt` (epoch ms), `latitude`, `longitude`, `accuracy` (metres), and `sessionId`. Return a detection object or no result. The frontend never sends the full video.
- `GET /api/detections`: JSON array or `{ "detections": [...] }`.
- `WS /ws/detections`: one JSON detection object per event.

Detection fields accepted by the frontend: `id` or `detection_id`, `severity` (`high`, `medium`, `low`, or `unverified`), `confidence` (0–1 or percent), `timestamp` (epoch ms or ISO 8601), and either top-level `latitude`/`longitude` or a nested `location` object with coordinates and optional `accuracy`. The adapter in `src/services/detectionService.js` normalizes these shapes. Agree the exact request and response schema with the backend owner before switching to backend mode.

The client sends one frame request at a time and skips samples while a request is active. GPS values describe the camera frame's nearest available device reading; they are approximate and are not asserted as the exact pothole position.
