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
# next fence in his neck, she has ridden it already, and the man at the loudspeakers
# waits for his own echo.
STILL={'caller':(.36,.12),'expert':(.52,.2),'ring':(.6,.26),'trainer':(.42,.14)}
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

LOUD={'rail':1.5,'stop':1.2,'rub':.6,'end':.8,'board':-.5}
SHORT,ROW,FAST=20,{'expert':35,'trainer':35},{'caller':4.6,'expert':4.,'ring':3.4,'trainer':4.4}
class Booth:
    def __init__(self,model):
        import torch;torch.set_num_threads(2)
        from speak import Speaker
        self.words=Words();self.mic=Speaker(model)
    def say(self,cast,voice,group,text,id='',**more):
        colour,temper,extra=CASTS[cast][voice];m={**manner(voice,group,id,text)}
        m['rate']*=extra.get('rate',1);m['lift']+=extra.get('lift',0);m['span']*=extra.get('span',1);m['rate']*=more.pop('slower',1);m.update(more)
        sounds=self.words.sound(text)[0]
        # Two words alone are what this model does worst. The style of a somewhat
        # longer sentence helps her (3.4 for 2.9 of 5 in a predicted opinion score), and not him.
        if len(sounds)<SHORT and voice in ROW:m.setdefault('row',ROW[voice])
        for _ in range(2):
            x,marks=self.mic.say(sounds,colour,temper,**m);spoken=[q for q in marks[1:-1] if q[0] not in ' ,.;:!?—…']
            # Nobody calls faster than this and is understood in the back row.
            pace=len(plain(text).split())/((spoken[-1][2]-spoken[0][1])/24000)
            if pace<=FAST[voice]*1.02:break
            m['rate']*=FAST[voice]/pace
        # What the model breathes out more than a quarter of a second after the last sound is not speech.
        end=min(len(x),spoken[-1][2]+6000);x=x[:end].copy();n=1200;x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
        x=breathe(x,marks,STILL[voice],m['gap'])
        return box.treat(x,low=extra.get('low',85.),lufs=-20.+LOUD.get(group,0)),marks
    def piece(self,cast,voice,group,say,id='',**more):
        """A phrase, a name or a number, cut out of a sentence. Alone it would be
        said like a word in a list. `say` is what stands before it, the piece, and
        what follows. The cut lies where it is quietest between the two words."""
        text=''.join(say) if say[2] else say[0]+say[1];before,mine=(len(self.words.sound(t)[0].split()) if t.strip() else 0 for t in say[:2])
        colour,temper,extra=CASTS[cast][voice];m={**manner(voice,group,id,text)}
        m['rate']*=extra.get('rate',1)*more.pop('slower',1);m['lift']+=extra.get('lift',0);m['span']*=extra.get('span',1);m.update(more)
        x,marks=self.mic.say(self.words.sound(text)[0],colour,temper,**m)
        # The words of the sentence, each from its first sound to its last.
        words=[];new=True
        for c,a,b in marks[1:-1]:
            if c in ' ,.;:!?—…':new=True
            elif new:words.append([a,b]);new=False
            else:words[-1][1]=b
        rest=len(words)-before-mine
        if rest<0 or bool(say[2].strip(' ,.'))!=bool(rest):raise ValueError(f'{len(words)} words, not {before}+{mine}: {text}')
        e=np.sqrt(np.convolve(x**2,np.ones(120)/120,'same'))
        def edge(i):
            a,b=words[i-1][1]-360,words[i][0]+360;return a+int(np.argmin(e[a:max(a+1,b)]))
        a=edge(before) if before else 0;b=edge(before+mine) if rest else None
        y,(i,j)=box.treat(x[:words[-1][1]+6000],low=extra.get('low',85.),lufs=-20.,cut=(a/24000,(b or 0)/24000));self.whole=y;y=y[i if before else 0:j if rest else len(y)].copy()
        # Quiet of the same length as at the ends of a whole sentence.
        n=int(.006*box.RATE);still=np.zeros(int(.05*box.RATE))
        if before:y[:n]*=np.linspace(0,1,n);y=np.concatenate([still,y])
        if rest:y[-n:]*=np.linspace(1,0,n);y=np.concatenate([y,still])
        return y,text
