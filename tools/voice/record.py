"""Speaks every line of a list with the chosen cast, for hours if need be.

  /tmp/voice-venv/bin/python tools/voice/record.py SCRIPT.json OUT [--part 0/2] [--upto N]

SCRIPT.json comes from script.ts. OUT gets one wav for each sentence, named by what
is said and by whom, and book-<part>.jsonl with what was heard. A sentence that is
there is not said again, so the work can be stopped and taken up at any time. Every
one goes through the recogniser of build.py, and what it did not understand is
said again up to four times. Names and numbers only have to be as long as they should be.
"""
import argparse,json,time,sys
from pathlib import Path
import soundfile as sf
sys.path.insert(0,str(Path(__file__).parent));sys.dont_write_bytecode=True
import box
from build import Booth,Ear,RETAKES,wrong
from keys import key

a=argparse.ArgumentParser();a.add_argument('lines');a.add_argument('out');a.add_argument('--cast',default='1');a.add_argument('--part',default='0/1');a.add_argument('--upto',type=int,default=10**9);a.add_argument('--model',default='/tmp/voice-dl/kokoro');a.add_argument('--ear',default='/tmp/voice-dl/whisper');o=a.parse_args()
out=Path(o.out);out.mkdir(parents=True,exist_ok=True);mine,of=map(int,o.part.split('/'));booth=Booth(o.model);ear=Ear(o.ear);t=time.time();n=0;long=0.
rows=json.load(open(o.lines,encoding='utf8'))['rows']
# What is heard most comes first, and the short lists take little time.
list_=sorted(rows,key=lambda l:(l['kind']!='number',-l['n']))[:o.upto]
with open(out/f'book-{mine}.jsonl','a',encoding='utf8') as book:
    for i,l in enumerate(list_):
        f=out/(key(l['voice'],l['text'])+'.wav')
        if i%of!=mine or f.exists():continue
        try:
            say=l.get('say')
            def speak(**more):
                if say:return booth.piece(o.cast,l['voice'],l['group'],say,l['file'],**more)
                return booth.say(o.cast,l['voice'],l['group'],l['text'],l['file'],**more)[0],l['text']
            x,text=speak()
            if l['kind'] in ('name','number'):heard,miss,words='',0,1
            else:
                heard=ear(x if not say else booth.whole);miss,words=wrong(text,heard,booth.words.names)
                for more in RETAKES if miss else ():
                    y,_=speak(**more);h=ear(y if not say else booth.whole);e,_=wrong(text,h,booth.words.names)
                    if e<miss:x,heard,miss=y,h,e
                    if not miss:break
        except Exception as e:print('left out:',l['text'],e,flush=True);continue
        tmp=f.with_suffix('.part');sf.write(tmp,x,box.RATE,subtype='PCM_16',format='WAV');tmp.rename(f);n+=1;long+=len(x)/box.RATE
        book.write(json.dumps({'key':f.stem,**{k:l[k] for k in ('voice','group','file','kind','text')},'seconds':round(len(x)/box.RATE,3),'heard':heard,'wrong':miss,'words':words},ensure_ascii=False)+'\n');book.flush()
        if n%25==0:print(i,'of',len(list_),n,'spoken',round(long/60,1),'min in',round((time.time()-t)/60,1),flush=True)
print('done',n,round(long/60,1))
