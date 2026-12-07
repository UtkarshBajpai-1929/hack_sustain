import { ArrowUpRight } from 'lucide-react';
export default function StatCard({ icon: Icon, label, value, note, color, trend }) {
  return <article className="stat-card"><div className="stat-top"><span className={`stat-icon ${color}`}><Icon size={19}/></span>{trend && <span className="trend"><ArrowUpRight size={14}/>{trend}</span>}</div><p>{label}</p><div className="stat-bottom"><strong>{value}</strong><span>{note}</span></div></article>;
}
