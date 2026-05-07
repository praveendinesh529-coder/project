"""
dataset_generator.py
--------------------
Generates 21,000 synthetic VDD droop samples:
  - Class 0 (Stable):   7,000 samples, VDD > 0.90 V
  - Class 1 (Warning):  7,000 samples, VDD 0.60–0.90 V
  - Class 2 (Critical): 7,000 samples, VDD < 0.60 V

Each sample: 50 time steps × 3 features [VDD, RO_freq, temperature]
Saves dataset.npz for use by train.py
"""

import numpy as np
import os

SAMPLES_PER_CLASS = 7000
SEQ_LEN = 50
N_FEATURES = 3  # VDD, RO_freq, temperature
SAVE_PATH = os.path.join(os.path.dirname(__file__), "dataset.npz")


def _gaussian_noise(size, std=0.01):
    return np.random.normal(0, std, size)


def _gen_stable(n=SAMPLES_PER_CLASS):
    """VDD ~ 0.95–1.15 V, slow random walk, minor noise."""
    X = np.zeros((n, SEQ_LEN, N_FEATURES))
    for i in range(n):
        base = np.random.uniform(0.95, 1.10)
        vdd = np.clip(base + _gaussian_noise(SEQ_LEN, 0.015)
                      + 0.02 * np.sin(np.linspace(0, 3, SEQ_LEN)), 0.90, 1.30)
        ro  = np.clip(0.5 + 0.5 * (vdd - 0.5) + _gaussian_noise(SEQ_LEN, 0.01), 0, 1)
        tmp = np.clip(0.3 + 0.1 * (1.0 - vdd) + _gaussian_noise(SEQ_LEN, 0.01), 0, 1)
        X[i, :, 0] = vdd
        X[i, :, 1] = ro
        X[i, :, 2] = tmp
    return X, np.zeros(n, dtype=np.int32)


def _gen_warning(n=SAMPLES_PER_CLASS):
    """VDD ~ 0.62–0.88 V, some droops but not critical."""
    X = np.zeros((n, SEQ_LEN, N_FEATURES))
    for i in range(n):
        base = np.random.uniform(0.65, 0.87)
        droop = 0.10 * np.sin(np.linspace(0, np.pi * np.random.uniform(0.5, 1.5), SEQ_LEN))
        vdd = np.clip(base - droop + _gaussian_noise(SEQ_LEN, 0.015), 0.60, 0.90)
        ro  = np.clip(0.3 + 0.4 * (vdd - 0.6) / 0.3 + _gaussian_noise(SEQ_LEN, 0.015), 0, 1)
        tmp = np.clip(0.5 + 0.2 * (0.9 - vdd) / 0.3 + _gaussian_noise(SEQ_LEN, 0.015), 0, 1)
        X[i, :, 0] = vdd
        X[i, :, 1] = ro
        X[i, :, 2] = tmp
    return X, np.ones(n, dtype=np.int32)


def _gen_critical(n=SAMPLES_PER_CLASS):
    """VDD < 0.60 V — severe droop events."""
    X = np.zeros((n, SEQ_LEN, N_FEATURES))
    for i in range(n):
        base = np.random.uniform(0.30, 0.58)
        droop_onset = np.random.randint(5, 30)
        vdd = np.ones(SEQ_LEN) * np.random.uniform(0.90, 1.05)
        vdd[droop_onset:] = np.clip(
            base + _gaussian_noise(SEQ_LEN - droop_onset, 0.02), 0.20, 0.59)
        ro  = np.clip(0.1 + 0.3 * vdd + _gaussian_noise(SEQ_LEN, 0.02), 0, 1)
        tmp = np.clip(0.6 + 0.3 * (0.6 - vdd) + _gaussian_noise(SEQ_LEN, 0.02), 0, 1)
        X[i, :, 0] = vdd
        X[i, :, 1] = ro
        X[i, :, 2] = tmp
    return X, np.full(n, 2, dtype=np.int32)


def generate_dataset(save=True):
    """Generate and optionally save the full dataset."""
    print("[DatasetGenerator] Generating 21,000 samples …")
    np.random.seed(42)

    X0, y0 = _gen_stable()
    X1, y1 = _gen_warning()
    X2, y2 = _gen_critical()

    X = np.concatenate([X0, X1, X2], axis=0).astype(np.float32)
    y = np.concatenate([y0, y1, y2], axis=0)

    # Shuffle
    idx = np.random.permutation(len(y))
    X, y = X[idx], y[idx]

    if save:
        np.savez_compressed(SAVE_PATH, X=X, y=y)
        print(f"[DatasetGenerator] Saved -> {SAVE_PATH}")

    stats = {
        "total": int(len(y)),
        "stable": int((y == 0).sum()),
        "warning": int((y == 1).sum()),
        "critical": int((y == 2).sum()),
        "seq_len": SEQ_LEN,
        "n_features": N_FEATURES,
        "save_path": SAVE_PATH,
    }
    print(f"[DatasetGenerator] Done. {stats}")
    return X, y, stats


if __name__ == "__main__":
    generate_dataset()
