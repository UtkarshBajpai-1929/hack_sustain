import { ArrowUpRight, Clock3, MapPin } from 'lucide-react';
import { formatCoordinates } from '../../utils/gpsUtils.js';
const severityLabel = { high: 'High', medium: 'Medium', low: 'Low', unverified: 'Unverified' };
function timeAgo(value) { const mins = Math.max(0, Math.floor((Date.now() - value) / 60000)); return mins < 1 ? 'Just now' : mins < 60 ? `${mins} min ago` : `${Math.floor(mins / 60)} hr ago`; }
export default function RecentDetections({ detections, mock }) {
  return <section id="history" className="panel recent-panel"><div className="panel-heading"><div><div className="eyebrow"><Clock3 size={14}/> ACTIVITY</div><h2>Recent detections</h2></div><a className="text-link" href="#history">View all <ArrowUpRight size={14}/></a></div>{mock && <div className="demo-note">Sample records · demo data, not verified detections</div>}
    <div className="detection-list">{detections.slice(0, 5).map(item=><article className="detection-row" key={item.id}><span className={`severity-marker ${item.severity}`}/><div className="detection-main"><div className="detection-title"><strong>{item.id}</strong><span className={`severity-badge ${item.severity}`}>{severityLabel[item.severity] || 'Unverified'}</span></div><span className="detection-location"><MapPin size={12}/>{formatCoordinates(item.latitude,item.longitude)}</span></div><div className="detection-time">{timeAgo(item.timestamp)}</div><span className="confidence">{Math.round((item.confidence || 0)*100)}%</span></article>)}</div>
  </section>;
}
