const apiBase = import.meta.env.VITE_API_BASE_URL || '';
const mode = import.meta.env.VITE_DETECTION_MODE || 'mock';
const endpoint = import.meta.env.VITE_DETECT_ENDPOINT || '/api/detect';

const sample = [
  { id: 'PW-2048', severity: 'high', confidence: 0.94, latitude: 37.7751, longitude: -122.4183, timestamp: Date.now() - 2 * 60_000 },
  { id: 'PW-2047', severity: 'medium', confidence: 0.87, latitude: 37.7737, longitude: -122.4212, timestamp: Date.now() - 11 * 60_000 },
  { id: 'PW-2046', severity: 'low', confidence: 0.73, latitude: 37.7781, longitude: -122.4147, timestamp: Date.now() - 24 * 60_000 },
  { id: 'PW-2045', severity: 'unverified', confidence: 0.58, latitude: 37.7717, longitude: -122.4163, timestamp: Date.now() - 43 * 60_000 },
  { id: 'PW-2044', severity: 'medium', confidence: 0.82, latitude: 37.7792, longitude: -122.4238, timestamp: Date.now() - 67 * 60_000 },
];

export function normalizeDetection(raw) {
  const location = raw?.location || {};
  const timestampValue = raw?.timestamp ?? raw?.detected_at ?? Date.now();
  const timestamp = typeof timestampValue === 'number' ? timestampValue : (Date.parse(timestampValue) || Date.now());
  const confidenceValue = Number(raw?.confidence ?? raw?.score ?? 0);
  return {
    ...raw,
    id: String(raw?.id ?? raw?.detection_id ?? raw?.pothole_id ?? ''),
    severity: String(raw?.severity || 'unverified').toLowerCase(),
    confidence: confidenceValue > 1 ? confidenceValue / 100 : confidenceValue,
    latitude: Number(raw?.latitude ?? location.latitude),
    longitude: Number(raw?.longitude ?? location.longitude),
    accuracy: Number(raw?.accuracy ?? location.accuracy),
    timestamp,
  };
}

export async function getDetections() {
  if (mode === 'mock') return sample.map(normalizeDetection);
  const url = `${apiBase}${import.meta.env.VITE_DETECTIONS_ENDPOINT || '/api/detections'}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load detections (${response.status})`);
  const payload = await response.json();
  return (Array.isArray(payload) ? payload : payload.detections || []).map(normalizeDetection);
}

// One request in flight and a bounded queue: overload drops the newest frame.
let inFlight = false;
const queue = [];
const MAX_QUEUE = 1;
export async function submitFrame(frame) {
  if (mode === 'mock') {
    await new Promise(resolve => setTimeout(resolve, 500));
    return null; // Mock frames never claim an AI result.
  }
  if (inFlight || queue.length >= MAX_QUEUE) return { skipped: true };
  queue.push(frame);
  inFlight = true;
  try {
    const item = queue.shift();
    const body = new FormData();
    body.append('frame', item.blob, 'frame.jpg');
    body.append('capturedAt', String(item.capturedAt));
    body.append('latitude', String(item.latitude ?? ''));
    body.append('longitude', String(item.longitude ?? ''));
    body.append('accuracy', String(item.accuracy ?? ''));
    body.append('sessionId', item.sessionId);
    const response = await fetch(`${apiBase}${endpoint}`, { method: 'POST', body });
    if (!response.ok) throw new Error(`Frame request failed (${response.status})`);
    return response.json();
  } finally {
    inFlight = false;
  }
}
