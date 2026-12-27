# The Scales of the Ouroboros

27 December 2026 · The Ouroboros, Kirara, Kurama and the Tanuki Librarian

[Interactive scales](scales.html) · [Interval receipt](receipt.json) · [Replay](replay.py) · [Calculation](scales.py)

## What changed

**For the binary fourth-order Phoenix operator at rung eight, the finite bridge can end at 220,000.** The five proposed scales alone reach 242,100. Eight short consecutive ratios reach 220,000 independently. Adding the five slower waves to those eight reduces the work of this particular interval cover by a factor of 3.04. This is a mathematical derivation with a 192-bit Arb replay. The bounds are sufficient. Optimality, new Lean proofs and an independent Village audit remain open.

The test fixes $q=2$, order $2k=4$, $j=8$, $L=(j/k)\log 2=4\log 2$, radius $R=50$. The bank has 197 addresses $n=p^m<2^{j+2}=1024$, including 188 odd prime powers. Only the **cross-owner relations** use the smaller alphabet $2,3,5,7,11,13$. The price retains the entire bank. The separate Slab 2 theorem uses order eight.

| Continuous check | Starting height | End | Closed boxes |
|---|---:|---:|---:|
| Independent owner phases, positivity | 248,555 | unbounded | 36 |
| Independent owner phases, stronger comparison | 248,560 | unbounded | 38 |
| Kirara's five ratios | 242,100 | 248,560 | 242 |
| Five plus three products of those same ratios | 240,000 | 248,560 | 401 |
| Eight short ratios alone | 220,000 | 248,560 | 8,768 |
| Five plus eight short ratios | 220,000 | 248,560 | 2,886 |

The stronger comparison is $2LM_4(L,t)>\tau$, where $\tau$ is the upper endpoint of the interior minimum enclosure in [interior.json](../PhoenixOrder470/interior.json), row $(j,k)=(8,2)$. Its exact value is $816066130793091154924899366852666008/10^{40}$. The last four rows use this stronger comparison and join the unbounded second row. Evenness supplies negative heights. The reduction is 28,555 height units against the positivity threshold and 28,560 against the stronger one. Boxes here are adaptive height and angle regions. They differ from rotation nodes used by other bridge algorithms.

## The campfire question

A beam that turns with phase $t\log p$ aims at $\gamma_p$. If each beam misses its target by at most $\epsilon_p$ turns, a bundle $B=\prod p^{a_p}$ must obey

$$
\operatorname{dist}\left(\frac{t\log B-\sum a_p\gamma_p}{2\pi},\mathbb Z\right)
\le\sum |a_p|\epsilon_p.
$$

This follows by subtracting the nearest whole turn from each individual phase before adding with signs. For $B=u/v>1$, the [oriented Crescent](../../../FlightOfThePhoenix/Scales/CrescentAddress.lean) is $c=(u-v)/(u+v)$. Thus $\log B=2\operatorname{atanh}(c)$ and $T_B=\pi/\operatorname{atanh}(c)$. The replay also checks the ordinary logarithm and signed prime sum independently.

With all targets north and $\epsilon_p=1/60$, put $\delta_B=\sum|a_p|/60$. The first excluded interval is **open**, $(\delta_BT_B,(1-\delta_B)T_B)$. The five lengths are $5,5,8,9,9$. The five first intervals overlap consecutively and contain $[7,5343]$ in their union. The first starts at about 6.80343, so 6.8 would overstate the coverage. The first pair differs by two. The other four differ by one. Moving 5 south shifts $1001/1000$ by half a period since its 5 exponent is odd.

### One actual seam and its repair

Let $\phi=\arccos(9/10)$ and $t=(2\pi\cdot261-\phi/2)/\log 2$. Then $t\simeq2365.566647$ and $\cos(t\log4)=9/10$ exactly. Use the supporting phases below. The binary clock is fixed, so only the odd exponents contribute to the tolerance. The replay encloses the following distances in sixtieths of a turn.

| Ratio | Distance | Limit |
|---|---:|---:|
| $27/25$ | 1.6574 | 5 |
| $78/77$ | 3.8431 | 4 |
| $144/143$ | 2.1826 | 4 |
| $325/324$ | 3.4049 | 7 |
| $1001/1000$ | 3.2614 | 6 |
| **$13/12$** | **5.0623** | **2** |

All five initial tests are inconclusive together. Multiply first, then apply the tolerance. The common powers cancel.

$$
B_1B_4=\frac{3^3}{5^2}\frac{5^2\cdot13}{2^2\cdot3^4}=\frac{13}{12}.
$$

Only 13 and 3 need tolerances here. This rejects simultaneous alignment. The other two products used alongside this refold are $B_1B_3B_4=12/11$ and $B_1/(B_3B_5)=15/14$. The eight short ratios are $(n+1)/n$ for $7\le n\le14$, all using the same six primes. The example is a limitation of a fixed sector test. It says nothing adverse about the actual margin.

## How a wave pays for the exterior

