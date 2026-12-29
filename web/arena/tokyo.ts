// Tokyo: the equestrian park Baji Koen in Setagaya as it stood in the summer of 2021, when the championships were ridden there at
// night under eight masts. Every measure comes from photos and an aerial picture of that June (arenas/real/tokyo/venue.md).
import {glazing} from '../glazing'
import {atWork} from './real/crew'
import type {Built,Stage} from './real/stage'
import {masts} from './real/masts'
import {vehicles} from './real/vehicles'
import {foldedSeats,Tiers,type Place} from './real/tiers'
import type {Setting} from './places'
import {Cloth} from './tokyo-boards'
import {centre,hall,halls,judges,office,screens,sheets,windows} from './tokyo-houses'
import {poles,screenFrame,side,sides} from './tokyo-stands'
import {end,lanes} from './tokyo-yard'
import {built,plan} from '../skyline/tokyo'

const {PI}=Math
// Foot of each mast. All carry forty-five lamps at 33.5 m, of which a good half burns.
export const lampPosts:readonly (readonly [x:number,z:number])[]=[[54.4,-65],[74,-42.6],[71.5,57.4],[37,70],[-35.5,71.4],[-76,49],[-80,-48.5],[-47.1,-71.2]]
// Which of them stay dark: the lowest row, most of the next, of the middle one a side (four heads close by in photograph 1063).
const off=(i:number)=>Array.from({length:45},(_,k)=>k).filter(k=>{const c=k%9,r=Math.floor(k/9),side=[-1,-1,1,1,-1,1,-1,1][i];return r===0||r===1&&(c<3||c>5||(c+i)%3===0)||r===2&&(side>0?c<3-i%2:c>5+i%2)||r===4&&side>0&&i%3===2&&c<3})
const row=(from:number,n:number,step=2.62)=>Array.from({length:n},(_,i)=>from+i*step)
function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const cloth=new Cloth(),seats:Place[]=[],{root,sc,low,night}=s
 for(const [plan,x,yaw,seed,at] of [[sides.east,41.5,-PI/2,1,{x0:-3.2,x1:19.1,z:-34.5,y0:20.5,y1:27.5,left:-41,right:23,poles:14}],[sides.west,-41.5,PI/2,2,{x0:-12,x1:11,z:-39.5,y0:22,y1:29.6,left:-46,right:14,poles:12}]] as const){
  const t=new Tiers(s,{x,z:0,yaw},seed),{r1,top}=side(t,cloth,plan,seed);screenFrame(t,at.x0,at.x1,at.z,at.y0,at.y1);poles(t,cloth,[...row(at.left,at.poles),...row(at.right,at.poles)],r1-.4,top-1,top+8.6,seed*5);t.end();seats.push(...t.seats);yield
 }
 seats.push(...end(s,cloth,true),...end(s,cloth,false));lanes(s,cloth);yield
 office(s);hall(s);centre(s);judges(s);yield
 for(const [g,name,clear,coat,o] of [[windows(s),'Windows',false,.20,{line:.30,far:[1.15,1.62,1.80],late:.26}],[screens(s),'Windows with screens',false,.40,{line:.30,far:[.50,.57,.66],late:.16}],[sheets(s),'Balustrades',true,.12,{line:.05,through:.72}],[halls(s),'Glass of the riding hall',true,0,{line:.108,through:.78,far:[.055,.06,.062],town:true}]] as [ReturnType<typeof windows>,string,boolean,number,{line:number,far?:[number,number,number],through?:number,late?:number,town?:boolean}][]){if(s.evening&&!o.town){o.far=(o.far?o.far.map(v=>v*.16):[.20,.22,.24]) as [number,number,number];if(clear)o.line=.26,o.through=.9}glazing(sc,g,night,false,name,clear,coat,o);g.removeFromParent()}
 masts(root,lampPosts.map(([x,z],i)=>({x,z,h:33.5,plain:true,foot:1.15,neck:.8,colour:0xb4b7ba,lamps:{cols:9,rows:5},aim:[0,8],dead:off(i),rod:3.4})),{lit:night||s.evening,low,level:night?1:.22})
 // Cars of the organisers in the lane under the walk, where the wide photograph has them.
 vehicles(s.sc,[{kind:'SUV',x:58.6,z:65.2,yaw:.42,paint:0xe9eaea,dust:.12},{kind:'minivan',x:61.8,z:71,yaw:.3,paint:0xc9ccce,dust:.15},{kind:'Hatchback',x:64.6,z:59.4,yaw:-2.7,paint:0x2b2f35,dust:.15}],{low})
 foldedSeats(root,seats,low);cloth.print.into(root,'Cloth of the stands')
 const mid=(plan:'east'|'west')=>plan==='east'?{x:41.5+34.5-.42,y:24,z:7.95,yaw:-PI/2,w:22.1,h:6.8}:{x:-41.5-39.5+.42,y:25.8,z:.5,yaw:PI/2,w:22.8,h:7.4}
 return {screens:[mid('east'),mid('west')],things:atWork(s)}
}
// Setagaya round the park: flats of six to twelve floors with a balcony along every one, tiled in beige, grey and brown, under
// flat roofs, and small houses of two floors with dark slates between them.
const render=2,brick=0,sheet=6,slate=8,gravel=9
const middleOf=(p:readonly number[])=>{const n=p.length/2;let x=0,z=0;for(let i=0;i<n;i++){x+=p[2*i]/n;z+=p[2*i+1]/n}return [x,z] as const}
// Behind the stands, where two photographs of 2021 put them: the evergreen oaks before the old people's home, a tall cedar and an
// oak over the last row in the east.
const trees:readonly (readonly [name:string,x:number,z:number,h:number,w:number])[]=[['oak2+',-54,89,15.4,11],['oak0+',-64.5,85,13.2,10],['oak1+',49.5,-104,15.8,11],['oak2+',56,-110,17.0,12],['maple1+',63.5,-106,15.2,10.5],['oak0+',70.5,-112,16.4,12],['oak2+',84,-108,14.8,11],['oak1+',92,-101,16.0,12],['pine2',86.5,-61.9,25,9],['monterey2',82.1,-24.2,23,13]]
export const tokyo:Setting={fair:null,whole,land:{
 plants:trees.map(([name,x,z,h,w],i)=>({kind:'olive' as const,name,x,z,h,w:w*.5,yaw:i*2.4,tint:name==='monterey2'?1:.80+.05*(i%4)})),
 city:plan,
 // Beyond the left end of the east stand the trees stay under the roof of the low house behind them.
 crown:(x,z)=>x>55&&x<200&&z<-44&&z>-170?11.5:1e4,
 house:{kind:1,walls:[[render,0xdcd8ce],[render,0xc6c0b4],[sheet,0xb4b2ab],[render,0xeceae4],[sheet,0x9a948a],[render,0xb9ab97]],roofs:[[slate,0x43474c],[slate,0x5a524a],[sheet,0x666c70],[slate,0x363b41]],trim:[0xefede6,0x5b5e60],storey:2.8,pitch:.46},
 block:{kind:5,walls:[[render,0xdedad0],[render,0xc9c1b2],[brick,0x9c7f6b],[render,0xe9e7e1],[render,0xaea79c],[brick,0xb39a86],[render,0xd3c6b0]],roofs:[[gravel,0x9d9c97]],deck:[gravel,0xa6a49d],trim:[0xf0eee8,0xd2cfc7],storey:2.9,parapet:1.1},
 office:{kind:5,walls:[[render,0xe4e1d9],[render,0xcbc5b8],[render,0xb7b1a6]],roofs:[[gravel,0x9d9c97]],deck:[gravel,0x9d9c97],trim:[0xf0eee8],storey:3},
 hut:{kind:0,walls:[[sheet,0xb0b2b0],[render,0xd6d2c7]],roofs:[[sheet,0x7b8285],[slate,0x4b4f54]],trim:[0xe4e1d7],storey:3,pitch:.36},
 // The survey calls every larger roof a pitched one, and a chapel a church with a spire.
 town:b=>{const [x,z]=middleOf(b.p);return built.some(([a,c,r])=>Math.hypot(x-a,z-c)<r)?undefined:{...b,k:b.k===5?0:b.k===0&&b.h>9?1:b.k,r:b.k===1||b.h>9?0:b.r}}
}}
