"""The workbooks for the studio: one for each voice, made of the script.

  npx --no-install tsx tools/voice/script.ts SCRIPT.json 3
  python3 tools/voice/book.py SCRIPT.json FOLDER

The name of a file in the book is the name under which tools/voice/pack.py looks for
the recording, so nothing in the game has to be changed when the files come back.
"""
import json,math,re,sys
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment,Border,Font,PatternFill,Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
sys.dont_write_bytecode=True
from respell import respell

WHO={
 'caller':('Fergal Dunmore','The caller. He sees it and says it.',[
  'A man in his fifties, Irish, warm and quick. He has called this sport for thirty years and still leans forward at a double.',
  'He talks to one person on a sofa, not to a stadium. He never sells the sport and he never pities a rider.',
  'Names are the most important thing he says. Clear, warm, no hurry.']),
 'expert':('Isolde Farrant','The expert. She has ridden it herself.',[
  'A woman of about sixty, English, dry, exact. She rode at this level and says why something happened, in one plain detail.',
  'She is slower than Fergal and leaves gaps. Praise from her is two words, and they count.',
  'What is funny is funny because she does not notice. Never play a joke.']),
 'ring':('Ring announcer','The voice of the loudspeakers on the ground.',[
  'A man or a woman, neutral English, any age. Not a commentator: somebody who reads out what everybody in the ground has to know.',
  'Slow, even and complete, because the words have to reach the last row. A stop before every name.',
  'The echo and the sound of the loudspeakers are added in the game. Please record without any of it.']),
 'trainer':('Hanneke Boswinkel','The trainer. She teaches you to ride.',[
  'A woman in her sixties, Dutch, at home in English. A light accent is welcome, a comic one is not.',
  'She stands at the rail and calls across a ring, so she speaks up without shouting. Everything is about the next thing to do.',
  'She praises little and means it. She is never cross, and never sweet either.'])}
INK,PAPER,RED,EDIT='111315','F3F1EC','C8102E','FFF7C2'
line=Side(style='thin',color='D5D2CB');box=Border(bottom=line)
def font(size=10,bold=False,color=INK):return Font(name='Arial',size=size,bold=bold,color=color)
def share(rows):
    """A is what makes up six tenths of all that is heard, B the next three, C the rest."""
    all=sum(r['n'] for r in rows) or 1;t=0
    for r in sorted(rows,key=lambda r:-r['n']):r['first']='A' if t<.6*all else 'B' if t<.9*all and r['n'] else 'C';t+=r['n']
# Every rival is as likely as the next one, so the kind of a name decides, not the dice of
# the count. The names with which the game begins are heard in every round.
FIRST={'first name':'A','town':'A','venue':'A','kind of fence':'A','fence in the country':'B','family name':'B','country':'B','class':'B','horse':'C'}
RING={**FIRST,'country':'A','class':'A','first name':'B','town':'B'}
def sounds():
    out={}
    for l in Path(__file__).with_name('lexicon.txt').read_text('utf8').splitlines():
        if l and l[0]!='#':n,s=l.split(' ',1);out[n.replace('_',' ')]=respell(s)
    return out
def table(book,title,heads,rows,tall):
    """`heads`: name, width, and l, c or n. The last two columns are for the studio."""
    s=book.create_sheet(title);s.append([h[0] for h in heads])
    for i,(_,w,_) in enumerate(heads,1):
        c=s.cell(1,i);c.font=font(10,True,'FFFFFF');c.fill=PatternFill('solid',fgColor=INK);c.alignment=Alignment(wrap_text=True,vertical='center');s.column_dimensions[get_column_letter(i)].width=w
    s.row_dimensions[1].height=32
    for n,r in enumerate(rows,2):
        s.append(r);high=1
        for i,(name,w,kind) in enumerate(heads,1):
            c=s.cell(n,i);c.font=font(12 if name in tall else 10,name in tall[:1]);c.border=box;c.alignment=Alignment(wrap_text=True,vertical='top',horizontal={'l':'left','c':'center','n':'right'}[kind])
            if kind=='n':c.number_format='0.0'
            if i>len(heads)-2:c.fill=PatternFill('solid',fgColor=EDIT)
            high=max(high,sum(max(1,math.ceil(len(t)*(1.22 if name in tall else 1.02)/w)) for t in str(r[i-1] or '').split('\n')))
        s.row_dimensions[n].height=6+15.5*high
    s.freeze_panes='A2';s.auto_filter.ref=f'A1:{get_column_letter(len(heads))}{len(rows)+1}'
    s.page_setup.orientation='landscape';s.page_setup.paperSize=9;s.page_setup.fitToWidth=1;s.page_setup.fitToHeight=0;s.sheet_properties.pageSetUpPr.fitToPage=True;s.print_title_rows='1:1';s.oddFooter.center.text='&A, page &P of &N'
    d=get_column_letter(len(heads)-1);v=DataValidation(type='list',formula1='"x"',allow_blank=True);s.add_data_validation(v);v.add(f'{d}2:{d}{len(rows)+1}')
    return s,d,len(rows)+1

