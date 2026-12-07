import { Activity, Bell, ChevronDown, Menu, RadioTower, ShieldCheck } from 'lucide-react';

export default function Header({ feedStatus }) {
  return <header className="topbar">
    <div className="brand"><div className="brand-mark"><Activity size={21} strokeWidth={2.6} /></div><div><strong>roadwatch<span>.</span></strong><small>INTELLIGENCE PLATFORM</small></div></div>
    <nav className="main-nav"><a className="active" href="#overview">Overview</a><a href="#map">Live map</a><a href="#history">Detection log</a></nav>
    <div className="topbar-right"><span className="feed-pill"><i className={feedStatus === 'connected' ? 'dot green' : 'dot'} />{feedStatus === 'connected' ? 'Live connection' : feedStatus === 'mock' ? 'Demo data' : 'Offline'}</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/><b className="notification-dot"/></button><div className="profile"><div className="avatar">JD</div><span>Jordan Davis</span><ChevronDown size={15}/></div><button className="mobile-menu" aria-label="Open menu"><Menu/></button></div>
  </header>;
}
