// What has to be true for a sentence to be said. Every rule reads the finished
// English and looks at the ride, the course and the earlier rounds itself, never
// at the conditions of the lines, so a condition that is wrong shows up here.
import {en} from '../../web/show/lines/en'
import {fill,type Said} from '../../web/show/commentary'
import type {Jump,Moment} from '../../web/show/moments'
import {len} from '../../content/courses'
import type {Class,Round} from './gp'
import {claims} from './claims'

const number:Record<string,number>=Object.fromEntries('no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ').map((w,i)=>[w,i]))
for(const [i,t] of ['twenty','thirty','forty','fifty','sixty','seventy'].entries())for(let k=0;k<10;k++)number[k?t+'-'+Object.keys(number)[k]:t]=20+i*10+k
const nths='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(' ')
const num=(s:string)=>number[s.toLowerCase()]??(nths.indexOf(s.toLowerCase())+1||parseInt(s)),N='(\\d+|'+Object.keys(number).sort((a,b)=>b.length-a.length).join('|')+')',O='(\\d+(?:st|nd|rd|th)|'+nths.join('|')+')'
// The last jump before the words, the one after them, the one they are about, all
// rails so far, the last moment, the board at that time, and the end if it is over.
export type Ctx={r:Round,s:Said,t:string,jumps:Jump[],last?:Jump,next?:Jump,of?:Jump,down:Jump[],m?:Moment,went:Round['sit']['went'],cls:Class,end?:Moment,falls:Record<string,number>}
const legs=(j?:Jump)=>j?.leg===0||j?.leg===2
const rule=(name:string,when:(c:Ctx)=>RegExpExecArray|boolean|null,check:(c:Ctx,x:RegExpExecArray)=>boolean)=>({name,when,check})
const at=(re:RegExp,...groups:string[])=>(c:Ctx)=>(!groups.length||groups.includes(c.s.group))&&re.exec(c.t)
const partsOf=(c:Ctx,gate:number)=>{const g=c.r.course.g[gate];return g?.part?c.r.course.g.filter(q=>q.num===g.num&&q.k&&!q.alt).length:1}
const riding=(c:Ctx)=>c.s.at>=0&&!c.end&&!['board','course','place','pair','task'].includes(c.s.group)
// The fence he comes from, the one he goes to, or the one he would not jump.
const efforts=(c:Ctx)=>c.r.course.g.flatMap((g,i)=>g.k&&!g.alt?[i]:[])
const near=(c:Ctx,test:(gate:number)=>boolean)=>[c.of?.gate,c.last?.gate,efforts(c)[efforts(c).indexOf(c.last?.gate??-1)+1]].some(g=>g!==undefined&&test(g))
const following=(c:Ctx)=>efforts(c)[efforts(c).indexOf(c.last?.gate??-1)+2]
// Rails and feet in the water at a fence in this stage, this round only when it
// is over. A number without a letter is all of a combination.
const nameOf=(c:Ctx,g:number)=>{const q=c.r.course.g[g];return q.num+(q.part?'ABC'[q.part-1]:'')}
const tally=(c:Ctx,g:number)=>(c.falls[g]??0)+(c.s.on==='after'?c.jumps.filter(j=>j.gate===g&&(j.down||j.wet)).length:0)
const at_=(c:Ctx,name:string)=>efforts(c).filter(g=>nameOf(c,g)===name||String(c.r.course.g[g].num)===name)
const cost=(c:Ctx,name:string)=>at_(c,name).reduce((n,g)=>n+tally(c,g),0)
const wet=(c:Ctx,g:number)=>c.r.course.g[g].k===2
const shape=(c:Ctx,g?:number)=>g===undefined?undefined:partsOf(c,g)===3?'treble':partsOf(c,g)===2?'double':wet(c,g)?'water':c.r.course.g[g].l>.01?'oxer':'vertical'
const rails=(c:Ctx)=>efforts(c).filter(g=>!wet(c,g)).reduce((n,g)=>n+tally(c,g),0)
const top=(c:Ctx)=>efforts(c).filter(g=>!wet(c,g)).map(g=>[nameOf(c,g),tally(c,g)] as const).sort((a,b)=>b[1]-a[1])
const worst=(c:Ctx,name:string,by=1)=>{const t=top(c);return t[0][0]===name&&t[0][1]-t[1][1]>=by}
// The fence that comes next, whether he gets there or not, and the one after it.
const ahead=(c:Ctx,k=1)=>efforts(c)[efforts(c).indexOf(c.last?.gate??-1)+k]
const metres=(c:Ctx,a:number,b:number)=>len(c.r.course.g[a].p,c.r.course.g[b].p)-c.r.course.g[a].l
const walked=(c:Ctx,a?:number,b?:number)=>a===undefined||b===undefined?-1:Math.round((metres(c,a,b)-3.6)/3.65)
const rides=(c:Ctx,how:string,a?:number,b?:number)=>{if(a===undefined||b===undefined)return false;const q=(metres(c,a,b)-3.6)/3.65,r=q-Math.round(q);return how==='long'?r>.17:how==='short'?r<-.12:r>-.18&&r<.23}
// Two fences on one line: both stand square to the way from one to the other. They look the same way too:
// a bend of 45 degrees between them is a turn, although each stands only a little askew.
const inLine=(c:Ctx,a:number,b:number)=>{const g=c.r.course.g,d=len(g[a].p,g[b].p),v=[(g[b].p[0]-g[a].p[0])/d,(g[b].p[1]-g[a].p[1])/d];return walked(c,a,b)<8&&[a,b].every(k=>v[0]*g[k].d[0]+v[1]*g[k].d[1]>.86)&&g[a].d[0]*g[b].d[0]+g[a].d[1]*g[b].d[1]>.86}
const chain=(c:Ctx,g?:number)=>{const e=efforts(c);let n=g===undefined?0:1;if(g!==undefined)for(let k=e.indexOf(g);k+1<e.length&&inLine(c,e[k],e[k+1]);k++)n++;return n}
const toGo=(c:Ctx)=>efforts(c).length-new Set(c.jumps.map(j=>j.gate)).size
const lastLine=(c:Ctx)=>{const e=efforts(c);let n=1;for(let k=e.length-1;k>0&&inLine(c,e[k-1],e[k]);k--)n++;return n}
const even=(c:Ctx)=>c.r.course.len/c.r.course.limit
// Whoever has gone before in this stage, as the rides tell it.
const earlier=(c:Ctx)=>c.cls.rounds.filter(q=>q.sit.class.stage===c.r.sit.class.stage).slice(0,c.r.sit.start.pos-1)
const reach=(r:Round,g:number)=>{const s=r.reader.moments.find(m=>m.kind==='start')?.tick??0,j=r.reader.jumps.find(j=>j.gate===g&&j.land);return j&&(j.land-s)/120}
const best=(c:Ctx)=>[...c.went].sort((a,b)=>Number(!!a.out)-Number(!!b.out)||a.faults-b.faults||a.time-b.time)[0]
const clears=(c:Ctx)=>c.went.filter(q=>!q.out&&!q.faults).length
const prior=(c:Ctx)=>c.jumps.at(-2)
const said=(re:RegExp,...groups:string[])=>(c:Ctx)=>(!groups.length||groups.includes(c.s.group))&&re.test(c.t)
// A number in words, and never none.
const W=N.replace('(\\d+|','(').replace(/\|no\)$/,')')
const L='(\\d+[A-C]?)',show=(c:Ctx)=>c.r.sit.show,horse=(c:Ctx)=>c.r.sit.horse,rider=(c:Ctx)=>c.r.sit.rider
// Half a second, nine tenths, 1.4 or two.
const gap=(t:string,w:string)=>/half a second/i.test(t)?.5:/a tenth/i.test(t)?.1:/tenths/.test(t)?num(w)/10:/^[\d.]+$/.test(w)?+w:num(w)
const close=(a:number|undefined,b:number,by=.051)=>a!==undefined&&Math.abs(a-b)<=by
// The first fence behind the next one that has a number of its own.
// Where he lands behind the next fence, which can be the last part of a combination.
const out_=(c:Ctx)=>{const e=efforts(c),k=following_(c);return k===undefined?ahead(c):e[e.indexOf(k)-1]}
const following_=(c:Ctx)=>{const e=efforts(c),g=ahead(c);return g===undefined?undefined:e.slice(e.indexOf(g)).find(k=>c.r.course.g[k].num!==c.r.course.g[g].num)}
// Somebody who got all the way round this course.
const whole=(c:Ctx)=>c.cls.rounds.find(r=>r.sit.class.stage===c.r.sit.class.stage&&r.reader.moments.some(m=>m.kind==='finish'))??c.r
// What can be seen from where.
const views:Record<string,string>={Mesogeia:'Athens','olive trees':'Athens',Soers:'Aachen','clock tower':'Calgary',Rockies:'Calgary',Dublin:'Dublin',Borghese:'Rome','stone steps':'Rome','green steel':'Paris',Yachts:'Monaco','small ring':'Monaco','shells of steel':'Doha',Thames:'London','South Downs':'Hickstead','palace stands':'Versailles',Chantilly:'Chantilly','La Baule':'La Baule','Tall oaks':'Hamburg','two towers, built':'Stockholm',Alpstein:'St. Gallen',Kralingse:'Rotterdam',Baltic:'Falsterbo','Royal palms':'Wellington','surf on':'Miami Beach',Manhattan:'New York','two thousand metres':'Mexico City',Tijuca:'Rio de Janeiro','red pavilion':'Shanghai',Keyaki:'Tokyo','Gum trees':'Sydney','Red rock':'AlUla','Vines behind':'Saint-Tropez','streets away':'Cascais','Cork oaks':'Vejer',Tibidabo:'Barcelona'}
// Everybody but the player goes by the family name.
const family=(n:string)=>n.split(' ').slice(1).join(' ')||n
// Whole words only: whoever says Vossberg has not said Vos.
const named=(t:string,n:string)=>(' '+t.split(/[^\p{L}’'-]+/u).join(' ').replace(/[’']s?(?= |$)/g,'')+' ').includes(' '+family(n).replace(/[’']s?$/,'')+' ')
export const rules=[
 rule('back rail',at(/back (bar|rail)/i,'rail','rub','why','later'),c=>c.of?.kind==='oxer'&&c.of.plane===1),
 rule('back rail stays',at(/back bar/i,'jump','neat'),c=>c.last?.kind==='oxer'),
 rule('front rail',at(/front (bar|rail)/i,'rail'),c=>c.of?.kind==='oxer'&&c.of.plane===0),
 rule('hind leg',at(/\bhind (leg|foot|feet)|caught it behind|gone behind|rubbed it behind|back end was not/i,'rail','rub','why','later'),c=>legs(c.of)||/get the hind legs|not the/.test(c.t)),
 rule('which hind',at(/(near|off) hind/i),(c,x)=>c.of?.leg===(x[1].toLowerCase()==='near'?0:2)),
 rule('oxer fell',at(/\boxer\b/i,'rail','rub'),c=>c.of?.kind==='oxer'),
 rule('vertical fell',at(/\b(vertical|upright)\b/i,'rail','rub'),c=>c.of?.kind==='vertical'),
 rule('part of a combination',at(/first part|way in\b/i,'rail','recap'),c=>c.of?.part===1),
 rule('second part',at(/second part\b(?! up)/i,'rail'),c=>c.of?.part===2),
 rule('it was down',c=>['rail','later'].includes(c.s.group),c=>!!c.of?.down),
 rule('it was only a rub',c=>c.s.group==='rub',c=>!!c.of?.touched&&!c.of.down),
 rule('why it fell',c=>c.s.group==='why'&&!c.r.reader.moments.some(m=>m.kind==='stop'&&c.s.at-m.tick<1500&&m.tick<=c.s.at),c=>!!c.last?.touched),
 rule('lost in the turn',at(/\b(turn|corner|way round)\b/i,'later'),c=>!!c.of&&c.of.radius<13&&c.of.balance<.56||!/(went|lost|corner before|Off that|catching|short that|stride round to|came round too|metre wider|still turning|out of the turn|turn happened|In the corner|in the turn)/.test(c.t)),
 rule('asked too soon',at(/stride (too soon|early|before the fence)|too early|asked too soon|leg came/i,'why','later','foot'),c=>!!c.of&&c.of.aid<.4),
 rule('a stride left out',at(/was there, and|one stride (out|fewer)|a stride out|leav(e|ing) one out|brave \w+\. it gets/i,'line'),c=>!!c.last?.related&&c.last.strides<c.last.walked),
 rule('a stride more',at(/extra (stride|one)|put the extra|had to add/i,'line'),c=>!!c.last?.related&&c.last.strides>c.last.walked),
 rule('strides',at(new RegExp(`\\b(?:the|in|did|do|counted|rode|line,|quiet) ${N}\\b(?! metres)`,'i'),'line'),(c,x)=>{const n=num(x[1]);return !!c.last&&(n===c.last.strides||n===c.last.walked)||c.went.some(q=>q.strides?.[c.last!.gate]===n)}),
 rule('left or right',at(/\b(?:to the|on the|round to the|off the|A sharp one to the) (left|right)\b|\b(left|right)(?: turn now|-handed)/i,'turn'),(c,x)=>!c.next||(c.next.turn<0?'left':'right')===(x[1]??x[2]).toLowerCase()),
 rule('the treble',c=>riding(c)&&/\btreble\b/i.test(c.t),c=>near(c,g=>partsOf(c,g)===3)||c.s.group==='next'&&partsOf(c,following_(c)??-1)===3),
 rule('the double',c=>riding(c)&&/\bdouble\b/i.test(c.t)&&!/double after|double clear/i.test(c.t),c=>near(c,g=>partsOf(c,g)===2)||/then .* double|strides on to the double|^\w+, \w+ strides to the double|, \w+ strides, /i.test(c.t)&&partsOf(c,following(c))===2),
 rule('the water',c=>riding(c)&&/\bwater\b/i.test(c.t),c=>near(c,g=>wet(c,g))||c.s.group==='next'&&wet(c,following_(c)??0)),
 rule('the coming oxer',at(/\boxer\b/i,'next'),c=>!c.next||c.next.kind==='oxer'||/behind it|then the oxer|, \w+ strides, /i.test(c.t)),
 rule('the coming vertical',at(/\b(vertical|upright)\b/i,'next'),c=>!c.next||c.next.kind==='vertical'||/, \w+ strides, |strides later/i.test(c.t)),
 rule('still clear',c=>['run','neat','rub'].includes(c.s.group)&&/\b(still clear|clear so far|clear to here|clean so far|nothing down\.|has not touched|not a rail moved|no faults|clear, )/i.test(c.t),c=>c.down.length===0&&!c.jumps.some(j=>j.wet)&&!c.r.reader.moments.some(m=>m.kind==='stop'&&m.tick<=c.s.at)),
 rule('not touched',c=>/has not touched one|no touches|not a rail moved/i.test(c.t),c=>!c.jumps.some(j=>j.touched)),
 rule('clean since',at(new RegExp(`${N} in a row without`,'i')),(c,x)=>c.jumps.slice(-num(x[1])).every(j=>!j.touched&&!j.wet)&&c.jumps.length>=num(x[1])),
 rule('how many rails',at(new RegExp(`${N} (?:rails (?:so far|on the ground,)|down for)`,'i'),'run','rail'),(c,x)=>c.down.length===num(x[1])),
 rule('a round that has gone',c=>c.s.id.startsWith('rail.ck')||c.s.id.startsWith('why.ek')?[c.t] as unknown as RegExpExecArray:null,c=>c.down.length>=(/\.ck[789]$|\.ck3$/.test(c.s.id)?3:4)&&(!/not stopped once/.test(c.t)||!c.r.reader.moments.some(m=>m.kind==='stop'&&m.tick<=c.s.at))),
 rule('rails of a bad round',at(new RegExp(`^${N} of them now`,'i'),'rail'),(c,x)=>c.down.length===num(x[1])),
 rule('faults of a bad round',at(new RegExp(`out loud\\. ${N} so far|^${N}, and still`,'i'),'rail'),(c,x)=>{const f=c.m!.faults,n=num(x[1]??x[2]);return n===f||n===f+4}),
 rule('how many to jump',at(new RegExp(`${N} (?:to jump|left|still to come|jumps between|to go|more like|jumps left)\\b`,'i'),'run','rail','neat'),(c,x)=>{const all=c.r.course.g.filter(g=>g.k&&!g.alt).length;return all-new Set(c.jumps.map(j=>j.gate)).size===num(x[1])}),
 rule('faults',at(new RegExp(`\\b${N} faults`,'i'),'rail','run'),(c,x)=>{const f=c.m!.faults,n=num(x[1]);return n===f||n===f+4||/space of a few|cost|on four/.test(c.t)}),
 rule('faults at the end',at(new RegExp(`\\b${N} faults\\b(?! each)`,'i'),'end'),(c,x)=>num(x[1])===c.end!.faults),
 rule('clear at the end',c=>c.s.group==='end'&&/\bclear\b/i.test(c.t),c=>/\bnot clear\b/i.test(c.t)?c.end!.faults>0:c.end!.faults===0||/clear (over|round\b.*short|all the way)|could have/i.test(c.t)),
 rule('a time',at(/(?<!\b(?:to|is|at|jumping) )\b\d+\.\d\d\b(?! m\b)/),(c,x)=>{const t=+x[0],own=c.end?[c.end.clock]:[],all=[...own,...c.went.map(q=>q.time),...(c.r.sit.first?[c.r.sit.first.time]:[])];return all.some(a=>Math.abs(a-t)<.006)||all.some(a=>all.some(b=>Math.abs(Math.abs(a-b)-t)<.011))}),
 rule('the world list',at(new RegExp(`${O} (?:in the world|on the world list|in the rankings|on the list)`,'i')),(c,x)=>num(x[1])===c.r.sit.rider.rank),
 rule('years old',at(/([a-z-]+|\d+)[- ]years?[- ]old/i),(c,x)=>{const w=x[1].toLowerCase(),v=[c.r.sit.horse.age,c.r.sit.rider.age].map(n=>fill('{age}',{age:n},{},en)!.toLowerCase());return v.includes(w)||w==='ten'&&c.r.sit.horse.age===10}),
 rule('how often it fell',at(new RegExp(`(?:the ${O} (?:time|of the day)|^${O} one there|${O} of the day)`,'i'),'rail'),(c,x)=>num(x[1]??x[2]??x[3])===(c.falls[c.of!.gate]??0)+c.down.filter(j=>j.gate===c.of!.gate).length),
 rule('how often this one fell',at(new RegExp(`^(\\d+[A-C]?) has (?:had|fallen) ${N}`),'board'),(c,x)=>{const g=c.r.course.g.findIndex(q=>q.k&&!q.alt&&`${q.num}${q.part?'ABC'[q.part-1]:''}`===x[1]);return num(x[2])===(c.falls[g]??0)+(c.s.on==='after'?c.down.filter(j=>j.gate===g).length:0)}),
 rule('nobody touched it',c=>/nobody has (touched|had it down|had the next one down)/i.test(c.t)&&riding(c),c=>{const g=(c.s.group==='jump'?c.last:c.next)?.gate;return g===undefined||partsOf(c,g)>1||!(c.falls[g]??0)}),
 rule('clears so far',at(new RegExp(`${N} (?:clear from|through so far|clear so far)`,'i')),(c,x)=>num(x[1])===c.went.filter(q=>!q.out&&!q.faults).length),
 rule('gone so far',at(new RegExp(`(?:clear from|clear after) ${N}|${N} gone,|${N} rounds, `,'i'),'board','task','course'),(c,x)=>num(x[1]??x[2]??x[3])===c.went.length),
 rule('first clear',at(/first clear|we have a clear round/i,'end','run'),c=>!c.r.sit.went.some(q=>!q.out&&!q.faults)),
 rule('into the lead',at(/into the lead|takes the lead|goes to the top|wins it|time to beat\.$/i,'end'),c=>c.r.sit.went.every(q=>q.out||q.faults>c.end!.faults||q.faults===c.end!.faults&&q.time>c.end!.clock)),
 rule('not in the lead',at(/slower\.|Not enough|Missed it|That is all it was/i,'end'),c=>c.r.sit.went.some(q=>!q.out&&(q.faults<c.end!.faults||q.faults===c.end!.faults&&q.time<c.end!.clock))),
 rule('last to go',at(/last to go|nobody after this|drew last|last of them\./i,'who','end','task'),c=>c.r.sit.start.pos===c.r.sit.start.of),
 rule('first to go',at(/^(first in,|we start|somebody has to go first|first to go)/i,'who','task'),c=>c.r.sit.start.pos===1),
 rule('home',at(/\b(home (side|crowd|rider)|riding at home|one of their own|locals)\b/i),c=>c.r.sit.rider.nation===c.r.sit.show.nation),
 rule('mare, gelding, stallion',at(/\b(the|a|that is a) (mare|gelding|stallion)\b(?!,? and| next)/i,'who','pair'),(c,x)=>c.r.sit.horse.sex===x[2].toLowerCase()||/ask a stallion/i.test(c.t)),
 rule('ground',at(/\bon (grass|sand)\b/i,'place'),(c,x)=>(x[1].toLowerCase()==='sand')===c.r.sit.show.sand),
 rule('off the turn into balance',at(/lost some balance|on the forehand|jumping off the forehand/i,'jump','why','rail'),c=>!!(c.of??c.last)&&(c.of??c.last)!.balance<.85),
 rule('air',at(new RegExp(`${N} centimetres`,'i'),'jump'),(c,x)=>Math.round(c.last!.air*100)===num(x[1])),
 rule('nearly a foot',at(/nearly a foot/i),c=>c.last!.air>=.265&&c.last!.air<.335),
 rule('time in hand',at(new RegExp(`${N} (?:seconds (?:ahead|in hand|up(?! on))|to the good|inside at)`,'i'),'time'),(c,x)=>Math.abs(-c.m!.pace-num(x[1]))<=.51),
 rule('all of the turns',at(/tightest line|turned shorter/i),c=>c.went.every(q=>q.radius?.[c.last!.gate]===undefined||q.radius[c.last!.gate]>c.last!.radius)),
 // The board: fences.
 rule('the worst fence',at(new RegExp(`^${L} has had ${N} today, more|worst of it has been at ${L},|^${L} leads the list|^${L}\\. If you jump that|ten minutes at ${L} |about ${L}\\?|plan for ${L} will|^${L} has fallen ${N} times\\. Nothing`,'i'),'board','task'),(c,x)=>worst(c,x.slice(1).find(v=>v&&/^\d+[A-C]?$/.test(v))!,/Nothing else comes near/.test(c.t)?3:1)),
 rule('its rails',at(new RegExp(`^${L} (?:has had|has fallen) ${N}|worst of it has been at ${L}, ${N}|^${L} leads.* with ${N}`,'i'),'board'),(c,x)=>{const v=x.slice(1).filter(Boolean);return cost(c,v[0])===num(v[1])}),
 rule('the two worst',at(new RegExp(`damage are ${L} and ${L}`)),(c,x)=>{const t=top(c);return t[0][0]===x[1]&&t[1][0]===x[2]&&t[1][1]>t[2][1]}),
 rule('all rails',at(new RegExp(`rounds, ${N} rails|^${N} rails (?:on the ground so|down so)|of the ${N} rails`,'i'),'board','next'),(c,x)=>num(x[1]??x[2]??x[3])===rails(c)),
 rule('no one fence to blame',said(/no one fence to blame/),c=>top(c)[0][1]<rails(c)*.2),
 rule('feet in the water',at(new RegExp(`^${N} in the water|water, and ${N} have been|${N} have put a foot`,'i')),(c,x)=>num(x[1]??x[2]??x[3])===efforts(c).filter(g=>wet(c,g)).reduce((n,g)=>n+tally(c,g),0)),
 rule('nobody in the water',said(/nobody has (?:put|had) a foot in|water frightens|jumping the water really well/i),c=>efforts(c).filter(g=>wet(c,g)).every(g=>tally(c,g)<=(/frightens|really well/.test(c.t)?1:0))),
 rule('the treble’s rails',at(new RegExp(`treble has cost ${N}|^${N} rails in the treble|It has taken ${N} rails`,'i')),(c,x)=>num(x[1]??x[2]??x[3])===efforts(c).filter(g=>partsOf(c,g)===3&&(c.s.group!=='next'||c.r.course.g[g].num===c.r.course.g[ahead(c)!].num)).reduce((n,g)=>n+tally(c,g),0)),
 rule('the last fence’s rails',at(new RegExp(`last fence has (?:come down|had) ${N}`,'i')),(c,x)=>num(x[1])===tally(c,efforts(c).at(-1)!)),
 rule('the last fence stands',said(/last fence has not fallen|had the last fence down yet/i),c=>!tally(c,efforts(c).at(-1)!)),
 rule('the first fence’s rails',at(new RegExp(`first fence has had ${N}|^${N} have had the first fence|first down\\. Well, ${N} have`,'i')),(c,x)=>num(x[1]??x[2]??x[3])===tally(c,efforts(c)[0])),
 rule('the first fence stands',said(/nothing has fallen at the first/i),c=>!tally(c,efforts(c)[0])),
 // The board: riders.
 rule('on four faults',at(new RegExp(`^${N} (?:have gone home with four|on four faults|with four,|riders are sitting on four|of them have done that|others have done that)|rider\\. ${N} others have the same|\\. ${N} others have the same`,'i')),(c,x)=>num(x[1]??x[2]??x[3])===c.went.filter(q=>!q.out&&q.faults===4).length),
 rule('with none',at(new RegExp(`with four, ${N} with none|^${N} for the jump-off|has ${N} names|^${N} double clear|^First round over\\. ${N} of|gone, and ${N} are in|with ${N} others|that is ${N} and one more|^With ${N} through|class\\. ${N} clear|There have been ${N} clears|^${N} clear\\. With that|only ${N} at the end of it`,'i'),'board','task','run','detail','jump'),(c,x)=>num(x.slice(1).find(Boolean)!)===(/in the jump-off, and no time up yet/.test(c.t)?c.r.sit.start.of:clears(c))),
 rule('the share of clears',said(/Too many clears|fair track|Is it too hard|what you expected|builder will be happy|fences up next year|^Only .* starters/i),c=>{const q=clears(c)/c.went.length;return /Too many|next year|quite a lot|long jump-off/i.test(c.t)?q>.3:/fair track|happy|good course|about right/i.test(c.t)?q>.13&&q<.34:/too hard|^Only/i.test(c.t)?q<.2:q>.25}),
 rule('nobody clear',said(/nobody (?:is )?clear|no clear (?:in|on)|waiting for the first clear|jumped this clear yet|nobody clear against|first clear of the day is/i,'board','task','run'),c=>clears(c)===0),
 rule('one clear',said(/only one clear|just the one clear|^one clear (?:from|means)/i),c=>clears(c)===1),
 rule('did not get round',at(new RegExp(`^${N} (?:eliminated|did not get)`,'i')),(c,x)=>num(x[1])===c.went.filter(q=>q.out).length),
 rule('over the time',at(new RegExp(`${N} (?:riders have gone over the time|have gone over it|riders today|have been caught)`,'i'),'board','time','course'),(c,x)=>num(x[1])===c.went.filter(q=>!q.out&&q.time>c.r.course.limit).length),
 rule('nobody over the time',said(/nobody has been over|not one time fault/i),c=>c.went.every(q=>q.out||q.time<=c.r.course.limit)),
 rule('still to come',at(new RegExp(`gone, ${N} still|are ${N} still waiting|^${N} to go after|first round\\. ${N} to come|^${N} to come, and|^${N} more (?:after|to come after)|\\. ${N} still have a go|^${N} more to come`,'i'),'board','task','who'),(c,x)=>num(x.slice(1).find(Boolean)!)===c.r.sit.start.of-c.r.sit.start.pos),
 rule('the last clear',at(new RegExp(`last clear was ${N}|^It is ${N} rounds since|^${N} rounds without|been ${N} since the last clear|^It took ${N} rounds`,'i')),(c,x)=>{let n=0;for(let k=c.went.length-1;k>=0&&(c.went[k].out||c.went[k].faults);k--)n++;return n===num(x.slice(1).find(Boolean)!)}),
 rule('clear rounds in a row',at(new RegExp(`just had ${N}|^(Two) in a row clear|Clear again, that is (two)|(second) clear in a row`,'i')),(c,x)=>{let n=0;for(let k=c.went.length-1;k>=0&&!c.went[k].out&&!c.went[k].faults;k--)n++;const v=num(x.slice(1).find(Boolean)!);return n===(x[1]||x[2]?v:v-1)}),
  // Two riders can have one surname: the line at the end is about the one who has just finished.
 rule('the one before',c=>c.s.on!=='after'&&c.went.length>0&&named(c.t,c.went.at(-1)!.name)&&!((c.s.group==='end'||c.went.at(-1)!.name.split(' ').at(-1)===c.r.sit.rider.name.split(' ').at(-1))&&named(c.t,c.r.sit.rider.name))&&/finished on|before this|just before|went clear just|did not finish|is through|No luck for/.test(c.t)?/ on (\w+)|had (\w+)/.exec(c.t)??[] as unknown as RegExpExecArray:null,(c,x)=>{const p=c.went.at(-1)!,v=x[1]??x[2];return /clear|through/.test(c.t)?!p.out&&!p.faults:/did not finish/.test(c.t)?!!p.out:v&&num(v)>=0&&!/No luck/.test(c.t)?num(v)===p.faults:!!p.out||p.faults>0}),
 rule('after what came before',said(/^After that clear|Rails back in their cups|fence crew nearly done/,'who'),c=>{const p=c.went.at(-1);return !!p&&(/clear/.test(c.t)?!p.out&&!p.faults:p.faults>0)}),
 rule('who leads',c=>['board','task'].includes(c.s.group)&&/lead|to beat|quickest of|best of the clear|wins|won it|winner|Only one clear|one clear so far/i.test(c.t)?[...new Set(c.went.map(q=>family(q.name)).filter(n=>named(c.t,n)))] as unknown as RegExpExecArray:null,(c,x)=>x.length===0||x.length===1&&x[0]===family(best(c).name)),
 rule('a gap at the top',at(/Only (\S+) (?:covers|seconds covers)|first, (\S+) seconds in front|^(\S+) seconds between the first two/),(c,x)=>{const q=c.went.filter(q=>!q.out).sort((a,b)=>a.faults-b.faults||a.time-b.time);return q[0].faults===q[1].faults&&close(q[1].time-q[0].time,parseFloat(x.slice(1).find(Boolean)!),.006)}),
 rule('nobody near it',said(/Nobody has got near/),c=>{const q=c.went.filter(q=>!q.out).sort((a,b)=>a.faults-b.faults||a.time-b.time);return q[1].faults>q[0].faults||q[1].time-q[0].time>1.4}),
 rule('half way through the class',said(/Half way through the class|Half of them have gone/),c=>c.went.length*2===c.r.sit.start.of),
 rule('the leader’s score',at(new RegExp(`leads with ${N}|wins it with ${N}`)),(c,x)=>num(x[1]??x[2])===best(c).faults),
 rule('which number to go',at(new RegExp(`^${N} of ${N} in the ring|^Number ${N}(?: of| in the order)|^Round number ${N}|^(Second) to go|^(Third) in(?! the world)|, ${O} to go of`,'i'),'board','who','run'),(c,x)=>num(x[1]??x.slice(3).find(Boolean)!)===c.r.sit.start.pos),
 // The course.
 rule('how many fences',at(new RegExp(`^${N} fences, ${N} jumps, ${N} seconds`,'i')),(c,x)=>num(x[1])===Math.max(...efforts(c).map(g=>c.r.course.g[g].num))&&num(x[2])===efforts(c).length&&num(x[3])===c.r.course.limit),
 rule('how many jumps',at(new RegExp(`^${N} jumps in the jump-off|answer ${N} of them|you want ${N} good|^All ${N} of them|mistake in ${N} jumps|Short course, ${N} jumps`,'i')),(c,x)=>num(x.slice(1).find(Boolean)!)===efforts(c).length),
 rule('the time allowed',at(/(\d+) seconds (?:allowed|is the time)|^You have (\d+) seconds|about the (\d+) seconds|inside (\d+) seconds, or|^It is (\d+) seconds|limit was (\d+)/),(c,x)=>+(x.slice(1).find(Boolean)!)===c.r.course.limit),
 rule('it opens with',at(/(?:opens with an?|on to the first, an?|straight to an?|begin with a|starts over an?|vertical first|oxer first|^a (?=double to begin)) ?(oxer|vertical|double)?/i,'course','start'),(c,x)=>shape(c,efforts(c)[0])===(x[1]?.toLowerCase()??/(vertical|oxer) first/i.exec(c.t)?.[1].toLowerCase())),
 rule('it ends with',at(/finishes over an (oxer)|The last is a (vertical)|finish with a (double)|in the jump-off is an (oxer)|ends on a (vertical)/,'course'),(c,x)=>shape(c,efforts(c).at(-1))===x.slice(1).find(Boolean)),
 rule('the number of a fence',at(new RegExp(`water (?:is number|at) (\\d+)|treble, at (?:number )?(\\d+)|(?:an oxer|a vertical), number (\\d+)`),'course'),(c,x)=>efforts(c).some(g=>c.r.course.g[g].num===+(x[1]??x[2]??x[3])&&shape(c,g)===(x[1]?'water':x[2]?'treble':/oxer, n/.test(c.t)?'oxer':'vertical'))),
 rule('how many doubles',at(new RegExp(`${N} doubles`,'i'),'course'),(c,x)=>num(x[1])===new Set(efforts(c).filter(g=>partsOf(c,g)===2).map(g=>c.r.course.g[g].num)).size),
 rule('a treble or none',said(/treble/i,'course'),c=>{const g=efforts(c).find(g=>partsOf(c,g)===3),n=g===undefined?0:c.r.course.g[g].num,all=Math.max(...efforts(c).map(k=>c.r.course.g[k].num));return /no treble/i.test(c.t)?!n:/late/.test(c.t)?n>all*.55:/early/.test(c.t)?n>0&&n<all*.4:/half way/.test(c.t)?n>=all*.35&&n<=all*.65:n>0}),
 rule('turns each way',at(new RegExp(`^${N} turns? to the left, ${N} to the right`,'i'),'course'),(c,x)=>{const t=whole(c).reader.jumps.map(j=>j.turn);return Math.abs(t.filter(v=>v<-55).length-num(x[1]))<=1&&Math.abs(t.filter(v=>v>55).length-num(x[2]))<=1}),
 rule('jumps in the last line',at(new RegExp(`^${N} jumps in the last line|^${N} jumps on the way home|last line is ${N} jumps`,'i')),(c,x)=>num(x[1]??x[2]??x[3])===lastLine(c)),
 rule('how high it is built',at(/built up to (\d\.\d\d) m|vertical out there is (\d\.\d\d) m|, at (\d\.\d\d) m\.|in a class at (\d\.\d\d) m/),(c,x)=>{const h=efforts(c).filter(g=>shape(c,g)!=='water').map(g=>c.r.course.g[g].h);return close(Math.max(...h),+x.slice(1).find(Boolean)!,.006)}),
 rule('how many started',at(new RegExp(`^${N} starters in|^All ${N} have gone|one of ${N}, `,'i'),'course','board','who'),(c,x)=>num(x[1]??x[2]??x[3])===c.r.sit.start.of),
 // Venue, weather and light.
 rule('the light',said(/lights|tonight|good evening|sun is low|low sun|this afternoon|good afternoon|all afternoon|since breakfast|until supper/i),c=>/under (?:the )?lights/i.test(c.t)?show(c).light==='night':/tonight/i.test(c.t)&&['place','task'].includes(c.s.group)?show(c).light!=='day':/evening|sun/i.test(c.t)?show(c).light==='evening':/tonight/i.test(c.t)||show(c).light==='day'),
 rule('the weather',at(/\b(rain|raining|wet rails|wind|hot one|heat|cloud|misty)\b/i,'place'),(c,x)=>/no wind/.test(c.t)?show(c).indoor:show(c).weather===({rain:'rain',raining:'rain','wet rails':'rain',wind:'wind','hot one':'heat',heat:'heat',cloud:'heat',misty:'mist'} as Record<string,string>)[x[1].toLowerCase()]),
 rule('in a hall',said(/indoors|in a hall/i,'place'),c=>show(c).indoor),
 rule('under the sky',said(/cloud|sun|wind across|mist|rain/i,'place'),c=>!show(c).indoor||/no wind/.test(c.t)),
 rule('the footing',said(/studs|heel in|\bsand\b|\bgrass\b/i,'place','pair'),c=>/studs|heel|on grass|grass is what/i.test(c.t)&&!/sooner|rather/.test(c.t)?!show(c).sand:/sand/i.test(c.t)?show(c).sand:true),
 rule('a view',c=>c.s.group==='place'?Object.entries(views).find(([w])=>new RegExp(w,'i').test(c.t)) as unknown as RegExpExecArray??null:null,(c,x)=>x[1]===show(c).city),
 // The pair.
 rule('the last show',c=>['pair','run','who'].includes(c.s.group)&&!!horse(c).last&&c.t.includes(horse(c).last!.city)&&horse(c).last!.city!==show(c).city?new RegExp(`${N} faults|was ${N} in|^${N} in|finished ${O}|(clear)|(No faults)|(Eliminated|did not finish)|(They won)|(One down)|(big score)`,'i').exec(c.t)??[] as unknown as RegExpExecArray:null,(c,x)=>{const l=horse(c).last!,n=x[1]??x[2]??x[3];return n?!l.out&&l.faults===num(n):x[4]?!l.out&&l.place===num(x[4]):x[5]||x[6]?!l.out&&!l.faults:x[7]?!!l.out:x[8]?!l.out&&l.place===1:x[9]?l.faults===4:x[10]?l.faults>=12:true}),
 rule('a number in the world',at(new RegExp(`number (\\d+) in the world|World ranking for [^,]+, (\\d+)|are (\\d+) names on|^World number ${N},|number (one) in the world`)),(c,x)=>num(x.slice(1).find(Boolean)!)===rider(c).rank),
 rule('ranked',at(new RegExp(`(?:^|Ranked |says |points\\. |at )${O}(?:, and riding| this week|\\. The list| is where| do not get)`),'pair','run','who'),(c,x)=>num(x[1])===rider(c).rank),
 rule('high or low on the list',said(/top hundred|not ten riders|ten best on the list|well down the list|you do not get there on one horse/),c=>{const r=rider(c).rank??0;return /hundred/.test(c.t)?r>100:/not ten|ten best|top ten/.test(c.t)?r>=1&&r<=10:/one horse|few good horses/.test(c.t)?r<=20:r>=70}),
 rule('how old',at(new RegExp(`(?:^|\\. |Ash, |is |only |of |at |to |are |has the )${N}(?=[.,](?!\\d)| and| is no|-year| you|$)`,'i'),'pair'),(c,x)=>{const n=num(x[1]),t=c.t;return [horse(c).age,rider(c).age,rider(c).rank,horse(c).last?.faults,horse(c).last?.place,Math.round((horse(c) as {age?:number}).age??0)].includes(n)||n===1||/^Number/.test(t)}),
 rule('form',said(/\bin form\b|riding well for|going well lately|good run of results|when it is going like this|not been running|thin few weeks|quiet month|not been kind|since a good result/i,'pair'),c=>/not been|hard few|needs a good|quiet|since a good/i.test(c.t)?(rider(c).form??0)<=-5:(rider(c).form??0)>=5),
 rule('won here before',said(/won here|has won in this one|won this class before|won here before/i),c=>(rider(c).wins??0)>0||!!rider(c).champion),
 rule('won it last year',said(/a year ago|Last year .* won|The holder/),c=>!!rider(c).champion),
 rule('a fast one',said(/rides forward|fast by habit|name for being quick|one of the fast ones|this could be quick|likes? to go forward|usual pace/i),c=>(rider(c).quick??0)>=4),
 rule('a coat',at(/\b(dapple|chestnut|white socks|grey)\b/i,'pair'),(c,x)=>new RegExp(x[1],'i').test(horse(c).colour??'')),
 rule('sex',at(/(?:^|with a |, ask a |this )(mare|stallion|gelding)s?\b/i,'pair'),(c,x)=>horse(c).sex===x[1].toLowerCase()||/tell a gelding/i.test(c.t)&&horse(c).sex==='mare'),
 // The way to the next fence.
 rule('strides on the walk',at(new RegExp(`^${N} strides to the|^${N} to the vertical|^${N} strides, then|^${N} strides here`,'i'),'next'),(c,x)=>num(x.slice(1).find(Boolean)!)===walked(c,c.last?.gate,ahead(c))),
 rule('strides after it',at(new RegExp(`(?:, |then |it is |only |short |the |The |normal |walked |vertical )${W}(?: short)?(?: strides|\\.| after| from| to \\d)`),'next'),(c,x)=>num(x[1])===1||[walked(c,ahead(c),following_(c)),walked(c,c.last?.gate,ahead(c)),walked(c,ahead(c),ahead(c,2)),walked(c,ahead(c,2),ahead(c,3)),walked(c,ahead(c,3),ahead(c,4))].includes(num(x[1]))),
 rule('how the line rides',at(/\b(long|short|normal)\b/i,'next'),(c,x)=> /longer|shorter|would not be long|short canter|too short|short line|bit short|a bit long|long way|long time|normal two|for a|a short|on a normal/i.test(c.t)&&!/short \w+ after/.test(c.t)||rides(c,x[1].toLowerCase(),...(/in the double/.test(c.t)?[ahead(c),ahead(c,2)]:[out_(c),following_(c)]))),
 rule('inside the double',at(/two strides (?:inside|to repair)|(one)[- ]stride (?:double|in there)|two strides in the double|two strides and two|Two strides, and it is a normal two/i,'next'),(c,x)=>/and two|Two strides, two strides/.test(c.t)?walked(c,ahead(c),ahead(c,2))===2&&walked(c,ahead(c,2),ahead(c,3))===2:walked(c,ahead(c),ahead(c,2))===(x[1]?1:2)),
 rule('height and width',at(/(\d\.\d\d) m/,'next','jump','detail','rail','later','why'),(c,x)=>[ahead(c),c.last?.gate,c.of?.gate].some(g=>g!==undefined&&[c.r.course.g[g].h,c.r.course.g[g].l].some(v=>close(v,+x[1],.006)))),
 rule('one metre sixty',said(/One metre sixty/i),c=>[c.s.group==='next'?ahead(c):(c.of??c.last)?.gate].every(g=>g!==undefined&&close(c.r.course.g[g].h,1.6,.006))),
 rule('nobody there yet',said(/nobody has had (?:it|\d+[A-C]?|a rail there|down|the next one down)|that nobody has had down|No trouble at this double/i,'next'),c=>{const g=ahead(c);return g!==undefined&&!cost(c,String(c.r.course.g[g].num))}),
 rule('down there so far',at(new RegExp(`${N} (?:rails there|down there|down at|of them have had it|times today this next|rails on its|of the \\w+ rails today)|taken ${N} rails|likes\\. ${N} rails`,'i'),'next'),(c,x)=>num(x[1]??x[2]??x[3])===cost(c,String(c.r.course.g[ahead(c)].num))),
 rule('the hard one',said(/more than any other fence today|bogey fence|Why is everybody|the hard one|name for itself|has been falling|one they are all afraid of|has done the damage/i,'next','jump','neat','rail'),c=>{const g=c.s.group==='next'?ahead(c):c.last?.gate;return g!==undefined&&worst(c,nameOf(c,g))}),
 rule('all of them in a row',at(new RegExp(`last ${N} riders have all hit|^${N} in a row have`,'i')),(c,x)=>{const n=num(x[1]??x[2]),q=earlier(c).slice(-n);return q.length===n&&q.every(r=>r.reader.jumps.some(j=>j.down&&efforts(c).indexOf(j.gate)>=0&&nameOf(c,j.gate).startsWith(String(c.r.course.g[ahead(c)].num))))}),
 rule('it beat the one before',said(/had this next one down|one that beat|took care of|hit this one, and/,'next'),c=>{const p=earlier(c).at(-1),g=ahead(c);return !!p&&named(c.t,p.sit.rider.name)&&p.reader.jumps.some(j=>j.gate===g&&(j.down||j.wet))}),
 rule('jumps in the line',at(new RegExp(`${N} (?:jumps one after|efforts in this next|in a row\\.|efforts\\.|to come\\.|jumps in one line)|line now, ${N} jumps`,'i'),'next'),(c,x)=>num(x[1]??x[2])===chain(c,ahead(c))),
 rule('the last line',said(/last line|turning for home|home from here|the way home/i,'next'),c=>{const e=efforts(c);return chain(c,ahead(c))===e.length-e.indexOf(ahead(c))}),
 rule('off which rein',at(/off the (left|right) rein|(left|right)-handed/i,'next','turn','detail','why','later'),(c,x)=>{const j=c.s.group==='next'||c.s.group==='turn'?c.next:c.of??c.last;return !j||(j.turn<0?'left':'right')===(x[1]??x[2]).toLowerCase()}),
 rule('there is a turn',said(/\bturn\b|corner/i,'next','turn'),c=>!c.next||Math.abs(c.next.turn)>50||/no turn|out of the turn/.test(c.t)),
 rule('half a circle',said(/half a circle|end of the ring|roll-back/i,'turn'),c=>!c.next||Math.abs(c.next.turn)>(/More than half/.test(c.t)?190:135)&&(!/roll-?back/i.test(c.t)||!!c.cls.made||c.next.radius<11)),
 rule('change of rein',said(/change the rein|change of rein|Still on the/i,'turn'),c=>!c.next||!c.last||(Math.sign(c.next.turn)===Math.sign(c.last.turn))===/Still/.test(c.t)),
 rule('a tight one',said(/tight, this one|sharp one/i,'turn'),c=>!c.next||!!c.cls.made||c.next.radius<11),
 // The jump that has just been.
 rule('praise for one that stayed up',c=>['neat','jump','rub'].includes(c.s.group),c=>!!c.last&&!c.last.down&&!c.last.wet),
 rule('over the water',said(/feet dry|dry feet|splash|puddle|\bwater\b|Rode for it|^Bold\.|Now come back/i,'neat','jump'),c=>c.last?.kind==='water'),
 rule('over the oxer',said(/\boxer\b|spread|width|across it|back bar|wide enough|wide fences/i,'neat','jump'),c=>c.last?.kind==='oxer'||/safe over the wide/.test(c.t)),
 rule('over the vertical',said(/upright|vertical/i,'neat','jump'),c=>c.last?.kind==='vertical'||/safe over the up/.test(c.t)),
 rule('the first fence',said(/^The first is|One jumped|Under way\.|^Settle|That helps|Good start|first fence|first down|opening|at the first\b|^Fence one|very first|before the round has/i,'neat','jump','rail'),c=>c.jumps.length===1),
 rule('the second fence',said(/^Second fence|^Two jumped/),c=>c.last!.label==='2'),
 rule('through a combination',said(/both parts|the double\.|in, and out|two clean jumps|through the double|over the second|middle of both|the way in decides|out of the double|out clean|straight in, straight out|second part was/i,'neat','jump'),c=>c.last!.part>1&&!c.down.some(j=>parseInt(j.label)===parseInt(c.last!.label))),
 rule('through the treble',said(/all three|A, B and C|treble is done|good treble|in a treble/i,'neat','jump'),c=>c.last!.part===3&&!c.down.some(j=>parseInt(j.label)===parseInt(c.last!.label))),
 rule('plenty of air',said(/lovely jump|high, that|lots of room|loads of air|he is flying|she is jumping(?! well enough)|up in the air|big jump from|plenty of height|pony and trap|that high|that much room|room to spare|looked over it|nice shape|that is nice|good girl|good boy|no trouble\.|jumped it well|up and over\.|good oxer|scope|warm-up fence|well alone/i,'neat','jump'),c=>c.last!.air>=(/lovely|high, that|lots|loads|look at the room|flying|is jumping(?! well)|in the air|big jump|plenty|pony|that high|that much|scope/i.test(c.t)?.235:.1)),
 rule('close to the rail',said(/close, that|whisker|just about|^lucky|was close|no daylight|nothing in it there|close at the first|low\. I|Lower over/i,'neat','jump'),c=>c.last!.air<=(/first|low|Low/.test(c.t)?.085:.047)),
 rule('in balance',said(/in balance\.|hold that|keep that canter|kept the canter|off the hocks|would be in balance|that is the canter|under him\.$|under her\.$|every stride the same|^good balance|on his hocks|on her hocks/i,'neat','jump','turn'),c=>c.last!.balance>=.8),
 rule('out of balance',said(/sit up now|get (?:him|her) back|bit strong|whoa|a bit strong|falling in|lost some balance|leaning|on the forehand|jumping off the forehand|^Strong/i,'neat','jump','turn','next'),c=>c.last!.balance<.87),
 rule('too slow',said(/more leg(?! there from)|keep going|^go on\.|^leg on\.|underpowered|behind the leg|front of the leg\.$|needs a bit more canter|gear for the oxer|needs some leg|bit of leg here/i,'neat','jump','turn','next'),c=>c.last!.speed<even(c)*1.005),
 rule('too quick',said(/^easy\.|whoa|bit strong|a lot of canter for|lot of pace here|too much for that corner|take a pull|^Strong|came? back a bit/i,'neat','jump','turn'),c=>c.last!.speed>even(c)*1.1),
 rule('the biggest vertical',said(/biggest vertical on|full height/i),c=>{const g=c.s.group==='next'?ahead(c):c.last!.gate;return efforts(c).filter(k=>shape(c,k)==='vertical'||partsOf(c,k)>1&&c.r.course.g[k].l<=.01).every(k=>c.r.course.g[k].h<=c.r.course.g[g].h+.001&&(/full/.test(c.t)||k===g||c.r.course.g[k].h<c.r.course.g[g].h))}),
 rule('fell for others',at(new RegExp(`^${N} have had this oxer|down ${N} times\\.|plain to ${N} of|has had ${N} rails off|^${N} riders have had that down|B element\\. ${N} had|^${N} had \\S+ down before`,'i'),'jump','rub','rail','later'),(c,x)=>num(x.slice(1).find(Boolean)!)===(c.falls[(c.of??c.last)!.gate]??0)),
 rule('it has cost people',said(/double has cost people|past the bogey|not this time|that one stays|gets by the bogey|not the first today/i,'jump','neat','later'),c=>partsOf(c,(c.of??c.last)!.gate)>1?cost(c,String(parseInt((c.of??c.last)!.label)))>1:(c.falls[(c.of??c.last)!.gate]??0)>1),
 rule('the first at this one',said(/first anybody has had|first time \S+ has come down|nobody else has touched/i,'rail'),c=>!(c.falls[c.of!.gate]??0)&&(!/touched/.test(c.t)||earlier(c).every(r=>!r.reader.jumps.some(j=>j.gate===c.of!.gate&&j.touched)))),
 rule('again',said(/ again\.|Of course it is|does it again|Another one (?:at|for)/i,'rail'),c=>(c.falls[c.of!.gate]??0)>0||!/\d/.test(c.t)),
 rule('riders had it down',at(new RegExp(`^${N} riders now|^${N} rails at|^That makes ${N} |That is ${N} now|^${N} times now|^${N} at one fence`,'i'),'rail','later','why'),(c,x)=>num(x.slice(1).find(Boolean)!)===(c.falls[c.of!.gate]??0)+1),
 // Against the others and against himself.
 rule('widest',said(/wider than anybody|lot of room taken/i,'jump'),c=>c.went.every(q=>q.radius?.[c.last!.gate]===undefined||q.radius[c.last!.gate]<c.last!.radius)),
 rule('shortest turn',said(/braver turn than|turned inside where/i,'jump'),c=>c.went.every(q=>q.radius?.[c.last!.gate]===undefined||q.radius[c.last!.gate]>c.last!.radius)),
 rule('first or last to here',said(/sooner on the clock|quickest we have had|ahead of everybody at|Quicker than anybody to|The slowest so far/,'jump'),c=>{const t=reach(c.r,c.last!.gate)!,o=earlier(c).flatMap(r=>reach(r,c.last!.gate)??[]);return /slowest/.test(c.t)?o.every(v=>v<t):o.every(v=>v>t)}),
 rule('still clear here',at(new RegExp(`^${N} riders got this far|^Only ${N} before|^${N} were clear at this`,'i'),'jump'),(c,x)=>{const g=c.last!.gate;return num(x[1]??x[2]??x[3])===earlier(c).filter(r=>r.reader.jumps.some(j=>j.gate===g&&j.land)&&!r.reader.jumps.some(j=>j.gate<=g&&(j.down||j.wet))&&!r.reader.moments.some(m=>m.kind==='stop'&&m.gate<=g)).length}),
 rule('against the one before',at(/(?:was |^)(half a second|a tenth|\S+)(?: tenths)?(?: of a second| seconds)? (?:slower to this|behind where|quicker (?:than|to here))/i,'jump','time'),(c,x)=>{const p=earlier(c).at(-1),g=c.last!.gate,a=reach(c.r,g),b=p&&reach(p,g),v=gap(c.t,x[1]);return a!==undefined&&b!==undefined&&close(Math.abs(a-b),v,.12)&&(/slower to|quicker than|up on/.test(c.t)?a<b:a>b)}),
 rule('metres a minute',at(/(\d+) metres a minute/i),(c,x)=>/less and we|Ten metres/.test(c.t)||close(c.last!.speed*60,+x[1],1)||close(even(c)*60,+x[1],3)),
 rule('quicker or slower than before',said(/^Quicker to|pace is coming up|canter has opened up|taken the pace down|slowed it right|^Slower to that|leg on, and quite right/i,'jump'),c=>!!prior(c)&&(c.last!.speed>prior(c)!.speed)===/Quicker|coming up|Picking up|getting quicker|more leg|opened|leg on/.test(c.t)),
 rule('better or worse than before',said(/canter has got better|got (?:him|her) back\. Compare|more like it|heavy at the last|bit of balance has gone since|starting to lean|Not as good as the one before/i,'jump'),c=>!!prior(c)&&(c.last!.balance>prior(c)!.balance)===/better|back|more like|heavy/.test(c.t)),
 rule('as walked',said(/on the walk\.|no argument|walks \w+, and it rides|came to (?:her|him|them)\.|quiet strides|made them fit|not in a hurry|nobody had to pull|horse counts them/i,'line'),c=>c.last!.strides===c.last!.walked),
 rule('every number of strides',c=>c.s.group==='line'?[...c.t.replace(/^(One, two, t|T)hree, four, five|half a second|three times|In a five|In a three|one out|extra one|one of|one in\b|next one|the first|another one|this one|One stride (?:out|fewer)|one more|One,|\bno\b/gi,'').matchAll(new RegExp(`\\b${N}\\b(?! (?:metres|seconds))`,'gi'))].map(q=>q[1]) as unknown as RegExpExecArray:null,(c,x)=>{const o=earlier(c).flatMap(r=>r.reader.jumps.filter(j=>j.gate===c.last!.gate&&j.related).map(j=>j.strides)),usual=[...new Set(o)].sort((a,b)=>o.filter(v=>v===b).length-o.filter(v=>v===a).length)[0];return x.every(v=>[c.last!.strides,c.last!.walked,usual,o.filter(v=>v===usual).length].includes(num(v)))}),
 rule('what the others ride there',said(/Most of them have done|nearly everybody|nearly all done|have ridden .* there|Everybody does|nobody else has done that/,'line'),c=>{const o=earlier(c).flatMap(r=>r.reader.jumps.filter(j=>j.gate===c.last!.gate&&j.related&&j.land).map(j=>j.strides)),mine=c.last!.strides,same=o.filter(v=>v===mine).length;return /nobody else/.test(c.t)?!same:/Most of|nearly all|^Nearly everybody has|, and nearly everybody has/.test(c.t)?same<o.length*.5:same>=o.length*.5}),
 rule('one, two, three, four, five',said(/^(One, two, t|T)hree, four, five/,'line'),c=>c.last!.strides===5),
 // The clock.
 rule('behind the clock',at(new RegExp(`^${N} behind the|clock by ${N}|slow\\. ${N} seconds|and ${N} seconds over`,'i'),'time'),(c,x)=>c.m!.pace>0&&Math.ceil(c.m!.pace)===num(x.slice(1).find(Boolean)!)),
 rule('level with the clock',said(/right on the time|level with the clock/i,'time'),c=>Math.abs(c.m!.pace)<1.3),
 rule('time to spare',said(/well up on|comfortable on|no hurry|well inside|clock is on|(?<!so the )time is fine|no worry about|time to go wide|the time is there|safe on time|clock is no trouble|trot the last/i,'time'),c=>c.m!.pace<(/trot/.test(c.t)?-12:-2.4)),
 rule('losing time',said(/losing time|turns that are slow|Go a bit\.|has to choose|keep an eye on the time|time is going to come/i,'time'),c=>c.m!.pace>-1.6),
 rule('against the leader',at(/^(\S+(?: a second| tenths?)?) (?:up on|down on|ahead, and|seconds to find on)|by (\S+(?: a second| tenths?)?)\.$|far\. (\S+(?: a second| tenths?)?)|Nothing in it\. (\S+(?: a second| tenths?)?) the/i,'time'),(c,x)=>{
  // The first one of a jump-off has nobody in front of him, only the clock.
  if(!best(c))return / on the clock/.test(c.t)||c.r.sit.class.stage!=='jumpoff'
  if(c.r.sit.class.stage!=='jumpoff'||!c.t.includes(best(c).name)&&/ on /.test(c.t))return true;const v=gap(x.slice(1).find(Boolean)!,x.slice(1).find(Boolean)!.split(' ')[0]),b=best(c),r=earlier(c).find(q=>q.sit.rider.name===b.name)!,d=reach(c.r,c.last!.gate)!-reach(r,c.last!.gate)!;return close(Math.abs(d),v,.11)&&(d<0)===/up on|Faster|ahead, and|up, and|right side/.test(c.t)}),
 // The round.
 rule('how many jumped',at(new RegExp(`clear at the ${O}|tidy ${N} jumps|and ${N} jumps behind|come ${N} jumps|^${N} jumped, `,'i'),'run'),(c,x)=>num(x.slice(1).find(Boolean)!)===efforts(c).length-toGo(c)),
 rule('how far round',at(/(third) of the way|(Two thirds) done|(half way)/i,'run','neat'),(c,x)=>{const q=1-toGo(c)/efforts(c).length;return x[1]?q>.28&&q<.43:x[2]?q>.61&&q<.74:q>=.5&&q<.71}),
 rule('jumps left',at(new RegExp(`Clear, ${N} left|crossed off\\. ${N} to|board and ${N} between|rails, and ${N} chances|and ${N} (?:jumps left|to jump|still to|to go)|canter for ${N} more|touches, ${N} jumps|with ${N} to|then ${N} jumps in one|(?<!line )now, ${N} jumps|jumped, ${N} more|and ${N} still to jump|(three|two|four) to go\\.$|^(one|four) left|^${N} to jump`,'i'),'run','next','turn','neat','rail','jump','time'),(c,x)=>num(x.slice(1).find(Boolean)!)===toGo(c)),
 rule('only one rail',said(/^One rail is all|Just the one down|one hole in it|One mistake, and|A rail for|^The rail was at|^Without|Since that rail|since that rail/i,'run'),c=>c.down.length===1),
 rule('where the rail was',at(new RegExp(`(?:rail was at|Without|board since|down since|down, at) ${L}`),'run'),(c,x)=>c.down.at(-1)?.label===x[1]),
 rule('second or later rail',said(/^two down|^another\.|^and another|^and (?:again|another)|second rail|two is a long way|for the fence crew|^three down|sort of round|oh dear|two down for/i,'rail','run'),c=>c.down.length>=(/three down|sort of|oh dear|^and another\.$/i.test(c.t)?3:2)&&(!/^two|second/i.test(c.t)||c.down.length===2)),
 rule('the clear round has gone',said(/not clear any more|there goes the clear|clear has gone|out of the jump-off|first of the round|win\. It has gone|lead gone|^No\.$|one fence from a clear|sit back down|riding for a place/i,'rail'),c=>c.down.length===1&&!c.jumps.some(j=>j.wet)),
 rule('close to home',said(/^The last fence\. It|at the last\b|one fence from|so close to home/i,'rail','rub'),c=>toGo(c)<=(/home/.test(c.t)?3:0)),
 rule('it was up to him to win',said(/lead gone|the win\. It|sit back down/i,'rail'),c=>c.went.some(q=>!q.out&&!q.faults)),
 rule('how many touches',at(new RegExp(`^${N} rubs|^${N} times (?:he|she|it|the horse) has touched|^${N} touches|one of them (was) touched`,'i')),(c,x)=>c.jumps.filter(j=>j.touched&&!j.down).length===(x[4]?1:num(x.slice(1).find(Boolean)!))),
 rule('the round is still clear',said(/clear round is still alive|on course for a clear|jump-off in sight|chance\.$|Zero on the board|Nothing on the floor|All of it up|every one so far|still clear against/i,'rub','run'),c=>!c.down.length&&!c.jumps.some(j=>j.wet)),
 rule('two in that line',said(/both down|two gone|both of them\.|both on the ground|two down in that|two in a row|eight faults in the space|cost .* eight faults|both parts of/i,'recap'),c=>{const [a,b]=c.down.slice(-2);return !!b&&c.jumps.filter(j=>j.land>a.land&&j.land<=b.land).every(j=>j.related)}),
 rule('named rails',c=>c.s.group==='recap'?[...c.t.replace(/^Make that \d+/,'').matchAll(/\b(\d+[A-C]?)\b/g)].map(q=>q[1]) as unknown as RegExpExecArray:null,(c,x)=>x.every(v=>c.down.some(j=>j.label===v)||c.jumps.some(j=>j.wet&&j.label===v))),
 rule('rails at the end',at(new RegExp(`with ${N} rails? behind|^${N} rails to put|^(Two) down\\. Eight|^(Three) down for|^(Two) rails too many|hits ${N} does|^${N} rails, |^${N} of the \\S+ came down|there were ${N} of them|end of it\\. ${N} down|After ${N} down`,'i'),'end','sum','why'),(c,x)=>c.down.length===num(x.slice(1).find(Boolean)!)),
 rule('one rail and no more',said(/One rail\.|Just \S+\. Four|that did it|one rail short|all at \d|everything else stayed|one mistake in|one down, and out|four faults in it|^One fence\. |clear all the way to|only the last/i,'end','sum'),c=>c.down.length===1&&c.end!.faults===4&&(!/(?:Just|was|all at|ride|from|about|, at) \d/.test(c.t)||c.t.includes(c.down[0].label))&&(!/the last/.test(c.t)||c.down[0].last)),
 rule('nothing touched',said(/nothing touched|every rail that|no rescue|never once had to|round to copy|very good horse|how the course was meant/i,'end','sum'),c=>!c.jumps.some(j=>j.touched)),
 rule('only the clock',said(/time fault\.|slow round them|No rails, but|All up, and still|every fence up and|there is your fault|over the time in the/i,'end','sum'),c=>!c.down.length&&c.end!.clock>c.r.course.limit),
 rule('in hand at the end',at(new RegExp(`${N} seconds (?:to spare|inside(?! the time, without)|under the time|inside the time)|but ${N} over the time`,'i'),'end','sum'),(c,x)=>num(x[1]??x[2])===(x[1]?Math.floor(c.r.course.limit-Math.round(c.end!.clock*100)/100):Math.ceil(Math.round(c.end!.clock*100)/100-c.r.course.limit))),
 rule('the place for now',at(new RegExp(`and ${O} (?:for now|place)|on the floor\\. ${O}|clear\\. ${O}, with|\\d\\. ${O}\\.$|^${O}, \\S+ behind`,'i'),'end'),(c,x)=>num(x.slice(1).find(Boolean)!)===1+c.r.sit.went.filter(q=>!q.out&&(q.faults<c.end!.faults||q.faults===c.end!.faults&&q.time<c.end!.clock-.004)).length),
 rule('the win',said(/^It is .*It is over|wins it from the last|that winner|and that wins it|quick enough\. .* has won|has won\.$/,'end','sum'),c=>c.r.sit.start.pos===c.r.sit.start.of),
 rule('out',said(/eliminated|The bell|Twice is too|Two stops|second refusal/i,'out'),c=>c.r.reader.moments.filter(m=>m.kind==='stop').length>=2),
 rule('after two stops',said(/After the second one|Something was not right|Go home, jump something small/,'sum'),c=>c.r.reader.moments.filter(m=>m.kind==='stop').length>=2),
 // What all the rails of a round have in common.
 rule('which ones fell',at(/^(?!\d+\.\d+\. )(\d\S*(?:, \d\S*)*(?: and \d\S*)?)(?=\. (?:Eight|Twelve)|\.? (?:were the|down))|finishes\. (\d.*) down, the rest|for \S+, from (\d.*)\.|^Twelve\. (\d.*)\./,'end'),(c,x)=>{const n=x.slice(1).find(Boolean)!.replace(/\.$/,'').split(/, | and /);return n.length===c.down.length&&n.every(v=>c.down.some(j=>j.label===v))}),
 rule('all in the turns',said(/both of them came out of a turn|The turns cost|cut the turns and you pay/,'sum'),c=>c.down.length>1&&c.down.every(j=>j.radius<13&&j.balance<.57)),
 rule('all too early',said(/Both times the leg/,'sum'),c=>c.down.length===2&&c.down.every(j=>j.aid<.4)),
 rule('two reasons',said(/two different reasons/,'sum'),c=>c.down.length===2&&(c.down[0].aid<.4)!==(c.down[1].aid<.4)||c.down.length===2&&c.down.some(j=>j.balance>=.55||j.radius>=13)),
 rule('a flat canter all round',said(/It was a flat canter|through twenty turns|comes from the same thing|so much balance/,'sum'),c=>c.down.length>0&&c.down.every(j=>j.balance<.57)),
 rule('all of them behind',said(/Every one of those went behind/),c=>c.down.length>1&&c.down.every(legs)),
 rule('beaten',said(/Clear twice, and beaten|half second back/),c=>c.end!.faults===0&&c.r.sit.went.some(q=>!q.out&&!q.faults&&q.time<c.end!.clock)),
 // Words that only fit one kind of moment.
 rule('what comes next',c=>c.s.group==='next'&&!/after|behind it|later|on to the double|strides to the|, \w+ strides|then a|ones|jumps|in this line/i.test(c.t)?/\b(double|treble|water|oxer|spread|wide one|vertical|upright|one pole)\b/i.exec(c.t):null,(c,x)=>shape(c,ahead(c))===({spread:'oxer','wide one':'oxer',upright:'vertical','one pole':'vertical'} as Record<string,string>)[x[1].toLowerCase()]||shape(c,ahead(c))===x[1].toLowerCase()||x[1].toLowerCase()==='oxer'&&c.next?.kind==='oxer'||/vertical|upright/i.test(x[1])&&c.next?.kind==='vertical'),
 rule('good boy, good girl',at(/^Good (boy|girl)\.|^Get (him|her) back\./,'neat'),(c,x)=>(horse(c).sex==='mare')===(x[1]==='girl'||x[2]==='her')),
 rule('the middle one',said(/^The middle one|middle of the treble/,'rail'),c=>c.of?.part===2&&c.of.parts===3),
 rule('the last of three',said(/last of three|last part of the treble/i,'rail'),c=>c.of?.part===3),
 rule('the way in, the way out',at(/\bway (in|out)\b/,'rail'),(c,x)=>x[1]==='in'?c.of?.part===1:c.of!.part===c.of!.parts),
 rule('a front leg',said(/^In front\.|knee in the rail/,'rail'),c=>!legs(c.of)),
 rule('a turn behind him',said(/out of the turn and up|round the corner and|tight turn, and|turn like that|on the way round|with a wider turn|no straight ground|still on the bend|only \w+ metres to look/i,'jump'),c=>Math.abs(c.last!.turn)>55&&(!/tight/i.test(c.t)||c.last!.radius<11)),
 rule('compared turns are turns',said(/tightest line|turned shorter|braver turn|turned inside|Wider than anybody|lot of room taken/i,'jump'),c=>Math.abs(c.last!.turn)>55&&c.went.filter(q=>q.radius?.[c.last!.gate]!==undefined).length>=5),
 rule('he is one of the clear ones',said(/got this far without a fault|have been clear at this fence|clear at this fence and only|quickest we have had to this point, and clear|so far, so good|without a word from the fence|Not many clear at this point|against the clock\.$|a clear here goes|quiet round, this/i,'jump','run'),c=>!c.down.length&&!c.jumps.some(j=>j.wet)),
 rule('nobody clear before a jump-off clear',said(/A clear here goes to the top|No time on the board yet/i),c=>c.r.sit.class.stage==='jumpoff'&&!clears(c)&&(!/no time/i.test(c.t)||!c.went.length)),
 rule('two or more down',said(/Same mistake, different|ride for the horse\.$|has had better days|nobody in the ring is counting|You cannot say .* is not trying|there are none\.|tight in the back|rails know it/i,'run','why'),c=>c.down.length>=(/better days|for the horse|counting|round now|day, this/.test(c.t)&&!/Four faults/.test(c.t)?3:2)||/Four faults, so/.test(c.t)),
 rule('the second half',said(/second half is where|hard end of the course still/i,'run'),c=>{const q=1-toGo(c)/efforts(c).length;return /second half|how fit/.test(c.t)?q>.38:q<.7}),
 rule('why: the turn',said(/\bcorner\b|(?:in|that|same|finish the|wider|into the|Turns? like) turn|came round on|fell in, and|still leaning/i,'why'),c=>!!c.last&&Math.abs(c.last.turn)>55&&c.last.radius<13&&c.last.balance<.57),
 rule('why: balance',said(/running\.? |too much on the forehand|gone flat|^Sit up|long and low|got strong|landing was not|when the balance|with the balance|front end is so busy/i,'why'),c=>!!c.last&&c.last.balance<.57),
 rule('why: too soon',said(/stride too soon|on too early|rider’s rail|could not wait|question came too soon|ask at the wrong|stride early with|half-timed|asked on one|hurry a horse at the base|did something\.|sitting still when/i,'why'),c=>!!c.last&&c.last.aid<.4),
 rule('why: too little canter',said(/canter for that width|off a canter like that|wants to be ridden at|missing was length|engine was idling|Holding, holding|lands past it|no reach in it/i,'why'),c=>c.last?.kind==='oxer'&&c.last.speed<5.8),
 rule('why: no time between',said(/between the two\./,'why'),c=>!!c.last?.related&&c.last.strides<=3),
 rule('why: the back bar',said(/trouble with a back bar|on the way down/i,'why'),c=>c.last?.kind==='oxer'&&c.last.plane===1),
 rule('why: no reason',said(/exactly the same way|nothing wrong with the ride|stay up\.$|no excuse|a cheap one/i,'why'),c=>!!c.last&&c.last.aid>=.4&&c.last.balance>=.55),
 rule('many there today',said(/everybody has trouble at|put a chair down|watched it, and down|out of ways to explain|still had to go I would think|anywhere else in this ring|knew about \S+, and every|same place, same noise|canter is worst/i,'why'),c=>(c.falls[c.last!.gate]??0)>=3),
 rule('double after double',said(/^Double after double/),c=>new Set(efforts(c).filter(g=>partsOf(c,g)===2).map(g=>c.r.course.g[g].num)).size>=4),
 rule('a long round',said(/a long round|finish at last|^It is over\. \w+\.|not today\.$|nobody is going to frame|got away from|a day to forget|ride for the finish|hard to watch|do not jump\. You/i,'end','sum'),c=>c.end!.faults>=12),
 rule('hard to beat',said(/hard to beat|good enough\?|the whole secret|new time to beat|goes to the top|still room on that time/i,'end','sum'),c=>c.r.sit.went.every(q=>q.out||q.faults>c.end!.faults||q.faults===c.end!.faults&&q.time>=c.end!.clock-.01)),
 rule('clear twice',said(/two clear rounds in one day|clear twice today|double clear, and/i,'end','sum'),c=>c.r.sit.class.stage==='jumpoff'&&c.end!.faults===0),
 rule('fast but not clear',said(/quick enough\. That is what|^Fast, with one|win and you hit one/i,'end','sum'),c=>c.end!.faults>0&&(!/quick enough/.test(c.t)||c.end!.clock<best(c).time)),
 rule('the others are still to jump',said(/^You can only put pressure|let them all chase|people who still have to go|one for the notebook/i),c=>c.r.sit.start.pos<c.r.sit.start.of&&(!/pressure|chase/.test(c.t)||c.r.sit.start.pos===1)),
 rule('a clear just before',said(/clear round settles|makes a clear look/i,'task'),c=>{const p=c.went.at(-1);return !!p&&!p.out&&!p.faults}),
 rule('only this stage',c=>/\b(jump-off|first round|short course|second bell|leader)\b/i.test(c.t)&&/^(?:back comes|once more|in again|a second bell|no faults the first)|short course|second bell|in a jump-off you/i.test(c.t),c=>c.r.sit.class.stage==='jumpoff'),
 rule('a second one',said(/^A second one/,'why'),c=>c.down.length===2),
 rule('got round',at(/brought \w+ home|expect four less|from a round like that|kept jumping|got round\.|through the flags|is round, with|got to the end of it/i,'end','sum'),c=>c.end?.kind==='finish'),
 rule('the clock too early',c=>c.s.group==='time',c=>c.jumps.length>1),
 rule('the slot is filled',()=>true,c=>!/[{}|+]|undefined|NaN|Infinity|  /.test(c.t)&&!/(?<![\p{L}\d])a (?=[aeio]|8|11\b|18\b)(?!one\b)/iu.test(c.t.replace(/\bA (?=and|element)/g,''))&&!/(?<![\p{L}\d])an (?![aeiouh8]|11|18|x)/iu.test(c.t)&&!/\b(they|we|you) (is|was|has)\b/i.test(c.t.replace(/of them/g,'')))
]
// The same claims in other words. One number, one name or one side to a wording,
// and it goes to the check of the rule it belongs to.
const F='(\\d+[A-C]?)'
const also:[string,RegExp,...string[]][]=[
 ['left or right',/(?:^|turning )(left|right)(?: turn|,)/i,'turn'],['off which rein',/^(left|right) turn to/i,'turn'],
 ['clean since',new RegExp(`^${N} in a row now without`,'i')],
 ['mare, gelding, stallion',/(\b)(mare|stallion)(?=, so|, this|’s got a bit| who really|\.? You)/i,'pair'],
 ['time in hand',new RegExp(`^${N} (?:seconds )?up (?:on the time|already)`,'i'),'time'],
 ['the worst fence',new RegExp(`down at ${F} (?:now\\. That is the most|today, more than)|^${F} is the one they|walk ${F} again|thinking about ${F} by now|^${F} has been down .* easily`),'board','task'],
 ['the two worst',new RegExp(`It is ${F} and ${F} they are having`)],
 ['all rails',new RegExp(`^${N} rails so far`,'i'),'board'],
 ['feet in the water',new RegExp(`the water\\. ${N} have had`,'i')],['nobody in the water',/Nobody has been in (?:it|the water)/i],
 ['the treble’s rails',new RegExp(`^${N} rails at the treble`,'i')],
 ['the last fence’s rails',new RegExp(`last fence has been down ${N}|^${N} down at the last`,'i')],
 ['the first fence’s rails',new RegExp(`^${N} have had the first one`,'i')],
 ['on four faults',new RegExp(`same as ${N} others|^${N} others have done the same|^${N} (?:of them |riders )?on four`,'i')],
 ['with none',new RegExp(`four faults, ${N} clear|^${N} in the jump-off|^${N} already through|only ${N} at the end, so|gone, ${N} in the|way through\\. ${N} clear|^That is ${N} clear from`,'i'),'board','task','jump'],
 ['the share of clears',/Too hard|good course, I|which is about right|that is quite a lot|long jump-off|More than I thought/,'board','task'],
 ['over the time',new RegExp(`^${N} riders have had time faults|^${N} have been over it|tight, ${N} have been`,'i')],
 ['still to come',new RegExp(`\\. ${N} more after this|^${N} still to come|^${N} left in the first|^${N} more after this`,'i'),'board','task','who'],
 ['the last clear',new RegExp(`^${N} rounds since|First one in ${N} rounds|^${N} since we last`,'i')],
 ['clear rounds in a row',new RegExp(`That is ${N} clears in a row`,'i')],
 ['after what came before',/Straight after that clear|Rails are back up|putting the rails back/,'who'],
 ['which number to go',new RegExp(`^Number ${N} to go|up to number ${N}\\.`,'i'),'who'],
 ['how many jumps',new RegExp(`out of ${N}\\. Four|seconds, ${N} jumps, so you|^Clear\\. All ${N}\\.|^${N} jumps\\. There|^Only ${N} jumps\\.`,'i')],
 ['the time allowed',/^(\d+) seconds, \S+ jumps|(\d+) was the limit|allowed is (\d+)|^(\d+) seconds allowed/],
 ['it opens with',/^(Vertical|Oxer) to start|First fence, an? (vertical|oxer)|start with an? (oxer|double)/i,'course','start'],
 ['it ends with',/last one is an (oxer)|(double) to finish/,'course'],
 ['turns each way',new RegExp(`^${N} left turns?, ${N} right`,'i'),'course'],
 ['how high it is built',/(?:up to|there is|, at|jumping) (\d\.\d\d)\b/],
 ['how many started',new RegExp(`^${N} starters\\.|^One of ${N} in the`,'i'),'course','who'],
 ['the light',/into that sun|all afternoon|this morning/,'place'],
 ['high or low on the list',/top ten here|few good horses at home/],
 ['form',/riding really well at the|Everything is going right|Good few weeks|hard few weeks|been going so well|Good results lately|needs a good one/,'pair'],
 ['inside the double',/double at \d+, two strides\.|Two strides, two strides/,'next'],
 ['down there so far',new RegExp(`^${N} times today, this|oxer, ${N} down so far|This double\\. ${N} rails today`,'i'),'next'],
 ['all of them in a row',new RegExp(`last ${N} have all hit`,'i')],['it beat the one before',/hit this one\.|had one down\.|hit that\./,'next'],
 ['jumps in the line',new RegExp(`^${N} jumps in this line|^Line of ${N} coming`,'i'),'next'],
 ['there is a turn',/^Turning|turning (?:left|right)|round here\.|rollback|a big turn, so/i,'turn'],['half a circle',/^Rollback|a big turn, so/,'turn'],
 ['plenty of air',/well jumped|loads of room|plenty over it|hopped over it|look easy|everything plenty of room|look at the room|does not want to touch them/i,'neat','jump'],
 ['close to the rail',/^Close\.|^Just\.|^Low, that|^Close at|^Bit low/,'neat','jump'],
 ['fell for others',new RegExp(`^${N} have had that one down|and ${N} of them have not been`,'i'),'jump'],
 ['again',/^Another one there/,'rail'],['riders had it down',new RegExp(`that is ${N} at one fence`,'i'),'why'],
 ['still clear here',new RegExp(`^Only ${N} have been clear at this|^${N} others got this far|^${N} were clear to here`,'i'),'jump'],
 ['against the one before',/^(half a second|a tenth|\S+)(?: tenths)?(?: of a second| seconds)? (?:up|down) on .* there/i,'time'],
 ['quicker or slower than before',/has slowed down|^Slowed right up|^Picking up|getting quicker|more leg there from/,'jump'],
 ['better or worse than before',/got (?:him|her) back\. That|Canter is better|lost a bit of balance since/,'jump'],
 ['what the others ride there',/all doing that|, and nearly everybody has/,'line'],['behind the clock',new RegExp(`, ${N} seconds down on`,'i'),'time'],
 ['time to spare',/^Fine on time|plenty of time|not a worry|No worries about|that is no problem|is up on the clock|No problem with the time|^Time is fine/i,'time'],
 ['how many jumped',new RegExp(`clear, ${N} jumped|^${N} jumps now`,'i'),'run'],
 ['jumps left',new RegExp(`touches, ${N} to go|^Turning, ${N} still|one over\\. ${N} to come|only ${N} to go|faults, ${N} (?:to jump|still)|Last line now, ${N} jumps|then ${N} jumps to finish|^${N} more and`,'i'),'run','turn','next','rail'],
 ['where the rail was',new RegExp(`faults from ${L}|was not for ${L}`),'run'],['second or later rail',/^Another one\.|^And a second one|arena crew/,'rail'],['close to home',/^Oh, the last\./,'rail'],
 ['how many touches',/just the (one) touch/,'run'],
 ['rails at the end',new RegExp(`^${N} down in the end|though, with ${N} down|^${N} down, but|^That is it\\. ${N} down|\\. ${N} rails\\.$|is home, ${N} down`,'i'),'end','sum'],
 ['one rail and no more',/^Four, from \S+\.$|cross about \d|^One down, so out|good round, actually|^One down out of|^Just the four faults|rest of them stayed|^Four faults for .*, at \d/,'end','sum'],
 ['the place for now',new RegExp(`faults, ${O} at the moment|^Double clear\\. ${O}|^Eight faults\\. ${O}`,'i'),'end'],
 ['which ones fell',/^Eight for [^,]+, (\d.*)\.$|finishes\. (\d.*) down\.$/,'end'],
 ['a turn behind him',/Turned right on top|balance a bit in that turn|Good out of the turn/,'jump'],
 ['nobody clear before a jump-off clear',/If it is clear, it leads|no time up yet/,'run','task'],
 ['two or more down',/^Just get (?:him|her|it) round now|day, this\.$|why they are coming down|there is not one\.$|is trying, you know/,'run'],
 ['the second half',/how fit they are/,'run'],['fast but not clear',/had to go for it,/,'sum']
]
for(const [name,re,...groups] of also){const f=at(re,...groups);extend(name,c=>{const x=f(c);return x&&(Array.from(x).filter(v=>v!==undefined) as unknown as RegExpExecArray)})}
for(const [name,ids] of Object.entries(claims)){const all=new Set(ids.split(' '));extend(name,c=>all.has(c.s.id))}
function extend(name:string,more:(c:Ctx)=>RegExpExecArray|boolean|null){
 const q=rules.find(q=>q.name===name);if(!q)throw new Error('No rule is called '+name)
 const first=q.when;q.when=c=>first(c)||more(c)
}
