import { useMemo } from 'react'
import { genDatasetSamples } from '../simulation.js'
import { DatasetChart } from './Charts.jsx'

const samples = genDatasetSamples()

const chartData = Array.from({ length: 50 }, (_, i) => ({
  t: i,
  stable:   +samples.stable[i].toFixed(4),
  warning:  +samples.warning[i].toFixed(4),
  critical: +samples.critical[i].toFixed(4),
}))

const FEATURES = [
  { title: 'VDD (normalised)', desc: 'Sampled supply voltage, scaled 0→1', mono: 'range: 0.30–1.30 V' },
  { title: 'RO Frequency',     desc: 'Ring oscillator freq — drops as VDD falls', mono: 'f_RO = 1 / (2·N·tp)' },
  { title: 'Temperature',      desc: 'Junction temp; rises under voltage stress', mono: 'range: 10–85 °C' },
]

export default function DatasetTab() {
  return (
    <div>
      {/* Stats */}
      <div className="metrics-grid">
        {[
          { label: 'Total samples', value: '21,000', sub: '3-class balanced' },
          { label: 'Seq length',    value: '50',     sub: 'Time steps' },
          { label: 'Features',      value: '3',      sub: 'VDD, RO, Temp' },
          { label: 'Split',         value: '70/20/10', sub: 'Train/Val/Test' },
        ].map(m => (
          <div className="metric-card" key={m.label}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-sub">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* VDD profiles chart */}
      <div className="card">
        <div className="card-title">VDD profiles by class</div>
        <div className="legend">
          <span><span className="legend-dot" style={{ background: '#22c55e' }} />Stable (VDD &gt; 0.9V)</span>
          <span><span className="legend-dot" style={{ background: '#f59e0b' }} />Warning (0.6–0.9V)</span>
          <span><span className="legend-dot" style={{ background: '#ef4444' }} />Critical (VDD &lt; 0.6V)</span>
        </div>
        <DatasetChart data={chartData} height={200} />
      </div>

      {/* Feature engineering */}
      <div className="card">
        <div className="card-title">Feature engineering</div>
        <div className="feature-grid">
          {FEATURES.map(f => (
            <div className="feature-card" key={f.title}>
              <div className="feature-card-title">{f.title}</div>
              <div className="feature-card-desc">{f.desc}</div>
              <div className="feature-card-mono">{f.mono}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sample distribution */}
      <div className="card">
        <div className="card-title">Sample distribution</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {[
            { label: 'Stable',   count: 7000, pct: '33.3%', color: '#22c55e' },
            { label: 'Warning',  count: 7000, pct: '33.3%', color: '#f59e0b' },
            { label: 'Critical', count: 7000, pct: '33.3%', color: '#ef4444' },
          ].map(c => (
            <div key={c.label} style={{ flex: 1, minWidth: 140, padding: '12px 16px', background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 8 }}>
              <div style={{ fontSize: 10, color: c.color, fontWeight: 600, marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{c.count.toLocaleString()}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{c.pct} of dataset</div>
              <div style={{ marginTop: 8, height: 4, borderRadius: 2, background: 'var(--border)' }}>
                <div style={{ width: c.pct, height: '100%', borderRadius: 2, background: c.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
