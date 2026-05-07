// Shared simulation engine — mirrors the HTML reference exactly
export const VDD_WARN = 0.90
export const VDD_CRIT = 0.60

function randN(m = 0, s = 1) {
  const u1 = Math.random(), u2 = Math.random()
  return m + s * Math.sqrt(-2 * Math.log(u1 + 1e-9)) * Math.cos(2 * Math.PI * u2)
}

function smooth(arr, w = 3) {
  return arr.map((_, i) => {
    const sl = arr.slice(Math.max(0, i - w), Math.min(arr.length - 1, i + w) + 1)
    return sl.reduce((a, b) => a + b, 0) / sl.length
  })
}

export function genVDD(mode, n = 200) {
  let vdd = Array.from({ length: n }, (_, i) => {
    if (mode === 'stable') return Math.max(0.9, Math.min(1.2, 1.0 + randN(0, 0.01)))
    const drop = i >= 40 && i < 120 ? 0.45 * Math.sin(Math.PI * (i - 40) / 80) : 0
    const noise = mode === 'noisy' ? randN(0, 0.03) : randN(0, 0.01)
    return Math.max(0.2, Math.min(1.2, 1.0 - drop + noise))
  })
  return smooth(vdd)
}

export function runSim(mode) {
  const vdd = genVDD(mode)
  const lkgr = {}
  return vdd.map((v, step) => {
    const addr = step % 32
    const dataIn = (step * 7 + 13) % 256
    const pred = v >= VDD_WARN ? 0 : v >= VDD_CRIT ? 1 : 2
    const errProb = pred === 0 ? 0 : pred === 1 ? (VDD_WARN - v) / (VDD_WARN - VDD_CRIT) * 0.4 : 0.95
    const rawErr = Math.random() < errProb
    const rawOut = rawErr ? Math.floor(Math.random() * 256) : dataIn
    let safeOut, frozen
    if (pred === 0) { lkgr[addr] = rawOut; safeOut = rawOut; frozen = false }
    else if (pred === 1) { safeOut = rawOut; frozen = false }
    else { safeOut = lkgr[addr] !== undefined ? lkgr[addr] : 0; frozen = true }
    return { step, vdd: parseFloat(v.toFixed(4)), dataIn, rawOut, safeOut, pred, mode: ['NORMAL', 'WARNING', 'CRITICAL'][pred], frozen, rawErr }
  })
}

export function genTrainHist(epochs = 50) {
  const h = { accuracy: [], val_accuracy: [], loss: [], val_loss: [] }
  for (let e = 1; e <= epochs; e++) {
    h.accuracy.push(Math.max(0.4, Math.min(0.995, 0.97 - 0.55 * Math.exp(-e / 8) + randN(0, 0.004))))
    h.val_accuracy.push(Math.max(0.4, Math.min(0.98, 0.95 - 0.53 * Math.exp(-e / 9) + randN(0, 0.007))))
    h.loss.push(Math.max(0.02, 0.70 * Math.exp(-e / 7) + randN(0, 0.005) + 0.03))
    h.val_loss.push(Math.max(0.03, 0.72 * Math.exp(-e / 8) + randN(0, 0.007) + 0.04))
  }
  return h
}

export function genDatasetSamples() {
  const s = [], w = [], c = []
  for (let i = 0; i < 50; i++) {
    s.push(Math.max(0.9, Math.min(1.2, 1.0 + randN(0, 0.02) + 0.02 * Math.sin(i * 0.3))))
    w.push(Math.max(0.58, Math.min(0.92, 0.75 + 0.08 * Math.sin(i * 0.4) + randN(0, 0.015))))
    c.push(Math.max(0.2, Math.min(0.62, 0.42 - 0.05 * Math.abs(Math.sin(i * 0.5)) + randN(0, 0.02))))
  }
  return { stable: s, warning: w, critical: c }
}