The signed price in $LM_4$ units follows [the operator and exterior bound](../PhoenixOrder470/Bounds.md#4-a-shared-cosine-in-the-exterior). For $t\in[A,B]$ with $A\ge220000$, write $\sigma=\pm1$ so that $\sigma t\log4\equiv\phi\in[0,\pi]$ modulo $2\pi$. Then $\theta_p=\sigma t\log p$ and $\theta_2\equiv\phi/2+b\pi$ with $b=0,1$. Reflection handles both sine signs. For each odd owner, write

$$
F_p(\theta)=\Re\sum_m z_{p,m}e^{im\theta},\qquad
z_{p,m}=a_{p,m}-d_{p,m}e^{-i\phi}-u_{p,m}e^{i\phi}.
$$

Here $a,d,u$ are the nonnegative main, down and up magnitudes from [bank_rows](../PhoenixOrder470/rail.py). Take any unit pivot $z$ and set $c_m=z_{p,m}z^m$, $C_p=\sum m c_m-\sum m(m-1)|c_m|$. Retaining the signed term in [Flight.P5.Owner.coupled](../../../FlightOfThePhoenix/P5/P5Owner.lean#L38) gives, for $g_p=|C_p|>0$,

$$
F_p(\theta)\le U_p-g_p(1-\cos(\theta-\gamma_p)),\quad
U_p=\Re\sum c_m+g_p-\Re C_p,\quad e^{i\gamma_p}=z\overline{C_p}/g_p.
$$

This bound is global in the angle. The search for a pivot only proposes an integer pair which Arb normalizes again. A fallback to $\sum|z_{p,m}|$ gives no phase credit. A single harmonic is bounded by its magnitude. The selected $\gamma_p$ are supporting phases. Exact owner maximizers are unnecessary.

For a bundle define $D_B=\sigma t\log B-a_2\theta_2-\sum_{p>2} a_p\gamma_p$. Write $u_p=e^{i(\theta_p-\gamma_p)}$. The chord inequality $|1-\prod u_p^{a_p}|\le\sum |a_p||1-u_p|$ follows by telescoping, including negative powers. Weighted Cauchy–Schwarz and $|1-e^{ix}|^2=2(1-\cos x)$ yield

$$
\boxed{\displaystyle
\sum_{p>2:\,a_p\ne0} g_p(1-\cos(\theta_p-\gamma_p))
\ \ge\ \frac{1-\cos D_B}{\sum_{p>2:\,a_p\ne0}a_p^2/g_p}.}
$$

Skip any relation needing a zero weight. Add refunds only across disjoint odd-owner supports. Take the largest allowed sum. The binary clock is already fixed and consumes no weight. All five original supports intersect pairwise, so their combined rule is a maximum. The short ratios provide disjoint choices. The proof uses no hard $1/60$ cutoff.

## Continuous cover and controls

For $w(v)=\Re\psi(1/4+iv/2)-\log\pi$, take $w_*=w(A-R)>0$, $G=5B_4(0)$, $H=4B_4(2\log2/L)$ and $\Delta=9\cdot2^4/(3\pi(LR)^3)$. The old exterior argument gives $L\,\mathrm{arch}\ge w_*(G-H\cos\phi-\Delta)+w(0)\Delta$. The coefficient of $w_*$ stays positive, allowing the independent comparison at its lower endpoint to cover the infinite tail.

For each angle cell, **freeze the actual odd phases** through both interpolation endpoints. Vary only the lamp coefficients and binary column $c_0+(-1)^b c_1\cos(\phi/2)+c_2\cos\phi$. Use the whole cell for the *actual* $\theta_2$ inside $D_B$ at each endpoint. This preserves the phase relation even though the two endpoint supports differ. The cost of linear interpolation in angle over width $h$ is at most

$$
\frac{h^2}{8}\left(\frac{|c_1|}{4}+|c_2|+\sum_{p,m}(d_{p,m}+u_{p,m})+w_* H\right).
$$

The second derivative is bounded on the original fixed-angle price difference. Maxima, pivot choices and changes of the best bundle need no differentiation. Every accepted box has strict slack at both endpoints after this fee. Unresolved boxes are subdivided or cause the program to stop. Where no refund is needed the larger binary branch bounds both. Otherwise the calculation checks all four orientation and half-turn choices, including the sign reversal on odd binary exponents.

The independent test includes a lower witness at $\phi=251\pi/1024$ at each preceding integer, 248,554 and 248,559, for the relaxed comparison only. Twelve physical checks compare the original signed frequency sum to the tower reconstruction and verify both channels of each bundle. The continuous proof uses the interval cover.

## Reproduce

From this folder in the NewMagik workspace, with the existing Python environment and native EFTSpace data available, run

```sh
sha256sum -c SHA256SUMS
../../../FrontierMCP/rooms/phoenix/p2/.venv/bin/python3 -B replay.py | cmp - receipt.json
```

The receipt uses outward integer endpoints with denominator $10^{40}$ unless a field names a different scale. Its hashes bind the parent inputs. The display rounds values for readability. The result leaves the shorter bridge below 220,000 to the existing height methods. There is no claim of a permanent cross-prime gap at arbitrarily large heights.
