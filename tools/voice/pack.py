"""Packs the recorded sentences for the game: a few files of Opus and a list.

  python3 tools/voice/pack.py public/sound/voice SET [SET ...]

A SET is a folder of record.py. What was not understood by the recogniser stays
out, so it is a caption or is not said. The first pack holds what cannot wait: a
rail, a refusal, a rub. web/show/voice/shelf.ts reads the list.
"""
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PACKS={'calls':['rail','rub','stop','recap','fall','unseated','look','spook','runout','stumble','slip','stirrup','found','buck','empty','foot','wet','out'],
       'round':['next','jump','neat','run','turn','line','long','deep','later','back'],'result':['end','sum','why','board','time']}
WRONG=1  # so many words may differ in what was heard
def opus(f):
    o=f.with_suffix('.opus')
    if not o.exists() or o.stat().st_mtime<f.stat().st_mtime:
        subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c:a','libopus','-b:a','30k','-vbr','on','-application','voip','-map_metadata','-1',o],check=True)
    return o.read_bytes()
def main():
    out=Path(sys.argv[1]);books={};left=0
    for folder in map(Path,sys.argv[2:]):
        for b in sorted(folder.glob('book-*.jsonl')):
            for l in open(b,encoding='utf8'):
                q=json.loads(l);q['file']=folder/(q['key']+'.wav')
                if q['wrong']>WRONG or not q['file'].exists():left+=1;books.pop(q['key'],None)
                else:books[q['key']]=q
    of={g:n for n,gs in PACKS.items() for g in gs};kinds={}
    for k in sorted(books):kinds.setdefault(of.get(books[k]['group'],'talk'),[]).append(books[k])
    names=[n for n in (*PACKS,'talk') if n in kinds];out.mkdir(parents=True,exist_ok=True)
    for f in out.glob('*.bin'):f.unlink()
    rows=[]
    with ThreadPoolExecutor(3) as many:
        for n,name in enumerate(names):
            at=0
            with open(out/f'{name}.bin','wb') as pack:
                for q,b in zip(kinds[name],many.map(opus,[q['file'] for q in kinds[name]])):
                    pack.write(b);rows.append([q['key'],n,at,len(b),round(q['seconds']*100)]);at+=len(b)
            print(name,len(kinds[name]),'sentences',round(at/1e6,2),'MB')
    (out/'index.json').write_text(json.dumps({'packs':[f'{n}.bin' for n in names],'list':rows},separators=(',',':'))+'\n')
    print(len(rows),'in all,',left,'left out,',round(sum(q['seconds'] for q in books.values())/60,1),'minutes')
main()
