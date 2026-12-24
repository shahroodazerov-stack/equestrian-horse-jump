"""The commentary box: from the bare voice to one that sits over a stadium.

High pass, a little less mud, a little more presence, a guard on the s, a
compressor, a trace of a small treated room, loudness, and a ceiling. Mono,
48 kHz. Every line starts and ends in silence.
"""
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly,fftconvolve,lfilter

RATE=48000
def _bell(x,f,db,q):
    a=10**(db/40);w=2*np.pi*f/RATE;s=np.sin(w)/(2*q);c=np.cos(w);b=np.array([1+s*a,-2*c,1-s*a]);d=np.array([1+s/a,-2*c,1-s/a]);return lfilter(b/d[0],d/d[0],x)
def _shelf(x,f,db):
    a=10**(db/40);w=2*np.pi*f/RATE;c,s=np.cos(w),np.sin(w)/2*2**.5;r=2*a**.5*s
    b=np.array([a*((a+1)+(a-1)*c+r),-2*a*((a-1)+(a+1)*c),a*((a+1)+(a-1)*c-r)]);d=np.array([(a+1)-(a-1)*c+r,2*((a-1)-(a+1)*c),(a+1)-(a-1)*c-r]);return lfilter(b/d[0],d/d[0],x)
def _env(x,up,down):
    """Level in dB with its own time to rise and to fall, in steps of 1 ms."""
    n=RATE//1000;m=len(x)//n+1;y=np.pad(x,(0,m*n-len(x))).reshape(m,n);p=10*np.log10((y**2).mean(1)+1e-10)
    a,b=np.exp(-1/up),np.exp(-1/down);out=np.empty(m);v=-100.
    for i,q in enumerate(p):v=q+(v-q)*(a if q>v else b);out[i]=v
    return out
def _gain(x,db):return x*10**(np.interp(np.arange(len(x))/(RATE//1000),np.arange(len(db)),db)/20)
def kweigh(x):
    # ITU-R BS.1770 at 48 kHz.
    y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x);return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y)
def loudness(x):
    """Integrated, with the gates of BS.1770 and blocks of 400 ms, 100 ms apart.
    A shout of one word is shorter than that, so the blocks reach over the ends."""
    y=np.pad(kweigh(x)**2,RATE*3//10);n=RATE*2//5;h=RATE//10;c=np.concatenate([[0],np.cumsum(y)]);i=np.arange(0,max(1,len(y)-n),h);p=(c[i+n]-c[i])/n
    l=-.691+10*np.log10(p+1e-12);p=p[l>-70]
    if not len(p):return -99.
    p=p[-.691+10*np.log10(p)>-.691+10*np.log10(p.mean())-10];return float(-.691+10*np.log10(p.mean()))
def peak(x):return float(20*np.log10(np.abs(resample_poly(x,4,1)).max()+1e-9))
def _room(seed=7):
    """90 ms of a small box with felt on its walls: six early answers and dust."""
    r=np.random.default_rng(seed);n=int(.09*RATE);h=np.zeros(n)
    for ms,g in ((3.1,.5),(4.7,-.38),(7.3,.3),(9.9,.24),(13.4,-.18),(18.2,.12)):h[int(ms*RATE/1000)]+=g
    t=np.arange(n)/RATE;h+=r.standard_normal(n)*.045*np.exp(-t/.018)*(t>.004)
    return sosfilt(butter(2,[250,5200],'bandpass',fs=RATE,output='sos'),h)
ROOM=_room()
def treat(x,rate=24000,low=85.,lufs=-20.,wet=.2,head=.05,tail=.12,ceiling=-1.5,cut=()):
    y=resample_poly(np.concatenate([np.zeros(rate//4),x,np.zeros(rate//2)]),RATE//rate,1).astype(np.float64)
    y=sosfiltfilt(butter(2,low,'highpass',fs=RATE,output='sos'),y)
    y=_bell(y,280,-1.8,.9);y=_bell(y,3300,2.6,.8);y=_shelf(y,8500,2.)
    y*=10**((lufs-loudness(y))/20)
    # The s: only as much of the band above 5 kHz as stands out from the rest.
    s=sosfiltfilt(butter(2,5200,'highpass',fs=RATE,output='sos'),y);over=_env(s,1,30)-(_env(y,20,120)-7.);y=y-s+_gain(s,-np.clip(over,0,8)*.7)
    # Three to one over -24, soft.
    e=_env(y,4,110)+24.;knee=8.;over=np.where(e<-knee/2,0,np.where(e>knee/2,e,(e+knee/2)**2/(2*knee)));y=_gain(y,-over*(1-1/3))
    y=y+wet*fftconvolve(y,ROOM)[:len(y)]
    # Ends: from the first sound to the last one that is above the floor.
    e=np.sqrt(np.convolve(y**2,np.ones(480)/480,'same'));on=np.where(e>e.max()*10**(-46/20))[0];a=max(0,on[0]-int(head*RATE));b=min(len(y),on[-1]+int(tail*RATE));y=y[a:b].copy()
    f=np.sin(np.linspace(0,np.pi/2,int(.012*RATE)))**2;y[:len(f)]*=f;f=np.cos(np.linspace(0,np.pi/2,int(min(tail,.1)*RATE)))**2;y[-len(f):]*=f
    y*=10**((lufs-loudness(y))/20)
    # The same places as in x, in seconds of what comes out.
    cut=[min(len(y),max(0,round((c+.25)*RATE)-a)) for c in cut]
    # The ceiling looks 1.5 ms ahead and never clips.
    for _ in range(3):
        lim=10**(ceiling/20)
        if peak(y)<=ceiling+.05:break
        q=np.abs(resample_poly(y,4,1)).reshape(-1,4).max(1)[:len(y)];g=np.minimum(1,lim/np.maximum(q,1e-9));n=int(.0015*RATE)
        from scipy.ndimage import minimum_filter1d,uniform_filter1d
        y=y*uniform_filter1d(minimum_filter1d(g,2*n+1),2*n+1)
    return (y,cut) if cut else y
