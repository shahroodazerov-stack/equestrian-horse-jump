"""From a line as it stands in the caption to the sounds of the model.

First the numbers become words as a commentator says them, then names come from
lexicon.txt and the rest from the dictionary of misaki. Nothing is guessed: a
word that neither knows stops the work, so that nobody mumbles a name.
"""
import re
from pathlib import Path

small='nought one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
tens='  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
order={'one':'first','two':'second','three':'third','five':'fifth','eight':'eighth','nine':'ninth','twelve':'twelfth'}
def number(n):
    if n<20:return small[n]
    if n<100:return tens[n//10]+('-'+small[n%10] if n%10 else '')
    if n<1000:return small[n//100]+' hundred'+(' and '+number(n%100) if n%100 else '')
    return number(n//1000)+' thousand'+(' '+number(n%1000) if n%1000 else '')
def nth(n):
    w=number(n);head,_,last=w.rpartition('-')
    last=order.get(last,last[:-1]+'ieth' if last.endswith('y') else last+'th')
    return head+'-'+last if head else last
def speech(text):
    """1.50 m is one metre fifty, 71.4 seventy-one point four, 8A eight A."""
    t=text.replace('’',"'")
    t=re.sub(r'(\d+)\.(\d\d) m\b',lambda m:small[int(m[1])]+(' metre' if m[1]=='1' else ' metres')+(' '+number(int(m[2])) if int(m[2]) else ''),t)
    # Hundredths one by one, as the board shows them: point four two, point oh five.
    t=re.sub(r'(\d+)\.(\d+)',lambda m:number(int(m[1]))+' point '+' '.join('oh' if d=='0' else small[int(d)] for d in m[2]),t)
    t=re.sub(r"\b([Tt])h(at|ere)'ll\b",lambda m:f"[{m[0]}](/{'ðˈatəl' if m[2]=='at' else 'ðˈɛəɹəl'}/)",t)
    t=re.sub(r'(?<!\d)\.(\d+)',lambda m:' point '+' '.join('oh' if d=='0' else small[int(d)] for d in m[1]),t)
    t=re.sub(r'(\d+)(?:st|nd|rd|th)\b',lambda m:nth(int(m[1])),t)
    t=re.sub(r'(\d+)([ABC])\b',lambda m:number(int(m[1]))+' '+'[{0}](/{1}/)'.format(m[2],{'A':'ˈA','B':'bˈiː','C':'sˈiː'}[m[2]]),t)
    # The dictionary says in-too the lead, word by word. People say intuh.
    t=re.sub(r'\b([Ii]nto)(?= [^aeiouAEIOU\W])',r'[\1](/ˈɪntə/)',t)
    return re.sub(r'\d+',lambda m:number(int(m[0])),t)
def plain(text):
    """The same as bare words, to lay beside what a recogniser understood."""
    return re.sub(r'\[([^\]]+)\]\(/[^)]*/\)',r'\1',speech(text))

class Words:
    def __init__(self):
        from misaki.en import G2P
        self.g=G2P(british=True);self.us=None
        self.names=dict((l.split(' ',1)[0].replace('_',' '),l.split(' ',1)[1]) for l in Path(__file__).with_name('lexicon.txt').read_text('utf8').splitlines() if l and l[0]!='#')
        self.find=re.compile(r"(?<![\w/\[-])("+'|'.join(sorted(map(re.escape,self.names),key=len,reverse=True))+r")('s)?(?![\w\]])")
    def _name(self,m):
        p=self.names[m[1]]
        if m[2]:p+='ɪz' if p[-1] in 'szʃʒʧʤ' else 's' if p[-1] in 'ptkfθ' else 'z'
        return f'[{m[0]}](/{p}/)'
    def sound(self,text):
        p,tokens=self.g(self.find.sub(self._name,speech(text)))
        lost=[t.text for t in tokens if t.phonemes is None or '❓' in t.phonemes]
        if lost:raise ValueError(f'No sound for {lost} in: {text}')
        return p,tokens

if __name__=='__main__':
    import json,sys
    w=Words();lost={}
    for f in sys.argv[1:]:
        if f.endswith('.jsonl'):list_=[json.loads(l)['text'] for l in open(f,encoding='utf8')]
        else:list_=[f'It was {n} again.' for k in json.load(open(f,encoding='utf8')).values() for n in k]
        for t in list_:
            try:w.sound(t)
            except ValueError as e:lost[str(e).split(' in: ')[0]]=t
        print(f,len(list_),'lines')
    print(len(lost),'without a sound',lost)
    for t in ['Clear, 13 left. 68.42, and 1.60 m at 14A.','121 seconds is the time allowed.','She was 31st, 4.05 behind Kooiman’s mare.','Aoife Quill and Copper Kite in Aachen.','Theo Berger, Vesuvio, 0.5 seconds.']:print(plain(t),'\n   ',w.sound(t)[0])
