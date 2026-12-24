# What the ear would check, in numbers: python3 -I measure.py OUT piece ...
# Loudness second by second, the balance of the spectrum, whether each note begins and
# sounds where the score puts it, clicks, and what is left when nobody plays.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, sosfiltfilt
from render import R, kweight, lufs, peak, moving
import bank
hz = bank.hz
def curve(x, step):
    k = (kweight(x) ** 2).sum(1); n = int(step * R); return -.691 + 10 * np.log10(np.maximum(k[:len(k) // n * n].reshape(-1, n).mean(1), 1e-9))
def bands(x):
    f = np.fft.rfftfreq(16384, 1 / R); p = np.mean([np.abs(np.fft.rfft(x[i:i + 16384].mean(1) * np.hanning(16384))) ** 2 for i in range(0, len(x) - 16384, 8192)], 0); e = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]
    v = [10 * np.log10(p[(f >= a / 1.414) & (f < a * 1.414)].sum() + 1e-12) for a in e]; return dict(zip(e, np.round(np.array(v) - max(v)).astype(int)))
def tuned(x, t, long, key):
    # Cents off, from the phase of the partials around the middle of the note.
    a, z = int((t + min(.12, .25 * long)) * R), int((t + max(.3, min(long, 2.5) - .08)) * R); y = x[a:z]
    if len(y) < 6000: return None
    n = 1 << 18; f = np.abs(np.fft.rfft(y * np.hanning(len(y)), n)); q = np.fft.rfftfreq(n, 1 / R); got = []
    for h in (1, 2, 3):
        c = hz(key) * h; w = np.nonzero((q > c * 2 ** (-.7 / 12)) & (q < c * 2 ** (.7 / 12)))[0]; p = f[w] ** 2
        if len(w): got.append((1200 * np.log2((q[w] * p).sum() / p.sum() / c), p.sum()))
    return float(sum(c * p for c, p in got) / sum(p for _, p in got))
def report(out, name):
    x, _ = sf.read(os.path.join(out, name + '.wav')); print(f'== {name} {len(x) / R:.2f} s, {lufs(x):.1f} LUFS, true peak {peak(x):.1f} dB')
    print('loudness', *np.round(curve(x, 3 if len(x) > 60 * R else .5)).astype(int)); print('octaves', bands(x))
    # A click is a jump that the notes around it do not explain.
    d = np.abs(np.diff(x.mean(1), 3)); m = np.sqrt(uniform_filter1d(d ** 2, 2205)) + 1e-7; c = np.nonzero(d / m > 14)[0]; print('clicks', sorted({round(i / R, 2) for i in c if d[i] > 2e-4})[:20])
    s = np.sort(np.sqrt(np.maximum(uniform_filter1d(sosfiltfilt(butter(4, 6000, 'high', fs=R, output='sos'), x.mean(1)) ** 2, 8820)[::4410], 1e-14))); print('above 6 kHz, quietest tenth', round(20 * np.log10(s[len(s) // 10]), 1), 'dB, loudest', round(20 * np.log10(s[-1]), 1))
    z = np.load(os.path.join(out, name + '-parts.npz'), allow_pickle=True); told = z['told']
    for part in [k for k in z.files if k != 'told']:
        y = z[part]; rows = [(float(t), k, float(d), float(l)) for p, t, k, d, l in told if p == part]; at = {}
        for t, k, d, l in rows: at.setdefault(round(t, 2), []).append((k, l))
        k = kweight(y); e = moving(k ** 2, 441); late, cents = [], []
        for t, k_, d, l in rows:
            alone = sum(abs(t - o) < .05 for o, *_ in rows) == 1
            if not k_.isdigit(): continue
            # Only after a silence can one see where a note begins.
            quiet = not any(o < t - .02 and o + n > t - .12 for o, _, _, n in rows); i = int(t * R)
            if quiet and i > 9000: w = e[i - 8820:i + 15000]; top = np.median(e[i + 6000:i + 15000]) if not part.startswith(('pizz', 'spic', 'harp')) else w.max(); j = np.nonzero(w > .5 * top)[0]; late.append((j[0] - 8820) / R * 1000 if len(j) else np.nan)
            if alone and not part.startswith(('spic', 'pizz-v')):
                c = tuned(y, t, l, int(k_))
                if c is not None: cents.append(c)
        a = np.array(late); c = np.array(cents); play = np.sqrt(np.mean(k[e > e.max() * .05] ** 2))
        print(f'  {part:13s} {len(rows):3d} notes, level {20 * np.log10(play):6.1f}', f'begins {np.nanmedian(a):4.0f} ms ({np.nanmin(a):.0f} to {np.nanmax(a):.0f})' if len(a) else ' ' * 24, f'tuning {np.median(c):+.0f} cents, spread {np.std(c):.0f}, worst {c[np.argmax(np.abs(c))]:+.0f}' if len(c) else '')
if __name__ == '__main__':
    for name in sys.argv[2:]: report(sys.argv[1], name)
