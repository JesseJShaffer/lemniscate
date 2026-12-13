# EFT v3.18.0 — Website source and claim review

**Scope:** review of the supplied `lemniscate.shaffer.one.zip` against selected actual Lean sources in the supplied EFT v3.18.0 Drive snapshot. This is a revised static website draft, not a new Lean release, whole-kernel certification, or deployment. No canonical Lean source, original ZIP, or connected Drive file was changed.

## 1. Publication verdict

Keep the dark observatory and the three original instruments. Add a foundations pathway: Exact Flicker (physical address and clock), Exact Species (prime contributors and RSC), Shield / Anti-Shield (proper obstruction and survival), then the Spine, Shear Clock and first-hit explorer. Distinguish definitions, theorem statements with their hypotheses, checked finite data, proposed research, and open universal statements. The user did not explicitly prescribe file names or navigation order; the three standalone pages and unified navigation are design choices for this draft.

## 2. Corrections and claim ledger

| Area | Finding | Revision / guard |
|---|---|---|
| Factorization | Pollard–Rho exhaustion could silently insert a known composite into the prime ledger. | Throw an explicit unresolved-factorization error, verify factor primality and exact reconstruction, retain the previous successfully analyzed target. The finite browser work budget still exists. |
| Display completeness | The divisor list was capped at 1,024 and the triples at 180. A drawing limit is not a mathematical bound. | Enumerate full divisor list for exact pair counts; cap only displayed 2D pairs (plus square apex if needed) and 3D triples. State that the 3D list is not an exhaustive count. |
| Arithmetic | The site used floating-point drawing coordinates and rounded summary statistics while making blanket exact-arithmetic claims. | BigInt/exact reduced fractions for arithmetic where applicable; approximate canvas coordinates, angles, plotted ratios, and rounded record summaries separately identified. Improve ratio conversion to avoid simultaneous right-shift loss of small numerators. |
| Exact Species | The original target label was a coarse factor-shape label. The shell displayed seven bins rather than nine canonical species. | Add canonical Fine-14 label, indexed P-k / SQ-j / C-l, shared-source count and square-block depth B. Clearly label shell's seven bins as coarse. |
| 4W_N lift | Oddness of a and N≥2 are necessary to state the common primorial-square congruence as presented. | Restore the conditions; keep W_N as the primorial through N. |
| Anchor minimality | A primorial times lcm(1..B) is sufficient, but not generally minimal for valuations at primes p≤H when B>H. | Separate sufficient anchor from minimal p≤H valuation-lock product ∏ p^(1+floor(log_p B)) for nonzero offsets of magnitude at most B. These coincide for B≤H. |
| F_log ruler | Curated 343 interpolation was inconsistent with the displayed interpolation rule. | Correct the landmark to 5+223/600 (display rounded), not 5.465. |
| Shear clock | A raw prime-power hit does not certify exact exponent depth; unit-rail PA–PA overlay is not full strict-half coverage. | Mark depth as at least e, clarify visible rail scope, preserve self-hit exception, state browser limits. |
| Goldbach OMC | Inclusive lower window in the browser differs from the strict-half source theorem carrier. | Present the browser cardinal checks as finite partition identities, include separate diagonal conventions, test LPF-owner conservation too. Do not attribute the browser's six displayed relations wholesale to one source theorem. |
| First-hit data | Witness validation is not proof of the full-range extremum for every lane/fraction; displayed statistics are rounded. | Distinguish stored witness validity, exact nearest-pair distance at its target, and unreplayed full-range extrema/mean/median. Label source SHA as recorded rather than recomputed. Avoid silent links to clamped targets outside the Spine limit. |
| Release status | Release metrics are project-reported and a complete build log/axiom audit was not reproduced. | Label metrics as reported; cite exact declarations/conditions on explanatory pages; distinguish browser verification from Lean proof replay. |
| OMC reconciliation | Complementary Reconciliation, CR-01–CR-23 and cycle-localized exploration are a proposal, not a released module family established by this review. | Keep #067 unchanged, present this direction as research; recommend a dedicated future page after formalization. |

## 3. Source anchors

The following actual Lean files were fetched and inspected, not merely inferred from their names. Source statements and proof text were inspected; Lean was not recompiled in this review.

