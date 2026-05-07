import { useState, useRef } from 'react'
import { genTrainHist } from '../simulation.js'
import { AccuracyChart, LossChart } from './Charts.jsx'

const HYPERPARAMS = [
  { label: 'Optimizer',     value: 'Adam' },
  { label: 'Learning rate', value: '0.001' },
  { label: 'Epochs',        value: '50' },
  { label: 'Batch size',    value: '64' },
  { label: 'Early stopping',value: 'patience=8' },
  { label: 'LR scheduler',  value: 'ReduceOnPlateau' },
]

export default function TrainingTab() {
  const [epoch,    setEpoch]   = useState(0)
  const [history,  setHistory] = useState(null)
  const [running,  setRunning] = useState(false)
  const [status,   setStatus]  = useState('Click to animate 50-epoch training')
  const timerRef = useRef(null)

  function startTraining() {
    if (running) return
    const hist = genTrainHist(50)
    let ep = 0
    setHistory(hist)
    setEpoch(0)
    setRunning(true)
    timerRef.current = setInterval(() => {
      ep++
      setEpoch(ep)
      setStatus(`Epoch ${ep}/50…`)
      if (ep >= 50) {
        clearInterval(timerRef.current)
        setRunning(false)
        setStatus(`✓ Complete — Val accuracy: ${(hist.val_accuracy[49] * 100).toFixed(1)}%`)
      }
    }, 80)
  }

  // Build chart data up to current epoch
  const accData = history
    ? Array.from({ length: epoch }, (_, i) => ({
        epoch: i + 1,
        train: +(history.accuracy[i] * 100).toFixed(2),
        val:   +(history.val_accuracy[i] * 100).toFixed(2),
      }))
    : []

  const lossData = history
    ? Array.from({ length: epoch }, (_, i) => ({
        epoch: i + 1,
        train: +history.loss[i].toFixed(4),
        val:   +history.val_loss[i].toFixed(4),
      }))
    : []

  return (
    <div>
      <div className="ctrl-row">
        <button className="btn btn-primary" onClick={startTraining} disabled={running}>
          {running ? '⏳ Training…' : '▶ Run Training Simulation'}
        </button>
        <span className="status-text" style={{ color: status.startsWith('✓') ? 'var(--green)' : 'var(--text2)' }}>
          {status}
        </span>
      </div>

      <div className="card">
        <div className="card-title">Model accuracy (train vs validation)</div>
        <div className="legend">
          <span><span className="legend-dot" style={{ background: '#3b82f6' }} />Train</span>
          <span><span className="legend-dot" style={{ background: '#f43f5e' }} />Validation</span>
        </div>
        <AccuracyChart data={accData} height={200} />
      </div>

      <div className="card">
        <div className="card-title">Training loss</div>
        <div className="legend">
          <span><span className="legend-dot" style={{ background: '#3b82f6' }} />Train loss</span>
          <span><span className="legend-dot" style={{ background: '#f43f5e' }} />Val loss</span>
        </div>
        <LossChart data={lossData} height={200} />
      </div>

      <div className="card">
        <div className="card-title">Hyperparameters</div>
        <div className="hyper-grid">
          {HYPERPARAMS.map(p => (
            <div className="hyper-item" key={p.label}>
              <div className="hyper-label">{p.label}</div>
              <div className="hyper-value">{p.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
