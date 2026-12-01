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
