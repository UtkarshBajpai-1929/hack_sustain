import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, CircleHelp, Clock3, Crosshair, MapPin, ShieldCheck, Signal, Siren, Waves } from 'lucide-react';
import Header from './components/Layout/Header.jsx';
import StatCard from './components/Dashboard/StatCard.jsx';
import CameraPanel from './components/Camera/CameraPanel.jsx';
import DetectionMap from './components/Map/DetectionMap.jsx';
import RecentDetections from './components/Dashboard/RecentDetections.jsx';
import { useCamera } from './hooks/useCamera.js';
import { useGeolocation } from './hooks/useGeolocation.js';
import { useFrameCapture } from './hooks/useFrameCapture.js';
import { useDetectionSocket } from './hooks/useDetectionSocket.js';
import { getDetections, normalizeDetection } from './services/detectionService.js';
import { formatCoordinates } from './utils/gpsUtils.js';

const isMock = (import.meta.env.VITE_DETECTION_MODE || 'mock') === 'mock';
const captureFps = Number(import.meta.env.VITE_CAPTURE_FPS || 2);
export default function App() {
  const camera = useCamera();
  const [active, setActive] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [feedStatus, setFeedStatus] = useState('connecting');
  const gps = useGeolocation(active);

  useEffect(() => {
    let mounted = true;
    getDetections().then(rows => { if (mounted) setDetections(rows); }).catch(error => { if (mounted) setLoadError(error.message); }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const addDetection = useCallback(item => {
    const detection = normalizeDetection(item);
    if (!detection.id) return;
    setDetections(current => current.some(d => d.id === detection.id) ? current : [detection, ...current].slice(0, 100));
  }, []);
  const { sent } = useFrameCapture({ active, videoRef: camera.videoRef, gpsReading: gps.reading, sessionId, fps: captureFps, onError: setLoadError, onDetection: addDetection });
  const setSocketStatus = useCallback(setFeedStatus, []);
  useDetectionSocket(addDetection, setSocketStatus);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [active, startedAt]);

  const start = async () => {
    const ok = await camera.start();
    if (ok) { const id = `session-${crypto.randomUUID?.() || Date.now()}`; setSessionId(id); setStartedAt(Date.now()); setElapsed(0); setActive(true); }
  };
  const stop = () => { setActive(false); camera.stop(); };
  const counts = useMemo(() => detections.reduce((acc, item) => { acc.total++; if (item.severity in acc) acc[item.severity]++; return acc; }, { total: 0, high: 0, medium: 0, low: 0 }), [detections]);
  const clock = `${String(Math.floor(elapsed / 60)).padStart(2,'0')}:${String(elapsed % 60).padStart(2,'0')}`;

  return <div className="app-shell"><Header feedStatus={feedStatus}/><main id="overview" className="dashboard">
    <section className="welcome-row"><div><div className="date-label">MONDAY, DECEMBER 07, 2026 <span className="date-line"/></div><h1>Road overview</h1><p>Monitor road conditions and manage live field detections.</p></div><div className="area-select"><span className="area-pin"><MapPin size={16}/></span><span><small>MONITORING AREA</small><strong>San Francisco, CA</strong></span><span className="area-caret">⌄</span></div></section>
    {isMock && <div className="demo-banner"><CircleHelp size={16}/><span><strong>Demo mode</strong> Showing sample records and sample live events. No pothole inference is running.</span><span className="demo-tag">MOCK DATA</span></div>}
    {loadError && <div className="global-error"><AlertTriangle size={15}/>{loadError}<button onClick={()=>setLoadError('')}>Dismiss</button></div>}
    <section className="stats-grid"><StatCard icon={Crosshair} label="Total detections" value={loading ? '—' : counts.total.toLocaleString()} note="All recorded" color="blue" trend="12.8%"/><StatCard icon={Siren} label="High severity" value={loading ? '—' : counts.high} note="Needs attention" color="red"/><StatCard icon={Waves} label="Medium severity" value={loading ? '—' : counts.medium} note="Monitor closely" color="orange"/><StatCard icon={Activity} label="Low severity" value={loading ? '—' : counts.low} note="Minor impact" color="yellow"/></section>
    <section className="main-grid"><CameraPanel camera={camera} gps={gps} detectionActive={active} onStart={start} onStop={stop} sessionTime={clock} framesSent={sent}/><DetectionMap detections={detections} gpsReading={gps.reading}/></section>
    <section className="bottom-grid"><RecentDetections detections={detections} mock={isMock}/><section className="panel field-panel"><div className="panel-heading"><div><div className="eyebrow"><Signal size={14}/> FIELD STATUS</div><h2>Connection health</h2></div><span className="health-state"><i className="dot green"/>Operational</span></div><div className="health-rows"><div className="health-row"><span className="health-icon camera-tone"><Activity size={17}/></span><span className="health-copy"><strong>Camera feed</strong><small>{camera.status === 'connected' ? 'Video stream active' : camera.status === 'error' ? 'Needs attention' : 'Not started'}</small></span><span className={`health-indicator ${camera.status === 'connected' ? 'ok' : ''}`}>{camera.status === 'connected' ? 'Connected' : 'Standby'}</span></div><div className="health-row"><span className="health-icon gps-tone"><MapPin size={17}/></span><span className="health-copy"><strong>GPS location</strong><small>{gps.reading ? formatCoordinates(gps.reading.latitude,gps.reading.longitude) : gps.status === 'error' ? gps.error : 'Awaiting location permission'}</small></span><span className={`health-indicator ${gps.status === 'connected' ? 'ok' : ''}`}>{gps.status === 'connected' ? '±'+Math.round(gps.reading.accuracy)+' m' : gps.status === 'error' ? 'Unavailable' : 'Searching'}</span></div><div className="health-row"><span className="health-icon api-tone"><ShieldCheck size={17}/></span><span className="health-copy"><strong>Detection service</strong><small>{isMock ? 'Sample data feed' : 'Backend event stream'}</small></span><span className={`health-indicator ${feedStatus === 'connected' || feedStatus === 'mock' ? 'ok' : ''}`}>{feedStatus === 'mock' ? 'Demo' : feedStatus === 'connected' ? 'Connected' : 'Offline'}</span></div></div><div className="field-foot"><span><Clock3 size={13}/>{active ? `Session ${clock}` : 'No active session'}</span><span><ArrowUpRight size={13}/> {sent} frames submitted</span></div></section></section>
    <footer className="page-footer"><span>ROADWATCH <b>·</b> ROAD SAFETY OPERATIONS</span><span>Frame sampling at {captureFps} FPS · GPS readings are approximate</span></footer>
  </main></div>;
}
