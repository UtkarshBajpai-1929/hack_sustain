import { CircleMarker, MapContainer, Popup, TileLayer, ZoomControl } from 'react-leaflet';
import { MapPin, Maximize2 } from 'lucide-react';
import { formatCoordinates } from '../../utils/gpsUtils.js';

const colors = { high: '#e85655', medium: '#ee9b42', low: '#e4c545', unverified: '#84909b' };
const defaultCenter = [37.7749, -122.4194];
function prettyTime(value) { return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(value)); }

export default function DetectionMap({ detections, gpsReading }) {
  const center = gpsReading ? [gpsReading.latitude, gpsReading.longitude] : defaultCenter;
  return <section id="map" className="panel map-panel"><div className="panel-heading"><div><div className="eyebrow"><MapPin size={14}/> GEOSPATIAL OVERVIEW</div><h2>Detection map</h2></div><button className="map-control" aria-label="Map view"><Maximize2 size={15}/></button></div>
    <div className="map-canvas"><MapContainer center={center} zoom={14} zoomControl={false} scrollWheelZoom className="leaflet-map"><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><ZoomControl position="bottomright"/>{detections.filter(d => Number.isFinite(Number(d.latitude)) && Number.isFinite(Number(d.longitude))).map(d => <CircleMarker key={d.id} center={[Number(d.latitude), Number(d.longitude)]} radius={8} pathOptions={{ color: '#fff', weight: 2, fillColor: colors[d.severity] || colors.unverified, fillOpacity: .95 }}><Popup><div className="map-popup"><strong>{d.id}</strong><span className={`severity-text ${d.severity}`}>{d.severity}</span><span>Confidence · {Math.round((d.confidence || 0) * 100)}%</span><span>{formatCoordinates(d.latitude, d.longitude)}</span><small>{prettyTime(d.timestamp)}</small></div></Popup></CircleMarker>)}</MapContainer><div className="map-count"><span className="map-count-mark"><MapPin size={15}/></span><span><strong>{detections.length} locations</strong><small>Within current view</small></span></div></div>
    <div className="map-legend">{[['high','High'],['medium','Medium'],['low','Low'],['unverified','Unverified']].map(([key,label])=><span key={key}><i style={{background:colors[key]}}/>{label}</span>)}</div>
  </section>;
}
