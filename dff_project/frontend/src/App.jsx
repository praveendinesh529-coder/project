import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import OverviewTab from './components/OverviewTab.jsx'
import DatasetTab from './components/DatasetTab.jsx'
import TrainingTab from './components/TrainingTab.jsx'
import SimulationTab from './components/SimulationTab.jsx'
import ResultsTab from './components/ResultsTab.jsx'
import ComparisonTab from './components/ComparisonTab.jsx'

const TABS = ['overview', 'dataset', 'training', 'simulation', 'results', 'comparison']

const TAB_COMPONENTS = {
  overview:   OverviewTab,
  dataset:    DatasetTab,
  training:   TrainingTab,
  simulation: SimulationTab,
  results:    ResultsTab,
  comparison: ComparisonTab,
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const ActiveComponent = TAB_COMPONENTS[activeTab]

  return (
    <div className="app-shell">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="main-content">
        <div className="page-header">
          <div className="page-header-top">
            <span className="header-dot" style={{ background: '#22c55e' }} />
            <span className="header-dot" style={{ background: '#f59e0b' }} />
            <span className="header-dot" style={{ background: '#ef4444' }} />
            <span style={{ fontSize: 10, color: 'var(--text3)', marginLeft: 6 }}>simulation active</span>
          </div>
          <div className="page-title">DFF Voltage Stability · Deep Learning Simulation</div>
          <div className="page-subtitle">Conv1D + LSTM Predictor · 32×8 Memory Array · LKGR Fault Rectifier</div>
        </div>
        <div className="fade-in" key={activeTab}>
          <ActiveComponent />
        </div>
      </main>
    </div>
  )
}
