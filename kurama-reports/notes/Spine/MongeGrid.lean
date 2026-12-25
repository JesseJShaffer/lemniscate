import FapaOrigami
import Goldbach.Research.PairedContinuation.Factorial720SixClockChiralityAndMongeLevelBridge
import Goldbach.Research.PairedContinuation.DualCayleyEndpointDecoder
import Goldbach.Research.PairedContinuation.ShafferLemniscateSurfaceAndBilateralChiralFAPA2Bridge
import Goldbach.Research.LemniscateOuroboros.LemniscateOuroborosCompassAndParity
import Topologies.CoordinateGridTopology
import FlickerWaveform.PrimeWavePulseFlickerBridge
import PrimePulseGenerator.PrimeWavePulseGeneratorSource

set_option autoImplicit false
namespace KuramaReports.Spine
open ExactFlickerTheorem
open Topologies.CoordinateGridTopology
open Operations.ReciprocityRules.ModularComplementRules
open Goldbach.Research.PairedContinuation.Factorial720SixClockChiralityAndMongeLevelBridge
open Research.LemniscateOuroboros

variable {a b W x M r : ℕ}

/-- The centers of direct homothety for radii a² and b².
    Geometric statements require positive width and unequal positive endpoints. -/
def monge (W a b : ℕ) : ℚ × ℚ :=
  let u := (a : ℚ)^2
  let v := (b : ℚ)^2
  ((v*a-u*b)/(v-u), (v*((a^2/W : ℕ) : ℚ)-u*((b^2/W : ℕ) : ℚ))/(v-u))

theorem clock_specialization (a b : ℕ) : monge 720 a b = monge720Center a b := rfl

/-- The three centers lie on one projective line. The coordinates A, B, C
    can be any heights, in particular the quotient heights at the common W. -/
def hom (a b A B : ℚ) : ℚ × ℚ × ℚ :=
  (b^2*a-a^2*b, b^2*A-a^2*B, b^2-a^2)

theorem three_cones (a b c A B C : ℚ) :
    let u := hom a b A B
    let v := hom b c B C
    let w := hom c a C A
    u.1*(v.2.1*w.2.2-w.2.1*v.2.2) +
    v.1*(w.2.1*u.2.2-u.2.1*w.2.2) +
    w.1*(u.2.1*v.2.2-v.2.1*u.2.2) = 0 := by
  dsimp only [hom]
  ring

theorem horizontal (hab : a < b) (W : ℕ) :
    (monge W a b).1 = (a : ℚ)*b/(a+b : ℚ) := by
  exact (monge_720_level_projection hab).1

theorem vertical (hw : 0 < W) (hab : a < b) :
    (monge W a b).2 =
      ((a : ℚ)^2 * ((b^2%W : ℕ) : ℚ) - (b : ℚ)^2 * ((a^2%W : ℕ) : ℚ)) /
      (W * ((b : ℚ)^2 - (a : ℚ)^2)) := by
  have rem (m : ℕ) :
      ((m^2/W : ℕ) : ℚ) = ((m : ℚ)^2 - ((m^2%W : ℕ) : ℚ))/W := by
    have ht : (W : ℚ)*((m^2/W : ℕ) : ℚ)+((m^2%W : ℕ) : ℚ) = (m : ℚ)^2 := by
      exact_mod_cast Nat.div_add_mod (m^2) W
    apply (eq_div_iff (by positivity : (W : ℚ) ≠ 0)).mpr
    linarith only [ht]
  have lt : (a : ℚ) < b := by exact_mod_cast hab
  have diff : (b : ℚ)^2 - (a : ℚ)^2 ≠ 0 :=
    sub_ne_zero.mpr (ne_of_gt (by nlinarith [Nat.cast_nonneg (α := ℚ) a]))
  dsimp only [monge]
  rw [rem a,rem b]
  field_simp
  ring

/-- For a positive lower endpoint the converse also holds. -/
theorem level_iff (hw : 0 < W) (ha : 0 < a) (hab : a < b) :
    (monge W a b).2 = -(((a^2%W : ℕ) : ℚ)/W) ↔ a^2%W = b^2%W := by
  rw [vertical hw hab]
  have lt : (a : ℚ) < b := by exact_mod_cast hab
  have diff : (b : ℚ)^2 - (a : ℚ)^2 ≠ 0 :=
    sub_ne_zero.mpr (ne_of_gt (by nlinarith [Nat.cast_nonneg (α := ℚ) a]))
  rw [div_eq_iff (mul_ne_zero (by positivity) diff)]
  constructor
  · intro h
    have aux : (a : ℚ)^2 * ((a^2%W : ℕ) : ℚ) =
        (a : ℚ)^2 * ((b^2%W : ℕ) : ℚ) := by
      field_simp at h
      linarith only [h]
    exact_mod_cast mul_left_cancel₀ (by positivity : (a : ℚ)^2 ≠ 0) aux
  · intro h
    rw [h]
    field_simp
    ring

theorem gap (hr : r ≤ M) : (M+r)^2 = (M-r)^2 + 4*(M*r) := by
  have h : M-r+r = M := Nat.sub_add_cancel hr
  calc
    _ = ((M-r+r)+r)^2 := by rw [h]
    _ = (M-r)^2 + 4*((M-r+r)*r) := by ring
    _ = _ := by rw [h]

/-- The two square slots and an OMC complement recover the product slot. -/
def slot (W M r : ℕ) :=
  (((M+r)^2 % (4*W) + omcDefect ((M-r)^2) (4*W)) % (4*W)) / 4

theorem slot_read (hw : 0 < W) (hr : r ≤ M) : slot W M r = M*r % W := by
  have hh := (omcDefect_reconstruct_algebra_reciprocity_and_moments
    (N := (M-r)^2) (a := M) (b := r) ∅ (by linarith : 1 ≤ 4*W)).2.1
  rw [Nat.mod_add_mod] at hh
  unfold slot
  rw [Nat.mod_add_mod,gap hr,add_right_comm,← Nat.mod_add_mod,hh,zero_add,
    Nat.mul_mod_mul_left,Nat.mul_div_cancel_left _ (by norm_num : 0 < 4)]

theorem matched_iff (hw : 0 < W) (hr : 0 < r) (hlt : r < M) :
    (monge (4*W) (M-r) (M+r)).2 = -((((M-r)^2%(4*W) : ℕ) : ℚ)/(4*W : ℕ)) ↔
      W ∣ M*r := by
  have hab : M-r < M+r := lt_of_le_of_lt (Nat.sub_le _ _) (Nat.lt_add_of_pos_right hr)
  rw [level_iff (by positivity) (Nat.sub_pos_of_lt hlt) hab, gap hlt.le]
  change (M-r)^2 ≡ (M-r)^2 + 4*(M*r) [MOD 4*W] ↔ _
  rw [Nat.modEq_iff_dvd' (Nat.le_add_right _ _),Nat.add_sub_cancel_left]
  exact ⟨Nat.dvd_of_mul_dvd_mul_left (by norm_num : 0 < 4), Nat.mul_dvd_mul_left 4⟩

theorem grid_slot (hw : 0 < W) (hx : 2 ≤ x) :
    slot W x 1 = (toGridCoord W hw x).r_slot := by
  rw [slot_read hw (by linarith : 1 ≤ x),mul_one]
  rfl

end KuramaReports.Spine
