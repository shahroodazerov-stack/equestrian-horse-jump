"""Packs the recorded sentences for the game: a few files of Opus and a list.

  python3 tools/voice/pack.py public/sound/voice SET [SET ...] [--studio FOLDER --script SCRIPT.json]

A SET is a folder of record.py. What was not understood by the recogniser stays
out, so it is a caption or is not said. The first pack holds what cannot wait: a
rail, a refusal, a rub, and the numbers in them. web/show/voice/shelf.ts reads the list.

A FOLDER is what comes back from a studio: one WAV for each row of the workbook, under
the name that stands there. SCRIPT.json, from script.ts, says which words that are. As
soon as there is one file of a voice, nothing of its stand-in goes into the game any
more, because one sentence can be made of several files. With --mixed it stays where a
file is missing. Every file of a voice gets the same gain, so that loud stays loud.
"""
import argparse,json,re,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.dont_write_bytecode=True
from keys import key

PACKS={'calls':['rail','rub','stop','recap','fall','unseated','look','spook','runout','stumble','slip','stirrup','found','buck','empty','foot','wet','out','fence','number','part','kind of fence'],
       'round':['next','jump','neat','run','turn','line','long','deep','later','back','start','more','horse','first name'],'result':['end','sum','why','board','time','hundredths','tenths','margin','place','part of a second','family name']}
WRONG=1        # so many words may differ in what was heard
LEVEL=-20.     # loudness of a voice over all its files, as in build.py
HEAD,TAIL,CUT=.05,.12,.05   # quiet before, behind, and at an edge inside a sentence

def opus(f):
    o=f.with_suffix('.opus')
    if not o.exists() or o.stat().st_mtime<f.stat().st_mtime:
        subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c:a','libopus','-b:a','30k','-vbr','on','-application','voip','-map_metadata','-1',o],check=True)
    return o.read_bytes()

def studio(folder,script,into):
    """The files of a studio, trimmed and at one loudness. Says what is missing."""
    import numpy as np,soundfile as sf,pyloudnorm
    rows={r['file']:r for r in json.load(open(script,encoding='utf8'))['rows']};files={f.stem.lower():f for f in sorted(folder.rglob('*')) if f.suffix.lower() in('.wav','.flac','.aif','.aiff')}
    odd=[n for n in files if n not in rows and not re.search(r'_take\d+$',n)];took={}
    if odd:print(len(odd),'files that no row of the script is called:',', '.join(odd[:12]))
    for name,f in files.items():
        if name not in rows:continue
        x,rate=sf.read(f,always_2d=True);x=x.mean(1);w=max(1,int(.01*rate));e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same'));loud=np.flatnonzero(e>e.max()*10**(-42/20)) if len(x) else []
        if not len(loud) or e.max()<1e-4:print('nothing on it:',name);continue
        r=rows[name];cut=r['kind']!='line' and '…' in r['text'];a,b=loud[0],loud[-1]+1;y=x[a:b].copy();n=min(len(y)//4,int(.004*rate));y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n)
        y=np.concatenate([np.zeros(int(HEAD*rate)),y,np.zeros(int((CUT if cut or r['kind']!='line' else TAIL)*rate))]);took.setdefault(r['voice'],[]).append((r,y,rate))
        if len(y)/rate>1.7*r['room']+.6:print('longer than the game has room for:',name,round(len(y)/rate,1),'s instead of',r['room'])
    out={}
    for voice,all in took.items():
        rate=max(all,key=lambda q:len(q[1]))[2];every=np.concatenate([y for _,y,r in all if r==rate]);every=np.pad(every,(0,max(0,rate-len(every))))
        gain=10**((LEVEL-pyloudnorm.Meter(rate).integrated_loudness(every))/20);peak=max(abs(y).max() for _,y,_ in all)*gain
        # A shout may be loud, but not clipped: the few that are too loud are rounded off.
        print(voice,len(all),'files,',round(20*np.log10(gain),1),'dB, loudest',round(20*np.log10(peak),1),'dB')
        for r,y,rate in all:
            y=y*gain;top=abs(y)>.7;y[top]=np.sign(y[top])*(.7+.25*np.tanh((abs(y[top])-.7)/.25))
            k=key(voice,r['text']);f=into/f'{k}.wav';sf.write(f,y,rate,subtype='PCM_24');out[k]={'key':k,**{q:r[q] for q in('voice','group','text')},'seconds':len(y)/rate,'wrong':0,'file':f}
        lost=[r for r in rows.values() if r['voice']==voice and key(voice,r['text']) not in out]
        if lost:print(voice,len(lost),'rows without a file, first the ones that are heard most:',', '.join(r['file'] for r in sorted(lost,key=lambda r:-r['n'])[:12]))
    return out

def main():
    a=argparse.ArgumentParser();a.add_argument('out',type=Path);a.add_argument('sets',nargs='*',type=Path);a.add_argument('--studio',type=Path);a.add_argument('--script');a.add_argument('--mixed',action='store_true');o=a.parse_args()
    out=o.out;books={};left=0
    for folder in o.sets:
        for b in sorted(folder.glob('book-*.jsonl')):
            for l in open(b,encoding='utf8'):
                q=json.loads(l);q['file']=folder/(q['key']+'.wav')
                if q['wrong']>WRONG or not q['file'].exists():left+=1;books.pop(q['key'],None)
                else:books[q['key']]=q
    with tempfile.TemporaryDirectory() as own:
        if o.studio:
            new=studio(o.studio,o.script,Path(own));real={q['voice'] for q in new.values()}
            if not o.mixed:books={k:q for k,q in books.items() if q['voice'] not in real}
            books.update(new)
        of={g:n for n,gs in PACKS.items() for g in gs};kinds={}
        for k in sorted(books):kinds.setdefault(books[k]['voice'] if books[k]['voice'] in('ring','trainer') else of.get(books[k]['group'],'talk'),[]).append(books[k])
        names=[n for n in (*PACKS,'talk','ring','trainer') if n in kinds];out.mkdir(parents=True,exist_ok=True)
        for f in out.glob('*.bin'):f.unlink()
        rows=[]
        with ThreadPoolExecutor(3) as many:
            for n,name in enumerate(names):
                at=0
                with open(out/f'{name}.bin','wb') as pack:
                    for q,b in zip(kinds[name],many.map(opus,[q['file'] for q in kinds[name]])):
                        pack.write(b);rows.append([q['key'],n,at,len(b),round(q['seconds']*100)]);at+=len(b)
                print(name,len(kinds[name]),'recordings',round(at/1e6,2),'MB')
    (out/'index.json').write_text(json.dumps({'packs':[f'{n}.bin' for n in names],'list':rows},separators=(',',':'))+'\n')
    print(len(rows),'in all,',left,'left out,',round(sum(q['seconds'] for q in books.values())/60,1),'minutes')
if __name__=='__main__':main()
