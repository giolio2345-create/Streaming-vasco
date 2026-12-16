import { Home, Compass, Bookmark, Blocks, Settings, Clapperboard } from 'lucide-react'
const links = [
  ['home', 'Início', Home], ['discover', 'Descobrir', Compass], ['library', 'Biblioteca', Bookmark],
  ['addons', 'Add-ons', Blocks], ['settings', 'Configurações', Settings]
]
export default function Sidebar({ page, setPage }) {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-icon"><Clapperboard size={21}/></div><span>Cine<span className="purple">Link</span></span></div>
    <nav>{links.map(([id, label, Icon]) => <button key={id} onClick={() => setPage(id)} className={`nav-item ${page === id ? 'active' : ''}`}><Icon size={19}/><span>{label}</span></button>)}</nav>
    <div className="sidebar-bottom"><span className="status-dot"/> Sua mídia, em um só lugar</div>
  </aside>
}