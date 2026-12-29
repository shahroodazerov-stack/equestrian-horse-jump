// London, the South Grounds of the Royal Hospital in Chelsea, in the week of the show in August 2025.
//
// The ring is 78 by 47 m of sand, boards on all sides. It lies along the river, so the hospital stands across it on the right, the
// long tent of the guests on the left, the public under white cloth at the far end and beside the gate. Plan and heights were taken
// from a picture from the air of that week and from photograph 0477 (arenas/real/london/venue.md). Metres of the game.
import type {Plant} from '../groves'
import {lot} from './lived'
import type {Setting} from './places'
import type {Building} from '../estate'
import {along,ribbon} from './real/ribbon'
import {gear,type Put} from './real/ringside'
import {strolls} from './real/passing'
import {hallScreen} from './real/screen'
import type {Built,Stage} from './real/stage'
import {works} from './real/works'
import {atHome,yard} from './real/yard'
import {atWork} from './london-crew'
import {floors,furniture,path,planting,rise} from './london-grounds'
import {hospital} from './london-hospital'
import {lowCrowns,mine,town} from './london-town'
import {crest,panels} from './london-signs'
import {Seating,corner,farEnd,gateEnd,podium,roadside,terrace,towers,yards} from './london-tents'

function* whole(asked:Stage):Generator<undefined,Built,undefined>{
 const s=atHome(asked,9)
 const ground=yard(s,91);floors(s,ground.k);furniture(s,ground.k);ground.end();yield
 const house=yard(s,92);hospital(house.k);town(house.k);house.end();yield
 planting(s);yield
 const left=works(s,93,[1024,1024]),seats=new Seating(left.k,s);terrace(left.k,s,seats);gateEnd(left.k,s,seats);left.end('The guests');seats.end();yield
 const far=works(s,94,[1024,512]);farEnd(far.k,s);roadside(far.k);far.end('The public');yield
 const near=works(s,95);podium(near.k);corner(near.k);const card=(aspect:number,round:boolean)=>hallScreen({aspect,round,side:0,bright:1.25,dark:'#141c3e',colour:'#c9d2e6',title:'Grand Prix of London',crest}),screens=towers(near.k,card(1.76,false));near.end('Gate and towers');yield
 const work=yard(s,98),G:Put[]=[],feet=atWork(work.k,s,G);work.end();gear(s,G);yield
 const back=works(s,96,[512,512]);yards(back.k);back.end('Yards');yield
 // Who is on the move: along the road between the boards and the open seats, on the gravel behind them, up the way to the court and
 // along the front of the hospital, where the residents take the air.
 const mid=(path.z0+path.z1)/2;strolls(s.sc,[{way:[[30.9,-58],[31.2,-14],[31.0,12],[29.0,16],[28.8,25],[31.0,29],[31.1,56]],y:.012,n:9,wide:.5},{way:[[39.2,-56],[39.6,-10],[40.4,24],[39.4,52],[39.8,88]],y:.02,n:13,wide:2.6},{way:[[41,mid+1],[69,mid-1.6],[94,mid+1.2],[124,mid]],y:x=>x<70?.02:rise(x)+.03,n:7,wide:3},{way:[[111.4,-58],[111,-8],[111.6,52],[111.2,92]],y:1.53,n:8,wide:1.4},{way:[[91.2,-60],[91.4,10],[91,60],[91.3,96]],y:.58,n:6,wide:1.8}],{low:s.low,seed:909})
 // The boards. Printed cloth, but along the road and beside the gate it is light.
 const f=s.floor,at=(x:number,z:number)=>along(f,x,z),b=yard(s,97),X=f.half+1,N=-f.north-1
 ribbon(s,b.k.b,f,{panels,h:.98,foot:.03,glow:.16,runs:[
  {from:.2,to:at(-X,N)-.1,show:[2,0,5,2,1,2,9]},
  {from:at(-X,N)+.1,to:at(X,N)-.1,show:[4,8,4,7,4],hung:true},
  {from:at(X,N)+.1,to:at(X,14.8),show:[3,3,2,0]},{from:at(X,26),to:at(X,60)-.1,show:[0,2,3,3,9]},
  {from:at(X,60)+.1,to:at(18.2,60),show:[1]},{from:at(13.6,60),to:at(-X,60)-.1,show:[6,6,0,6]}]});b.end();yield
 return {screens,board:card(1,true),things:feet.map(([x,z,r])=>({x,z,r,h:1.8}))}
}
// The planes of the gardens stand as a closed wall twenty metres behind the far tent, where the lorries turn, and swing out along the
// ends of the lawns. Holly and young growth hide their feet.
function planes(){
 const out:Omit<Plant,'y'>[]=[],r=(i:number,j:number)=>lot([i,j,63]),edge:readonly (readonly [number,number])[]=[[-126,-80],[-60,-72],[12,-69],[48,-74],[78,-88],[104,-101],[150,-108]]
 const row=(from:number,step:number,back:number,put:(x:number,z:number,i:number)=>void)=>{let i=from;for(let j=0;j<edge.length-1;j++){const [a,b]=[edge[j],edge[j+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let q=step*r(j,from)*.4;q<l;q+=step*(.7+.6*r(i,9)),i++)put(a[0]+(b[0]-a[0])*q/l,a[1]+(b[1]-a[1])*q/l-back-back*.35*(r(i,2)-.3),i)}}
 const tree=(kind:Plant['kind'],h0:number,h1:number,wide:number,name?:readonly string[])=>(x:number,z:number,i:number)=>{const h=h0+h1*r(i,3);out.push({kind,name:name?.[i%name.length],x,z,h,w:h*(wide+.14*(r(i,4)-.5)),yaw:6.28*r(i,5),tint:.80+.26*r(i,6)})}
 row(0,8.6,4,tree('olive',21,5,.78,['maple1+','oak1+','maple2+','maple1+','oak2+']));row(100,9.5,14,tree('olive',24,4,.80,['oak2+','maple2+','oak1+']));row(200,5.2,.5,tree('scrub',3.2,2.6,1.15))
 return out
}
// Houses that london-town.ts builds are not built twice. The museum of the army is a storey higher than the survey knows and of grey concrete,
// the infirmary behind the right range of pale yellow brick.
const own=(b:Building):Building|undefined=>{
 const x=b.p.filter((_,i)=>i%2===0),z=b.p.filter((_,i)=>i%2),u=(Math.min(...x)+Math.max(...x))/2,v=(Math.min(...z)+Math.max(...z))/2
 if(mine(u,v))return undefined
 if(b.n==='National Army Museum')return {...b,h:13.5,own:{walls:[[4,0x99938a]],roofs:[[8,0x74797c]],trim:[0x8b8780]}}
 if(Math.hypot(u-180,v-175)<6)return {...b,own:{walls:[[1,0xb9a680]],roofs:[[8,0x6d7072]],trim:[0xd8d1c0]}}
 return b
}
export const london:Setting={fair:null,whole,land:{crown:lowCrowns,town:b=>own(b),plants:planes().map(p=>({...p,up:0})),keep:(x,z)=>!(x>-127&&x<238&&z>-112&&z<151)}}
