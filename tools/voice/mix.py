"""Lays the voices of a round over its game sound, the way the game would.

  /tmp/voice-venv/bin/python tools/voice/mix.py GAME.wav SAID.json LINES_DIR OUT.wav [--bed SPACE.wav] [--duck 5]

GAME.wav and SPACE.wav come from tools/sound/round.mjs (all buses, and "solo":"space"),
SAID.json from round.ts, LINES_DIR from build.py. Words before the first tick get
SPACE.wav as their ground. A file of -20 LUFS on one channel is -17 on two, hence --voice -3. OUT-before.wav is the same without voices and without ducking.
"""
import argparse,json
from pathlib import Path
import sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0,str(Path(__file__).parent));sys.dont_write_bytecode=True
import box
R=box.RATE
def stereo(f):
    x,r=sf.read(f,always_2d=True);return resample_poly(x,160,147,axis=0) if r==44100 else x
def ceiling(x,db=-1.2):
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    for _ in range(3):
        q=np.maximum(*(np.abs(resample_poly(x[:,c],4,1)).reshape(-1,4).max(1)[:len(x)] for c in (0,1)));g=np.minimum(1,10**(db/20)/np.maximum(q,1e-9))
        if g.min()>.995:break
        n=int(.002*R);x=x*uniform_filter1d(minimum_filter1d(g,2*n+1),2*n+1)[:,None]
    return x
def loud(x):
    p=10**((box.loudness(x[:,0])+.691)/10)+10**((box.loudness(x[:,1])+.691)/10);return -.691+10*np.log10(p)
def level(x):
    # The stand holds its breath before every fence. Between two rounds nobody jumps, so the dips are filled.
    c=np.cumsum(np.pad((x**2).mean(1),(R//2+1,R//2),'edge'));e=np.sqrt(np.maximum((c[R:]-c[:-R])/R,1e-12))[:len(x)]
    return x*np.clip(np.median(e)*1.2/e,.4,4)[:,None]
a=argparse.ArgumentParser();[a.add_argument(n) for n in ('game','said','lines','out')];a.add_argument('--bed');a.add_argument('--duck',type=float,default=5.,help='dB, a fifth more under a rail and the result');a.add_argument('--voice',type=float,default=-3.);o=a.parse_args()
game=stereo(o.game);d=json.loads(Path(o.said).read_text());files={q['id']+q['text']:q for q in json.loads((Path(o.lines)/'lines.json').read_text())}
lead=max(0,-min(s['at'] for s in d['said'])+1.2);n=int(lead*R);bed=np.zeros((n+len(game),2));fade=int(1.5*R)
if n and o.bed:
    # The murmur of the same stand from the middle of the round, faded into its beginning.
    # Between two rounds the stand talks at about -33 LUFS (docs/sound-packs.md), in a round it is quieter.
    s=stereo(o.bed);s=s[int(38*R):int(38*R)+n+fade].copy();s=level(s);s*=10**((-32.5-loud(s))/20);f=np.sin(np.linspace(0,np.pi/2,fade))[:,None];s[:fade]*=f;s[-fade:]*=f[::-1];bed[:n+fade]+=s
    game[:R]*=np.sin(np.linspace(0,np.pi/2,R))[:,None]**2
bed[n:]+=game
voice=np.zeros(len(bed));on=np.zeros(len(bed));free=0;rows=[]
for s in d['said']:
    q=files[s['id']+s['text']];x,_=sf.read(Path(o.lines)/(q['file']+'.wav'));i=int((s['at']+lead)*R);late=max(0,free-i);i+=late;m=min(len(x),len(voice)-i)
    voice[i:i+m]+=x[:m]*10**(o.voice/20);on[max(0,i-int(.1*R)):i+m]=1.2 if s['group'] in('rail','stop','end') else 1;free=i+m+int(.12*R)
    rows.append((i/R,(i+m)/R,s,late/R,(i+m)/R-lead-s['until']))
# Down in 90 ms, up again in half a second.
g=np.empty(len(on)//48+1);v=0.
for k in range(len(g)):
    t=on[min(k*48,len(on)-1)];v=t+(v-t)*np.exp(-1/(30 if t>v else 220));g[k]=v
db=-o.duck*np.interp(np.arange(len(on))/48,np.arange(len(g)),g);mix=ceiling(bed*10**(db/20)[:,None]+voice[:,None]);out=Path(o.out)
sf.write(out,mix,R,subtype='PCM_16');sf.write(out.with_name(out.stem+'-before.wav'),ceiling(bed),R,subtype='PCM_16')
print(f'whole {loud(mix):.1f} LUFS, without voice {loud(bed):.1f}, peak {max(box.peak(mix[:,0]),box.peak(mix[:,1])):.1f} dBTP')
for t0,t1,s,late,over in rows:
    b=loud((bed*10**(db/20)[:,None])[int(t0*R):int(t1*R)]);print(f'{t0:7.1f} {t1:7.1f}  {s["voice"]:6s} {s["text"]}   [ground {b:.1f} LUFS'+(f', {late:.2f} s late' if late>.02 else '')+(f', {over:.2f} s over its slot' if over>.02 else '')+']')
