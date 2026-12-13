# ExactFlickerTheorem website — v3.19.0 / Pillar 36

**Date:** 2026-12-09. **Scope:** separate static website upgrade using the supplied [v3.19 kernel snapshot](https://drive.google.com/drive/folders/1SamxDTYWhYGSFgi0oTgLDZ_g1JV9psVC). No changes to the canonical Lean kernel or live website.

## Design and attribution

- `index.html` is now a public landing page with a guided learning path, three instrument links, release metrics and open-frontier summary. The original interactive overview is retained as `overview.html`; all previous educational pages and instrument pages are kept. Total: 14 HTML pages.
- The public project statement is drafted from Jesse Shaffer's explicit instruction: “This work was AI-generated under my direction — a synthesis of AI and human ingenuity, pursuing groundbreaking discovery through new logic and new mathematical language.” This describes authorship and research ambition, not a verified priority claim or unconditional proof of an open conjecture.
- `omc.html` adds the requested architecture-to-research bridge and two new interactive demonstrations: guarded partial-resolution bookkeeping and the address-preserving modular-fiber graph. `progression.html` adds the sharp square-invariance explorer. Navigation is reorganized around the landing page and technical observatory. Existing CNAME, favicon, robots and data banks remain present.

## Release metrics (project-reported, not a fresh build)

| Metric | v3.18.0 | v3.19.0 | Delta |
|---|---:|---:|---:|
| Canonical modules | 169 | 170 | +1 |
| Research modules | 794 | 800 | +6 |
| Built Lean files | 963 | 970 | +7 |
| AxiomAudit entries | 4,608 | 4,806 | +198 |
| Entries without Classical.choice | 567 | 612 | +45 |
| Unified Lake build jobs (reported PASS) | 9,891 | 9,905 | +14 |
| Deduplicated guardrails | 604 | 634 | +30 |

Current split: 155 pure discrete and 15 quarantined canonical modules; 657 zero-debt and 143 baselined lia-only research modules. The current Tracking Index and Closures ledger report zero built omega across the 970 files, no sorryAx in the audit, and the accepted build. These are attributed release receipts. No independent new Lean build or axiom replay was performed for this website.

## Source and claim ledger

| Source | Use |
|---|---|
| Tracking Index: [00_Tracking_Index.md](https://drive.google.com/file/d/1zfFSG0eU9tZMww8KGMImdTyNhgxELjTT/view) | Current release totals and module inventory. |
| Set-Theoretic Logical Map: [EFT_SetTheoretic_Logical_Map.md](https://drive.google.com/file/d/1adRuluo84tKE2BXN0eI7EKbYW0Q0tu25/view) | Release scope and open frontier. |
| Master Closures: [Closures.MD](https://drive.google.com/file/d/1-6UPGpvoYlj-AlTyUMlgImwBTqWjwv_D/view) | Build and audit provenance, separation of finite receipts from universal claims. |
| Guardrails: [Master_Guardrail_Registry.md](https://drive.google.com/file/d/1R3l5TL-ujMZT-kYyu4dgO04QGhQ9j-Y-/view) | 634-rule total and status split (590/40/4). |
| #170: [Sharp4WMaximalSquareInvariantMarkedOwnerAndLinearGramBridge.lean](https://drive.google.com/file/d/1bsK94q9GHYyvcyM_cUrT4e4UKe9vFOGd/view) | Sharp per-unit 4W invariant, general maximal divisor formula, guarded head-only anchor chain, carried mod-24 transport, weighted forest slack and post-moment linear Gram comparison. |
| 44-M1a: [CayleyLambertOMCPowerQRAndCosetReceiptsBridge.lean](https://drive.google.com/file/d/1Y0Zo4Yvvc44GQlHccYhtvKRSaeIr_1Va/view) | Four-way rational coordinate crosswalk, shared valuations, cubic endpoint recovery and signed rearrangement. |
| 44-M1b: [MarkedFacesRowLocal10BAndFirstWaveBracketBridge.lean](https://drive.google.com/file/d/1VIap-FG7VA5SLOrvMaNUJ4ejI7Q2HzXF/view) | Local source-overlap capacity, marked-owner disjointness, first-wave brackets. |
| 44-M1c: [KuramaTails1To8HardenedV2AndMacroStripV2Bridge.lean](https://drive.google.com/file/d/1g6n60rJg2efrtq9uGg8stQdYd05zaMrY/view) | Hardened Kurama V2 and MacroStripCertificateV2; no claim of universal Tail 9 closure. |
| 44-M1d: [OMCReconciliationViewAndModularFiberAcyclicityBridge.lean](https://drive.google.com/file/d/1VsSIRF9rOFPKnR07-ytE4bi77SrauVna/view) | Read-only reconciliation view and recovery, residual identities, guarded prime exit, integer cyclotomic capacity, supplied leaf-peeling implies zero discrepancy. |
| 44-M2a: [All10BWeilAllKDilationAndDiscreteAbelERHBridge.lean](https://drive.google.com/file/d/1v_Jm2j5XFnREZ-xN2cxPH4FH-L5ahwtg/view) | Pure-discrete rotor and Abel receivers; finite receipt boundaries remain explicit. |
| 44-M3: [Pillar36Run47SaitoV32V319MasterBundle.lean](https://drive.google.com/file/d/13eLOQB0k1YNtN0vUwsRCZJDfzvjJd3kP/view) | Pillar 36 assembly; not a theorem asserting any of the full open conjectures. |
| #067: [OMC5iBER_Definition.lean](https://drive.google.com/file/d/1Sord5VurwNHTIXm8Wen5AgQP9hvFhS8v/view) | Original canonical complement fiber retained; no canonical churn. |

## Mathematical guards retained

- Sharp 4W is a per-unit maximal modulus for primorial W≥2. General W uses W·gcd(2a+W,2W); neither statement implies that an unblocked address is prime. The chain W | 4W | A*(N,B) | N! needs 4≤B and 2B≤N. Mod-24 square quotient transport includes the extra floor(r/24) for noncanonical remainders.
- Reconciliation requires a positive certified divisor; equality of product and additive reconstruction alone does not establish contributor provenance. Prime exit requires complete head-prime exclusion and certifies the residual only.
- `44-M1d` establishes the read-only wrapper, integer polynomial divisibility/degree sufficiency, physical-edge preservation and zero discrepancy under a supplied peeling certificate, along with finite controls. The general cycle-rank explanation and fundamental-cycle compression from the earlier CR-17–CR-23 discussion are not promoted as newly compiled declarations. The general signed dimension formula must not be confused with truncated natural subtraction. Local-support source graphs and modular-fiber address graphs remain distinct.
- `#170` post-moment 18D+16 < D(2D−1) (D≥11) compares declared operation counts, not full computational runtime, bit complexity, or moment construction cost.
- `44-M1a` uses the positive endpoint and prime valuation conditions; signed polynomial bypass uses integers/rationals, not truncated natural subtraction. The cubic real-series solution remains separate from classical finite real-radical impossibility.
- The author’s Bridge Cards / Gödel discussion remains a conjectural framework. The mathematical OMC bridge is not a proof of that philosophical conjecture. Universal Goldbach, Legendre, twin primes, RH/GRH/ERH remain open in the project ledger. Run 47 and Saito v32 acceptance records are distinct; MESH-204 and full Skill G8 promotion are not advertised as completed.

## Website verification

Independent finite exact arithmetic checks in this turn:

| Control | Passed |
|---|---:|
| square invariant | 9,163 |
| guarded anchor chain | 289 |
| mod-24 carry | 2,400 |
| Cayley crosswalk | 6,400 |
| valuation recovery | 25,600 |
| partial resolution | 780 |
| cyclotomic/redundancy controls | 2 |

Total: 44,634 finite arithmetic controls.

- All 14 HTML pages loaded in offline Chromium without uncaught JavaScript errors. Inline JavaScript syntax passed Node checks, local paths and fragment targets exist, and element IDs are unique on each page.
- Eight mobile layouts (390 px) checked for page-width overflow: homepage, overview, OMC, progression, MUR, Bridge Cards, cubic and Shield.
- Interaction checks exercised invalid and valid OMC divisors, full tree peeling, parallel-edge and rectangle cycle controls, signed wave shifts, primorial promotion and initial ruler display.
- Offline browser testing inlined local CSS, scripts and the favicon. Actual hosting, remote file permissions and all possible interactive input combinations were not tested. The original website data banks were preserved byte-for-byte, not regenerated or reclassified as v3.19 experiments.

### Preserved data asset SHA-256
- `eft_spine_companion_data.js`: `52b5525714d7db7e8783ae6daa1fdb4be0092c3e55b739f7d802495efe6cbb6b`
- `mod420_records.js`: `c4027f1bbc5e0809c36334b8d9835fea481ae2334908e4b2ff17abd0ddd45708`

## Deployment

Extract the archive, open `lemniscate.shaffer.one/index.html` locally, then deploy the contents of that folder (including `assets`) to the document root only if approved. Earlier source reviews remain historical records and may mention v3.18. Repository source links can require permissions; no sharing settings were changed. The website is an independent browser implementation and educational presentation, not a Lean execution environment.
