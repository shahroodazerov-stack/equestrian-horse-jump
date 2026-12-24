"""The sounds of lexicon.txt as a reader without phonetics takes them: HEL-uh, van-duh-VEE-lee."""
import re
VOWEL={'iː':'ee','uː':'oo','ɑː':'ah','ɔː':'aw','ɜː':'ur','ɛə':'air','ɪə':'eer','ʊə':'oor','A':'ay','I':'eye','Q':'oh','W':'ow','Y':'oy','ɪ':'i','ʊ':'uu','ɛ':'e','æ':'a','a':'a','ɒ':'o','ʌ':'u','ə':'uh','ɐ':'uh','i':'ee','u':'oo','ɑ':'ah','ɔ':'aw','ɜ':'ur','ᵊ':'uh','O':'oh'}
OTHER={'ʤ':'j','ʧ':'ch','θ':'th','ð':'dh','ʃ':'sh','ʒ':'zh','ŋ':'ng','ɹ':'r','j':'y','ɡ':'g','x':'kh','ɾ':'d','ʔ':''}
START={'bl','br','dr','fl','fr','gl','gr','kl','kr','kw','pl','pr','sk','sl','sm','sn','sp','st','sw','tr','tw','thr','shr','by','dy','fy','hy','ky','my','ny','py','ty','vy'}
def respell(sounds):
    out=[]
    for word in sounds.replace('.','').split():
        parts=[];strong=False
        for t in re.findall('|'.join(sorted(VOWEL,key=len,reverse=True))+'|.',word):
            if t in 'ˈˌ':strong=t=='ˈ'
            elif t in VOWEL:parts.append(['v',VOWEL[t],strong]);strong=False
            elif t!='ː':parts.append(['c',OTHER.get(t,t),False])
        # Between two vowels the last sound belongs to the next syllable, or two that can begin one.
        syllables=[];now='';loud=False;held=[]
        for kind,s,strong in parts:
            if kind=='c':held.append(s);continue
            if not syllables and not now:now=''.join(held)+s
            else:
                k=2 if len(held)>1 and ''.join(held[-2:]) in START else min(1,len(held))
                syllables.append((now+''.join(held[:len(held)-k]),loud));now=''.join(held[len(held)-k:])+s
            held=[];loud=strong
        syllables.append((now+''.join(held),loud));out.append('-'.join(s.upper() if l else s for s,l in syllables if s))
    return ' '.join(out)
if __name__=='__main__':
    from pathlib import Path
    for l in Path(__file__).with_name('lexicon.txt').read_text('utf8').splitlines():
        if l and l[0]!='#':n,s=l.split(' ',1);print(n.replace('_',' '),respell(s))
