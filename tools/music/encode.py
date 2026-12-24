# From the wav files of render.py to what the game loads: python3 -I encode.py OUT GAME LISTEN
# The menu goes round, so its file has .4 s more of the circle at both ends: a coder adds
# silence of its own at the edges, and the join has to lie where there is none.
import os, subprocess, sys
import numpy as np, soundfile as sf
MARGIN = .4; RATE = {'menu': 160, 'opening': 160, 'opening-small': 144, 'prize': 160, 'sting': 128}
# LAME makes everything .45 dB softer.
def code(src, dst, kb, *tags): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-map_metadata', '-1', *tags, '-af', 'volume=0.45dB', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-compression_level', '0', dst], check=True)
if __name__ == '__main__':
    out, game, listen = sys.argv[1:]; os.makedirs(game, exist_ok=True); os.makedirs(listen, exist_ok=True); total = 0
    for name, kb in RATE.items():
        src = os.path.join(out, name + '.wav')
        code(src, os.path.join(listen, name + '.mp3'), 256, '-metadata', 'title=The Last Stride: ' + name)
        if name == 'menu':
            x, r = sf.read(src); m = int(MARGIN * r); src = os.path.join(out, 'menu-circle.wav'); sf.write(src, np.concatenate([x[-m:], x, x[:m]]), r, 'PCM_24')
        dst = os.path.join(game, name + '.mp3'); code(src, dst, kb); total += os.path.getsize(dst); print(name, os.path.getsize(dst))
    print('together', total)
