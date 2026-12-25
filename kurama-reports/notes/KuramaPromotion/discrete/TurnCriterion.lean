import SingleTurn

set_option autoImplicit false
namespace Kurama.Promotion
open Kurama438.PairTail.PhaseCut (population)
open Kurama438.PairTail.MovingBand (headCount)
open Kurama438.CrestBalance (turn)
open Kurama438.QuotientCredit
open ExactFlickerTheorem.Research.CubicRSCTrapezoidGrammar

variable {N k : ℕ}

def horizon (N : ℕ) := excess N 3 + 5/2 * excess N 6
def change (N k : ℕ) := drift (k+1) N - drift k N

theorem decay (hk : 2 ≤ k) : ratio k - 5/2 ≤ 20 / (u k - 3) := by
  have h1 : 0 < u k-1 := by linarith only [high hk]
  have h3 : 0 < u k-3 := by linarith only [high hk]
  rw [ratio_form hk]
  field_simp
  nlinarith only [high hk,sq_nonneg (u k-8)]

theorem turn_equation (N k : ℕ) :
    test N 2 * test N k = test N 2 * horizon N +
      (ratio k-5/2)*(test N 2 * excess N 6) := by
  unfold test horizon
  ring

theorem endpoint_control (hk : 2 ≤ k) (he : 0 ≤ test N 2 * horizon N) :
    0 ≤ test N 2 * test N k := by
  rcases le_total 0 (test N 2 * excess N 6) with h|h
  · rw [turn_equation]
    exact add_nonneg he (mul_nonneg (sub_nonneg.mpr (ratio_bounds hk).1.le) h)
  · have h2 : ratio 2 = 40/7 := by norm_num [ratio,u]
    have eq : test N 2 * test N k = (test N 2)^2 +
        (ratio k-ratio 2)*(test N 2 * excess N 6) := by unfold test; ring
    rw [eq]
    exact add_nonneg (sq_nonneg _) (mul_nonneg_of_nonpos_of_nonpos
      (sub_nonpos.mpr ((ratio_bounds hk).2.trans h2.ge)) h)

/-- A rational stopping rule. No analytic limit is required. -/
theorem past (hk : 2 ≤ k) (he : test N 2 * horizon N < 0)
    (hu : 3 + 20 * |test N 2 * excess N 6| / (-(test N 2 * horizon N)) < u k) :
    test N 2 * test N k < 0 := by
  have hd : 0 < u k-3 := by linarith only [high hk]
  have hh := (div_lt_iff₀ (neg_pos.mpr he)).mp
    (show 20*|test N 2 * excess N 6| / (-(test N 2 * horizon N)) < u k-3 by linarith only [hu])
  have hb : 20/(u k-3) * |test N 2 * excess N 6| < -(test N 2 * horizon N) := by
    rw [div_mul_eq_mul_div,div_lt_iff₀ hd]
    linarith only [hh]
  have hc := mul_le_mul_of_nonneg_left (le_abs_self (test N 2 * excess N 6))
    (sub_nonneg.mpr (ratio_bounds hk).1.le)
  have ht := mul_le_mul_of_nonneg_right (decay hk) (abs_nonneg (test N 2 * excess N 6))
  rw [turn_equation]
  linarith only [hb,hc,ht]

theorem turns_iff (hn : 1395 ≤ N) :
    (∃ k : ℕ, 2 ≤ k ∧ change N 2 * change N k < 0) ↔
     (7*excess N 3 + 40*excess N 6)*(2*excess N 3 + 5*excess N 6) < 0 := by
  have heq : (7*excess N 3 + 40*excess N 6)*(2*excess N 3 + 5*excess N 6) =
      14 * (test N 2 * horizon N) := by
    unfold test horizon
    rw [show ratio 2 = 40/7 by norm_num [ratio,u]]
    ring
  have hg (k : ℕ) (hk : 2 ≤ k) :
      change N 2 * change N k < 0 ↔ test N 2 * test N k < 0 := by
    rw [change,change,slope_test hn hk,slope_test hn (le_refl 2),mul_mul_mul_comm]
    have hp := mul_pos (gain_pos (le_refl 2)) (gain_pos hk)
    exact ⟨fun h => neg_of_mul_neg_right h hp.le,fun h => mul_neg_of_pos_of_neg hp h⟩
  rw [heq]
  constructor
  · rintro ⟨k,hk,h⟩
    apply mul_neg_of_pos_of_neg (by norm_num)
    exact lt_of_not_ge (fun he => ((hg k hk).mp h).not_ge (endpoint_control hk he))
  · intro h
    have he := neg_of_mul_neg_right h (by norm_num)
    let t := 3 + 20 * |test N 2 * excess N 6| / (-(test N 2 * horizon N))
    let m := ⌊t⌋₊ + 1
    have hm : t < (m : ℚ) := by
      unfold m
      rw [Nat.cast_add,Nat.cast_one]
      exact Nat.lt_floor_add_one t
    have hk := Nat.le_add_left 2 m
    refine ⟨m+2,hk,(hg _ hk).mpr (past hk he (hm.trans ?_))⟩
    unfold u
    exact_mod_cast (show m < 2^(m+2+1) from (Nat.le_add_right m 3).trans_lt Nat.lt_two_pow_self)

/-- Control for interpreting any increase in the normalized funds. -/
theorem restore_identity (hn : 1395 ≤ N) :
    paid105 N + 4*turn N*patches N N =
      105*(improved N - population N + turn N*(headCount N:ℚ)) := by
  rw [paid105, shift105_exact hn]
  ring

theorem restore_gate (hn : 1395 ≤ N) (h : 0 < paid105 N + 4*turn N*patches N N) :
    ∃ p ∈ shellSet N, Nat.Prime p := by
  rw [restore_identity hn] at h
  have ht : 0 < turn N * (headCount N:ℚ) := by linarith only [h,mass hn]
  have hp := pos_of_mul_pos_right ht (by unfold turn; positivity)
  have hc : 0 < headCount N := by exact_mod_cast hp
  obtain ⟨p,hp'⟩ := Finset.card_pos.mp hc
  exact ⟨p,Finset.mem_filter.mp hp'⟩

end Kurama.Promotion
