# Methods and data dictionary

## Provenance and dates

Data snapshot: 2026-12-02, Asia/Seoul. Server report values were read directly. Each source retains its original report SHA256; evidence.json contains extracts, not the original bytes. Figures and claims require checking the original Gaussian outputs before manuscript submission.

Day 1 means the first dated record in the collected campaign reports (2026-12-01), not the first historical YoungCC development day. Baseline dates designate the first campaign snapshot containing that baseline; baseline computation times are not independently established. Undated archive fitting is retained with date=null. Missing daily observations are neither interpolated nor carried forward as measurements.

## Scientific protocol

Carbamate and Mn campaign plans specify UB3LYP/def2SVP, GD3BJ, CPCM(acetonitrile), NoSymm, Gaussian force labels. Conditions must be checked per original input before pooling data. def2TZVPP single-point records are separate from SVP labels. Co source protocols require original-output verification before cross-system comparison.

BDE is an electronic dissociation energy: E(fragment 1) + E(fragment 2) - E(parent), with consistent quantum protocol. It is not a free energy or activation barrier. Co relative electronic energies compare identical elemental composition, charge and multiplicity using the common Gaussian-lowest-energy anchor within split; anchor self-pairs are excluded.

## Comparable series

Comparison requires identical track, series, metric, unit and split. Carbamate validation sets of 63, 4 and 16 frames are separate series. BDE validation sets with different reaction membership are separate series. First-baseline improvement for error metrics is 100*(baseline-current)/abs(baseline). A negative number is deterioration. Percent speedup and TS counts receive no second percent normalization. Training-only archive errors retain Eh and Eh/angstrom units and are not pooled with eV metrics.

## Model selection

Refinement chose epoch 208. Chosen validation and chosen BDE belong to epoch 208. The reported test and test_bde are the last epoch (224) evaluation; the selected-model independent test remains pending. Co records are worker-specific last validations, not a final selected model. Mn reports local geometry/trajectory interpolation validation (89 train, 30 validation, 0 independent test frames).

## Runtime comparison

Optimization includes reported pipeline wall time and reference accuracy_pass. Failed accuracy remains a failed benchmark even if faster. Stored final-ml optimization comparisons were written on 2026-12-01 and have no verified epoch-208 attribution; do not label them as the later selected-model benchmark. SCF timing uses three SP repetitions per case and includes template plus bridge; cold includes one shared model load, resident excludes one-time model load. Four valid timing cases show identical reported energy/spin, not a universal acceleration factor.

## Transition states

Mn TS proposals: 0. No TS with one imaginary frequency and the intended reaction mode is established in these reports. A proposal, fit loss or path peak is not a validated TS. Record imaginary frequency count, value, target-mode verification and endpoint checks only when supported by Gaussian outputs.

## Schema

observations: id (unique), track, date (KST YYYY-MM-DD or null), series (comparison identity), stage, metric, value (finite measured number), unit, split (train/validation/test/paired/proposal), frames (report N, including reaction count for BDE), source (sources key), field (report JSON field), optional modelEpoch, worker, species, accuracyPass and note. Null means unrecorded, never zero. Source field paths are evidence locators; stage timestamps and selection scope are described here.

## Publication materials

Use full CSV for SI tables; retain all columns in the archival copy. Export SVG for editable learning curves. Include split definitions, independent test count, model-selection rule, uncertainty assessment and dataset/model hashes in manuscript methods. No confidence intervals or repeat-training uncertainty are inferred from these reports. Supplementary raw coordinates, inputs and numerical reference outputs remain in the original research archive and are not duplicated here.

## Mn workflow continuation snapshot

The workflow panel reads workflow.json, a published snapshot collected from the Lion server. It shows collection time in Asia/Seoul, 4 workflows with 13 stages each, per-substrate matched force frames, worker updates, assigned CPUs and measured process CPU time. Server tracking is every 15 seconds. The public page refresh button reloads the published snapshot; it does not access Lion or promise continuous website synchronization.

Twelve separate CPU learners use 8 assigned cores each. The first six resume their saved model and optimizer; added learners start from the original trained checkpoint. Update counts are per model and are not a single combined epoch count. New Gaussian frames take priority, with replay of the original 89 training frames. The original validation pool contains 30 frames; checkpoint selection currently evaluates a fixed subset of 8 structures. Its cohort SHA256 is retained. The 8-structure series is separate from the historical 30-frame series. Force values here are the arithmetic mean of per-structure component RMSE values, not a pooled all-component RMSE. The best saved checkpoint is selected using mean(E_MAE_per_atom / 0.01 eV + F_RMSE / 0.2 eV/angstrom) over the fixed 8 structures. Selection over this subset is not an independent test.

New frames must contain matched coordinates, converged SCF energy and a complete force table at UB3LYP/def2SVP, GD3BJ, CPCM(acetonitrile), charge +1 and multiplicity 5. Duplicate geometries are excluded. Reverse IRC and reverse endpoint trajectories are held out for subsequent validation. def2TZVPP BB energies are stored separately and are not force-training labels. Failure evidence and TS-frequency counts are recorded for later workflow proposals; target-mode direction remains subject to Gaussian mode inspection.

The original 119 replay-frame sources and inputs were relocated to the flat /archive/skylark/MLIP-force archive. All archived source/input hashes were reverified on the Lion login host. Compute nodes verify the immutable dataset SHA256 against that verification manifest because the archive is not mounted there. No active Gaussian input, output or checkpoint is changed by dashboard collection.

A reusable read-only collector is stored at /home/skylark/YoungCC/Mn-carbamate-dashboard.py; its output is /home/skylark/YoungCC/Mn-carbamate-dashboard.json. Refresh collection through the same reviewed Python environment on tlion3, then publish the refreshed workflow.json and matching records/evidence together. Model selection statistics, source hashes and snapshot timestamps must advance together.
