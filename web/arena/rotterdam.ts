// Rotterdam, the Kralingse Bos in the week of the international show in June: a ring of pale sand with five corners on the ground
// of the old riding school. A stand of white brick and glass with a flat timber roof looks south over it, the long tent
// on two floors stands across from it before the poplars, a second one on the east, and on the west the traders, the
// screen and an open stand have the wood right behind them. No tower and no bridge of the city can be seen from down here.
// Photographs and measures: arenas/real/rotterdam in the project files.
import {floorAt} from '../../content/small'
import {group,rand} from '../mesh'
import {Body,type P3} from './body'
import {live} from './lived'
import {strolls} from './real/passing'
import {begin} from './parts'
import type {Setting} from './places'
import {Leaves} from './planters-leaves'
import {atWork} from './real/ring-crew'
import {masts} from './real/masts'
import {spot} from './real/spot'
import type {Built,Stage} from './real/stage'
import {walk} from './real/terrace'
import type {Kit} from './rome-timber'
import {Cloths} from './rotterdam-cloth'
import {box,fence,greens,ground,masts as poles,rise,south,trees,west,westYaw} from './rotterdam-plan'
import {ring} from './rotterdam-ring'
import {grandstand} from './rotterdam-stand'
import {screenAt,tents} from './rotterdam-tents'
import {manege} from './rotterdam-manege'
import {paint,settle} from './surfaces'

const {atan2,cos,floor,hypot,max,min,sin}=Math
function* whole(stage:Stage):Generator<undefined,Built,undefined>{
 const {sc,root,site,low,guests}=stage;live(site,low)
 const r=rand(1937),b=new Body(),l=new Leaves(low,67,low?.3:.6),rail=walk(floorAt(stage.site).outline!,true),cloth=new Cloths(low),{k:work,end}=begin(spot(stage,0,0,0),()=>1,11)
 const person=(x:number,y:number,z:number,sit:boolean,yaw:number)=>{guests.push({x,y,z,yaw,size:.93+.13*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:1.12-.28*r(),row:0,seated:sit})}
 const kit:Kit={b,l,glass:work.glass,low,r,person}
 ground(sc,rail,low);yield
 // The lane on the west side, the one past the stables, and the paths of the wood.
 strolls(sc,[{way:[[-57.4,50],[-58.2,28],[-57,4],[-53,-7]],n:7,wide:2.2},{way:[[-50,-10],[0,-20.4],[40,-29.4]],n:6,wide:2.6},{way:[[41,55],[52.4,41.5],[46,16],[39.5,-10]],n:5,wide:2},{way:[[27,82],[4.5,85.8],[-22.8,94.8],[-40,103]],n:5,wide:2}],{low,seed:1937,ground:(x,z)=>rise(x,z)+.03})
 grandstand(stage,cloth);yield
 yield*tents(kit,cloth,stage,low);yield
 const things=yield*ring(kit,work,cloth,site,stage.c,low,root);yield
 // Five masts, galvanised, with two round lamps each: enough for lessons in winter.
 masts(root,poles.map(([x,z],i)=>({x,z,h:15.6+.25*(i%3),pole:'tube' as const,foot:.30,neck:.15,colour:0x968c7f,aim:[0,22] as const,lamps:{cols:2,rows:1,gap:[.82,.5] as const},plain:true,ladder:false,rod:0})),{lit:false,low})
 manege(b,low,rand(1938))
 // The fence of the wood on the west side: round posts, two wires and a rail. Behind the long tent stand the lorries of the caterers.
 for(let i=1;i<fence.length;i++){const [a,e]=[fence[i-1],fence[i]],L=hypot(e[0]-a[0],e[1]-a[1]),n=max(1,floor(L/2.6));for(let j=0;j<n;j++){const P=(t:number,y:number):P3=>[a[0]+(e[0]-a[0])*t,y,a[1]+(e[1]-a[1])*t],q=.8+.4*r();b.hue=[q,q,q];b.pipe(paint('timber',0x7a6d5b),[P(j/n,-.1),P(j/n,1.24+.05*r())],.055,low?4:6);b.pipe(paint('timber',0x7a6d5b),[P(j/n,1.05),P((j+1)/n,1.05)],.045,low?3:5);if(!low)b.pipe(paint('steel',0x8a8f90),[P(j/n,.55),P((j+1)/n,.55)],.008,3)}}b.hue=undefined
 // People on their way along the lanes behind it all.
 for(let i=0;i<(low?10:36);i++){const [x,z]=i%3?west(54*r(),-3.2-3*r()):south(74+15*r(),-1-2*r());person(x,0,z,false,westYaw+6.28*r())}
 yield
 things.push(...atWork(stage,b,r))
 const frame=group(root);b.into(frame);settle(frame,{cell:70});yield
 if(l.tris){const m=l.build();m.name='Flowers of the show';m.castShadow=false;sc.add(m)}
 cloth.into(group(sc));end()
 const {u,o,y,w,h}=screenAt,[sx,sz]=west(u,o),yaw=westYaw+.10;void atan2;void min
 return {things,screens:[{x:sx+.03*sin(yaw),y,z:sz+.03*cos(yaw),yaw,w,h}]}
}
const inner=(x:number,z:number)=>x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]
export const rotterdam:Setting={fair:null,whole,land:{greens,plants:trees().map(p=>({up:0,...p})),
 // The riding school is built above from its photographs. What the map has beside it stands too high: over the tents one sees only trees there.
 town:b=>{const x=b.p.filter((_,i)=>i%2===0),z=b.p.filter((_,i)=>i%2),cx=(min(...x)+max(...x))/2,cz=(min(...z)+max(...z))/2;return max(...x)>-70&&min(...x)<-140&&cz>20&&cz<70&&cx<-80?undefined:cx>-150&&cx<-94&&cz>-90&&cz<20?{...b,h:min(b.h,5.2)}:b},
 keep:(x,z,h)=>!inner(x,z)&&(h<=0||hypot(x,z)<900)}}
