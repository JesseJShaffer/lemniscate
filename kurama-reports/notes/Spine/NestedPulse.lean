import MongeGrid
import FapaWindow

set_option autoImplicit false

namespace KuramaReports.Spine
open ExactFlickerTheorem
open Topologies.CoordinateGridTopology Topologies.Domains.NaturalNumbers
open FlickerWaveform.PrimeWavePulseFlickerBridge FlickerWaveform.PrimeFlicker_Definitions
open PrimePulseGenerator.PrimeWavePulseGeneratorSource
open Goldbach.Research.PairedContinuation.GCircuitDiodeAndRationalWeierstrassBridge
open Research.FLogPLogGLogCurves FlickerWaveform.EuclideanAnchorBridge
open Kurama438.PairTail.MovingBand
open KuramaReports.FAPA

variable {A W k x q p e N i : ℕ}

def aligned (W x : ℕ) : Prop :=
  (monge (4*W) (x-1) (x+1)).2 = -((((x-1)^2%(4*W) : ℕ) : ℚ)/(4*W : ℕ))

instance alignedDec (W x : ℕ) : Decidable (aligned W x) := by
  unfold aligned
  infer_instance

theorem aligned_dvd (hw : 0 < W) (hx : 2 ≤ x) : aligned W x ↔ W ∣ x := by
  simpa only [mul_one, aligned] using matched_iff hw (r := 1) (by norm_num) (M := x) hx

theorem depth (hp : 0 < p) {t r : ℕ} (hx : 2 ≤ A*t+r) (e : ℕ) :
    (if aligned (p^e) (A*t+r) then (1 : ℤ) else 0) = wavesetDepthPulse A p e t r := by
  simp only [aligned_dvd (pow_pos hp e) hx, wavesetDepthPulse_eq_dvd_indicator hp]

def projectionPulse (cut x : ℕ) : ℤ :=
  ∏ p ∈ (Finset.Icc 2 cut).filter Nat.Prime,
    (1 - (if p*p ≤ x then (if aligned p x then 1 else 0) else 0))

theorem pulse_eq {t r : ℕ} (hx : 2 ≤ A*t+r) (cut : ℕ) :
    projectionPulse cut (A*t+r) = squareOnsetPrimePulse A cut t r := by
  unfold projectionPulse squareOnsetPrimePulse
  refine Finset.prod_congr rfl ?_
  intro p hp
  have hh := depth (Finset.mem_filter.mp hp).2.pos hx 1
  rw [pow_one] at hh
  rw [hh]

theorem prime_read (hx : 2 ≤ x) {cut : ℕ} (hc : x.sqrt ≤ cut) :
    projectionPulse cut x = if x.Prime then 1 else 0 := by
  have ha : 2 ≤ 1*x+0 := by simpa using hx
  have ht : isqrtExec (1*x+0) ≤ cut := by simpa only [isqrtExec_eq_sqrt,one_mul,add_zero] using hc
  have hh := (pulse_eq ha cut).trans (squareOnsetPrimePulse_eq_prime_indicator (by norm_num) ha ht)
  simp only [one_mul,add_zero] at hh
  exact hh

theorem pulse_fapa (hn : 1395 ≤ N) (hi : i ∈ middle N) (hx : x ∈ frozen N i) (z : ℕ) :
    readout i z x = 3 * projectionPulse x.sqrt x := by
  obtain ⟨hx2,hc,hu⟩ := frozen_spec hn hi hx
  rw [prime_read hx2 le_rfl,exact_low_rank hx2 (fourth_cap hx2 hc hu)]
  split <;> norm_num

/-- Exact block transport. The same function f is evaluated on the same addresses. -/
def block (f : ℕ → ℤ) (W t : ℕ) := ∑ r ∈ Finset.range W, f (W*t+r)

theorem waves_in_waves (f : ℕ → ℤ) (W q t : ℕ) :
    block f (W*q) t = ∑ j ∈ Finset.range q, block f W (q*t+j) := by
  have aux (s n : ℕ) : (∑ r ∈ Finset.range (W*n), f (s+r)) =
      ∑ j ∈ Finset.range n, ∑ r ∈ Finset.range W, f (s+W*j+r) := by
    induction n with
    | zero => simp
    | succ n ih =>
      rw [Nat.mul_succ,Finset.sum_range_add,ih,Finset.sum_range_succ]
      simp only [add_assoc]
  unfold block
  rw [aux]
  simp only [mul_add,mul_assoc]

theorem digit_read (hw : 0 < W) (hq : 0 < q) (hx : 2 ≤ x) :
    slot (W*q) x 1 % W = slot W x 1 ∧
    slot (W*q) x 1 / W = x / W % q ∧
    x / (W*q) = x / W / q := by
  rw [slot_read (Nat.mul_pos hw hq) (by linarith : 1 ≤ x),slot_read hw (by linarith : 1 ≤ x),
      mul_one,Nat.mod_mul_right_mod,Nat.mod_mul_right_div_self,Nat.div_div_eq_div_mul]
  exact ⟨rfl,rfl,rfl⟩

theorem growing (k : ℕ) : 2^k ≤ pexp k := by
  induction k with
  | zero => exact le_of_eq (by rfl)
  | succ k ih =>
    rw [pow_succ,pexp_step]
    exact Nat.mul_le_mul ih (nativePrimeAt_prime k).two_le

theorem new_owner {j k : ℕ} (hj : j ≤ k) : ¬nativePrimeAt k ∣ pexp j := by
  induction j with
  | zero => exact (nativePrimeAt_prime k).not_dvd_one
  | succ j ih =>
    rw [pexp_step, (nativePrimeAt_prime k).dvd_mul]
    exact fun h => h.elim (ih (Nat.le_of_succ_le hj)) (fun hd =>
      (nativePrimeAt_strictMono hj).ne ((Nat.prime_dvd_prime_iff_eq
        (nativePrimeAt_prime k) (nativePrimeAt_prime j)).mp hd).symm)

theorem two_populations (k t cut : ℕ) :
    (P_poly (pexp (k+1))).eval 1 =
      ((nativePrimeAt k : ℤ)-1) * (P_poly (pexp k)).eval 1 ∧
    block (projectionPulse cut) (pexp (k+1)) t =
      ∑ j ∈ Finset.range (nativePrimeAt k),
        block (projectionPulse cut) (pexp k) (nativePrimeAt k*t+j) := by
  have hw := lt_of_lt_of_le (by positivity : 0 < 2^k) (growing k)
  have h := (prefix_wave_next_prime_recurrence hw (nativePrimeAt_prime k)
    (new_owner le_rfl)).2.2.1
  rw [pexp_step]
  exact ⟨by rw [mul_comm (pexp k)]; exact h,waves_in_waves _ _ _ _⟩

theorem nested {j k : ℕ} (h : j ≤ k) : pexp j ∣ pexp k := by
  induction k, h using Nat.le_induction with
  | base => exact dvd_refl _
  | succ k _ ih =>
    rw [pexp_step]
    exact dvd_mul_of_dvd_left ih _

theorem stable_address (hx : 2 ≤ x) (hk : x ≤ k) :
    slot (pexp k) x 1 = x ∧ x / pexp k = 0 := by
  have hh : x < pexp k := lt_of_le_of_lt hk ((Nat.lt_two_pow_self).trans_le (growing k))
  rw [slot_read (by linarith : 0 < pexp k) (by linarith : 1 ≤ x),mul_one,
    Nat.mod_eq_of_lt hh,Nat.div_eq_of_lt hh]
  exact ⟨rfl,rfl⟩

end KuramaReports.Spine