- [PrimeFlicker_Definitions.lean](https://drive.google.com/file/d/1F-zwM9PE33hcnsY5VaA18iMM9ggmiKEB/view): `wavesetDepthPulse_eq_dvd_indicator`, `wavesetExactSelector_orthogonality_and_projection`, `exactDepthFlickerCount_eq_card_exactDepth`. Reduced clock m/gcd(A,m), subject to phase compatibility; exact depth is the difference between nested divisibility indicators.
- [ExactFlicker.lean](https://drive.google.com/file/d/1915U5XlHdob7oqk5nrpCxYrRi03oT9PH/view): `pulseGridFlickerPoly_eq_quotientZoneFlickerPoly`, `exactFlicker_master_conservation`, `exactFlicker_square_horizon_pure_PA`. Retain the finite window, anchor, wheel, complete prime prefix, and square-horizon conditions, as applicable. A partial filter is not unconditional prime certification.
- [WaveSegmentDefinition.lean](https://drive.google.com/file/d/1AeqD8fXDYBlVcyiy02uYkaP7o8-42Kk7/view): consecutive-prime wave-segment structure.
- [ExactSpecies_canonicalDefinitions.lean](https://drive.google.com/file/d/1K7ibJoJjuL_sd0SZUv4Zy_Z-bFJBY2ci/view): canonical Fine-14 (UNIT and thirteen non-unit labels), not the same as the coarse browser shell bins or indexed decomposition.
- [RSC_canonicalDefinitions.lean](https://drive.google.com/file/d/1vXJMkFT7Z1i05dP6p3n4Pxu8DPfTrT5d/view): for positive n, prime exponent e=1 enters R, positive even e enters S with e/2, odd e≥3 enters C with exponent 1 and S with (e−3)/2. Shared SQ/C source identities remain visible. In the indexed view ω=k+j+ell−shared; Ω=k+2B+3ell, where B is the total S exponent count. A prime square and product of two distinct primes both have Ω=2 but are not the same species. UNIT is separate.
- [OMC5iBER_Definition.lean](https://drive.google.com/file/d/1NzHncHvdhRz6YLK15QFpY0oJzs2OTdtx/view): canonical source/complement and prime-owner conservation; `omc_fundamental_obstruction_conservation_and_adapterA` retains its own strict-half domain and arithmetic guards. No source changes.
- [BilateralShieldCoalescence.lean](https://drive.google.com/file/d/1TI-VHtZLVnuBwVxZ4IsIu9n8iVK2P2MR/view), [AntiShieldCountercaseCover.lean](https://drive.google.com/file/d/1BH4aZQWWplvIArHjqY1BixWyrAjv3RQJ/view), [ThreePrimeHorizonPincer.lean](https://drive.google.com/file/d/1AhzW-7Qxe5iuYBg-9MJUb1BsOqE97eNp/view): raw shield residues, first missing prime, protected-tail rule, proper strikes, canonical owner keys, Perfect Anti-Shield and conditional refutation. Distinguish raw modular strike, proper strike, square-active LPF obstruction, and complete classification. A prime dividing itself must not eliminate a prime endpoint. Use the odd physical radii for E≥6, retaining the prime diagonal; E=4 separately.

The three Shield notes in the supplied snapshot were also reviewed. Historical use of “Shield” includes protective and obstructive interpretations; the website explicitly distinguishes the raw strike set, the anti-shield residue complement, proper survivors, target-divisor protection, vertical depth and the hypothetical Perfect Anti-Shield. A finite anti-shield survivor is not necessarily prime until the relevant factor horizon is complete.

## 4. Independent finite data audit

A fresh sieve through 10,000,000, independent of the packaged prime bank, was used to check both data assets. Decoded half-gap payload SHA-256 matched its embedded hash. All 78,498 primes through 1,000,000 matched the fresh sieve, including last prime 999,983. All 1,400 record keys were distinct; all 1,400 checked lane/range metadata records passed (700 per range). All 2,800 stored witnesses passed primality, pair sum, strict lower-endpoint window, lane, range, signed residual and rounded distance checks. At each stored witness target, every candidate with strictly smaller absolute signed residual was ruled out as a prime pair using the fresh sieve: 2,800/2,800 nearest-pair checks. This uses the exact integer residual |q p − j M|; only the decimal summary comparison permits rounding up to half of 10^-6.

The data assets are unchanged byte-for-byte. The dataset underlying source receipt was not included, and the entire target population was not replayed. Thus these checks do not independently certify that every stored minimum/maximum is the extremum over its full range, or validate the reported means/medians. The browser self-audit tests witness consistency, not the extra independent nearest-pair checks. No new bound on prime gaps or proof of Goldbach follows from this finite audit.

## 5. Website validation

All seven pages loaded in Chromium with scripts and stylesheet inlined for offline testing (browser policy prevented direct file:// and localhost navigation). Zero JavaScript page errors observed in the smoke test. Tested changed Flicker controls, Exact Species 288 and 96, Shield cutoff at E=30 (seven candidates, four blocked, three survivors), Spine target 288, OMC partition/LPF check and shell workspace. First-hit browser audit reports 2,800/2,800. Overview and three foundation pages fit a 390px viewport without horizontal document overflow. Internal link and JS syntax checks are included in the packaging review. This is a smoke test, not exhaustive UI, performance, security, or browser-compatibility testing. Browser resource navigation and live hosting behavior require a local/server preview before deployment. No site was published.

## 6. Next recommended improvements

1. Publish an accessible “Start here” pathway and glossary. Keep the three educational pages separate from the instrument workspaces.
2. Attach versioned proof receipts to formal claims: source commit, toolchain, declaration, hypotheses, `lake build` receipt and `#print axioms` output. Treat release counters as reported until receipts are independently checked.
3. Add a dedicated OMC and Complementary Reconciliation page after the CR implementation is formalized, preserving the distinction between resolution closure and non-saturation. Explain structural versus physical graph acyclicity separately.
4. Add a full benchmark replay receipt for Mod-420 extrema, means, medians and source SHA, with a reproducible exact implementation and explicit lane populations.
5. Consider a compact research ledger for the Bridge Cards / domain-relative logic (separate from established number theory), followed by a staged proof-status page for Goldbach, prime-gap bounds, and RH. Make exact constructions and open implications easy to distinguish.


## Extension review — MUR, cubic equations and Bridge Cards

**Scope:** Public-facing explanatory pages for the supplied EFT v3.18.0 source snapshot. The author’s developing domain-relative logic framework is explicitly identified as a conjecture and kept separate from the canonical mathematical kernel. No Lean source was modified or compiled in this website revision.

| Page | Source / claim status | Guards |
|---|---|---|
| `mur.html` | Source-inspected signed reflection (`SignedMURReflection.lean`), cubic face conservation (`MURCubicConservationAndKuramaPronicLedgerBridge.lean`), OMC and Cayley modules. | Preserve midpoint, signed offset, parity, scale, physical carrier, weight and owner identity. Difference-of-squares is exact; a lossy projection, not the identity itself, causes information loss. |
| `cubic.html` | Source-inspected real Fuss–Catalan solver (`RealFussCatalanCubicSummationSolverBridge.lean`), rational Heron/Halley brackets (`HeronMetricaRationalRootBracketBridge.lean`), Run 31 findings and order-k series source. | Strict discriminant and tail conditions; finite rational bounds distinguished from exact infinite-series roots. Real summation is not a real-radical formula and does not contradict casus irreducibilis. Run 31 outcomes are finite experiments, not universal closure. |
| `bridge-cards.html` | Author’s saved `The_Bridge_Cards_Domain_Relative_Logic_And_Bias_Note.md`, plus subsequent discussion on complementary offset views and residual-localized exploration. | Gödel–Rosser scope preserved; truth and derivability separate; unprovability is not disproof; technical “lie” relative to an interpretation; declared bias and compatible transport. Proposed CR extension is not a compiled theorem or an addition to canonical #067. |

### Independent checks in this revision

- 999,996 admissible bounded MUR states (all M=3..1000 and 1−M ≤ r ≤ M−1): product, cubic face and cleared Cayley norm identities checked with integer arithmetic.
- 26 exact rational Fuss–Catalan partial-sum/tail brackets (two displayed cubics; N=0..12), coefficient ratios, original polynomial endpoint signs, monotonicity on the central intervals, and nonincreasing tail bounds checked independently with Python fractions.
- All 16 offset-filter switch combinations checked; same-modulus offset view confirmed redundant; target 1 versus 22 separated by the certified rough-carrier prior in the example.
- Ten HTML pages checked for local links and inline JavaScript syntax. All ten passed offline Chromium loading; the three new interactive controls were exercised. Homepage and the three new pages passed 390px width checks. The last editorial refinements did not alter the scripts.
- Both original JavaScript data assets match the previous revised archive by SHA-256. No new full-range first-hit audit or Lean build was performed.

### Editorial decisions and remaining checks

The mathematical source is the supplied snapshot, not a claim of current build acceptance. The real summation source uses real analysis; the browser demonstrators use exact bounded integers/rational arithmetic, with approximate geometry rendering only. The philosophical page paraphrases the saved notes and includes the author’s latest lithograph analogy, with explicit distinction between a coordinate relabeling and an independent constraint. Links to Drive sources depend on the viewer’s access; source-sharing permissions were not altered. The draft is not deployed. 
