"""Several casts one after the other in one file, with a list of what is heard when.
  /tmp/voice-venv/bin/python tools/voice/sheet.py OUT.wav LINES_DIR [LINES_DIR ...]"""
import json,sys
from pathlib import Path
import numpy as np
import soundfile as sf
out,*dirs=sys.argv[1:];R=48000;x=[np.zeros(int(.3*R))];at=.3;text=[]
for n,d in enumerate(dirs):
    if n:x.append(np.zeros(int(1.6*R)));at+=1.6
    text.append(f'\nCast {n+1}, from {int(at//60)}:{at%60:04.1f}')
    for i,q in enumerate(json.loads((Path(d)/'lines.json').read_text())):
        gap=0 if not i else .7;x.append(np.zeros(int(gap*R)));at+=gap;y,_=sf.read(Path(d)/(q['file']+'.wav'));x.append(y)
        text.append(f"  {int(at//60)}:{at%60:04.1f}  {'Fergal' if q['voice']=='caller' else 'Isolde'}  {q['text']}");at+=len(y)/R
x=np.concatenate([*x,np.zeros(R//3)]);sf.write(out,x,R,subtype='PCM_16');print('\n'.join(text).strip());print(f'\nLength {len(x)/R:.1f} s')
