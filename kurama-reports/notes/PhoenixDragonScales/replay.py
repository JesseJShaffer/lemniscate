"""Replay the aligned example, a physical seam, the controls and the interval covers."""

from hashlib import sha256
import json

from scales import (C, D, HERE, BASE, LN, LOSS, ORDERS, PI, Q, R, RADIUS, SCALES,
                    TARGET, WAVES, W0, Cover, ctx, frac, level, line, wave)
from rail import pack

ADJACENT = tuple(wave((n + 1, n)) for n in range(7, 15))
FULL = WAVES + ADJACENT


def aligned():
    result = []
    for v, a, f in WAVES:
        length = sum(map(abs, a))
        period = 2 * PI / f
        left, right = length * period / 60, (60 - length) * period / 60
        if result:
            assert left < last < right
        else:
            assert frac(Q(68, 10)) < left < 7
        last = right
        result.append(dict(ratio=str(Q(*v)), exponents=a, length=length,
                           crescent=str(Q(v[0] - v[1], sum(v))),
                           period=pack(period), left_open=pack(left), right_open=pack(right)))
    assert last > 5343
    return result


def physical(p, turn, y, sign, half):
    """Cross-check the signed price and each phase against physical prime clocks."""
    phi = frac(y).acos()
    t = ((2 * turn + half) * PI + sign * phi / 2) / LN
    theta = {i: sign * t * R(i).log() for i in ORDERS}
    binary = phi / 2 + half * PI
    assert theta[2].cos().overlaps(binary.cos()) and theta[2].sin().overlaps(binary.sin())
    full = sum(a * (f * t).cos() for f, a in p.prices)
    low, high, c, _, pay = p.point(phi)
    total = p.tower[0] + (-1)**half * c + p.tower[2] * phi.cos()
    for owner, terms in p.terms.items():
        u = sign * t * R(owner).log()
        for m, (a, b, d) in enumerate(terms, 1):
            z = C(a - b * phi.cos(), d * phi.sin())
            total += (z * C((m * u).cos(), (m * u).sin())).real
    assert total.overlaps(full) and abs(total - full) < R("1e-40")
    drift = {i: theta[i] - pay[i][1].arg() for i in ORDERS[1:]}
    paid = sum(pay[i][0] * (1 - u.cos()) for i, u in drift.items())
    assert high + (-1)**half * c - full >= paid
    gaps, credits = {}, []
    for v, a, f in p.waves:
        gain, shift = line(pay, a)
        delta = sign * t * f - a[0] * binary - shift
        independent = sum(k * drift[i] for k, i in zip(a[1:], ORDERS[1:]))
        assert independent.cos().overlaps(delta.cos())
        assert independent.sin().overlaps(delta.sin())
        gaps[str(Q(*v))] = delta.cos().acos() * 30 / PI
        credits.append(gain * (1 - delta.cos()))
    assert max(credits) < paid
    assert all(sum(credits[i] for i in ix) < paid for ix in p.packs)
    return t, gaps, high - low


def seam(p):
    t, gaps, distance = physical(p, 261, Q(9, 10), -1, 0)
    assert 2365 < t < 2366 and distance < R("1e-26")
    limits = {str(Q(*v)): sum(map(abs, a[1:])) for v, a, f in FULL}
    assert all(gaps[str(Q(*v))] < limits[str(Q(*v))] for v in SCALES)
    assert gaps["13/12"] > 5 and limits["13/12"] == 2
    verified = 1
    for turn, y in [(261, Q(9, 10)), (24271, Q(18, 25)), (27411, Q(-1, 2))]:
        for sign in (1, -1):
            for half in (0, 1):
                if (turn, sign, half) == (261, -1, 0):
                    continue
                physical(p, turn, y, sign, half)
                verified += 1
    return dict(height=pack(t), y="9/10", orientation=-1, half_turn=0,
                tolerance_units_odd=limits, phase_gaps_in_sixtieths={k: pack(v) for k, v in gaps.items()},
                independent_ceiling_minus_attained=pack(distance), physical_price_checks=verified)


def reference(p, height, target):
    # This comparison relaxes odd phases independently. The point one unit
    # below the ceiling is a witness for that relaxation only.
    row = p.check(height, height, target, active=False)
    low, _, c, d, _ = p.node(Q(251, 1024))
    excess = low + c - W0 * LOSS + R(target) / (2 * D) - level(height - 1) * d
    assert excess > 0
    row["previous_integer_relaxed_excess"] = pack(excess)
    return row


def run():
    five = Cover()
    assert not five.packs
    full = Cover(FULL)
    first, _, third, fourth, fifth = map(lambda v: Q(*v), SCALES)
    folded = (first * fourth, first * third * fourth, first / (third * fifth))
    assert folded == (Q(13, 12), Q(12, 11), Q(15, 14))
    fold = Cover(WAVES + tuple(wave((v.numerator, v.denominator)) for v in folded))
    covers = {
        "owner_only_positive": reference(five, 248555, 0),
        "owner_only_stronger": reference(five, 248560, TARGET),
        "original_five": five.check(242100, 248560, TARGET),
        "five_plus_three_refolds": fold.check(240000, 248560, TARGET),
        "five_plus_eight": full.check(220000, 248560, TARGET),
        "eight_only": Cover(ADJACENT).check(220000, 248560, TARGET),
    }
    assert all(r["slack_LM_times_10pow16_floor"] > 0 for r in covers.values())
    assert covers["five_plus_eight"]["boxes"] < covers["eight_only"]["boxes"]
    files = [BASE / n for n in ("rail.py", "exterior.py", "interior.json")]
    files += [HERE.parents[2] / "FlightOfThePhoenix/P5/P5Owner.lean"]
    return dict(kind="Arb interval research", precision=ctx.prec, threads=ctx.threads,
                j=8, k=2, radius=RADIUS, scale=D, cutoff=1024, owners=ORDERS,
                sha256={f.name: sha256(f.read_bytes()).hexdigest() for f in files},
                aligned=aligned(), shifted=seam(full), covers=covers)


if __name__ == "__main__":
    print(json.dumps(run(), indent=2, sort_keys=True))
