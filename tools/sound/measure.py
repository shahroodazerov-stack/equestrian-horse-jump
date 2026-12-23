"""Look at sounds instead of hearing them. Nobody here can listen.

  python3 tools/sound/measure.py OUT.png --ref REAL.mp3@4.62-4.90 -- TAKE.wav public/sound/rail.json#knock
  python3 tools/sound/measure.py OUT.png --scan RECORDING.mp3 [more files]

A sound is a file, a part of it (`file@start-end`, seconds) or every take of a
group in a pack (`index.json#group`). References are drawn first, in orange. All
panels share one time axis and one level axis, each sound against its own peak.
The table goes to the screen and to OUT.txt:

  onset    ms from the first sample to −20 dB below the peak: a late hoof
  attack   ms from there to the peak (−1 dB)
  t20 t40  ms from the onset until it stays 20 and 40 dB below its peak
  centre   spectral centroid in Hz
  partials the three strongest, Hz and dB below the strongest
  low mid high  share of the energy below 250 Hz, up to 2 kHz, and above, in %
  peak rms dBFS,  lufs  the loudest 400 ms, K-weighted
  first last    level of the end samples: anything but 0 can click

--scan shows whole recordings and lists the separate hits in them, to find cuts.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

# Two of these side by side would otherwise fight over the cores for minutes.
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
from scipy import signal

INK, SOFT, OURS, REAL = '#1f2328', '#6b7280', '#2563a8', '#c2570c'


def read(path, rate=None):
    if rate is None:
        rate = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', str(path)]).split()[0].strip(b','))
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(rate), '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').astype(float), rate


def sounds(what):
    """Every (name, samples, rate) behind one argument."""
    if '#' in what:
        path, group = what.split('#')
        index = json.loads(Path(path).read_text())
        x, rate = read(Path(path).parent / index['file'])
        for name, t in index['takes'].items():
            if name.rsplit('-', 1)[0] == group or name == group:
                a = round(t['at'] * rate)
                yield name, x[a:a + round(t['len'] * rate)], rate
        return
    m = re.match(r'(.*)@([\d.]+)-([\d.]+)$', what)
    path, a, b = (m[1], float(m[2]), float(m[3])) if m else (what, 0, None)
    x, rate = read(path)
    yield Path(path).stem + (f'@{a:g}' if m else ''), x[round(a * rate):None if b is None else round(b * rate)], rate


def envelope(x, rate, ms):
    n = max(1, round(rate * ms / 1000))
    return np.sqrt(np.maximum(1e-14, np.convolve(x * x, np.ones(n) / n, 'same')))


def loudness(x, rate):
    # BS.1770 weighting for this rate, over the loudest 400 ms.
    def shelf(f, g, q):
        a, w = 10 ** (g / 40), 2 * np.pi * f / rate
        s, c = np.sin(w) / (2 * q), np.cos(w)
        r = 2 * np.sqrt(a) * s
        return ([a * ((a + 1) + (a - 1) * c + r), -2 * a * ((a - 1) + (a + 1) * c), a * ((a + 1) + (a - 1) * c - r)],
                [(a + 1) - (a - 1) * c + r, 2 * ((a - 1) - (a + 1) * c), (a + 1) - (a - 1) * c - r])
    y = signal.lfilter(*shelf(1500, 4, .7071), x)
    w = 2 * np.pi * 38 / rate
    s, c = np.sin(w) / (2 * .5), np.cos(w)
    y = signal.lfilter([(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + s, -2 * c, 1 - s], y)
    n = round(.4 * rate)
    y = np.pad(y, (0, max(0, n - len(y))))
    p = np.convolve(y * y, np.ones(n) / n, 'valid').max()
    return -.691 + 10 * np.log10(p + 1e-14)


def partials(x, rate, count=3):
    n = max(8192, 2 ** int(np.ceil(np.log2(len(x) * 2))))
    s = np.abs(np.fft.rfft(x * signal.windows.tukey(len(x), .1), n)) ** 2
    f = np.fft.rfftfreq(n, 1 / rate)
    lo = f > 45
    s, f = s[lo], f[lo]
    # Smooth over a thirtieth of an octave each way, so that a wide band of
    # noise counts as one hill and not as forty.
    step = np.geomspace(45, min(12000, rate * .48), 420)
    band = np.array([s[(f > g / 1.022) & (f < g * 1.022)].mean() if ((f > g / 1.022) & (f < g * 1.022)).any() else 0 for g in step])
    peaks, _ = signal.find_peaks(np.r_[0, band, 0])
    peaks = sorted(peaks - 1, key=lambda i: -band[i])
    out = []
    for i in peaks:
        if all(abs(np.log2(step[i] / step[j])) > .22 for j in out):
            out.append(i)
        if len(out) == count:
            break
    return [(step[i], 10 * np.log10(band[i] / band[out[0]] + 1e-12)) for i in out]


def measure(x, rate):
    top = np.max(np.abs(x)) + 1e-12
    fine, slow = envelope(x, rate, 1), envelope(x, rate, 5)
    onset = int(np.argmax(fine > fine.max() * .1))
    crest = onset + int(np.argmax(fine[onset:] > fine.max() * .89))
    def until(db):
        over = np.nonzero(slow > slow.max() * 10 ** (-db / 20))[0]
        return (over[-1] - onset) / rate * 1000
    p = np.abs(np.fft.rfft(x)) ** 2
    f = np.fft.rfftfreq(len(x), 1 / rate)
    p[f < 30] = 0
    share = lambda a, b: 100 * p[(f >= a) & (f < b)].sum() / p.sum()
    db = lambda v: 20 * np.log10(abs(v) + 1e-6)
    return dict(onset=onset / rate * 1000, attack=(crest - onset) / rate * 1000, t20=until(20), t40=until(40),
                centre=(p * f).sum() / p.sum(), partials=partials(x, rate), low=share(0, 250), mid=share(250, 2000), high=share(2000, 1e9),
                peak=db(top), rms=db(np.sqrt(np.mean(x * x))), lufs=loudness(x, rate), first=x[0], last=x[-1], len=len(x) / rate * 1000)


HEAD = f"{'':28}{'len':>6}{'onset':>7}{'attack':>7}{'t20':>6}{'t40':>6}{'centre':>8}  {'partials (Hz, dB)':32}{'low':>5}{'mid':>5}{'high':>5}{'peak':>7}{'rms':>7}{'lufs':>7}{'first':>9}{'last':>9}"


def line(name, m):
    p = '  '.join(f'{f:.0f} {d:.0f}' for f, d in m['partials'])
    return (f"{name[:27]:28}{m['len']:6.0f}{m['onset']:7.1f}{m['attack']:7.1f}{m['t20']:6.0f}{m['t40']:6.0f}{m['centre']:8.0f}  {p:32}"
            f"{m['low']:5.0f}{m['mid']:5.0f}{m['high']:5.0f}{m['peak']:7.1f}{m['rms']:7.1f}{m['lufs']:7.1f}{m['first']:9.5f}{m['last']:9.5f}")


def middle(rows):
    keys = ['len', 'onset', 'attack', 't20', 't40', 'centre', 'low', 'mid', 'high', 'peak', 'rms', 'lufs', 'first', 'last']
    out = {k: float(np.median([r[k] for r in rows])) for k in keys}
    out['partials'] = [(float(np.median([r['partials'][i][0] for r in rows if len(r['partials']) > i])), float(np.median([r['partials'][i][1] for r in rows if len(r['partials']) > i]))) for i in range(3) if any(len(r['partials']) > i for r in rows)]
    return out


def picture(ax, x, rate, seconds):
    n = 512 if rate > 30000 else 256
    f, t, s = signal.spectrogram(np.pad(x, n), rate, 'hann', n, n - max(1, n // 8), 1024)
    s = 10 * np.log10(s + 1e-16)
    ax.pcolormesh(t - n / rate, f / 1000, s - s.max(), cmap='Blues', vmin=-65, vmax=0, shading='nearest', rasterized=True)
    ax.set_xlim(0, seconds)
    ax.set_ylim(0, 12)


def quiet(ax):
    for side in ax.spines.values():
        side.set_color('#d0d4da')
    ax.tick_params(colors=SOFT, labelsize=7, length=2)


def hits(x, rate, drop=24):
    """Separate blows in a long recording: time, level and how low they are."""
    e = envelope(signal.sosfilt(signal.butter(2, 60, 'highpass', fs=rate, output='sos'), x), rate, 4)
    db = 20 * np.log10(e[::rate // 500] + 1e-9)
    rise = db - signal.medfilt(db, 101)
    peaks, _ = signal.find_peaks(db, distance=35, prominence=8, height=db.max() - drop)
    for i in peaks:
        yield i * (rate // 500) / rate, db[i], rise[i]


def scan(out, files):
    fig, axes = plt.subplots(2 * len(files), 1, figsize=(17, 2.7 * len(files)), gridspec_kw={'height_ratios': [1, 2] * len(files)}, squeeze=False)
    for i, what in enumerate(files):
        for name, x, rate in sounds(what):
            a, b = axes[2 * i][0], axes[2 * i + 1][0]
            begin = float(re.search(r'@([\d.]+)-', what)[1]) if '@' in what else 0
            t = np.arange(len(x)) / rate
            k = max(1, len(x) // 6000)
            a.fill_between(t[::k][:len(x) // k], [x[j * k:(j + 1) * k].min() for j in range(len(x) // k)], [x[j * k:(j + 1) * k].max() for j in range(len(x) // k)], color=REAL, lw=0)
            a.set_xlim(0, t[-1])
            a.set_title(f'{name}  {len(x) / rate:.1f} s  peak {20 * np.log10(np.abs(x).max() + 1e-9):.1f} dBFS', fontsize=9, loc='left', color=INK, pad=2)
            f, tt, s = signal.spectrogram(x, rate, 'hann', 1024, 1024 - max(128, len(x) // 5000), 1024)
            s = 10 * np.log10(s + 1e-14)
            b.pcolormesh(tt, f / 1000, s - np.percentile(s, 99.9), cmap='Blues', vmin=-70, vmax=0, shading='nearest', rasterized=True)
            b.set_ylim(0, 12)
            span = len(x) / rate
            step = next(q for q in (.1, .2, .5, 1, 2, 5, 10, 20, 60) if span / q < 26)
            for ax in (a, b):
                quiet(ax)
                ax.set_xticks(np.arange(0, span, step))
                ax.set_xticklabels([f'{v + begin:g}' for v in np.arange(0, span, step)])
            print(name, ' '.join(f'{at + begin:.3f}({db:.0f})' for at, db, _ in list(hits(x, rate))[:70]))
    fig.tight_layout(h_pad=.2)
    fig.savefig(out, dpi=75)


def sheet(out, refs, ours, title=''):
    rows = [(n, x, r, True) for w in refs for n, x, r in sounds(w)] + [(n, x, r, False) for w in ours for n, x, r in sounds(w)]
    text, table = [HEAD], [[], []]
    for name, x, rate, real in rows:
        m = measure(x, rate)
        table[not real].append(m)
        text.append(line(('real ' if real else '') + name, m))
    if table[0]:
        text.append(line('MEDIAN real', middle(table[0])))
    if table[1]:
        text.append(line('MEDIAN ours', middle(table[1])))
    text = '\n'.join(text)
    print(text)
    Path(out).with_suffix('.txt').write_text(text + '\n')
    across = min(7, len(rows))
    down = -(-len(rows) // across)
    longest = max(len(x) / r for _, x, r, _ in rows)
    fig = plt.figure(figsize=(2.55 * across + .5, 3.1 * down + (.45 if title else .1)), facecolor='white')
    grid = fig.add_gridspec(down * 3, across, height_ratios=[1, 2, .16] * down, hspace=.08, wspace=.12, left=.035, right=.995, top=1 - (.55 if title else .3) / (3.1 * down + .4), bottom=.03)
    if title:
        fig.suptitle(title, fontsize=11, color=INK, x=.035, ha='left', y=.995)
    for i, (name, x, rate, real) in enumerate(rows):
        r, c = divmod(i, across)
        a, b = fig.add_subplot(grid[r * 3, c]), fig.add_subplot(grid[r * 3 + 1, c])
        a.plot(np.arange(len(x)) / rate, x / (np.abs(x).max() + 1e-12), lw=.5, color=REAL if real else OURS)
        a.set_xlim(0, longest)
        a.set_ylim(-1.05, 1.05)
        a.set_yticks([])
        a.set_xticklabels([])
        a.set_title(('real · ' if real else '') + name, fontsize=8, color=INK, loc='left', pad=2)
        picture(b, x, rate, longest)
        if c:
            b.set_yticklabels([])
        elif not r:
            b.set_ylabel('kHz', fontsize=7, color=SOFT)
        quiet(a)
        quiet(b)
    fig.savefig(out, dpi=80)


if __name__ == '__main__':
    args = sys.argv[2:]
    title = ''
    if '--title' in args:
        i = args.index('--title')
        title = args[i + 1]
        del args[i:i + 2]
    if args[0] == '--scan':
        scan(sys.argv[1], args[1:])
    else:
        refs, ours = [], []
        real = False
        for a in args:
            if a in ('--ref', '--'):
                real = a == '--ref'
            else:
                (refs if real else ours).append(a)
        sheet(sys.argv[1], refs, ours, title)
