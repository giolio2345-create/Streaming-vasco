import { Play, Plus, Check } from 'lucide-react'
export default function MediaCard({ item, onClick, saved, onToggle }) {
  return <article className="media-card">
    <button className="poster-button" onClick={() => onClick(item)} aria-label={`Ver ${item.title}`}>
      <img src={item.poster} alt={item.title} loading="lazy"/>
      <span className="poster-overlay"><Play size={25} fill="currentColor"/></span>
      {item.rating && <span className="rating">★ {item.rating}</span>}
    </button>
    <div className="card-meta"><button className="card-title" onClick={() => onClick(item)}>{item.title}</button>
      <button className="save-mini" onClick={() => onToggle(item)} title={saved ? 'Remover da biblioteca' : 'Adicionar à biblioteca'}>{saved ? <Check size={16}/> : <Plus size={16}/>}</button>
    </div>
    <p className="muted small">{item.year} · {item.type === 'series' ? 'Série' : 'Filme'}</p>
  </article>
}