# What sounds the same is the same, and the recogniser's spelling of a name that
# stands in lexicon.txt says nothing about how it was spoken.
# One word or two is a matter of spelling, and he takes an English vowel for another word.
APART={'ahead':'a head','percent':'per cent','shouldering':'shoulder in','they[’\']re':'there','hellowinds':'heller wins','astride':'a stride','halfway':'half way','downhill':'down hill','rollback':'roll back','shortline':'short line','hindfoot':'hind foot','everyone':'every one','offence':'a fence','onto':'on to','steer[ -]up':'stirrup','backups':'back up','rock is':'rockies','mezz?o jaya':'mesogeia','house is':'houses'}
ALIKE={'pot':'part','clea':'clear','lost':'last','winds':'wins','around':'round','rain':'rein','were':'we are','whys':'why is','too':'two','to':'two','for':'four','fore':'four','st':'saint','ok':'okay','metre':'meter','metres':'meters','centre':'center','colour':'color','its':'it is','thats':'that is','im':'i am','id':'i would','hes':'he is','shes':'she is','uprights':'upright is','theyre':'they are','grey':'gray','their':'there','whos':'who is','whats':'what is','lets':'let us','weve':'we have','ive':'i have','youre':'you are','won':'one','cantor':'canter','ate':'eight','right':'right'}
def norm(s):
    s=re.sub(r'(?<=\d)([abc])\b',lambda m:m[1].upper(),re.sub(r'(?<=\d),(?=\d{3})','',s.replace('1212','1 2 1 2').replace('%',' per cent')))
    for joined,apart in APART.items():s=re.sub(rf'\b{joined}\b',apart,s,flags=re.I)
    w=re.sub(r"[^a-z ]",'',re.sub(r'[éèê]','e',plain(s).lower()).replace('-',' ')).split();return ' '.join(ALIKE.get(q,q) for q in w).split()
def wrong(text,heard,names=()):
    """Words put in, left out or changed, and the number of words without names."""
    from difflib import SequenceMatcher
    a,b=norm(text),norm(heard);skip={w for n in names for w in norm(n)}
    # A name takes the place of whatever was written where it stood.
    for i,x in enumerate(a):
        if x in skip and x not in b:
            k=max(range(max(0,i-2),min(len(b),i+3)),key=lambda j:SequenceMatcher(None,x,b[j]).ratio(),default=None)
            if k is not None and SequenceMatcher(None,x,b[k]).ratio()>.55:b[k]=x
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1):p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1],len(a)
RETAKES=[{'slower':.92},{'slower':.92,'row':40},{'slower':.86,'span':1.,'end':0.},{'slower':1.,'row':80}]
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
        key=hashlib.sha1(json.dumps([l,STILL,LOUD.get(l['group']),*([ROW.get(l['voice'])] if len(l['text'])<20 else []),CASTS[o.cast][l['voice']],manner(l['voice'],l['group'],l['id'],l['text'])],sort_keys=True).encode()).hexdigest()[:8]
        name=l['id'].replace('/','-')+'-'+key;q=was.get(name)
        if not(q and next(out.glob(name+'.*'),None)):
            x,_=booth.say(o.cast,l['voice'],l['group'],l['text'],l['id']);heard=ear(x) if ear else '';miss,n=wrong(l['text'],heard,booth.words.names) if ear else (0,0)
            # Said again a little otherwise when a word was not understood, and the best one stays.
            for more in RETAKES if miss else ():
                y,_=booth.say(o.cast,l['voice'],l['group'],l['text'],l['id'],**more);h=ear(y);e,_=wrong(l['text'],h,booth.words.names)
                if e<miss:x,heard,miss=y,h,e
                if not miss:break
            f=out/(name+'.wav');sf.write(f,x,box.RATE,subtype='PCM_16')
            q={'file':name,**l,'seconds':round(len(x)/box.RATE,3),'lufs':round(box.loudness(x),1),'peak':round(box.peak(x),1)}
            if ear:q.update(heard=heard,wrong=miss,words=n)
            if o.opus:subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c:a','libopus','-b:a',f'{o.opus}k','-application','voip',f.with_suffix('.opus')],check=True);f.unlink()
        if q.get('wrong'):bad.append(q)
        done.append(q);book.write_text(json.dumps(done,ensure_ascii=False,indent=1))
    s=sum(q['seconds'] for q in done);size=sum(next(out.glob(q['file']+'.*')).stat().st_size for q in done)
    print(len(done),'lines',round(s/60,1),'minutes',round(size/1e6,2),'MB',round(time.time()-t),'s of work')
    for q in bad:print(q['wrong'],'of',q['words'],q['text'],'|',q['heard'])
