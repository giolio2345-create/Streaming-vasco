import MediaCard from './MediaCard'
import { ChevronRight } from 'lucide-react'
export default function MediaRow({ title, items, onSelect, library, onToggle, onSeeAll }) {
  if (!items.length) return null
  return <section className="media-section"><div className="section-heading"><h2>{title}</h2>{onSeeAll && <button onClick={onSeeAll}>Ver todos <ChevronRight size={15}/></button>}</div>
    <div className="media-row">{items.map(item => <MediaCard key={item.id} item={item} onClick={onSelect} saved={library.some(x => x.id === item.id)} onToggle={onToggle}/>)}</div>
  </section>
}