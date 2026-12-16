import { useState } from 'react'
import { Plus, Puzzle, Power, Trash2, RefreshCw } from 'lucide-react'
export default function AddonManager({ addons, onAdd, onToggle, onRemove }) {
  const [url, setUrl] = useState('/addons/demo-manifest.json')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) { e.preventDefault(); setBusy(true); setError(''); try { await onAdd(url); setUrl('') } catch (err) { setError(err.message) } finally { setBusy(false) } }
  return <div className="page-content">
    <div className="page-title"><div><p className="eyebrow">PERSONALIZE SUA EXPERIÊNCIA</p><h1>Add-ons</h1><p className="muted">Gerencie catálogos e fontes de mídia conectados à sua central.</p></div></div>
    <form className="addon-form" onSubmit={submit}><div className="form-copy"><Puzzle size={22}/><div><b>Adicionar novo add-on</b><p className="muted small">Cole a URL pública de um manifesto JSON compatível.</p></div></div>
      <div className="form-line"><input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://exemplo.com/manifest.json" required/><button className="primary-btn" disabled={busy}><Plus size={17}/>{busy ? 'Adicionando...' : 'Adicionar'}</button></div>
      {error && <p className="error-text">{error}</p>}
    </form>
    <div className="section-heading addon-heading"><h2>Seus add-ons <span className="count">{addons.length}</span></h2></div>
    {addons.length ? <div className="addon-list">{addons.map(addon => <div className="addon-card" key={addon.id}><div className="addon-symbol"><Puzzle/></div><div className="addon-info"><b>{addon.name}</b><p className="muted small">{addon.description || 'Sem descrição'} · v{addon.version || '1.0'}</p><p className="addon-url">{addon.url}</p></div><button className={`icon-btn ${addon.enabled ? 'enabled' : ''}`} onClick={() => onToggle(addon.id)} title="Ativar/desativar"><Power size={18}/></button><button className="icon-btn danger" onClick={() => onRemove(addon.id)} title="Remover"><Trash2 size={18}/></button></div>)}</div> : <div className="empty-state"><Puzzle size={32}/><b>Nenhum add-on instalado</b><p>Adicione o manifesto de demonstração para começar.</p></div>}
    <div className="notice"><RefreshCw size={17}/><p><b>Compatibilidade:</b> os manifestos precisam permitir requisições CORS no navegador e seguir a estrutura documentada em <code>public/addons/demo-manifest.json</code>.</p></div>
  </div>
}