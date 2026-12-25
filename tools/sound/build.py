"""Build the packs in public/sound and their .json from real recordings.

  python3 -I tools/sound/build.py            every pack
  python3 -I tools/sound/build.py rail       one pack
  python3 -I tools/sound/build.py --out DIR rail     somewhere else, for a trial
  python3 -I tools/sound/build.py --own FOLDER       with the recordings of a studio

A FOLDER holds files such as rail_knock_1.wav: pack, group, number. As soon as there is
one file of a group, all of its takes come from the folder, so that two rails never sound
like two worlds. Nothing in the code changes.

The recordings are listed in sources.json with author, page, licence and SHA-256.
They are fetched once into $SOUND_CACHE (~/.cache/last-stride-sound) as previews,
which freesound.org serves without a sign-in, and never go into Git. A file whose
digest differs stops the build. `from` in the index of a pack names what it was
built from. tools/credits.mjs reads that.

A take is one or more layers. Each layer is a piece of a recording: filtered, cut
at its own attack, damped if the thing in the recording rang longer than a jump
pole would, and brought to the same loudness before it is mixed. Takes of one
group leave with the same loudness, so the engine alone decides how loud a blow
is. See docs/sound-packs.md for what each recording is good for.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
from fractions import Fraction
from functools import lru_cache
from pathlib import Path

# Many threads on small arrays only wait for each other.
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np
from scipy import signal

HERE = Path(__file__).resolve().parent
RATE = 44100
CACHE = Path(os.environ.get('SOUND_CACHE', Path.home() / '.cache/last-stride-sound'))
SOURCES = json.loads((HERE / 'sources.json').read_text())
db = lambda v: 10 ** (v / 20)


# ---------------------------------------------------------------- recordings

USED = set()


def source(n):
    """The left channel of a recording. Two microphones mixed to one would comb."""
    USED.add(n)
    return fetch(n)


@lru_cache(None)
def fetch(n):
    s = SOURCES[str(n)]
    path = CACHE / f'{n}.mp3'
    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        subprocess.run(['curl', '-sfL', '--retry', '2', '-m', '180', '-A', 'Mozilla/5.0', '-o', str(path), f"https://cdn.freesound.org/previews/{n // 1000}/{n}_{s['user']}-hq.mp3"], check=True)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != s['sha256']:
        sys.exit(f'{path} is not the recording this was built from: {digest}')
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-af', 'pan=mono|c0=c0', '-ar', str(RATE), '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').astype(float)


# ---------------------------------------------------------------- shaping

def band(x, low=0, high=0, order=2):
    # Forward only: a filter run both ways would smear sound before the blow.
    if low:
        x = signal.sosfilt(signal.butter(order, low, 'highpass', fs=RATE, output='sos'), x)
    if high:
        x = signal.sosfilt(signal.butter(order, high, 'lowpass', fs=RATE, output='sos'), x)
    return x


def bell(x, freq, gain, q=1.):
    a, w = 10 ** (gain / 40), 2 * np.pi * freq / RATE
    s, c = np.sin(w) / (2 * q), np.cos(w)
    return signal.lfilter([1 + s * a, -2 * c, 1 - s * a], [1 + s / a, -2 * c, 1 - s / a], x)


def weigh(x):
    """BS.1770 weighting: what the ear makes of the level."""
    def shelf(f, g):
        a, w = 10 ** (g / 40), 2 * np.pi * f / RATE
        s, c = np.sin(w) / 2 ** .5, np.cos(w)
        r = 2 * a ** .5 * s
        return ([a * ((a + 1) + (a - 1) * c + r), -2 * a * ((a - 1) + (a + 1) * c), a * ((a + 1) + (a - 1) * c - r)],
                [(a + 1) - (a - 1) * c + r, 2 * ((a - 1) - (a + 1) * c), (a + 1) - (a - 1) * c - r])
    return signal.lfilter(*signal.butter(2, 38, 'highpass', fs=RATE), signal.lfilter(*shelf(1500, 4), x))


def loud(x, ms=50):
    n = round(RATE * ms / 1000)
    if ms > 400:
        # A bed or an applause: its level over seconds. A running sum is quick.
        s = np.cumsum(np.pad(weigh(x) ** 2, (1, 0)))
        n = min(n, len(x))
        return 10 * np.log10((s[n:] - s[:-n]).max() / n + 1e-12)
    y = np.pad(weigh(x) ** 2, (0, n))
    return 10 * np.log10(np.convolve(y, np.ones(n) / n, 'valid').max() + 1e-12)


def level(x, to=0., ms=50):
    return x * db(to - loud(x, ms))


def envelope(x, ms=1.):
    n = max(1, round(RATE * ms / 1000))
    return np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same') + 1e-14)


def fade(x, start=.0015, end=.02):
    x = x.copy()
    a, b = min(len(x), round(start * RATE)), min(len(x), round(end * RATE))
    x[:a] *= .5 - .5 * np.cos(np.pi * np.arange(a) / a)
    x[len(x) - b:] *= .5 + .5 * np.cos(np.pi * (np.arange(b) + 1) / b)
    return x


def damp(x, hold, tau):
    t = np.arange(len(x)) / RATE
    return x * np.exp(-np.maximum(0, t - hold) / tau)


def tame(x, over=3.2):
    """Round off single spikes: a pebble on the microphone, not a hoof."""
    m = over * envelope(x, 25).max()
    return m * np.tanh(x / m)


def pitch(x, speed):
    f = Fraction(speed).limit_denominator(200)
    return x if f == 1 else signal.resample_poly(x, f.denominator, f.numerator)


def piece(n, a, b, low=0, high=0, eq=(), speed=1., into=.004, out=.03, to=0.):
    """A stretch of a recording, from a to b seconds."""
    x = source(n)
    lead = min(a, .05)
    y = band(x[round((a - lead) * RATE):round(b * RATE)], low, high)
    for e in eq:
        y = bell(y, *e)
    return level(pitch(fade(y[round(lead * RATE):], into, out), speed), to)


def hit(n, near, length=.3, low=0, high=0, eq=(), hold=None, tau=.06, speed=1., reach=.04, edge=22, to=0.):
    """One blow, from just before its attack. `near` is roughly where it peaks."""
    x = source(n)
    a = max(0, round((near - .12) * RATE))
    y = band(x[a:round((near + reach + length + .1) * RATE)], low, high)
    for e in eq:
        y = bell(y, *e)
    env = envelope(y)
    p, r = round(near * RATE) - a, round(reach * RATE)
    top = max(0, p - r) + int(np.argmax(env[max(0, p - r):p + r]))
    quiet = np.nonzero(env[max(0, top - round(.03 * RATE)):top] < env[top] * db(-edge))[0]
    start = max(0, top - round(.03 * RATE)) + (int(quiet[-1]) if len(quiet) else 0)
    start = max(0, start - round(.0012 * RATE))
    y = pitch(y[start:start + round(length * RATE)], speed)
    if hold is not None:
        y = damp(y, hold, tau)
    return level(fade(y, .0012, min(.03, length / 4)), to)


def mix(*layers):
    """(sound, dB, delay in ms) or a sound on its own."""
    parts = [l if isinstance(l, tuple) else (l,) for l in layers]
    parts = [(p[0], *(p[1:] + (0, 0))[:2]) for p in parts]
    out = np.zeros(max(len(x) + round(ms * RATE / 1000) for x, _, ms in parts))
    for x, g, ms in parts:
        i = round(ms * RATE / 1000)
        out[i:i + len(x)] += x * db(g)
    return out


# ---------------------------------------------------------------- packs

def tidy(x, floor=-56):
    """No rumble, no silence at the end, and both ends at zero."""
    x = band(x, 28)
    env = envelope(x, 4)
    last = np.nonzero(env > env.max() * db(floor))[0][-1]
    return fade(x[:min(len(x), last + round(.01 * RATE))], .0008, .012)


def write(out, name, groups, rate=RATE, long={}, form='flac', loops=(), kbit=80):
    """One mono file and an index: where each take starts, how long it is, where it hits.

    `long` names the groups that are judged over seconds instead of 50 ms. Those are
    crowds, thirty at once and never bare: an MP3 will do for them.

    `loops` names the groups that play round and round. Such a take has no fades, and
    in the file a tenth of a second of its other end lies on either side of it: an MP3
    comes back a few samples early or late, and may then be cut anywhere.
    """
    index, parts, at = {}, [np.zeros(rate // 100)], rate // 100
    for group, takes in groups.items():
        ms = long.get(group, 50)
        edge = .1 if group in loops else 0
        takes = [level(x if edge else tidy(x), 0, ms) for x in takes]
        # One gain for the whole group: its takes stay equally loud.
        gain = .92 / max(abs(x).max() for x in takes)
        for i, x in enumerate(takes):
            y = np.pad(x, round(edge * RATE), 'wrap') * gain
            if rate != RATE:
                y = fade(signal.resample_poly(y, *Fraction(rate, RATE).as_integer_ratio()), .0008, .012)
            env = envelope(y) if rate == RATE else np.abs(y)
            wrap = round(edge * rate)
            env = env[wrap:len(y) - wrap]
            index[f'{group}-{i}'] = {'at': round((at + wrap) / rate, 6), 'len': round(len(env) / rate, 6), 'hit': round(int(np.argmax(env)) / rate, 4), 'loud': round(loud(x * gain, ms), 1)}
            # The coder smears a little: more room between the takes.
            gap = rate // (100 if form == 'flac' else 20)
            parts += [y, np.zeros(gap)]
            at += len(y) + gap
    pcm = np.rint(np.clip(np.concatenate(parts), -1, 1) * 32767).astype('<i2')
    out.mkdir(parents=True, exist_ok=True)
    coder = ['-c:a', 'flac', '-compression_level', '12'] if form == 'flac' else ['-c:a', 'libmp3lame', '-b:a', f'{kbit}k']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', '-', *coder, '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', str(out / f'{name}.{form}')], input=pcm.tobytes(), check=True)
    (out / f'{name}.json').write_text(json.dumps({'file': f'{name}.{form}', 'rate': rate, 'from': sorted(USED), 'takes': index}, separators=(',', ':')).replace('},"', '},\n"') + '\n')
    count = {g: sum(k.rsplit('-', 1)[0] == g for k in index) for g in groups}
    print(f"{name}: {len(pcm) / rate:.1f} s, {(out / f'{name}.{form}').stat().st_size / 1e6:.2f} MB, {len(pcm) * 4 / 1e6:.1f} MB decoded, {count}")


def studio(folder, name, groups):
    """The groups of a pack, with those that a studio has recorded in the place of ours."""
    found = {}
    for f in sorted(folder.rglob('*')):
        m = re.fullmatch(rf'{name}_([a-z]+)_(\d+)', f.stem.lower())
        if not m or f.suffix.lower() not in ('.wav', '.flac', '.aif', '.aiff'):
            continue
        if m[1] not in groups:
            sys.exit(f'{f.name}: the pack {name} has no group {m[1]}, only {", ".join(groups)}')
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-af', 'pan=mono|c0=c0', '-ar', str(RATE), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
        found.setdefault(m[1], []).append((int(m[2]), np.frombuffer(raw, '<f4').astype(float)))
    for g, takes in found.items():
        groups[g] = list(groups[g])
        takes = [fade(x) for _, x in sorted(takes, key=lambda t: t[0])]
        n = len(groups[g])
        # web/sound/layers.ts counts on so many. The knocks lie from soft to hard, so the order stays.
        if len(takes) != n:
            print(f'{name} {g}: {len(takes)} takes from the studio, the game plays {n}.', 'Some are heard twice as often' if len(takes) < n else 'The last ones stay out')
        groups[g] = [takes[i * len(takes) // n] if len(takes) < n else takes[i] for i in range(n)]
    return groups


if __name__ == '__main__':
    import runpy
    args = sys.argv[1:]
    own = None
    if '--own' in args:
        i = args.index('--own')
        own = Path(args[i + 1])
        del args[i:i + 2]
    out = HERE.parent.parent / 'public/sound'
    if '--out' in args:
        i = args.index('--out')
        out = Path(args[i + 1])
        del args[i:i + 2]
    tools = {k: v for k, v in globals().items() if not k.startswith('__')}
    for name in args or ['rail', 'hooves', 'crowd', 'stand', 'horse', 'moments', 'menu', 'nature', 'world', 'sights', 'flight']:
        USED.clear()
        recipe = runpy.run_path(str(HERE / f'{name}.py'), init_globals=tools)
        groups = recipe['groups']()
        write(out, name, studio(own, name, groups) if own else groups, recipe.get('RATE_OUT', RATE), recipe.get('LONG', {}), recipe.get('FORM', 'flac'), recipe.get('LOOPS', ()), recipe.get('KBIT', 80))
