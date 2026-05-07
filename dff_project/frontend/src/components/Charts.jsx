import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'

const TICK = { fill: '#94a3b8', fontSize: 9 }
const GRID = '#1e2d47'

// ── Shared tooltip ─────────────────────────────────────────────────────────
function DarkTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#1a2235', border: '1px solid #243352', borderRadius: 8, padding: '8px 12px', fontSize: 11 }}>
      <div style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(3) : p.value}{suffix}</strong>
        </div>
      ))}
    </div>
  )
}

// ── VDD Area chart ─────────────────────────────────────────────────────────
export function VDDChart({ data, height = 130 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="vddGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="step" tick={TICK} interval={39} />
        <YAxis domain={[0, 1.4]} tick={TICK} width={32} />
        <Tooltip content={<DarkTooltip suffix="V" />} />
        <ReferenceLine y={0.90} stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={1} />
        <ReferenceLine y={0.60} stroke="#ef4444" strokeDasharray="4 3" strokeWidth={1} />
        <Area type="monotone" dataKey="vdd" name="VDD" stroke="#a78bfa" strokeWidth={1.5} fill="url(#vddGrad)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Dataset line chart ─────────────────────────────────────────────────────
export function DatasetChart({ data, height = 180 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="t" tick={TICK} />
        <YAxis domain={[0.15, 1.35]} tick={TICK} width={32} />
        <Tooltip content={<DarkTooltip suffix="V" />} />
        <ReferenceLine y={0.90} stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={1} />
        <ReferenceLine y={0.60} stroke="#ef4444" strokeDasharray="4 3" strokeWidth={1} />
        <Line type="monotone" dataKey="stable"   name="Stable"   stroke="#22c55e" strokeWidth={1.5} dot={false} />
        <Line type="monotone" dataKey="warning"  name="Warning"  stroke="#f59e0b" strokeWidth={1.5} dot={false} />
        <Line type="monotone" dataKey="critical" name="Critical" stroke="#ef4444" strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Training accuracy ──────────────────────────────────────────────────────
export function AccuracyChart({ data, height = 180 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="epoch" tick={TICK} />
        <YAxis domain={[40, 100]} tick={{ ...TICK, formatter: v => v + '%' }} width={36} tickFormatter={v => v + '%'} />
        <Tooltip content={<DarkTooltip suffix="%" />} />
        <Line type="monotone" dataKey="train" name="Train"      stroke="#3b82f6" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="val"   name="Validation" stroke="#f43f5e" strokeWidth={2} dot={false} strokeDasharray="5 4" />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Training loss ──────────────────────────────────────────────────────────
export function LossChart({ data, height = 180 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="epoch" tick={TICK} />
        <YAxis tick={TICK} width={36} />
        <Tooltip content={<DarkTooltip />} />
        <Line type="monotone" dataKey="train" name="Train" stroke="#3b82f6" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="val"   name="Val"   stroke="#f43f5e" strokeWidth={2} dot={false} strokeDasharray="5 4" />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Output step chart ──────────────────────────────────────────────────────
export function OutputChart({ data, height = 150 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="step" tick={TICK} interval={39} />
        <YAxis domain={[0, 255]} tick={TICK} width={32} />
        <Tooltip content={<DarkTooltip />} />
        <Line type="stepAfter" dataKey="rawOut"  name="Raw DFF"    stroke="#6366f1" strokeWidth={1}   dot={false} />
        <Line type="stepAfter" dataKey="safeOut" name="Safe (LKGR)" stroke="#0ea5e9" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Mode distribution bar ──────────────────────────────────────────────────
export function ModeDistChart({ data, height = 160 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="mode" tick={TICK} />
        <YAxis tick={TICK} width={36} />
        <Tooltip content={<DarkTooltip suffix=" cycles" />} />
        <Bar dataKey="count" name="Cycles" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <rect key={i} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ── Comparison bar chart ───────────────────────────────────────────────────
export function CompBarChart({ data, dataKey, yLabel, height = 160, suffix = '' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="name" tick={{ ...TICK, fontSize: 9 }} />
        <YAxis tick={TICK} width={36} label={{ value: yLabel, angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 9 }} />
        <Tooltip content={<DarkTooltip suffix={suffix} />} />
        <Bar dataKey={dataKey} radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <rect key={i} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
