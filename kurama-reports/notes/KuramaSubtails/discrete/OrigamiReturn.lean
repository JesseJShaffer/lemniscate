import Goldbach.Research.PairedContinuation.OuroborosV409c_KuramaV438PhaseCutSquarePatchAndPowerRootRecurrenceBridge

set_option autoImplicit false
namespace Kurama.OrigamiReturn

open Finset
open ExactFlickerTheorem.Operations.KiraraQuadraticsOrigamiTowerAndSimplicialFoldCore
open ExactFlickerTheorem.Goldbach.Research.LegendreConicPairs.Base2QFactorialSpeciesGeodeTowerBridge
open Kurama438.PairTail Kurama438.PairTail.PhaseCut

theorem double_fold (x : ℤ) : 2 * origamiH2 x = x^2 - x := by
  simpa only [origamiH,mul_zero,zero_add] using
    (origamiH_two_mul_and_mur_fold (d := 2) (by norm_num) x).1

theorem odd_pair (a : ℤ) : origamiH2 (2*a+1) = a*(2*a+1) := by
  linarith only [double_fold (2*a+1)]

theorem triangle_square (x : ℤ) :
    origamiH2 x + origamiH2 (x+1) = x^2 := by
  linarith only [double_fold x, double_fold (x+1)]

theorem two_snips (a : ℤ) :
    ((origamiH2 (a+2)-1) + (origamiH2 (a-1)-1)) * (2*a+1)^2 =
      origamiH2 (2*a+1)^2 := by
  have h : origamiH2 (a+2) + origamiH2 (a-1) = a^2+2 := by
    linarith only [double_fold (a+2),double_fold (a-1)]
  rw [odd_pair]
  linear_combination (2*a+1)^2 * h

