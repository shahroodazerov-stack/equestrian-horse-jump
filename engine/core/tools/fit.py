"""Works out the numbers in core/src/scalar.cpp and core/wide_math.h.

Each function is brought into a short range and answered there by a polynomial.
The polynomial is found by the exchange method of Remez for the smallest
relative error, with 60 digits. Run it to see every number and its error:

    pip install mpmath && python3 engine/core/tools/fit.py
"""
from mpmath import mp, mpf, matrix, lu_solve, sin, cos, exp, log, atan, atanh, sqrt, pi, findroot, chebyt
mp.dps = 60


def remez(f, weight, terms, lo, hi, rounds=12, grid=1500):
    """Polynomial p of `terms` numbers with the smallest max of |(p(x)-f(x))*weight(x)|."""
    n = terms + 1
    points = [(lo + hi) / 2 - (hi - lo) / 2 * cos(pi * (2 * k + 1) / (2 * n)) for k in range(n)]
    xs = [lo + (hi - lo) * mpf(i) / grid for i in range(grid + 1)]
    fx = [f(x) for x in xs]
    wx = [weight(x) for x in xs]
    best = None
    for _ in range(rounds):
        a, b = matrix(n, n), matrix(n, 1)
        for i, x in enumerate(points):
            for j in range(terms):
                a[i, j] = x ** j
            a[i, terms] = (-1) ** i / weight(x)
            b[i] = f(x)
        c = lu_solve(a, b)
        p = [c[j] for j in range(terms)]
        def value(x):
            s = mpf(0)
            for q in reversed(p):
                s = s * x + q
            return s
        err = [(value(x) - y) * w for x, y, w in zip(xs, fx, wx)]
        worst = max(abs(e) for e in err)
        if best is None or worst < best[1]:
            best = (p, worst)
        # The largest error between two changes of sign gives the next points.
        peaks, start = [], 0
        for i in range(1, len(err) + 1):
            if i == len(err) or (err[i] > 0) != (err[start] > 0):
                k = max(range(start, i), key=lambda q: abs(err[q]))
                peaks.append(k)
                start = i
        while len(peaks) > n:
            peaks.pop(0 if abs(err[peaks[0]]) < abs(err[peaks[-1]]) else -1)
        if len(peaks) < n:
            break
        points = [xs[k] for k in peaks]
    return best


def show(name, result, digits):
    p, worst = result
    print('%s  // relative error %s' % (name, mp.nstr(worst, 3)))
    for q in p:
        print('    %s,' % mp.nstr(q, digits, strip_zeros=False))


def even(f):
    """A function of x*x, with its value at nought by a limit."""
    return lambda z: f(sqrt(z)) if z > mpf(10) ** -40 else f(mpf(10) ** -20)


quarter = (pi / 4 * mpf('1.0001')) ** 2
half = mpf('0.5001')
tiny = mpf(0)
s_max = ((sqrt(2) - 1) / (sqrt(2) + 1) * mpf('1.0001')) ** 2
t_max = (sqrt(2) - 1) ** 2 * mpf('1.0002')
sinc = even(lambda x: sin(x) / x)
cosc = even(lambda x: (cos(x) - 1) / (x * x))
atanc = even(lambda x: atan(x) / x)
logc = even(lambda x: 2 * atanh(x) / x)
expo = lambda x: exp(x * log(2))
# In f32 the 1 of 2^0 has to be exact, so the rest is fitted alone.
rest = lambda x: (exp(x * log(2)) - 1) / x if abs(x) > mpf(10) ** -30 else log(2)
print('---- for f32, 2^x = 1 + x*p(x)')
show('(2^x-1)/x, |x| < 1/2', remez(rest, lambda x: x / expo(x) if abs(x) > mpf('1e-3') else mpf('1e-3'), 6, -half, half), 10)
for title, d, n in (('f64', 18, (6, 6, 9, 7, 10)), ('f32', 10, (4, 4, 6, 4, 5))):
    print('---- for ' + title)
    show('sin(x)/x in x*x, |x| < pi/4', remez(sinc, lambda z: 1 / sinc(z), n[0], tiny, quarter), d)
    show('(cos(x)-1)/(x*x) in x*x, |x| < pi/4', remez(cosc, lambda z: 1 / abs(cosc(z)), n[1], tiny, quarter), d)
    show('2^x, |x| < 1/2', remez(expo, lambda x: 1 / expo(x), n[2], -half, half), d)
    show('2*atanh(s)/s in s*s', remez(logc, lambda z: 1 / logc(z), n[3], tiny, s_max), d)
    show('atan(t)/t in t*t, |t| < tan(pi/8)', remez(atanc, lambda z: 1 / atanc(z), n[4], tiny, t_max), d)
