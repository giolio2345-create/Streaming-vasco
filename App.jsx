import { useEffect, useMemo, useState, useCallback } from 'react'
import { Search, Bell, SlidersHorizontal, Film, Sparkles, Play, Plus, Check, Clock3 } from 'lucide-react'
import Sidebar from './components/Sidebar'
import MediaRow from './components/MediaRow'
import AddonManager from './components/AddonManager'
import Details from './components/Details'
import Player from './components/Player'
import { demoItems } from './data/demo'
import { getLibrary, saveLibrary, getHistory, saveHistory, getAddons, saveAddons } from './lib/storage'
import { loadManifest, itemsFromAddons } from './lib/addons'

const initialAddon = { id: 'cinelink-local-demo', name: 'CineLink — Catálogo inicial', version: '1.0.0', description: 'Conteúdo de interface para explorar a plataforma.', url: 'interno', enabled: true, catalogs: [{ items: demoItems }] }
export default function App() {
  const [page, setPage] = useState('home'), [library, setLibrary] = useState(getLibrary), [history, setHistory] = useState(getHistory)
  const [addons, setAddons] = useState(() => { const saved = getAddons(); return saved.length ? saved : [initialAddon] })
  const [selected, setSelected] = useState(null), [player, setPlayer] = useState(null)
  const [query, setQuery] = useState(''), [genre, setGenre] = useState('Todos'), [year, setYear] = useState('Todos')
  const [tmdbItems, setTmdbItems] = useState([])
  useEffect(() => { saveLibrary(library) }, [library])
  useEffect(() => { saveHistory(history) }, [history])
  useEffect(() => { saveAddons(addons) }, [addons])
  const addonItems = useMemo(() => itemsFromAddons(addons), [addons])
  const allItems = useMemo(() => [...demoItems, ...addonItems, ...tmdbItems].filter((item, i, arr) => arr.findIndex(x => x.id === item.id) === i), [addonItems, tmdbItems])
  const toggleLibrary = item => setLibrary(prev => prev.some(x => x.id === item.id) ? prev.filter(x => x.id !== item.id) : [...prev, item])
  const addAddon = async url => { const manifest = await loadManifest(url); if (addons.some(a => a.id === manifest.id)) throw new Error('Este add-on já está instalado.'); setAddons(prev => [...prev, manifest]) }
  const toggleAddon = id => setAddons(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a))
  const removeAddon = id => setAddons(prev => prev.filter(a => a.id !== id))
  const startPlayback = stream => { setPlayer({ stream, item: selected }); setSelected(null) }
  const saveProgress = useCallback((seconds) => { if (!player?.item) return; setHistory(prev => ({ ...prev, [player.item.id]: { item: player.item, seconds, updatedAt: Date.now() } })) }, [player])
  const genres = ['Todos', ...new Set(allItems.flatMap(x => x.genres || []))]
  const filtered = allItems.filter(x => `${x.title} ${(x.genres || []).join(' ')}`.toLowerCase().includes(query.toLowerCase()) && (genre === 'Todos' || (x.genres || []).includes(genre)) && (year === 'Todos' || String(x.year) === year))
  async function searchTmdb(term) {
    setQuery(term)
    const key = import.meta.env.VITE_TMDB_API_KEY
    if (!key || term.trim().length < 3) { setTmdbItems([]); return }
    try {
      const res = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${key}&language=pt-BR&query=${encodeURIComponent(term)}`)
      const data = await res.json()
      setTmdbItems((data.results || []).filter(x => x.media_type !== 'person').map(x => ({
        id: `tmdb-${x.id}`, tmdbId: x.id, title: x.title || x.name, type: x.media_type === 'tv' ? 'series' : 'movie',
        year: Number((x.release_date || x.first_air_date || '').slice(0, 4)) || '—', rating: x.vote_average?.toFixed(1),
        poster: x.poster_path ? `https://image.tmdb.org/t/p/w500${x.poster_path}` : demoItems[0].poster,
        backdrop: x.backdrop_path ? `https://image.tmdb.org/t/p/original${x.backdrop_path}` : demoItems[0].backdrop,
        overview: x.overview, genres: [], cast: [], streams: []
      })))
    } catch { setTmdbItems([]) }
  }
  const historyItems = Object.values(history).sort((a, b) => b.updatedAt - a.updatedAt).map(x => x.item)
  const openItem = item => setSelected(item)
  if (player) return <Player stream={player.stream} title={player.item?.title || 'CineLink'} onClose={() => setPlayer(null)} onProgress={saveProgress}/>
  return <div className="app-shell"><Sidebar page={page} setPage={p => { setSelected(null); setPage(p) }}/>
    <main className="main-area">
      <header className="topbar"><div className="mobile-brand">Cine<span>Link</span></div><div className="search-box"><Search size={18}/><input value={query} onChange={e => searchTmdb(e.target.value)} placeholder="Buscar filmes, séries e pessoas..."/><kbd>⌘ K</kbd></div><button className="top-icon" title="Notificações"><Bell size={19}/></button><div className="avatar">C</div></header>
      {selected ? <Details item={selected} onBack={() => setSelected(null)} onPlay={startPlayback} saved={library.some(x => x.id === selected.id)} onToggle={toggleLibrary}/> : page === 'addons' ? <AddonManager addons={addons} onAdd={addAddon} onToggle={toggleAddon} onRemove={removeAddon}/> : page === 'settings' ? <div className="page-content"><p className="eyebrow">PREFERÊNCIAS</p><h1>Configurações</h1><div className="settings-card"><h3>Integração TMDB</h3><p className="muted">Adicione uma chave de API no arquivo <code>.env</code> como VITE_TMDB_API_KEY para habilitar a busca de metadados ao vivo.</p><a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer">Obter chave de API ↗</a></div><div className="settings-card"><h3>Armazenamento local</h3><p className="muted">Biblioteca, add-ons instalados e histórico ficam salvos neste navegador.</p><button className="secondary-btn" onClick={() => { if (confirm('Apagar biblioteca e histórico deste navegador?')) { setLibrary([]); setHistory({}) } }}>Limpar biblioteca e histórico</button></div></div> : page === 'library' ? <div className="page-content"><p className="eyebrow">SEU ESPAÇO</p><h1>Minha Biblioteca</h1><MediaRow title="Salvos" items={library} onSelect={openItem} library={library} onToggle={toggleLibrary}/><MediaRow title="Continue assistindo" items={historyItems} onSelect={openItem} library={library} onToggle={toggleLibrary}/>{!library.length && !historyItems.length && <div className="empty-state">Sua biblioteca está vazia. Adicione títulos para encontrá-los aqui.</div>}</div> : page === 'discover' ? <div className="page-content"><p className="eyebrow">EXPLORE O CATÁLOGO</p><h1>Descobrir</h1><div className="filters"><label><SlidersHorizontal size={17}/> Filtros</label><select value={genre} onChange={e => setGenre(e.target.value)}>{genres.map(g => <option key={g}>{g}</option>)}</select><select value={year} onChange={e => setYear(e.target.value)}>{['Todos', ...new Set(allItems.map(x => String(x.year)))].map(y => <option key={y}>{y}</option>)}</select></div><div className="discover-grid">{filtered.map(item => <button key={item.id} onClick={() => openItem(item)}><img src={item.poster} alt=""/><b>{item.title}</b><small>{item.year}</small></button>)}</div></div> : <div className="home-content">
        <section className="hero" style={{ backgroundImage: `linear-gradient(90deg,#0b0a0f 0%,rgba(11,10,15,.88) 36%,rgba(11,10,15,.1) 100%),linear-gradient(0deg,#0b0a0f 0%,transparent 45%),url("${demoItems[0].backdrop}")` }}>
          <div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> DESTAQUE DA SEMANA</div><h1>{demoItems[0].title}</h1><div className="hero-meta"><span>2024</span><span className="meta-dot"/> <span>Drama · Aventura</span><span className="meta-dot"/> <span>★ 8.4</span></div><p>{demoItems[0].overview}</p><div className="hero-actions"><button className="primary-btn" onClick={() => openItem(demoItems[0])}><Play size={17} fill="currentColor"/> Assistir</button><button className="secondary-btn" onClick={() => toggleLibrary(demoItems[0])}>{library.some(x => x.id === demoItems[0].id) ? <Check size={17}/> : <Plus size={17}/>} Adicionar à Biblioteca</button></div></div>
          <div className="hero-watermark"><Film size={19}/> CINELINK ORIGINAL</div>
        </section>
        <div className="home-rows"><MediaRow title="Continuar assistindo" items={historyItems} onSelect={openItem} library={library} onToggle={toggleLibrary}/><MediaRow title="Filmes em alta" items={allItems.filter(x => x.type === 'movie').slice(0, 8)} onSelect={openItem} library={library} onToggle={toggleLibrary}/><MediaRow title="Séries populares" items={allItems.filter(x => x.type === 'series')} onSelect={openItem} library={library} onToggle={toggleLibrary}/></div>
      </div>}
      <footer className="footer">CineLink <span>·</span> Sua central de entretenimento</footer>
    </main>
  </div>
}