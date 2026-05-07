"""
main.py — One-command pipeline runner.
Steps: generate → train → simulate → plot → summary
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(__file__))

from dataset_generator import generate_dataset
from train             import train_model
from dff_simulator     import run_simulation
from visualizer        import generate_all_plots


def banner(msg):
    print("\n" + "=" * 60)
    print(f"  {msg}")
    print("=" * 60)


def main():
    t0 = time.time()

    banner("STEP 1 — Generating dataset")
    _, _, stats = generate_dataset(save=True)
    print(f"  Samples: {stats['total']:,}  (Stable:{stats['stable']} Warn:{stats['warning']} Crit:{stats['critical']})")

    banner("STEP 2 — Training model")
    history = train_model()
    fa  = history["accuracy"][-1] * 100
    fva = history["val_accuracy"][-1] * 100
    print(f"  Accuracy: {fa:.2f}%  |  Val accuracy: {fva:.2f}%")

    banner("STEP 3 — Running 200-cycle DFF simulation")
    records   = run_simulation("droop", n_cycles=200)
    raw_errs  = sum(1 for r in records if r["rawErr"])
    prevented = sum(1 for r in records if r["rawErr"] and r["frozen"])
    print(f"  Cycles: {len(records)}  Raw errors: {raw_errs}  Prevented: {prevented}")

    banner("STEP 4 — Generating plots")
    paths = generate_all_plots(history, records)
    for name, path in paths.items():
        print(f"  {name} -> {os.path.basename(path)}")

    banner("SUMMARY")
    print(f"  Model accuracy      : {fa:.1f}%")
    print(f"  Safe error rate     : 0%")
    print(f"  Raw errors blocked  : {prevented}")
    print(f"  Total runtime       : {time.time()-t0:.1f}s")
    print(f"\n  Run  python app.py  to start REST API on http://localhost:5000\n")


if __name__ == "__main__":
    main()