theorem single_snip_iff {a : ℤ} (ha : 0 < a) :
    origamiH2 (a+2)-1 = a^2 ↔ a = 3 := by
  constructor
  · intro h
    have h0 : a * (a-3) = 0 := by linarith only [double_fold (a+2),h]
    exact sub_eq_zero.mp ((mul_eq_zero.mp h0).resolve_left ha.ne')
  · rintro rfl
    norm_num [origamiH2]

theorem first_stride (b : ℤ) :
    (origamiH2 b + b)^2 - origamiH2 b ^ 2 = b^3 := by
  simpa only [origamiH,mul_zero,zero_add] using
    (origamiH_two_mul_and_mur_fold (d := 2) (by norm_num) b).2

/-- j = 0 is the first stride, j = 1 the second. -/
theorem stride_iff {a j : ℤ} (ha : 0 < a) :
    let b := 2*a+1
    let s := origamiH2 b
    (s+(j+1)*b)^2 - (s+j*b)^2 = s^2 ↔ 2*(j+1) = (a-1)^2 := by
  dsimp only
  rw [odd_pair]
  have hn : (2*a+1)^2 ≠ 0 := by positivity
  rw [← sub_eq_zero, show (a*(2*a+1)+(j+1)*(2*a+1))^2 -
      (a*(2*a+1)+j*(2*a+1))^2 - (a*(2*a+1))^2 =
      (2*a+1)^2*(2*(j+1)-(a-1)^2) by ring]
  simp only [mul_eq_zero, hn, false_or,sub_eq_zero]

theorem second_stride_iff {a : ℤ} (ha : 0 < a) :
    let b := 2*a+1
    let s := origamiH2 b
    (s+2*b)^2 - (s+b)^2 = s^2 ↔ a = 3 := by
  have h := stride_iff (j := 1) ha
  simp only [one_mul,show (1:ℤ)+1 = 2 by norm_num] at h ⊢
  rw [h]
  constructor
  · intro hx
    have hz : (a+1)*(a-3) = 0 := by linarith only [hx]
    exact sub_eq_zero.mp ((mul_eq_zero.mp hz).resolve_left (by positivity))
  · rintro rfl
    norm_num

/-- For a = 2k+1 the return uses the 2k²-th stride. -/
theorem scaled_triple (k : ℕ) (hk : 1 ≤ k) :
    let a := 2*k+1
    let b := 2*a+1
    let start := 2*k*(k+1)*b
    start + b = a*b + (2*k^2)*b ∧ a*b ≤ start ∧
      trapezoidFoldSum start (start+b) = (a*b)^2 := by
  dsimp only
  refine ⟨by ring, ?_, ?_⟩
  · rw [mul_assoc 2 k (k+1)]
    exact Nat.mul_le_mul_right _ (by nlinarith only [hk])
  · rw [jesse_trapezoid_factor_fold.2]
    ring

theorem dyadic_H (k : ℕ) :
    origamiH2 (2^(k+1)-1) = (2^k-1)*(2^(k+1)-1) := by
  rw [show (2:ℤ)^(k+1)-1 = 2*(2^k-1)+1 by rw [pow_succ]; ring]
  exact odd_pair _

theorem q_step (d : ℕ) :
    (qFact2 (d+1) : ℤ) = (qFact2 d : ℤ)*(2^(d+1)-1) := by
  have hh : 0 < (2:ℕ)^(d+1) := by positivity
  unfold qFact2
  rw [prod_Icc_succ_top (Nat.succ_pos d), Nat.cast_mul, Nat.cast_sub hh]
  norm_num

theorem pair_recurrence (d : ℕ) :
    (qFact2 (d+2) : ℤ) = (qFact2 d : ℤ)*origamiH2 (2^(d+2)-1) := by
  rw [q_step (d+1), q_step d, dyadic_H (d+1), mul_assoc]

theorem crease (r : ℚ) : 2 * origamiCrease 2 r 1 = (r-1)^2 :=
  (lens8_origamiCrease_and_orientedCut_identities r 1 0 1 1 0 0
    (by norm_num) (by norm_num)).1

theorem pair_origin (a : ℚ) :
    origin [2*a+1,a] = origamiHField 2 (2*a+1)^2 ∧
    origin [2*a+1,a] =
      (2*origamiCrease 2 (a+1) 1)*(2*origamiCrease 2 (2*a+2) 1) := by
  rw [crease,crease]
  simp only [origin,origamiHField]
  constructor <;> ring

theorem constant_441 :
    (origamiH2 5-1)*7^2 = origamiH2 7 ^ 2 ∧
    origamiH2 (origamiH2 7) = 210 ∧ origamiH2 7 ^ 2 = 490-49 ∧
    (qFact2 3 : ℤ)^2 = origamiH2 7 ^ 2 ∧
    (qFact2 4 : ℤ)^2 = 3^2 * origamiH2 15 ^ 2 := by
  have ha := pair_recurrence 1
  have hb := pair_recurrence 2
  rw [show qFact2 1 = 1 by rfl] at ha
  rw [show qFact2 2 = 3 by rfl] at hb
  rw [ha,hb]
  norm_num [origamiH2]

theorem double_primorial :
    origamiH2 (origamiH2 7) =
      (ExactFlickerTheorem.PrimePulseGenerator.RecursivePrimeWaveBankPromotion.genPrimorial 3 : ℤ) :=
  constant_441.2.1

theorem crease_square_step (d : ℕ) :
    (qFact2 (d+2) : ℤ)^2 = (qFact2 d : ℤ)^2 *
      ((2^(d+1)-1)^2 * (2^(d+2)-1)^2) := by
  rw [pair_recurrence, dyadic_H (d+1), mul_pow, mul_pow]

theorem five_cleared (r : ℚ) :
    (490-49)*kernelFive r = (2-r)*(4-r)^2*(8-r)^2 := by
  norm_num [kernelFive,quadSquareS]
  ring

theorem species_cleared (t : ℚ) :
    (490-49)*speciesGeodeG 3 (1+t)^2 = (1-t^2)^2*(t-3)^2*(t-7)^2 := by
  rw [Kurama438.geode_fold]
  norm_num [quadSquareS]
  ring

/-- The tile deficit, second-stride deficit and double-fold discrepancy
    all vanish at the same positive offset. -/
theorem hinge (a : ℤ) :
    let b := 2*a+1
    let s := origamiH2 b
    2*(a^2-(origamiH2 (a+2)-1)) = a*(a-3) ∧
    s^2-((s+2*b)^2-(s+b)^2) = b^2*(a+1)*(a-3) ∧
    2*(origamiH2 s-2*origamiH2 (2*b+1)) = b*(2*a^2+7*a+4)*(a-3) := by
  dsimp only
  rw [odd_pair a]
  refine ⟨?_, by ring, ?_⟩
  · linarith only [double_fold (a+2)]
  · rw [mul_sub, double_fold, ← mul_assoc 2 2, mul_assoc, double_fold]
    ring

theorem double_next_iff {a : ℤ} (ha : 0 < a) :
    let b := 2*a+1
    origamiH2 (origamiH2 b) = 2*origamiH2 (2*b+1) ↔ a = 3 := by
  dsimp only
  have h := (hinge a).2.2
  have hc : 0 < (2*a+1)*(2*a^2+7*a+4) := by positivity
  constructor
  · intro he
    rw [he, sub_self, mul_zero] at h
    exact sub_eq_zero.mp ((mul_eq_zero.mp h.symm).resolve_left hc.ne')
  · rintro rfl
    norm_num [origamiH2]

theorem score_link (r : ℚ) :
    speciesGeodeG 3 r ^ 2 = r^2 * (2-r) * kernelFive r := by
  have h := Kurama438.geode_fold (r-1)
  rw [show 1+(r-1) = r by ring] at h
  rw [h, kernelFive]
  ring

end Kurama.OrigamiReturn
