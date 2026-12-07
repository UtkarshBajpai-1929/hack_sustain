import { Camera, Circle, Crosshair, MapPin, Play, Radio, Square, VideoOff } from 'lucide-react';
import { formatCoordinates } from '../../utils/gpsUtils.js';

export default function CameraPanel({ camera, gps, detectionActive, onStart, onStop, sessionTime, framesSent }) {
  const live = camera.status === 'connected';
  return <section className="panel camera-panel">
    <div className="panel-heading"><div><div className="eyebrow"><Camera size={14}/> CAMERA MONITORING</div><h2>Live field view</h2></div><span className={`status-chip ${live ? 'is-on' : ''}`}><i className={`dot ${live ? 'green' : ''}`}/>{live ? 'Camera connected' : camera.status === 'requesting' ? 'Requesting access' : 'Camera offline'}</span></div>
    <div className="video-frame">{live ? <video ref={camera.videoRef} autoPlay playsInline muted /> : <div className="video-empty"><div className="camera-outline"><VideoOff size={27}/></div><strong>Camera feed is off</strong><span>Start monitoring to view your live camera feed</span></div>}<div className="video-overlay-top"><span className="rec-status"><i className={`dot ${detectionActive ? 'red' : ''}`}/>{detectionActive ? 'DETECTION ACTIVE' : 'STANDBY'}</span><span className="resolution">1280 × 720</span></div><div className="video-overlay-bottom"><span><MapPin size={13}/>{formatCoordinates(gps.reading?.latitude, gps.reading?.longitude)}</span><span>GPS {gps.reading ? `±${Math.round(gps.reading.accuracy)} m` : '—'}</span></div></div>
    {(camera.error || gps.error) && <div className="inline-error">{camera.error || gps.error}</div>}
    <div className="camera-actions"><div className="camera-action-meta"><span><Crosshair size={15}/>{detectionActive ? 'Session in progress' : 'Ready to monitor'}</span>{detectionActive && <small>{sessionTime} · {framesSent} frames sent</small>}</div><div className="button-group">{!detectionActive ? <button className="button primary" onClick={onStart} disabled={camera.status === 'requesting'}><Play size={15} fill="currentColor"/>{camera.status === 'requesting' ? 'Connecting…' : 'Start detection'}</button> : <button className="button stop" onClick={onStop}><Square size={14} fill="currentColor"/>Stop detection</button>}</div></div>
    <div className="connection-row"><span><Radio size={14}/><i className={`dot ${live ? 'green' : ''}`}/>Camera</span><span><MapPin size={14}/><i className={`dot ${gps.status === 'connected' ? 'green' : ''}`}/>GPS {gps.status === 'connected' ? 'connected' : gps.status === 'requesting' ? 'searching' : 'waiting'}</span><span className="secure-note"><ShieldIcon/> Secure session</span></div>
  </section>;
}
function ShieldIcon() { return <Circle size={12}/>; }
