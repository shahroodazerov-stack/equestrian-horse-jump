# From the wav files of render.py to what the game loads: python3 -I encode.py OUT GAME LISTEN
# OUT may as well be a folder from a composer: menu, opening, opening-small, prize, hymn, lap, arrival and sting
# as WAV of any rate. What is missing there stays as it is. Lengths and loudness are
# checked against web/music/times.json, which the player reads as well: another length is
# another number there, and no code.
# The menu goes round, so its file has .4 s more of the circle at both ends: a coder adds
# silence of its own at the edges, and the join has to lie where there is none.
import json, os, subprocess, sys
import numpy as np, soundfile as sf
RATE = {'menu': 160, 'opening': 160, 'opening-small': 144, 'prize': 160, 'hymn': 160, 'lap': 160, 'arrival': 160, 'sting': 128}
TIMES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/music/times.json')))
MARGIN = TIMES['menu']['margin']
# LAME makes everything .45 dB softer.
def code(src, dst, kb, *tags, gain=0.): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-map_metadata', '-1', *tags, '-af', f'volume={.45 + gain:.2f}dB', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-compression_level', '0', dst], check=True)
def check(name, x, r):
    want = TIMES[name]['long']; long = len(x) / r
    if abs(long - want) > (.0005 if name == 'menu' else .05): sys.exit(f'{name}.wav is {long:.4f} s. web/music/times.json says {want:.4f}')
    if name == 'menu':
        # At the join the wave goes on as it does everywhere else.
        step = np.abs(np.diff(x, axis=0)).max(1); jump = np.abs(x[0] - x[-1]).max()
        if jump > 3 * np.percentile(step, 99.9) + 1e-3: print(f'menu.wav: the end does not run into the beginning, a step of {jump:.3f}')
    if np.abs(x).max() > .995: print(f'{name}.wav touches the ceiling')
if __name__ == '__main__':
    out, game, listen = sys.argv[1:]; os.makedirs(game, exist_ok=True); os.makedirs(listen, exist_ok=True); total = 0
    for name, kb in RATE.items():
        src = os.path.join(out, name + '.wav')
        if not os.path.exists(src): print(name, 'is not there and stays as it is'); continue
        x, r = sf.read(src, always_2d=True); check(name, x, r)
        code(src, os.path.join(listen, name + '.mp3'), 256, '-metadata', 'title=Showjumper: ' + name)
        if name == 'menu':
            m = int(MARGIN * r); src = os.path.join(listen, 'menu-circle.wav'); sf.write(src, np.concatenate([x[-m:], x, x[:m]]), r, 'PCM_24')
        dst = os.path.join(game, name + '.mp3'); code(src, dst, kb); total += os.path.getsize(dst); print(name, os.path.getsize(dst))
        if name == 'menu': os.remove(src)
    print('together', total)
