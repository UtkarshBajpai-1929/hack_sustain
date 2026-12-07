export function connectDetectionSocket(onDetection, onStatus = () => {}) {
  const mode = import.meta.env.VITE_DETECTION_MODE || 'mock';
  if (mode === 'mock') {
    onStatus('mock');
    // A clearly labelled sample event keeps the dashboard's live-update path testable.
    const timer = window.setInterval(() => onDetection({ id: `DEMO-${Date.now()}`, severity: 'unverified', confidence: 0.61, latitude: 37.7749 + (Math.random() - .5) * .008, longitude: -122.4194 + (Math.random() - .5) * .008, timestamp: Date.now(), mock: true }), 30000);
    return () => { window.clearInterval(timer); onStatus('closed'); };
  }
  const configured = import.meta.env.VITE_DETECTIONS_WS_URL;
  const url = configured || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/detections`;
  const socket = new WebSocket(url);
  socket.onopen = () => onStatus('connected');
  socket.onclose = () => onStatus('disconnected');
  socket.onerror = () => onStatus('error');
  socket.onmessage = event => {
    try { onDetection(JSON.parse(event.data)); } catch { console.warn('Ignored invalid detection event'); }
  };
  return () => { socket.close(); onStatus('closed'); };
}
