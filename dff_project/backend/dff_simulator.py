"""
dff_simulator.py
----------------
32×8 DFF memory array simulation with LKGR-based fault rectification.

Per-cycle record fields:
  step, vdd, pred, rawOut, safeOut, mode, rawErr, frozen, dataIn
"""

import numpy as np

VDD_WARN = 0.90
VDD_CRIT = 0.60
MEM_ROWS = 32
MEM_BITS = 8   # byte-wide = 0–255 per cell


# ── VDD profile generators ───────────────────────────────────────────────────
def _gaussian(size, std=0.01):
    return np.random.normal(0, std, size)


def _smooth(arr, w=3):
    out = arr.copy()
    for i in range(len(arr)):
        sl = arr[max(0, i - w): i + w + 1]
        out[i] = sl.mean()
    return out


def gen_vdd_profile(mode="droop", n=200, seed=None):
    if seed is not None:
        np.random.seed(seed)
    if mode == "stable":
        vdd = np.clip(1.0 + _gaussian(n, 0.01), 0.90, 1.20)
    elif mode == "noisy":
        drop = np.array([
            0.45 * np.sin(np.pi * (i - 40) / 80) if 40 <= i < 120 else 0
            for i in range(n)
        ])
        vdd = np.clip(1.0 - drop + _gaussian(n, 0.03), 0.20, 1.20)
    else:  # droop (default)
        drop = np.array([
            0.45 * np.sin(np.pi * (i - 40) / 80) if 40 <= i < 120 else 0
            for i in range(n)
        ])
        vdd = np.clip(1.0 - drop + _gaussian(n, 0.01), 0.20, 1.20)
    return _smooth(vdd)


# ── DFF Memory with LKGR ────────────────────────────────────────────────────
class DFFMemory:
    """
    32×8 DFF memory array.
    LKGR = Last-Known-Good Register (one per row).
    """

    def __init__(self):
        self.mem = np.zeros(MEM_ROWS, dtype=np.uint8)   # raw DFF cells
        self.lkgr = np.zeros(MEM_ROWS, dtype=np.uint8)  # last good values
        self.lkgr_valid = np.zeros(MEM_ROWS, dtype=bool)

    def reset(self):
        self.__init__()

    def cycle(self, step, vdd, data_in):
        """
        Simulate one clock cycle.
        Returns a dict with all per-cycle telemetry.
        """
        addr = step % MEM_ROWS

        # ── Predictor (threshold-based, mirrors trained model) ──────────────
        pred = 0 if vdd >= VDD_WARN else (1 if vdd >= VDD_CRIT else 2)
        mode = ["NORMAL", "WARNING", "CRITICAL"][pred]

        # ── Error probability ────────────────────────────────────────────────
        if pred == 0:
            err_prob = 0.0
        elif pred == 1:
            err_prob = (VDD_WARN - vdd) / (VDD_WARN - VDD_CRIT) * 0.40
        else:
            err_prob = 0.95

        raw_err = bool(np.random.random() < err_prob)
        raw_out = int(np.random.randint(0, 256)) if raw_err else int(data_in)

        # ── LKGR logic ───────────────────────────────────────────────────────
        frozen = False
        if pred == 0:                          # NORMAL — pass through, update LKGR
            self.mem[addr] = raw_out
            self.lkgr[addr] = raw_out
            self.lkgr_valid[addr] = True
            safe_out = raw_out
        elif pred == 1:                        # WARNING — pass through, freeze LKGR
            self.mem[addr] = raw_out
            safe_out = raw_out
        else:                                  # CRITICAL — output LKGR, block raw
            safe_out = int(self.lkgr[addr]) if self.lkgr_valid[addr] else 0
            frozen = True

        return {
            "step":    step,
            "vdd":     round(float(vdd), 4),
            "pred":    pred,
            "dataIn":  int(data_in),
            "rawOut":  raw_out,
            "safeOut": safe_out,
            "mode":    mode,
            "rawErr":  raw_err,
            "frozen":  frozen,
        }


# ── Full simulation run ──────────────────────────────────────────────────────
def run_simulation(mode="droop", n_cycles=200, seed=42):
    np.random.seed(seed)
    vdd_profile = gen_vdd_profile(mode=mode, n=n_cycles, seed=seed)
    dff = DFFMemory()
    records = []
    for step in range(n_cycles):
        data_in = (step * 7 + 13) % 256
        rec = dff.cycle(step, vdd_profile[step], data_in)
        records.append(rec)
    return records


if __name__ == "__main__":
    recs = run_simulation("droop")
    errs = sum(1 for r in recs if r["rawErr"])
    prevented = sum(1 for r in recs if r["rawErr"] and r["frozen"])
    print(f"Cycles: {len(recs)} | Raw errors: {errs} | Prevented: {prevented}")
