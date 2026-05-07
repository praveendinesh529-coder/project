// OverviewTab.jsx — Key metrics, architecture flow, operating modes, NN breakdown
const ARCH_BLOCKS = [
  { label: 'VDD Supply',     sub: 'Voltage source',   color: '#6366f1' },
  { label: 'Ring Oscillator',sub: 'Voltage sensor',   color: '#8b5cf6' },
  { label: 'DL Predictor',   sub: 'Conv1D + LSTM',    color: '#0ea5e9' },
  { label: '32×8 DFF Array', sub: 'Memory storage',   color: '#f59e0b' },
  { label: 'LKGR Rectifier', sub: 'Fault correction', color: '#22c55e' },
  { label: 'Safe Output',    sub: 'Error-free data',  color: '#10b981' },
]

const MODES = [
  { mode: 'NORMAL',   vdd: '> 0.90 V',   pred: '0 – Stable',   action: 'Pass-through + update LKGR' },
  { mode: 'WARNING',  vdd: '0.60–0.90 V',pred: '1 – Warning',  action: 'Pass-through, freeze LKGR' },
  { mode: 'CRITICAL', vdd: '< 0.60 V',   pred: '2 – Critical', action: 'Output LKGR, block DFF' },
  { mode: 'RECOVERY', vdd: '→ 1.0 V',    pred: '0 – Stable',   action: 'Resume normal operation' },
]

const METRICS = [
  { label: 'Model accuracy',    value: '96.3%',  sub: 'Val: 94.8%',       color: '#22c55e' },
  { label: 'Prediction lead',   value: '100ns',  sub: 'Before corruption', color: '#0ea5e9' },
  { label: 'Safe error rate',   value: '0%',     sub: 'LKGR protected',    color: '#22c55e' },
  { label: 'Inference time',    value: '<100ns', sub: 'FPGA estimated',    color: '#a78bfa' },
  { label: 'LUT overhead',      value: '160',    sub: 'FPGA resources',    color: '#e2e8f0' },
  { label: 'Training samples',  value: '21K',    sub: '3-class balanced',  color: '#e2e8f0' },
]

export default function OverviewTab() {
  return (
    <div>
      {/* Metrics */}
      <div className="metrics-grid">
        {METRICS.map(m => (
          <div className="metric-card" key={m.label}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color: m.color }}>{m.value}</div>
            <div className="metric-sub">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Architecture flow */}
      <div className="card">
        <div className="card-title">System architecture</div>
        <div className="arch-flow">
          {ARCH_BLOCKS.map((b, i) => (
            <div key={b.label} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <div
                className="arch-block"
                style={{ border: `1px solid ${b.color}40`, background: `${b.color}12` }}
              >
                <div className="arch-label" style={{ color: b.color }}>{b.label}</div>
                <div className="arch-sub">{b.sub}</div>
              </div>
              {i < ARCH_BLOCKS.length - 1 && <div className="arch-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Operating modes */}
      <div className="card">
        <div className="card-title">Operating modes</div>
        <table>
          <thead>
            <tr><th>Mode</th><th>VDD</th><th>Predictor</th><th>Action</th></tr>
          </thead>
          <tbody>
            {MODES.map(row => (
              <tr key={row.mode}>
                <td><span className={`badge badge-${row.mode}`}>{row.mode}</span></td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{row.vdd}</td>
                <td style={{ color: 'var(--text2)' }}>{row.pred}</td>
                <td style={{ color: 'var(--text2)' }}>{row.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* NN Architecture */}
      <div className="card">
        <div className="card-title">Neural network architecture</div>
        <div className="nn-pipeline">
          Input (50 steps × 3 features) →{' '}
          <span style={{ color: '#0ea5e9' }}>Conv1D(32, k=3, ReLU)</span> → BatchNorm → Dropout(0.2) →{' '}
          <span style={{ color: '#0ea5e9' }}>Conv1D(64, k=3, ReLU)</span> → BatchNorm → Dropout(0.2) →{' '}
          <span style={{ color: '#a78bfa' }}>LSTM(64, seq)</span> →{' '}
          <span style={{ color: '#a78bfa' }}>LSTM(32)</span> →{' '}
          Dense(32, ReLU) → Dropout(0.3) →{' '}
          <strong style={{ color: '#22c55e' }}>Softmax(3)</strong>
        </div>
        <div className="nn-class-grid">
          {[
            { cls: 'Class 0', name: 'Stable',   range: 'VDD > 0.90V',    color: '#22c55e', bg: 'rgba(34,197,94,.08)',  border: 'rgba(34,197,94,.25)' },
            { cls: 'Class 1', name: 'Warning',  range: '0.60–0.90V',     color: '#f59e0b', bg: 'rgba(245,158,11,.08)', border: 'rgba(245,158,11,.25)' },
            { cls: 'Class 2', name: 'Critical', range: 'VDD < 0.60V',    color: '#ef4444', bg: 'rgba(239,68,68,.08)',  border: 'rgba(239,68,68,.25)' },
          ].map(c => (
            <div key={c.cls} className="nn-class-card" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
              <div className="nn-class-label" style={{ color: c.color }}>{c.cls}</div>
              <div className="nn-class-name">{c.name}</div>
              <div className="nn-class-range">{c.range}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
