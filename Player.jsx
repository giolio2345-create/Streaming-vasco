import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { X, Play, Pause, Volume2, VolumeX, Maximize, Settings2 } from 'lucide-react'
function toVtt(text) {
  if (text.trim().startsWith('WEBVTT')) return text
  return 'WEBVTT\n\n' + text.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2')
}
export default function Player({ stream, title, onClose, onProgress }) {
  const videoRef = useRef(null), wrapRef = useRef(null), hlsRef = useRef(null)
  const [playing, setPlaying] = useState(false), [muted, setMuted] = useState(false), [volume, setVolume] = useState(1)
  const [time, setTime] = useState(0), [duration, setDuration] = useState(0), [error, setError] = useState('')
  useEffect(() => {
    const video = videoRef.current
    if (!video || !stream?.url) return
    setError('')
    const isHls = stream.type === 'hls' || stream.url.includes('.m3u8')
    if (isHls && Hls.isSupported()) {
      const hls = new Hls(); hlsRef.current = hls; hls.loadSource(stream.url); hls.attachMedia(video)
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) setError('Não foi possível carregar esta transmissão.') })
    } else if (isHls && video.canPlayType('application/vnd.apple.mpegurl')) video.src = stream.url
    else video.src = stream.url
    video.play().then(() => setPlaying(true)).catch(() => {})
    return () => { hlsRef.current?.destroy(); hlsRef.current = null; video.pause(); video.removeAttribute('src'); video.load() }
  }, [stream])
  useEffect(() => { const v = videoRef.current; if (!v) return
    const update = () => { setTime(v.currentTime || 0); setDuration(v.duration || 0); onProgress?.(v.currentTime || 0) }
    const ended = () => setPlaying(false)
    v.addEventListener('timeupdate', update); v.addEventListener('loadedmetadata', update); v.addEventListener('ended', ended)
    return () => { v.removeEventListener('timeupdate', update); v.removeEventListener('loadedmetadata', update); v.removeEventListener('ended', ended) }
  }, [onProgress])
  async function togglePlay() { const v = videoRef.current; if (v.paused) { try { await v.play(); setPlaying(true) } catch {} } else { v.pause(); setPlaying(false) } }
  function subtitle(e) {
    const v = videoRef.current
    v.querySelectorAll('track').forEach(t => t.remove())
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = () => { const blob = new Blob([toVtt(String(reader.result))], { type: 'text/vtt' }); const track = document.createElement('track'); track.kind = 'subtitles'; track.label = file.name; track.srclang = 'pt'; track.default = true; track.src = URL.createObjectURL(blob); v.appendChild(track) }
    reader.readAsText(file)
  }
  const fmt = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`
  return <div className="player-backdrop"><div className="player-shell" ref={wrapRef}>
    <header className="player-top"><div><span className="live-dot"/> REPRODUZINDO</div><b>{title}</b><button onClick={onClose} className="icon-btn"><X/></button></header>
    <video ref={videoRef} className="video" playsInline onClick={togglePlay}/>
    {error && <div className="player-error">{error}</div>}
    <div className="player-controls"><div className="progress-line"><input aria-label="Progresso" type="range" min="0" max={duration || 100} value={Math.min(time, duration || 100)} onChange={e => { videoRef.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)) }}/></div>
      <div className="controls-row"><button onClick={togglePlay}>{playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}</button><span className="time-label">{fmt(time)} / {fmt(duration)}</span>
        <div className="volume-control"><button onClick={() => { const next = !muted; setMuted(next); videoRef.current.muted = next }}>{muted ? <VolumeX/> : <Volume2/>}</button><input aria-label="Volume" type="range" min="0" max="1" step=".05" value={volume} onChange={e => { const n = Number(e.target.value); setVolume(n); videoRef.current.volume = n; videoRef.current.muted = n === 0; setMuted(n === 0) }}/></div>
        <label className="subtitle-btn" title="Carregar legenda .vtt ou .srt"><Settings2/><span>Legendas</span><input type="file" accept=".vtt,.srt,text/vtt" onChange={subtitle}/></label>
        <button onClick={() => wrapRef.current.requestFullscreen?.()} title="Tela cheia"><Maximize/></button>
      </div>
    </div>
  </div></div>
}