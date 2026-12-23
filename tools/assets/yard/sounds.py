"""python3 tools/assets/yard/sounds.py RECORDINGS public/stable/yard.mp3
Cuts the sounds of the yard out of CC0 recordings from Freesound and lays them
one behind the other in a single file. RECORDINGS holds the previews as they
come, named by their number. Prints the table for web/yard/barn/sound.ts."""
import sys,os,glob,subprocess,wave,numpy as np
from scipy.signal import butter,sosfiltfilt
src,out=sys.argv[1:3];sr=44100;rng=np.random.default_rng(4)
def load(n):
    f=glob.glob(f'{src}/{n}*.mp3')[0];return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
def band(x,lo,hi=None,n=2):return sosfiltfilt(butter(n,[lo,hi] if hi else lo,'band' if hi else 'high',fs=sr,output='sos'),x)
def cut(x,a,b,rise=.012,fall=.06):
    y=x[int(a*sr):int(b*sr)].copy();r,f=int(rise*sr),int(fall*sr);y[:r]*=np.sin(np.linspace(0,np.pi/2,r))**2;y[-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2;return y
rms=lambda x:np.sqrt((x**2).mean())
loud=lambda x,db:x*10**(db/20)/rms(x)
peak=lambda x,db:x*10**(db/20)/abs(x).max()
soft=lambda x,top=.7:np.where(abs(x)<top*.6,x,np.sign(x)*top*(.6+.4*np.tanh((abs(x)/top-.6)/.4)))
def loop(x,a,long,over=1.2):
    """One stretch whose end runs into its own beginning."""
    n,o=int(long*sr),int(over*sr);y=x[int(a*sr):int(a*sr)+n+o].copy();t=np.linspace(0,np.pi/2,o);y[:o]=y[:o]*np.sin(t)+y[n:n+o]*np.cos(t);return y[:n]
def bristles(x,spans,long,size=.20,quiet=False):
    """A brush that never stops: moments out of real strokes laid over each
    other in a ring. How loud it is belongs to the hand that moves it."""
    n=int(size*sr);w=np.hanning(n);c=[]
    for a,b in spans:
        for i in range(int(a*sr),int(b*sr)-n,n//3):c.append((rms(x[i:i+n]),abs(x[i:i+n]).max(),i))
    e=np.array(c);crest=e[:,1]/e[:,0];ok=e[crest<np.quantile(crest,.7)];ok=ok[np.argsort(-ok[:,0])];ok=ok[:len(ok)//3] if not quiet else ok[len(ok)//3:2*len(ok)//3]
    m=int(long*sr);y=np.zeros(m);k=0;last=-1
    while k*n//4<m:
        while True:
            j=int(rng.integers(len(ok)))
            if j!=last:break
        last=j;i=int(ok[j,2]);g=x[i:i+n]*w/ok[j,0]*(1+.12*rng.standard_normal());y[(np.arange(n)+k*n//4)%m]+=g;k+=1
    return y
brush=load(223358);eats=load(542122);sniff=load(611286);bolt=load(715659);roof=load(577498)
cues={
 'bolt1':peak(cut(band(bolt,90),26.25,27.05,.004,.2),-6),'bolt2':peak(cut(band(bolt,90),28.02,28.85,.004,.2),-6),
 'blow':peak(cut(band(brush,90),85.93,87.30,.05,.25),-6),
 **{f'sniff{i+1}':peak(cut(band(sniff,220),a,b,.03,.06),-9) for i,(a,b) in enumerate(((21.04,21.88),(22.18,22.90),(23.00,23.68),(23.84,24.58)))},
 'dandy~':loud(band(bristles(brush,[(8.9,14.4),(17.2,22.0)],3.6),260),-24),
 'body~':loud(band(bristles(brush,[(8.9,14.4),(17.2,22.0),(29.5,33.0)],3.2,.26,True),170,2600,1),-26),
 'chew~':soft(loud(loop(band(eats,80),27.0,12.0),-28)),
 'wind~':soft(loud(loop(band(roof,70,5200,1),22.0,16.0,2.5),-28))}
gap=np.zeros(int(.12*sr));y=[gap];at=len(gap);print('{')
for k,x in cues.items():
    # A ring is laid down with a little more than one turn, so that the seam
    # lies inside the file and not at the edge of the packing.
    long=len(x);z=np.concatenate([x,x[:int(.25*sr)]]) if k.endswith('~') else x
    print(f" {k.rstrip('~')}:[{at/sr:.3f},{long/sr:.3f}],");y+=[z,gap];at+=len(z)+len(gap)
print('}');y=np.concatenate(y);assert abs(y).max()<1,abs(y).max()
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-q:a','5','-map_metadata','-1',out],input=y.astype('<f4').tobytes(),check=True);print(out,os.path.getsize(out)//1000,'kB',round(len(y)/sr,1),'s')