def main():
    rows=json.load(open(sys.argv[1],encoding='utf8'))['rows'];out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True);said=sounds()
    for number,(voice,(name,role,notes)) in zip((1,2,3,5),WHO.items()):   # the sounds are book 4
        mine=[r for r in rows if r['voice']==voice];book=Workbook();me=book.active;me.title='Read me first';tabs=[]
        # From the quiet ones to the loud ones, as a voice wants it, and inside of that by occasion.
        lines=[r for r in mine if r['kind'] in('line','phrase')];share(lines);place={g:i for i,g in enumerate(dict.fromkeys(r['group'] for r in mine))}
        # What comes from one sentence is read once and then cut.
        reads={}
        for r in lines:reads.setdefault((r['group'],r['read'],r.get('after')),[]).append(r)
        reads=sorted(reads.values(),key=lambda q:(q[0]['energy'],place[q[0]['group']],min(r['first'] for r in q),q[0]['file']))
        long=lambda r,k=1.25:round(max(.7,k*r['room']),1)
        def used(q):return None if len(q)==1 and q[0]['text']==q[0]['read'] else '\n'.join((f'{i}) ' if len(q)>1 else '')+r['text'].replace('… ','').replace(' …','') for i,r in enumerate(q,1))
        heads=[('First',6,'c'),('Voice 1 to 5',7,'c'),('When it comes',25,'l'),('How',25,'l'),('Read this',50,'l'),('Cut it into',34,'l'),('Said after',24,'l'),('Seconds at most',9,'n'),('Files',7,'c'),('Name of each file',36,'l'),('Done',7,'c'),('Note',20,'l')]
        tabs.append(('Lines',lines,*table(book,'Lines',heads,[[min(r['first'] for r in q),q[0]['energy'],q[0]['when'],q[0]['how'],q[0]['read'],used(q),q[0].get('after'),round(sum(map(long,q)),1),len(q),'\n'.join((f'{i}) ' if len(q)>1 else '')+r['file'] for i,r in enumerate(q,1)),None,None] for q in reads],('Read this','Cut it into'))))
        for title,kind in (('Numbers','number'),('Names','name')):
            pairs={}
            for r in mine:
                if r['kind']==kind:pairs.setdefault((r['group'],r['text'][:-1]),{})[r['text'][-1]]=r
            if not pairs:continue
            every=[r for p in pairs.values() for r in p.values()];list_=[];mean={g:sum(r['n'] for r in every if r['group']==g)/sum(r['group']==g for r in every) for g in {r['group'] for r in every}}
            # A time needs all of its numbers, so they count by their kind as well.
            for r in every:r['first']='A' if voice!='ring' and r['n']>=20 else (RING if voice=='ring' else FIRST)[r['group']] if kind=='name' else 'A' if mean[r['group']]>=2 else 'B' if mean[r['group']]>=.3 else 'C'
            for (group,text),p in pairs.items():
                up,down=p.get(','),p.get('.');words=[said[w] for w in re.findall(r"[^\W\d_][\w'’-]*",text) if w in said] if kind=='name' else []
                sound=said.get(text) or (' '.join(said.get(w,w) for w in text.split()) if words and group not in('class',) else ', '.join(words) or None)
                list_.append([min(r['first'] for r in p.values()),group,sound,' '.join(filter(None,[up and text+',',down and text+'.'])),sum(long(r) for r in p.values()),up and up['file'],down and down['file'],None,None])
            if kind=='number':
                for q in list_:
                    q[2]=None
                    if q[1]=='hundredths':t=q[3].split()[0][1:3];say={'0':'oh'};q[2]='point '+' '.join(say.get(c) or 'one two three four five six seven eight nine'.split()[int(c)-1] for c in t)
            heads=[('First',6,'c'),('What it is',16,'l'),('Say it like this',26,'l'),('Read this: voice up, then voice down',46,'l'),('Seconds at most',9,'n'),('File with the voice up',32,'l'),('File with the voice down',32,'l'),('Done',7,'c'),('Note',20,'l')]
            tabs.append((title,[r for p in pairs.values() for r in p.values()],*table(book,title,heads,list_,('Read this: voice up, then voice down',))))
        me.sheet_view.showGridLines=False;me.column_dimensions['A'].width=3
        for c,w in zip('BCDEFG',(24,20,20,22,20,20)):me.column_dimensions[c].width=w
        at=2
        def put(text,size=11,bold=False,color=INK,gap=1,tall=None):
            nonlocal at
            me.cell(at,2,text).font=font(size,bold,color);me.merge_cells(start_row=at,start_column=2,end_row=at,end_column=7);me.cell(at,2).alignment=Alignment(wrap_text=True,vertical='top');me.row_dimensions[at].height=tall or max(size*1.45,15*math.ceil(len(text)/118));at+=gap
        put(name,22,True,tall=32);put(role,13,color=RED,gap=2,tall=20)
        for n in notes:put(n)
        at+=1;put('What there is to do',14,True,tall=22)
        for i,h in enumerate(['Sheet','Rows','Files','Minutes of speech','Rows done','Still to do']):
            c=me.cell(at,2+i,h);c.font=font(10,True,'FFFFFF');c.fill=PatternFill('solid',fgColor=INK);c.alignment=Alignment(horizontal='left' if not i else 'right')
        first=at+1
        for title,part,s,d,last in tabs:
            at+=1;secs=next(get_column_letter(c.column) for c in s[1] if c.value=='Seconds at most')
            files=f'SUM({title}!I2:I{last})' if title=='Lines' else f'COUNTA({title}!F2:G{last})'
            for i,v in enumerate([title,f'=COUNTA({title}!A2:A{last})','='+files,f'=SUM({title}!{secs}2:{secs}{last})/60/1.25',f'=COUNTA({title}!{d}2:{d}{last})',f'=C{at}-F{at}']):
                c=me.cell(at,2+i,v);c.font=font(11);c.border=box;c.alignment=Alignment(horizontal='left' if not i else 'right');c.number_format='#,##0'
        at+=1
        for i,k in enumerate(['All',*(f'=SUM({c}{first}:{c}{at-1})' for c in 'CDEFG')]):
            c=me.cell(at,2+i,k);c.font=font(11,True);c.alignment=Alignment(horizontal='left' if not i else 'right');c.number_format='#,##0'
        at+=2;put('How to work with it',14,True,tall=22)
        for t in ['Fill in the yellow columns only. An x under Done counts the row on this page. Everything else stays as it is, above all the names of the files.',
          'First: A comes first. A is what makes up six tenths of all that is heard, B the next three tenths, C the rest. If a day is too short, leave out C. The game says only what has been recorded, and nothing breaks.',
          'Voice: 1 is half a voice, said aside. 3 is the voice for a jump. 5 is the voice for a rail in the last line. The sheet runs from the quiet lines to the loud ones, to save the voice.',
          'Seconds at most: there is no more room between two jumps. Shorter is fine. If a line does not fit, tell us and we shorten the line.',
          *(['Said after: the other one has just said this. Answer it.'] if any(r.get('after') for r in lines) else []),
          'Cut it into: read the whole sentence, so that the melody is right. Then deliver only the parts in this column, each number as its own file. The words that are missing there are an example and go away. Cut close to them, without a breath.',
          'Numbers and names: read each of them twice in one breath. First with the voice up, as if more is coming, then with the voice down, as at the end of a sentence. These are two files.',
          *(['Example: the row for Heller reads “Heller, Heller.” The first becomes '+WHOFILE[voice]+'_name_heller_up.wav, the second '+WHOFILE[voice]+'_name_heller_down.wav.'] if any(t[0]=='Names' for t in tabs) else []),
          *(['Say it like this: capitals are the strong part of the name. True to the language it comes from, with English sounds, the way a well-travelled commentator says it.'] if any(t[0]=='Names' for t in tabs) else []),
          'The word at the start or the end of a file must be complete, because the game puts sentences together: This is, Thalia, twelve, years old.']:put(t)
        at+=1;put('The files',14,True,tall=22)
        for t in ['WAV, 48 kHz, 24 bit, one channel. The name of the file is in the sheet, without the number in front of it. A second version of the same line gets _take2 at the end, and the game takes the one without.',
          'Dry: no reverb, no compressor, no noise gate, no cleaning. The same microphone, distance and level on every day. Loud lines are louder than quiet ones, please leave that as it is.',
          'Peaks around -12 dB for voice 2, never above -3 dB for voice 5. Between a tenth and half a second of quiet before and after. The game cuts the rest and sets the loudness.',
          'All riders, horses and classes are invented. Please do not imitate a real commentator.']:put(t)
        me.page_setup.orientation='landscape';me.page_setup.paperSize=9;me.page_setup.fitToWidth=1;me.page_setup.fitToHeight=0;me.sheet_properties.pageSetUpPr.fitToPage=True
        f=out/f'{number} {name}.xlsx';book.save(f);print(f.name,{t[0]:len(t[1]) for t in tabs})
WHOFILE={'caller':'fergal','expert':'isolde','ring':'announcer','trainer':'hanneke'}
if __name__=='__main__':main()
