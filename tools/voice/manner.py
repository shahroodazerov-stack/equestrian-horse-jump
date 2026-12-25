"""How a line is said, from what kind of line it is.

The commentary gives every sentence a voice, a group and an id. The group says
what is going on: `rail` a rail down, `next` the way to a fence, `end` the finish.
Each manner is a set of numbers for speak.py. Pitch in semitones.
"""
import re,zlib
#        rate lift span force gap  end
CALLER={
 'who':  (1.00, 0.0,1.10,1.00,1.15,-1.0),   # the pair comes in: warm, a name is a name
 'start':(1.06, 0.6,1.10,1.02,0.9, -0.5),
 'next': (1.10, 0.4,0.95,1.00,0.8, -1.0),   # approach: short and tense, kept low
 'turn': (1.08, 0.2,1.00,1.00,0.8, -0.8),
 'line': (1.08, 0.5,1.10,1.02,0.8, -0.5),
 'rail': (1.12, 3.3,1.30,1.10,0.7, -2.5),   # sharp in, and down with the pole
 'rub':  (1.12, 1.6,1.25,1.05,0.8, -1.0),
 'stop': (1.10, 1.6,1.25,1.08,0.8, -2.0),
 'out':  (0.96,-0.6,0.95,0.97,1.1, -2.0),   # nobody enjoys saying it
 'recap':(1.02, 0.0,1.05,1.00,1.0, -1.0),
 'neat': (1.05, 0.8,1.15,1.00,0.9,  0.3),
 'home': (1.09, 1.4,1.22,1.04,0.75, 0.4),   # the last fences of a clear round: under the breath, and up
 'end':  (1.00, 0.6,1.20,1.03,1.1, -1.0),
 'board':(0.99,-0.4,0.92,0.97,1.1, -1.0),   # a number: calm, for the record
 'course':(1.0,-0.2,0.98,0.98,1.1, -1.0),
 'time': (1.03, 0.0,1.00,1.00,1.0, -0.6),
 'task': (1.00,-0.2,1.00,0.98,1.1, -1.0),
 '':     (1.03, 0.2,1.05,1.00,1.0, -0.8)}
CLEAR=(1.00,2.2,1.38,1.08,1.05,0.8)         # a clear round lifts
LEAD= (1.04,2.6,1.42,1.10,0.95,0.3)
EXPERT={
 'why':  (0.97, 0.0,1.08,1.00,1.1, -1.0),
 'later':(0.96,-0.2,1.05,0.99,1.15,-1.0),
 'neat': (0.98, 0.5,1.15,1.00,1.1,  0.0),   # praise, two words
 'jump': (0.97, 0.2,1.10,1.00,1.15,-0.6),
 'run':  (0.96, 0.0,1.08,0.99,1.2, -0.8),
 'pair': (0.97, 0.3,1.15,1.00,1.15,-0.6),   # dry, about horses
 'sum':  (0.94,-0.3,1.05,0.98,1.2, -1.2),
 'home': (1.03, 0.6,1.15,1.00,0.9,  0.2),   # she rides it with them
 'end':  (0.95,-0.2,1.05,0.98,1.2, -1.0),
 '':     (0.97, 0.0,1.08,1.00,1.1, -0.8)}

# He speaks into a microphone that has to reach the last row: slow, even, every word.
RING={'winner':(0.90,1.2,1.15,1.06,1.3,-1.4),'lead':(0.94,1.0,1.15,1.05,1.2,-1.0),'':(0.92,0.2,0.95,1.03,1.25,-1.2)}

# The trainer stands at the rail and calls across a ring: awake and short in the saddle,
# shorter still when it is about this stride, and unhurried when the round is over.
TRAINER={'now':(1.08,1.0,1.18,1.06,0.7,-1.2),'after':(0.98,0.1,1.10,1.00,1.0,-1.0),'':(1.02,0.6,1.15,1.04,0.85,-0.8)}

def manner(voice,group,id='',text=''):
    m={'caller':CALLER,'expert':EXPERT,'ring':RING,'trainer':TRAINER}[voice];r=m.get(group,m[''])
    if voice=='caller' and group=='end' and re.search(r'\b(clear|lead)\b',text,re.I) and not re.search(r'no clear|not clear|fault',text,re.I):
        r=LEAD if re.search(r'\b(lead|leads|first|fastest)\b',text,re.I) else CLEAR
    k=dict(zip(('rate','lift','span','force','gap','end'),r))
    # The same groove twice is what gives a machine away: a little of everything,
    # always the same for the same sentence.
    z=zlib.crc32((id+text).encode());a,b,c=((z>>s&255)/255-.5 for s in (0,8,16))
    k['rate']*=1+.05*a;k['lift']+=.7*b;k['span']*=1+.10*c
    return k

# Who speaks. First the colour of the voice, then its temper, both mixed from
# built-in voices of the model, then what this pair does to every manner.
def _v(s):return {n:float(w or 1) for n,_,w in (q.partition(':') for q in s.split())}
# The British men alone say `lead` nearly like `laid`, measured in the formants.
# A third of an American voice in the colour cures it.
CASTS={
 '1':{'caller':(_v('bm_george:.4 bm_fable:.25 am_fenrir:.35'),_v('am_fenrir bm_george'),{'rate':1.0,'lift':-1.9,'low':80.}),
      'expert':(_v('bf_emma bf_isabella'),_v('af_heart:.4 bf_emma:.6'),{'rate':.86,'lift':-1.0,'span':1.12,'low':110.})},
 '2':{'caller':(_v('bm_fable:.5 am_fenrir:.5'),_v('am_fenrir bm_fable'),{'rate':.98,'low':80.}),
      'expert':(_v('bf_isabella'),_v('af_heart bf_isabella'),{'rate':.87,'lift':-.3,'span':1.08,'low':110.})},
 '3':{'caller':(_v('bm_lewis:.45 bm_george:.2 am_michael:.35'),_v('am_michael bm_lewis'),{'rate':1.0,'span':1.1,'low':70.}),
      'expert':(_v('af_heart bf_emma'),_v('af_heart bf_emma'),{'rate':.84,'lift':-2.0,'low':100.})}}
# The announcer is the same in every cast: a third colour, so that nobody takes him
# for one of the two.
for c in CASTS.values():c['ring']=(_v('bm_daniel:.45 bm_lewis:.22 am_michael:.33'),_v('bm_daniel'),{'rate':1.0,'lift':-.6,'low':120.})
# The trainer too, an alto that is neither Isolde nor any one voice of the model.
for c in CASTS.values():c['trainer']=(_v('af_bella:.45 af_kore:.3 bf_emma:.25'),_v('af_bella:.7 af_heart:.3'),{'rate':.95,'lift':-2.2,'span':1.05,'low':105.})
