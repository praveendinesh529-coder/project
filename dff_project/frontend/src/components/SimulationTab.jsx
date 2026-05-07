import { useState, useRef, useEffect } from 'react'
import { runSim } from '../simulation.js'
import { VDDChart, OutputChart } from './Charts.jsx'

const MODE_COLORS = { NORMAL: '#22c55e', WARNING: '#f59e0b', CRITICAL: '#ef4444' }
const PRED_COLORS = ['#22c55e', '#f59e0b', '#ef4444']

// Predictor state heatmap using canvas
function PredictorHeatmap({ data }) {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !data.length) return
    const ctx = canvas.getContext('2d')
    const W = canvas.offsetWidth || 800
    canvas.width = W
    canvas.height = 60
    ctx.clearRect(0, 0, W, 60)
    const bw = W / data.length
    data.forEach((d, i) => {
      ctx.fillStyle = PRED_COLORS[d.pred]
      ctx.fillRect(i * bw, 0, Math.max(bw, 1), 60)
    })
    ctx.fillStyle = 'rgba(0,0,0,0.55)'
    ctx.font = '9px monospace'
    ctx.fillText('NORMAL', 4, 14)
    ctx.fillText('WARNING', W / 2 - 24, 14)
    ctx.fillText('CRITICAL', W - 58, 14)
  }, [data])
  return <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 60, borderRadius: 6 }} />
}

export default function SimulationTab() {
  const [mode,      setMode]      = useState('droop')
  const [simData,   setSimData]   = useState(() => runSim('droop'))
  const [playHead,  setPlayHead]  = useState(simData.length - 1)
  const [playing,   setPlaying]   = useState(false)
  const timerRef = useRef(null)

  function resetSim(newMode) {
    clearInterval(timerRef.current)
    setPlaying(false)
    const m = newMode || mode
    const d = runSim(m)
    setSimData(d)
    setPlayHead(0)
  }

  function handleModeChange(e) {
    setMode(e.target.value)
    resetSim(e.target.value)
  }

  function play() {
    if (playing) return
    let h = playHead >= simData.length - 1 ? 0 : playHead
    setPlaying(true)
    timerRef.current = setInterval(() => {
      h++
      setPlayHead(h)
      if (h >= simData.length - 1) { clearInterval(timerRef.current); setPlaying(false) }
    }, 35)
  }

  function pause() { clearInterval(timerRef.current); setPlaying(false) }
  function showAll() { clearInterval(timerRef.current); setPlaying(false); setPlayHead(simData.length - 1) }

  const visData  = simData.slice(0, playHead + 1)
  const current  = simData[playHead] || simData[0]
  const prevented = visData.filter(r => r.rawErr && r.frozen).length

  return (
    <div>
      <div className="ctrl-row">
        <select className="ctrl-select" value={mode} onChange={handleModeChange}>
          <option value="droop">Droop profile (Normal→Critical→Recovery)</option>
          <option value="stable">Stable profile</option>
          <option value="noisy">Noisy + droop</option>
        </select>
        <button className="btn btn-primary" onClick={play}  disabled={playing}>▶ Play</button>
        <button className="btn" onClick={pause}>⏸ Pause</button>
        <button className="btn" onClick={showAll}>Show all</button>
        <button className="btn" onClick={() => resetSim()}>↺ Reset</button>
      </div>

      {/* Live stats */}
      <div className="metrics-grid">
        {[
          { label: 'Cycle',           value: playHead,                sub: 'of 200' },
          { label: 'VDD',             value: current.vdd.toFixed(3)+'V', sub: '', color: MODE_COLORS[current.mode] },
          { label: 'Mode',            value: current.mode,            sub: '', color: MODE_COLORS[current.mode] },
          { label: 'Raw output',      value: current.rawOut,          sub: current.rawErr ? '⚠ Error!' : '✓ OK', subColor: current.rawErr ? '#ef4444' : '#22c55e' },
          { label: 'Safe output',     value: current.safeOut,         sub: 'LKGR protected', color: '#22c55e' },
          { label: 'Errors prevented',value: prevented,               sub: 'by LKGR', color: '#22c55e' },
        ].map(m => (
          <div className="metric-card" key={m.label}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ fontSize: 18, color: m.color || 'var(--text)' }}>{m.value}</div>
            {m.sub && <div className="metric-sub" style={{ color: m.subColor || 'var(--text3)' }}>{m.sub}</div>}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">VDD supply voltage timeline</div>
        <VDDChart data={visData} height={130} />
      </div>

      <div className="card">
        <div className="card-title">Predictor state</div>
        <div className="legend">
          <span><span className="legend-dot" style={{ background: '#22c55e' }} />NORMAL</span>
          <span><span className="legend-dot" style={{ background: '#f59e0b' }} />WARNING</span>
          <span><span className="legend-dot" style={{ background: '#ef4444' }} />CRITICAL</span>
        </div>
        <PredictorHeatmap data={visData} />
      </div>

      <div className="card">
        <div className="card-title">Raw DFF output vs Safe (LKGR) output</div>
        <div className="legend">
          <span><span className="legend-dot" style={{ background: '#6366f1' }} />Raw DFF (corrupted during droop)</span>
          <span><span className="legend-dot" style={{ background: '#0ea5e9' }} />Safe output (LKGR)</span>
        </div>
        <OutputChart data={visData} height={150} />
      </div>
    </div>
  )
}
