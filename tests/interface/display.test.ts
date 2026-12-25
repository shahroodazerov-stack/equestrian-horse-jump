// The parts of the display while riding: the preset comes first, a part has its
// own switch, and an old save shows what it always showed.
import assert from 'node:assert/strict'
import {coursesAt,groundsAt,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {xc} from '../../content/courses'
import {defaults,type Settings} from '../../web/controls'
import {between,following,partsOf,strides} from '../../web/interface/ahead'
import {clockOf,surname} from '../../web/interface/names'
import {mapOf,mapOn,shows,type Part} from '../../web/interface/shown'
import {lines,turn,valueOf} from '../../web/options'
const parts:Part[]=['strap','next','gap','number','word'],line=(k:string)=>lines.Display.find(l=>l.key===k)!
const fresh=(o:Partial<Settings>={}):Settings=>({...defaults,...o})
// A save from before has none of the new fields.
const old=(o:object)=>{const {showStrap,showNext,showGap,showNumber,showMap,showWord,...was}=defaults;return {...defaults,...was,...o} as Settings}
assert.ok(parts.every(k=>shows(k,old({hud:0}))));assert.ok(mapOn(0,old({hud:0}))&&mapOn(2,old({hud:0}))&&mapOn(3,old({hud:0})),'The course stands in the corner in a ring too')
assert.ok(mapOn(1,old({hud:0})),'A dressage test has the plan of its ring')
assert.ok(!mapOn(2,old({hud:0,map:false}))&&!mapOn(0,old({hud:0,showMap:0})),'Who had no plan gets no map')
assert.deepEqual(parts.filter(k=>shows(k,old({hud:1}))),['strap','number','word'])
assert.deepEqual(parts.filter(k=>shows(k,old({hud:2}))),[])
// No gauge stands in the picture, in no mode.
assert.ok(!Object.keys(defaults).includes('showHorse')&&!lines.Display.some(l=>/horse$/i.test(l.key)))
// What the two in the box say is heard. Whoever would rather read it says so, and an old save has no word on it.
assert.ok(!defaults.written&&lines.Display.some(l=>l.key==='written')&&!old({written:undefined}).written)
// One switch hides them all and gives them back as they were.
const c=fresh();turn(c,'showGap',1);assert.equal(valueOf(c,line('hud')),'My choice')
turn(c,'hud',-1);assert.equal(c.hud,2);assert.equal(valueOf(c,line('showStrap')),'Off')
turn(c,'hud',1);assert.equal(c.hud,0);assert.ok(!shows('gap',c)&&shows('strap',c))
// A part chosen under Off is the only one that shows.
turn(c,'hud',-1);turn(c,'showNext',1);assert.deepEqual(parts.filter(k=>shows(k,c)),['next']);assert.equal(mapOf(c),0)
const m=fresh({map:false});assert.equal(valueOf(m,line('showMap')),'Off');turn(m,'showMap',1);assert.equal(valueOf(m,line('showMap')),'On');assert.ok(mapOn(2,m)&&mapOn(0,m))
turn(m,'showMap',1);assert.ok(!mapOn(0,m))
// What comes next: every gate of a course once, in order, and lines as riders count them.
for(const c of [visit(coursesAt(0)[0],0,0,false),visit(coursesAt(3)[3],3,1,false),xc,...trails])for(const wide of [false,true]){
 let i=0,n=0;const seen=[c.g[0].num]
 while((i=following(c,i,wide))>=0){assert.ok(c.g[i].num>=seen.at(-1)!);seen.push(c.g[i].num);n++}
 assert.equal(new Set(seen).size,new Set(c.g.map(g=>g.num)).size,c.name);assert.ok(n>4)
}
const a=visit(groundsAt(0)[1][0],0,0,false),two=a.g.findIndex(g=>g.part===1),n=strides(a.g[two],a.g[two+1],0)!
assert.ok(n>1.5&&n<2.5);assert.equal(between(n),'2 strides');assert.equal(between(4.5),'4 or 5 strides');assert.equal(between(1.1),'1 stride')
// A combination is one fence with its letters, and on the wide way with the parts of that way.
assert.deepEqual(partsOf(a,two).map(i=>a.g[i].part),a.g.filter(g=>g.num===a.g[two].num).map(g=>g.part))
for(const wide of [false,true])xc.g.forEach((g,i)=>{if(g.k&&(!g.alt||wide)){const all=partsOf(xc,i,wide);assert.ok(all.length&&all.every(k=>xc.g[k].num===g.num))}})
// The strap: tenths while the clock runs and all of it when it stands. Never ahead of the real time.
assert.equal(clockOf({seconds:43.187,running:true,minutes:false}),'43.1');assert.equal(clockOf({seconds:43.187,running:false,minutes:false}),'43.19')
assert.equal(clockOf({seconds:59.996,running:true,minutes:false}),'59.9');assert.equal(clockOf({seconds:402.9,running:true,minutes:true}),'6:42')
assert.equal(surname('Anna van der Berg'),'VAN DER BERG');assert.equal(surname('Elena Vardis'),'VARDIS')
console.log('The display: presets, single switches, old saves and the fences ahead')
