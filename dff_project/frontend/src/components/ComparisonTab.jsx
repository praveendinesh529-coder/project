import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const TICK = { fill: '#94a3b8', fontSize: 9 }
const GRID = '#1e2d47'

function DarkTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#1a2235', border: '1px solid #243352', borderRadius: 8, padding: '8px 12px', fontSize: 11 }}>
      <div style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.payload.color }}>
          {p.name}: <strong>{p.value}{suffix}</strong>
        </div>
      ))}
    </div>
  )
}

const TECHNIQUES = [
  {
    technique: 'Conventional DFF',  name: 'Conventional\nDFF',
    detection: 'None',       reaction: 'Post-fault',
    errorRate: 35, leadTime: 0,   noise: 2, luts: 0,
    color: '#94a3b8',
  },
  {
    technique: 'Comparator-based',  name: 'Comparator\n-based',
    detection: 'Threshold',  reaction: 'Post-fault',
    errorRate: 15, leadTime: 0,   noise: 5, luts: 20,
    color: '#f59e0b',
  },
  {
    technique: 'Proposed DL System', name: 'Proposed\nDL System',
    detection: 'Conv1D+LSTM', reaction: 'Pre-fault',
    errorRate: 0,  leadTime: 100, noise: 9, luts: 160,
    color: '#22c55e',
  },
]

export default function ComparisonTab() {
  const errData   = TECHNIQUES.map(t => ({ name: t.name, value: t.errorRate, color: t.color }))
  const noiseData = TECHNIQUES.map(t => ({ name: t.name, value: t.noise,     color: t.color }))

  return (
    <div>
      {/* Key comparison metrics */}
      <div className="metrics-grid">
        {[
          { label: 'Error reduction',  value: '100%',  sub: 'vs conventional', color: '#22c55e' },
          { label: 'Lead time gained', value: '100ns', sub: 'pre-fault warning', color: '#0ea5e9' },
          { label: 'Recovery',         value: '1 cycle',sub: 'No reset needed',  color: '#22c55e' },
        ].map(m => (
          <div className="metric-card" key={m.label}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color: m.color }}>{m.value}</div>
            <div className="metric-sub">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Error rate chart */}
      <div className="card">
        <div className="card-title">Error rate comparison (%)</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={errData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="name" tick={{ ...TICK, fontSize: 9 }} />
            <YAxis tick={TICK} width={36} domain={[0, 45]} label={{ value: 'Error Rate (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 9 }} />
            <Tooltip content={<DarkTooltip suffix="%" />} />
            <Bar dataKey="value" name="Error Rate" radius={[4, 4, 0, 0]}>
              {errData.map((e, i) => <Cell key={i} fill={e.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Noise resilience chart */}
      <div className="card">
        <div className="card-title">Noise resilience score (out of 10)</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={noiseData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="name" tick={{ ...TICK, fontSize: 9 }} />
            <YAxis tick={TICK} width={36} domain={[0, 12]} label={{ value: 'Score / 10', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 9 }} />
            <Tooltip content={<DarkTooltip suffix="/10" />} />
            <Bar dataKey="value" name="Noise Resilience" radius={[4, 4, 0, 0]}>
              {noiseData.map((e, i) => <Cell key={i} fill={e.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Full comparison table */}
      <div className="card">
        <div className="card-title">Full technique comparison</div>
        <table>
          <thead>
            <tr>
              <th>Technique</th><th>Detection</th><th>Reaction</th>
              <th>Error Rate</th><th>Lead Time</th><th>Noise</th><th>LUTs</th>
            </tr>
          </thead>
          <tbody>
            {TECHNIQUES.map((t, i) => (
              <tr key={t.technique} className={i === 2 ? 'row-highlight' : ''}>
                <td style={{ fontWeight: i === 2 ? 600 : 400 }}>{t.technique}</td>
                <td style={{ color: 'var(--text2)' }}>{t.detection}</td>
                <td style={{ color: t.reaction === 'Pre-fault' ? '#22c55e' : 'var(--text2)' }}>{t.reaction}</td>
                <td style={{ color: t.errorRate === 0 ? '#22c55e' : t.errorRate === 35 ? '#ef4444' : '#f59e0b', fontWeight: 600, fontFamily: 'var(--mono)' }}>
                  {t.errorRate}%
                </td>
                <td style={{ color: t.leadTime > 0 ? '#0ea5e9' : 'var(--text3)', fontFamily: 'var(--mono)' }}>
                  {t.leadTime > 0 ? `${t.leadTime} ns` : '0 ns'}
                </td>
                <td style={{ fontFamily: 'var(--mono)' }}>{t.noise}/10</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{t.luts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
