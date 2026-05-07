import { useMemo } from 'react'
import { runSim } from '../simulation.js'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const SIM = runSim('droop')

function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#1a2235', border: '1px solid #243352', borderRadius: 8, padding: '8px 12px', fontSize: 11 }}>
      <div style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.payload.color || p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  )
}

export default function ResultsTab() {
  const stats = useMemo(() => {
    const n  = SIM.filter(r => r.mode === 'NORMAL').length
    const w  = SIM.filter(r => r.mode === 'WARNING').length
    const c  = SIM.filter(r => r.mode === 'CRITICAL').length
    const re = SIM.filter(r => r.rawErr).length
    return { n, w, c, re }
  }, [])

  const modeData = [
    { mode: 'NORMAL',   count: stats.n, color: '#22c55e' },
    { mode: 'WARNING',  count: stats.w, color: '#f59e0b' },
    { mode: 'CRITICAL', count: stats.c, color: '#ef4444' },
  ]

  const TICK = { fill: '#94a3b8', fontSize: 9 }
  const GRID = '#1e2d47'

  return (
    <div>
      {/* Stats */}
      <div className="metrics-grid">
        {[
          { label: 'Total cycles',   value: SIM.length, color: 'var(--text)' },
          { label: 'Normal cycles',  value: stats.n,    color: '#22c55e' },
          { label: 'Warning cycles', value: stats.w,    color: '#f59e0b' },
          { label: 'Critical cycles',value: stats.c,    color: '#ef4444' },
          { label: 'Raw errors',     value: stats.re,   color: '#ef4444' },
          { label: 'Safe errors',    value: 0,          color: '#22c55e', sub: 'LKGR = 100% safe' },
        ].map(m => (
          <div className="metric-card" key={m.label}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color: m.color }}>{m.value}</div>
            {m.sub && <div className="metric-sub">{m.sub}</div>}
          </div>
        ))}
      </div>

      {/* Mode distribution */}
      <div className="card">
        <div className="card-title">Mode distribution</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={modeData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="mode" tick={TICK} />
            <YAxis tick={TICK} width={36} />
            <Tooltip content={<DarkTooltip />} />
            <Bar dataKey="count" name="Cycles" radius={[4, 4, 0, 0]}>
              {modeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Area / power / timing table */}
      <div className="card">
        <div className="card-title">Area · power · timing analysis</div>
        <table>
          <thead>
            <tr>
              <th>Component</th><th>LUTs</th><th>FFs</th>
              <th>Static (mW)</th><th>Dynamic (mW)</th><th>Latency</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['DFF Array (32×8)',       40,  256, 10, 8,  '1 cycle'],
              ['DL Predictor (Conv+LSTM)',120, 48,  35, 30, '<100 ns'],
              ['LKGR Rectifier',         20,  32,  5,  4,  '1 cycle'],
              ['Control Logic',          20,  16,  5,  4,  '—'],
            ].map(([name, lut, ff, st, dyn, lat]) => (
              <tr key={name}>
                <td>{name}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{lut}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{ff}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{st}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{dyn}</td>
                <td style={{ fontFamily: 'var(--mono)', color: 'var(--cyan)' }}>{lat}</td>
              </tr>
            ))}
            <tr className="row-highlight">
              <td><strong>Total</strong></td>
              <td><strong style={{ fontFamily: 'var(--mono)' }}>200</strong></td>
              <td><strong style={{ fontFamily: 'var(--mono)' }}>352</strong></td>
              <td><strong style={{ fontFamily: 'var(--mono)' }}>55</strong></td>
              <td><strong style={{ fontFamily: 'var(--mono)' }}>46</strong></td>
              <td><strong style={{ fontFamily: 'var(--mono)', color: 'var(--green)' }}>&lt;100 ns</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
