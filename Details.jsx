import { useState } from 'react'
import { ArrowLeft, Play, Plus, Check, Star, Tv } from 'lucide-react'
export default function Details({ item, onBack, onPlay, saved, onToggle }) {
  const [season, setSeason] = useState(1)
  const streams = item.streams || []
  const seasons = item.seasons || []
  return <div className="details-page">
    <div className="details-backdrop" style={{ backgroundImage: `linear-gradient(90deg,#0b0a0f 4%,rgba(11,10,15,.85) 45%,rgba(11,10,15,.45)),linear-gradient(0deg,#0b0a0f,transparent 65%),url("${item.backdrop || item.poster}")` }}/>
    <button className="back-button" onClick={onBack}><ArrowLeft size={18}/> Voltar</button>
    <div className="details-content"><img className="details-poster" src={item.poster} alt={item.title}/><div className="details-info">
      <p className="eyebrow">{item.type === 'series' ? 'SÉRIE' : 'FILME'} · {item.year}</p><h1>{item.title}</h1>
      <div className="detail-stats">{item.rating && <span><Star size={16} fill="#f5c451" color="#f5c451"/> {item.rating}/10</span>}<span>{(item.genres || []).join(' · ')}</span></div>
      <p className="overview">{item.overview || 'Sinopse não disponível.'}</p>
      <p className="cast"><b>Elenco:</b> {(item.cast || []).join(', ') || 'Não informado'}</p>
      <div className="detail-actions">{streams.length > 0 && <button className="primary-btn" onClick={() => onPlay(streams[0])}><Play size={17} fill="currentColor"/> Assistir</button>}<button className="secondary-btn" onClick={() => onToggle(item)}>{saved ? <Check size={17}/> : <Plus size={17}/>} {saved ? 'Na biblioteca' : 'Adicionar à Biblioteca'}</button></div>
      {seasons.length > 0 && <div className="episodes"><div className="section-heading"><h3>Episódios</h3><select value={season} onChange={e => setSeason(Number(e.target.value))}>{seasons.map(s => <option key={s.number} value={s.number}>Temporada {s.number}</option>)}</select></div>{(seasons.find(s => s.number === season)?.episodes || []).map(ep => <div className="episode" key={ep.number}><Tv size={17}/><span>EP {ep.number} · {ep.title}</span></div>)}</div>}
    </div><aside className="streams-panel"><h3>Fontes disponíveis</h3><p className="muted small">Fornecidas pelos seus add-ons ativos.</p>{streams.length ? streams.map((s, i) => <button className="stream-option" key={i} onClick={() => onPlay(s)}><span className="stream-play"><Play size={15}/></span><span><b>{s.name || `Fonte ${i + 1}`}</b><small>{(s.type || 'mp4').toUpperCase()}</small></span></button>) : <div className="no-streams">Nenhuma fonte encontrada. Instale ou ative um add-on compatível.</div>}</aside></div>
  </div>
}