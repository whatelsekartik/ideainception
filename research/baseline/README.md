# TURBINE ZERO baseline preservation

No branch was created. The original Git-tracked project and the pre-mission working tree are preserved as byte-for-byte copies.

- `original/`: exact files from commit `4c6b25627527ecc8d634b72b44e90826a792f8db` (15 archetypes).
- `session-start/`: exact working-tree files before this research mission (16 archetypes, including the previously added AeroLens concept and its tests).
- `session-start.patch`: the pre-existing uncommitted diff from the original commit; the untracked test is preserved separately in `session-start/tests/`.
- `MANIFEST.txt`: commit ID, pre-mission status, and SHA-256 hashes.
- `run_baseline.cjs`: reproducible Node runner for the algebraic model. It does not modify either snapshot.

## Reproduce

```bash
node research/baseline/run_baseline.cjs research/baseline/original/index.html research/baseline/original/results
node research/baseline/run_baseline.cjs research/baseline/session-start/index.html research/baseline/session-start/results
node --test tests/model.test.cjs
```

The baseline is **not CFD**. The code supplies `cpPeak` values and computes power/AEP algebraically. AEP includes PV where present; wind-only components are also reported in the output. The 8.5 m/s / 12% TI and 15 m/s / 5% TI scenarios are used throughout this archive as the common comparison points. The zero-wind scenario exposes PV-only behavior.
