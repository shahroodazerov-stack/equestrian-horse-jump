"""Speaks lines and writes one file each. docs/voices.md has the whole recipe.

  /tmp/voice-venv/bin/python tools/voice/build.py LINES.jsonl OUT --cast 1 [--opus 40] [--check]

LINES.jsonl comes from corpus.ts: voice, group, text and id of a sentence. OUT
gets <id>.wav (or .opus) and lines.json with length, loudness and peak. A line
that was already spoken with the same words, cast and manner is left alone.
--check lets a recogniser write down what it hears and prints what differs.
"""
import argparse,hashlib,json,re,subprocess,sys,time
from pathlib import Path
import numpy as np
import soundfile as sf
sys.path.insert(0,str(Path(__file__).parent));sys.dont_write_bytecode=True
import box
from manner import manner,CASTS
from words import Words,plain

# Seconds of quiet that a full stop and a comma are worth. The caller has the
# next fence in his neck, she has ridden it already.
STILL={'caller':(.36,.12),'expert':(.52,.2)}
def breathe(x,marks,still,gap):
    """Makes the pauses inside a line as long as they should be. The silence goes
    in where the pause is quietest, so nothing is stretched and nothing clicks."""
    e=np.sqrt(np.convolve(x**2,np.ones(240)/240,'same'));floor=e.max()*10**(-38/20);last=[q for q in marks[1:-1] if q[0] not in ' ,.;:!?—…'][-1][1];out=[];at=0
    for c,a,b in marks[1:-1]:
        if c not in ',.;:!?' or a>last:continue
        a,b=max(0,a-1200),min(len(x),b+2400);k=a+int(np.argmin(e[a:b]));i=j=k
        while i>0 and e[i]<floor:i-=1
        while j<len(x)-1 and e[j]<floor:j+=1
        more=int(max(0,still[c in ',;:']*gap*24000-(j-i)))
        if more and e[k]<floor:out+=[x[at:k],np.zeros(more)];at=k
    return np.concatenate([*out,x[at:]])

class Booth:
    def __init__(self,model):
        import torch;torch.set_num_threads(2)
        from speak import Speaker
        self.words=Words();self.mic=Speaker(model)
    def say(self,cast,voice,group,text,id='',**more):
        colour,temper,extra=CASTS[cast][voice];m={**manner(voice,group,id,text)}
        m['rate']*=extra.get('rate',1);m['lift']+=extra.get('lift',0);m['span']*=extra.get('span',1);m.update(more)
        x,marks=self.mic.say(self.words.sound(text)[0],colour,temper,**m)
        spoken=[q for q in marks[1:-1] if q[0] not in ' ,.;:!?—…']
        # What the model breathes out more than a quarter of a second after the last sound is not speech.
        end=min(len(x),spoken[-1][2]+6000);x=x[:end].copy();n=1200;x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
        x=breathe(x,marks,STILL[voice],m['gap'])
        return box.treat(x,low=extra.get('low',85.),lufs=-20.+{'rail':.6,'end':.4,'board':-.4}.get(group,0)),marks
norm=lambda s:re.sub(r"[^a-z' ]",'',plain(s).lower().replace('-',' ').replace("'",'')).split()
def wrong(text,heard):
    """Words put in, left out or changed, over the number of words."""
    a,b=norm(text),norm(heard);d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1):p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1],len(a)
class Ear:
    def __init__(self,folder):
        from faster_whisper import WhisperModel
        self.m=WhisperModel(str(folder),device='cpu',compute_type='int8',cpu_threads=2)
    def __call__(self,x):
        from scipy.signal import resample_poly
        y=resample_poly(np.pad(x,box.RATE//3),1,3).astype(np.float32)
        return ' '.join(s.text.strip() for s in self.m.transcribe(y,language='en',beam_size=5,condition_on_previous_text=False)[0])

if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('lines');a.add_argument('out');a.add_argument('--cast',default='1');a.add_argument('--model',default='/tmp/voice-dl/kokoro');a.add_argument('--ear',default='/tmp/voice-dl/whisper');a.add_argument('--opus',type=int);a.add_argument('--check',action='store_true');o=a.parse_args()
    out=Path(o.out);out.mkdir(parents=True,exist_ok=True);book=out/'lines.json';was={q['file']:q for q in json.loads(book.read_text())} if book.exists() else {}
    booth=Booth(o.model);ear=Ear(o.ear) if o.check else None;done=[];bad=[];t=time.time()
    for l in map(json.loads,open(o.lines,encoding='utf8')):
        key=hashlib.sha1(json.dumps([l,STILL,CASTS[o.cast][l['voice']],manner(l['voice'],l['group'],l['id'],l['text'])],sort_keys=True).encode()).hexdigest()[:8]
        name=l['id'].replace('/','-')+'-'+key;q=was.get(name)
        if not(q and next(out.glob(name+'.*'),None)):
            x,_=booth.say(o.cast,l['voice'],l['group'],l['text'],l['id']);f=out/(name+'.wav');sf.write(f,x,box.RATE,subtype='PCM_16')
            q={'file':name,**l,'seconds':round(len(x)/box.RATE,3),'lufs':round(box.loudness(x),1),'peak':round(box.peak(x),1)}
            if ear:q['heard']=ear(x);q['wrong'],q['words']=wrong(l['text'],q['heard'])
            if o.opus:subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c:a','libopus','-b:a',f'{o.opus}k','-application','voip',f.with_suffix('.opus')],check=True);f.unlink()
        if q.get('wrong'):bad.append(q)
        done.append(q);book.write_text(json.dumps(done,ensure_ascii=False,indent=1))
    s=sum(q['seconds'] for q in done);size=sum(next(out.glob(q['file']+'.*')).stat().st_size for q in done)
    print(len(done),'lines',round(s/60,1),'minutes',round(size/1e6,2),'MB',round(time.time()-t),'s of work')
    for q in bad:print(q['wrong'],'of',q['words'],q['text'],'|',q['heard'])
