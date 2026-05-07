"""
dl_model.py
-----------
Defines the Conv1D + LSTM voltage-stability classifier.
Falls back to a pure NumPy simulation when TensorFlow is not installed.
"""

import numpy as np

# ── Try to import TensorFlow ────────────────────────────────────────────────
try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False


SEQ_LEN = 50
N_FEATURES = 3
N_CLASSES = 3


# ── Real Keras model ─────────────────────────────────────────────────────────
def build_keras_model():
    inp = keras.Input(shape=(SEQ_LEN, N_FEATURES), name="vdd_sequence")
    x = layers.Conv1D(32, 3, activation="relu", padding="same")(inp)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.2)(x)
    x = layers.Conv1D(64, 3, activation="relu", padding="same")(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.2)(x)
    x = layers.LSTM(64, return_sequences=True)(x)
    x = layers.LSTM(32)(x)
    x = layers.Dense(32, activation="relu")(x)
    x = layers.Dropout(0.3)(x)
    out = layers.Dense(N_CLASSES, activation="softmax", name="class_probs")(x)
    model = keras.Model(inp, out, name="DFF_VoltageStabilityClassifier")
    model.compile(
        optimizer=keras.optimizers.Adam(1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


# ── NumPy-only simulation predictor ─────────────────────────────────────────
class SimulatedPredictor:
    """
    Lightweight rule-based predictor that mimics the trained model output.
    Used when TensorFlow is unavailable.
    """
    def predict(self, X):
        """X: (batch, 50, 3) → (batch, 3) softmax-like probabilities."""
        batch = X.shape[0]
        probs = np.zeros((batch, N_CLASSES))
        for i in range(batch):
            mean_vdd = float(np.mean(X[i, :, 0]))
            noise = np.random.normal(0, 0.02)
            v = mean_vdd + noise
            if v >= 0.90:
                probs[i] = [0.92, 0.06, 0.02]
            elif v >= 0.60:
                probs[i] = [0.05, 0.88, 0.07]
            else:
                probs[i] = [0.02, 0.08, 0.90]
        return probs

    def predict_classes(self, X):
        return np.argmax(self.predict(X), axis=1)


def build_model():
    """Return (model, tf_available) tuple."""
    if TF_AVAILABLE:
        return build_keras_model(), True
    return SimulatedPredictor(), False


def get_model_summary():
    lines = [
        "Input (50 steps × 3 features)",
        "→ Conv1D(32, k=3, ReLU) → BatchNorm → Dropout(0.2)",
        "→ Conv1D(64, k=3, ReLU) → BatchNorm → Dropout(0.2)",
        "→ LSTM(64, return_sequences=True)",
        "→ LSTM(32)",
        "→ Dense(32, ReLU) → Dropout(0.3)",
        "→ Softmax(3)   [Stable | Warning | Critical]",
    ]
    return "\n".join(lines)


if __name__ == "__main__":
    m, tf_ok = build_model()
    print(f"TensorFlow available: {tf_ok}")
    print(get_model_summary())
    if tf_ok:
        m.summary()
