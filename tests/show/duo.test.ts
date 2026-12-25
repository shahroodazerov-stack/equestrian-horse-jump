// Two riders on one computer. Whoever goes first has not won anything yet, the second one
// settles it, and nobody is called by the number behind a name. And a stop inside a
// combination, with a wobble behind it: the way back is to that fence and not to the first.
import {strict as assert} from 'node:assert'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {comment,fresh} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
import {fromSingle} from '../../web/show/from-single'
import {read,type Moment} from '../../web/show/moments'
import {empty} from '../../web/sim'
import {again,klass} from './rides'

const c=visit(raised(coursesAt(5)[1],110),5,0,stops[5].sand),table={...en,spoken:undefined}
let ends=0,won=0,lost=0
const other=[{faults:0,time:40},{faults:0,time:80},{faults:24,time:60},{faults:4,time:50},{faults:0,time:0,out:true}]
for(const [i,r] of klass(5,1,14,3).entries()){
 const moments=read(again(r) as never,empty).moments,fin=moments.at(-1)!
 for(const turn of [0,1])for(const [k,o] of (turn?other:[other[0]]).entries()){
  const s=fromSingle(c,0,{name:'Rider '+(turn+1),team:'GRE',horse:turn?'Orion':'Thalia'},turn?[{name:'Rider 1',team:'GRE',horse:'Thalia',...o} as never]:[],'only')!
  s.duo=turn?2:1;s.start={pos:s.duo,of:2}
  const said=comment(table,c,s,i*7+k,moments,fresh(),12,9).said,text=said.map(q=>q.text).join(' '),after=said.filter(q=>q.at>fin.tick).map(q=>q.text).join(' ')
  if(process.env.SAY)console.log(turn,JSON.stringify(o),fin.kind,fin.faults,fin.clock.toFixed(2),'|',said.filter(q=>q.at<moments[0].tick).map(q=>q.text).join(' '),'|',after)
  assert.ok(!/No jump-off|That’s the class|, [12]\. |(^|[.!] )(One|Two) (finishes|is away)|(One|Two), (four|clear)/.test(text),text)
  const word=said.find(q=>q.group==='board'&&/dd/.test(q.id));assert.ok(word,`nothing said about the two: ${after}`);ends++
  if(!turn){assert.ok(!/wins|takes it/.test(after),after);continue}
  const home=fin.kind==='finish',mine=home?fin.faults*1e4+Math.round(fin.clock*100):Infinity,his=o.out?Infinity:o.faults*1e4+o.time*100
  if(mine<his){won++;assert.match(word.text,/wins it/)}else if(mine>his){lost++;assert.match(word.text,/takes it/)}
 }
}
assert.ok(won>5&&lost>5)
// Athens has its first double at 2 or later. He stops at the second part, and she has lost a stirrup.
const site=0,d=visit(coursesAt(site)[0],site,0,stops[site].sand),b=d.g.findIndex(g=>g.part===2&&!g.alt),num=String(d.g[b].num)
assert.ok(b>1)
const at=(kind:Moment['kind'],tick:number,gate:number,more:Partial<Moment>={}):Moment=>({kind,tick,gate,faults:0,stops:0,clock:tick/120,speed:5,...more}) as Moment
const words=new Set<string>()
for(let seed=1;seed<60;seed++){
 const s=fromSingle(d,0,{name:'Robin Hale',team:'CAN',horse:'Thalia'},[],'first')!
 const said=comment(table,d,s,seed,[at('start',120,0),at('stop',1600,b,{value:4,faults:4,stops:1}),at('unseated',1604,-1,{value:.4,faults:4,stops:1}),at('empty',2300,-1,{faults:4,stops:1}),at('approach',3000,b-1,{faults:4,stops:1,room:14})],fresh(),8).said
 for(const q of said)if(q.at>1604&&/(?:Back to|try at|Stopped at|Stop at|in front of) (\d+)/.test(q.text)){words.add(q.text);assert.equal(RegExp.$1,num,q.text)}
}
assert.ok([...words].some(w=>/Back to|try at/.test(w)),[...words].join())
console.log(`duo ok, ${ends} rounds of two, second one won ${won} and lost ${lost}; after a stop in ${num}: ${[...words].join(' / ')}`)
