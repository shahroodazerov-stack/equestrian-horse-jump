// Courses that somebody has drawn, fence by fence, and not a search. A plan says
// what each line asks: which fences stand on it, how many strides lie between them
// and how much more or less than an even distance. Where the lines lie in the
// ring is worked out by tools/courses/draw.ts and kept in drawn-plans.json.
import {between,straight,ahead} from './jumpoff'
import {gate,length,len,type Course,type Gate,type P} from './courses'
import {designs} from './designs'
import {whole} from './distances'
import plans from './drawn-plans.json'

// `drop` is how many centimetres the fence stays below the highest of the class.
// `l` is the spread in metres, 0 for an upright. `strides` counts from the fence before it
// on the same line, `more` is what the builder adds to that or takes away, in metres.
export type Fence={drop:number,l?:number,style:number,strides?:number,more?:number,part?:number,
 // On the first fence of a line: so many strides on a curve from the line before.
 bend?:number,
 // Its poles are not as long as those of the others.
 wide?:number,
 // Open water: `l` is its width, and there is no rail to fall.
 water?:true}
// One line: the middle of its first fence, the way it points in degrees from up
// the ring towards the right, and the turn that leads to it: radius and two hands.
export type Pose=[x:number,y:number,degrees:number]
export type Turn=[radius:number,first:1|-1,second:1|-1]
// The first line points up the ring, and the start lies straight in front of it.
// A course that stood in a real ring is laid as it was measured there. Its first line points where it
// did: `begin` says how many metres lie between the start and fence 1, and how far behind the start the
// pair halts. And in a hall one turns sooner: `room` has the metres that stay straight behind a fence
// and in front of the next one, for the way to each line.
export type Drawn={at:Pose[],turns:Turn[],begin?:[start:number,halt:number],room?:[leave:number,meet:number][]}
// `question` is what the player reads about the course before he rides it.
// `home` is how far the finish stands behind the last fence, 16 m where nothing is said.
// `wide` is how long the poles are, 3.6 m where nothing is said.
export type Design={id:string,name:string,question:string,mode?:number,home?:number,wide?:number,lines:Fence[][],
 // In a ring that is hardly wider than a hall the turn begins sooner behind a fence and ends nearer to the next.
 short?:true}
