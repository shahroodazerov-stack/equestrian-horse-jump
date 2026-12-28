// The fences of a show as its lorry brings them: flat panels with a printed face, a white strip for the cups on
// their inner edge, black steel feet. That is what stands in the halls of the winter season. A place that has a
// set of its own here wears nothing of web/arena/fence-style.ts.
//
// This file only says which fence stands where and what hangs in it, because the physics asks the same question.
// It is drawn in gear-draw.ts.
import type {Course,Gate} from '../../../content/courses'
import type {Hung,Kind} from '../fence-style'

export type Tone=(field:number)=>number
export type Piece={
 // The faces of its two wings on the sheet of the show, left and right of the rider who comes. `round` cuts their
 // outer upper corner, `block` makes a deep pillar of them, `ink` is their body.
 wing:readonly [left:string,right:string],round?:boolean,block?:number,ink:number
 // A wing that is no panel, drawn for its show (forms.ts), and the same for what fills the fence.
 form?:string,filler?:string
 // Nine fields of a pole, 0 to 8.
 poles:Tone
 // What fills it and how high at most, from the ground: `arcs` a low board, `wall` up to the last pole, `letters`
 // cut out one by one, `plank` one long board under the poles, `boards` planks in cups.
 fill?:'arcs'|'wall'|'letters'|'plank'|'boards',face?:string,high?:number
 // The colours of its boards: the field, the ends, and the line between them.
 board?:readonly [number,number,number]
 // A tray of blue water under it.
 tray?:number
 // Only for a fence of one plane, or only for a spread.
 only?:'one'|'two'
 most?:number // poles in the front plane
}
export type Gear={
 pieces:Record<string,Piece>
 // The order in which they stand in the Grand Prix, and what every other class picks from.
 grand:Record<number,string|readonly string[]>,rest:readonly string[]
 // `tall` is how many times larger than the usual one, a hand's breadth over a foot high.
 number:{block:number,ink:number,tall?:number}
 // Where the plants stand: long leaves in a pot, white flowers among them.
 green?:boolean
 // Or what the forms of the show set down there (`foot`): firs with what flowers in December, palms in pots.
 firs?:boolean
 // What stands in the ring by itself where no way of the class goes: what, x and z.
 stand?:readonly (readonly [what:string,x:number,z:number])[]
 // Beds that stand by themselves, at the boards and at the gate: x, z and how many pots.
 beds?:readonly (readonly [x:number,z:number,pots:number])[]
 // Fences that belong to another round and stand between the lines meanwhile: piece, x, z and which way they look.
 // Where the way of a class goes through one, it has been pulled aside by as much as it takes.
 aside?:readonly (readonly [piece:string,x:number,z:number,ry:number])[]
}
const pitch=.305,thick=.051,{floor,max,min}=Math
const bars=(level:number,most:number,least=.24)=>max(1,min(most,1+floor((level-least)/pitch))),below=(level:number,n:number)=>level-(n-1)*pitch-thick
// What hangs in the front plane: poles, how high it is filled from the ground, and boards.
export function hangs(p:Piece,level:number):{kind:Kind,rails:number,room:number,hung:Hung[]}{
 const most=p.most??4
 if(p.fill==='wall')return {kind:'wall',rails:1,room:max(.2,below(level,1)-.035),hung:[]}
 if(p.fill==='letters'){const n=level>1.05?2:1;return {kind:'sign',rails:n,room:max(.2,min(p.high??1,below(level,n)-.03)),hung:[]}}
 if(p.fill==='boards'){const n=level>1.25?2:1,hung:Hung[]=[];let y=below(level,n)-.10;for(let i=0;i<2&&y-.18>.30;i++){hung.push({y:y-.09,height:.18,thick:.026,mass:58*.18});y-=.18+.15}return {kind:hung.length?'planks':'poles',rails:hung.length?n:bars(level,3),room:0,hung}}
 if(p.fill==='arcs'){const n=bars(level,min(most,3),.62);return {kind:'sign',rails:n,room:max(.14,min(p.high??.5,below(level,n)-.06)),hung:[]}}
 if(p.fill==='plank'){const n=bars(level,most,.42);return {kind:'sign',rails:n,room:max(.12,min(p.high??.16,below(level,n)-.06)),hung:[]}}
 return {kind:'poles',rails:bars(level,most),room:0,hung:[]}
}
const fits=(p:Piece,g:Gate)=>{const level=g.h-(g.l?.11:0);return !(p.only==='one'&&g.l||p.only==='two'&&!g.l||(p.fill==='wall'||p.fill==='letters'||p.fill==='boards')&&level<.85)}
const dealt=new WeakMap<Gear,Map<string,Map<string,string>>>()
// The parts of a combination may each have their own. Otherwise they stand between the same wings.
const keyOf=(g:Gate)=>g.num+'/'+(g.part??0)
export function deal(k:Gear,c:Course){
 let all=dealt.get(k);if(!all)dealt.set(k,all=new Map())
 const jumps=c.g.filter(g=>g.k===1),id=c.id.replace(/h\d+x?$/,'')+jumps.map(g=>keyOf(g)+(g.l?'s':'')+(g.h<1?'l':'')).join(),had=all.get(id);if(had)return had
 const out=new Map<string,string>(),grand=/^masters3\d\d$/.test(c.id.replace(/h\d+x?$/,'')),used=new Map<string,number>(),off=[...id.slice(0,12)].reduce((a,q)=>(a*31+q.charCodeAt(0))%997,7);let before=''
 for(const g of jumps){
  const own=grand?k.grand[g.num]:undefined,name=typeof own==='string'?own:own?.[(g.part??1)-1],first=jumps.find(q=>q.num===g.num)!
  let pick=name&&fits(k.pieces[name],g)?name:undefined
  if(!pick&&g!==first){const with_=out.get(keyOf(first));if(with_&&fits(k.pieces[with_],g))pick=with_}
  if(!pick){let best=1e9;k.rest.forEach((n,i)=>{if(!fits(k.pieces[n],g))return;const cost=(used.get(n)??0)*20+(n===before?90:0)+(i+off+out.size*3)%k.rest.length;if(cost<best){best=cost;pick=n}})}
  pick??=Object.keys(k.pieces)[0];out.set(keyOf(g),pick);if(g===first||pick!==before){used.set(pick,(used.get(pick)??0)+1);before=pick}
 }
 all.set(id,out);return out
}
export const pieceOf=(k:Gear,c:Course,g:Gate)=>deal(k,c).get(keyOf(g))!
