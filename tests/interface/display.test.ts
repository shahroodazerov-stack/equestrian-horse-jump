// The parts of the display while riding: the preset comes first, a part has its
// own switch, and an old save shows what it always showed.
import assert from 'node:assert/strict'
import {coursesAt,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {xc} from '../../content/courses'
import {defaults,type Settings} from '../../web/controls'
import {between,following,strides} from '../../web/interface/ahead'
import {mapOf,mapOn,shows,type Part} from '../../web/interface/shown'
import {lines,turn,valueOf} from '../../web/options'
const parts:Part[]=['strap','next','gap','number','word'],line=(k:string)=>lines.Display.find(l=>l.key===k)!
const fresh=(o:Partial<Settings>={}):Settings=>({...defaults,...o})
// A save from before has none of the new fields.
const old=(o:object)=>{const {showStrap,showNext,showGap,showNumber,showMap,showWord,showHorse,...was}=defaults;return {...defaults,...was,...o} as Settings}
assert.ok(parts.every(k=>shows(k,old({hud:0}))));assert.ok(!mapOn(0,old({hud:0}))&&mapOn(2,old({hud:0})))
assert.ok(!mapOn(2,old({hud:0,map:false})),'Who had no plan gets no map')
assert.deepEqual(parts.filter(k=>shows(k,old({hud:1}))),['strap','number','word'])
assert.deepEqual(parts.filter(k=>shows(k,old({hud:2}))),[])
assert.ok(!shows('horse',fresh({help:0}))&&shows('horse',fresh({help:1}))&&shows('horse',fresh({help:0,showHorse:2})))
// One switch hides them all and gives them back as they were.
const c=fresh();turn(c,'showGap',1);assert.equal(valueOf(c,line('hud')),'My choice')
turn(c,'hud',-1);assert.equal(c.hud,2);assert.equal(valueOf(c,line('showStrap')),'Off')
turn(c,'hud',1);assert.equal(c.hud,0);assert.ok(!shows('gap',c)&&shows('strap',c))
// A part chosen under Off is the only one that shows.
turn(c,'hud',-1);turn(c,'showNext',1);assert.deepEqual(parts.filter(k=>shows(k,c)),['next']);assert.equal(mapOf(c),0)
const m=fresh({map:false});turn(m,'showMap',1);assert.equal(valueOf(m,line('showMap')),'Cross-country');assert.ok(mapOn(2,m))
turn(m,'showMap',1);assert.ok(mapOn(0,m))
// What comes next: every gate of a course once, in order, and lines as riders count them.
for(const c of [visit(coursesAt(0)[0],0,0,false),visit(coursesAt(3)[3],3,1,false),xc,...trails])for(const wide of [false,true]){
 let i=0,n=0;const seen=[c.g[0].num]
 while((i=following(c,i,wide))>=0){assert.ok(c.g[i].num>=seen.at(-1)!);seen.push(c.g[i].num);n++}
 assert.equal(new Set(seen).size,new Set(c.g.map(g=>g.num)).size,c.name);assert.ok(n>4)
}
const a=visit(coursesAt(0)[0],0,0,false),two=a.g.findIndex(g=>g.part===1),n=strides(a.g[two],a.g[two+1],0)!
assert.ok(n>1.5&&n<2.5);assert.equal(between(n),'2 strides');assert.equal(between(4.5),'4 or 5 strides');assert.equal(between(1.1),'1 stride')
console.log('The display: presets, single switches, old saves and the fences ahead')