// Metres that stay straight behind a fence and in front of the next. Less on a curve
// that is itself the question.
const usual={leave:7,meet:11,more:13.5,curve:[4.5,6]},shorter={leave:4.4,meet:7.6,more:9,curve:[3.6,5]}
export const roomOf=(d:Pick<Design,'short'>)=>d.short?shorter:usual
const top=1.45,poles=3.6,run=16
const turnAngle=(degrees:number)=>Math.PI/2-degrees*Math.PI/180
// Metres of each fence from the first of its line.
export function stations(row:readonly Fence[]){let at=0;return row.map((f,i)=>i?at+=(row[i-1].l??0)+whole[f.strides!-1]+(f.more??0):0)}
// Where each line lies. One that is joined to the line before by a curve has no place
// of its own in the plan: the strides and the radius of the curve say where it is.
type Placed={p:P,a:number,d:P}
const way=(p:P,a:number):Placed=>({p,a,d:[Math.cos(a),Math.sin(a)]})
export function placed(d:Design,p:Drawn,to=d.lines.length):Placed[]{
 const out:Placed[]=[]
 for(const [i,row] of d.lines.slice(0,to).entries()){
  const f=row[0]
  if(!f.bend||!i){const [x,y,q]=p.at[i];out.push(way([x,y],turnAngle(q)));continue}
  const was=out[i-1],last=d.lines[i-1],[r,hand]=p.turns[i],{curve}=roomOf(d),arc=whole[f.bend-1]+(f.more??0)-curve[0]-curve[1]
  const from=ahead(was.p,was.d,stations(last).at(-1)!+(last.at(-1)!.l??0)+curve[0]),a=was.a+hand*arc/r
  const to:P=[from[0]+r*hand*(Math.sin(a)-Math.sin(was.a)),from[1]-r*hand*(Math.cos(a)-Math.cos(was.a))]
  out.push(way(ahead(to,[Math.cos(a),Math.sin(a)],curve[1]),a))
 }
 return out
}
// The way from the line before to line i, as the plan has it or with other hands.
export function joined(d:Design,p:Drawn,i:number,lines=placed(d,p),[r,first,second]=p.turns[i],every?:number){
 const to=lines[i],was=lines[i-1],row=d.lines[i-1],bend=d.lines[i][0].bend,{leave,meet,more,curve}=roomOf(d),[off,near_]=p.room?.[i]??[leave,d.lines[i][0].part?more:meet],into=bend?curve[1]:near_
 const from=ahead(was.p,was.d,(bend?curve[0]:off)+(row.at(-1)!.l??0)+stations(row).at(-1)!),near=ahead(to.p,to.d,-into)
 if(bend){
  const turn=to.a-was.a,n=Math.ceil(Math.abs(turn)*r/(every??.45)),s=Math.sign(turn),w:P[]=[]
  for(let k=1;k<=n;k++){const a=was.a+turn*k/n;w.push([from[0]+r*s*(Math.sin(a)-Math.sin(was.a)),from[1]-r*s*(Math.cos(a)-Math.cos(was.a))])}
  return {from,way:w,near}
 }
 const w=between({p:from,a:was.a},{p:near,a:to.a},r,first,second,every)
 return w&&{from,way:w,near}
}
export function draw(d:Design,p:Drawn,every?:number):Course|undefined{
 const lines=placed(d,p),one=lines[0],into:P=p.begin?one.d:[0,1],start:P=p.begin?ahead(one.p,into,-p.begin[0]):[p.at[0][0],-47],route:P[]=[start],g:Gate[]=[gate(start,into)],wide=d.wide??poles;let num=0,end:P=start,off:P=into
 for(const [i,row] of d.lines.entries()){
  const {p:first,d:way}=lines[i],at=stations(row)
  if(i){const w=joined(d,p,i,lines,undefined,every);if(!w)return;route.push(...straight(end,w.from,off,every),w.from,...w.way,...straight(w.near,first,way,every))}
  else route.push(...straight(end,first,off,every))
  const last=ahead(first,way,at.at(-1)!);route.push(first);if(row.length>1)route.push(...straight(first,last,way,every),last)
  row.forEach((f,k)=>{if(!f.part||f.part===1)num++;g.push(f.water?gate(ahead(first,way,at[k]),way,num,.12,f.l,6,0,2,4.8):gate(ahead(first,way,at[k]),way,num,(top*100-f.drop)/100,f.l??0,f.style,f.part??0,1,f.wide??wide))})
  end=last;off=way
 }
 const finish=ahead(end,off,d.home??run);route.push(...straight(end,finish,off,every),finish);g.push(gate(finish,off,num+1))
 const clean=route.filter((q,i)=>!i||len(q,route[i-1])>1e-6),metres=length(clean)
 return {id:d.id,name:d.name,question:d.question,mode:d.mode??0,night:false,route:clean,g,spawn:p.begin?ahead(start,into,-p.begin[1]):[start[0],-54],yaw:p.begin?Math.PI/2-one.a:0,len:metres,limit:Math.ceil(metres/(d.short?5.3:5.56))}
}
// The courses of a venue that has its own: Grand Prix, speed class, classic and derby.
// The number in their ids is 100 more than that of the venue, so that the courses
// which stood there before keep theirs, and with it every ride on them. Those that are
// drawn for a ring in its real size have 300 more. They stand first in the list, and the
// ones for a field stay behind them.
export const isDrawn=(c:Pick<Course,'id'>)=>/^[a-z]+[13]\d\d(?!\d)/.test(c.id)
const real=(d:Design)=>/^[a-z]+3\d\d/.test(d.id)
const made=new Map<number,Course[]>(),fields=new Map<number,Course[]>()
const big=(site:number,own:boolean)=>designs[site]?.filter(d=>!small.test(d.id)&&real(d)===own)??[]
function four(site:number,kept:Map<number,Course[]>,list:Design[]){
 let had=kept.get(site);if(!had&&list.length)kept.set(site,had=list.map(lay))
 return had
}
export const drawnAt=(site:number):Course[]|undefined=>{const own=big(site,true);return four(site,made,own.length?own:big(site,false))}
// What was drawn for a field, where the ring has got its real size since.
export const drawnForField=(site:number):Course[]|undefined=>big(site,true).length?four(site,fields,big(site,false)):undefined
const small=/^(?:masters\d+s|dash\d+|nights?\d+)$/
// Each is worked out once.
const laid=new Map<string,Course>()
function lay(d:Design):Course{
 const had=laid.get(d.id);if(had)return had
 const p=(plans as unknown as Record<string,Drawn>)[d.id],c=p&&draw(d,p);if(!c)throw Error('No plan for '+d.id)
 laid.set(d.id,c);return c
}
const listed=(site:number,kind:string)=>(designs[site]??[]).filter(q=>q.id.startsWith(kind))
// The course of a first evening, for somebody who has jumped one fence in his life.
// The ones before it as well: somebody may have a ride on them.
export const nightsAt=(site:number):readonly Course[]=>listed(site,'night').map(lay)
export const nightAt=(site:number):Course|undefined=>nightsAt(site)[0]
// The short course of a venue, to be ridden again and again: every turn has a safe
// way round the outside and a brave one inside.
export const dashes=(site:number):readonly Course[]=>listed(site,'dash').map(lay)
export const dash=(site:number):Course|undefined=>dashes(site)[0]
const at=(id:string)=>designs[Number(/\d+/.exec(id)?.[0])%100]
// One course of the list by its id, also one that stands at no show.
export const drawnAlone=(id:string):Course|undefined=>{const d=at(id)?.find(q=>q.id===id);return d&&lay(d)}
// The Small Grand Prix that belongs to one of them, if it has a ground plan of its own.
export function drawnSunday(c:Pick<Course,'id'>):Course|undefined{const d=isDrawn(c)?at(c.id)?.find(q=>q.id===c.id+'s'&&small.test(q.id)):undefined;return d&&lay(d)}
