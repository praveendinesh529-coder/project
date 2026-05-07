const NAV = [
  { id: 'overview',   label: 'Overview',   icon: '◈', desc: 'Key metrics & architecture' },
  { id: 'dataset',    label: 'Dataset',    icon: '◉', desc: 'VDD profiles & features' },
  { id: 'training',   label: 'Training',   icon: '◎', desc: 'Epoch-by-epoch curves' },
  { id: 'simulation', label: 'Simulation', icon: '▶', desc: 'Live DFF cycle playback' },
  { id: 'results',    label: 'Results',    icon: '◆', desc: 'Statistics & area analysis' },
  { id: 'comparison', label: 'Comparison', icon: '≡', desc: 'Technique comparison' },
]

export default function Sidebar({ activeTab, onTabChange }) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-title">DFF · Voltage Stability</div>
        <div className="sidebar-logo-sub">Deep Learning Simulation</div>
      </div>

      {/* Status */}
      <div className="sidebar-status">
        <span className="status-dot" />
        <span>simulation active</span>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Dashboard</div>
        {NAV.map(item => (
          <button
            key={item.id}
            className={`nav-item${activeTab === item.id ? ' active' : ''}`}
            onClick={() => onTabChange(item.id)}
            title={item.desc}
          >
            <span className="nav-item-icon" style={{ fontSize: 14 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-text">Conv1D + LSTM</div>
        <div className="sidebar-footer-text" style={{ color: 'var(--green)', marginTop: 2 }}>96–98% accuracy</div>
      </div>
    </aside>
  )
}
