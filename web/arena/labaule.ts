// La Baule, the Stade François André in the week of the international show: a lawn of 128 by 76 metres that has never
// been levelled or drained like a pitch, under the big stand with its timber roof on the south, the canal and its old
// cypresses on the north, white boxes at the gate end and a full stand under white tents at the other. The pond, the
// kiosk with the clock, the bank of dry stone and the hydrangeas are its own, no other ring has them.
// Photographs and measures: arenas/real/labaule in the project files.
import {floorAt} from '../../content/small'
import {group,rand} from '../mesh'
import {Body} from './body'
import {boxes} from './labaule-boxes'
import {Cloths,onFlags} from './labaule-cloth'
import {box,ground,rise,trees} from './labaule-plan'
import {ring as lawn} from './labaule-ring'
import {houses} from './labaule-town'
import {fly,type Flown} from './real/flag-cloth'
import {milkWater} from '../pond'
import {big,far} from './labaule-stand'
import {live} from './lived'
import {strolls} from './real/passing'
import {begin} from './parts'
import type {Setting} from './places'
import {Leaves} from './planters-leaves'
import {atWork} from './real/ring-crew'
import {masts} from './real/masts'
import {spot} from './real/spot'
import {pavilion} from './real/pavilion'
import {works} from './real/works'
import type {Built,Stage} from './real/stage'
import {walk} from './real/terrace'
import type {Kit} from './rome-timber'
import {paint,settle} from './surfaces'
import {Face} from './joinery'

const {PI,floor,hypot}=Math
function* whole(stage:Stage):Generator<undefined,Built,undefined>{
 const {sc,root,site,low,guests}=stage,floor_=floorAt(site);live(site,low)
 const r=rand(1956),b=new Body(),l=new Leaves(low,67,low?.3:.6),rail=walk(floor_.outline!,true),cloth=new Cloths(low),{k:work,end}=begin(spot(stage,0,0,0),()=>1,11)
 const person=(x:number,y:number,z:number,sit:boolean,yaw:number)=>{guests.push({x,y,z,yaw,size:.93+.13*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:1.12-.28*r(),row:0,seated:sit})}
 const kit:Kit={b,l,glass:work.glass,low,r,person}
 ground(sc,rail,low);yield
 // The red asphalt between the rail and the stand, the end behind the boards, and the path along the canal.
 strolls(sc,[{way:[[40.7,56],[40.8,20],[40.7,-20],[40.6,-58]],n:9,wide:1.3},{way:[[35,-66],[0,-66],[-38,-66.2]],n:7,wide:1.2},{way:[[-19,64],[8,63.2],[35,63.6]],n:5,wide:1.4},{way:[[-59.4,-92],[-58,-40],[-58.6,20],[-60,46]],n:6,wide:1.8}],{low,seed:1956,ground:(x,z)=>rise(x,z)+.03})
 big(stage,cloth);yield
 far(stage,cloth,work.print,b);yield
 yield*boxes(kit,cloth,low)
 houses(b,low,rand(1974));yield
 const flown:Flown[]=[],milk=milkWater([.335,.318,.275],[.30,.32,.13,.10],[[-1.9,-9.4,1.35,3.1,1],[-4,-14.4,2.3,.75,0],[6.2,-18.6,2.6,.8,0]]),things=yield*lawn(kit,work,cloth,site,root,stage.c,low,milk,flown),wave=fly(group(root),flown,{low,own:onFlags});yield
 // Four masts of the town, tall and thin, that light the lawn in winter for the football. None stands at the gate end (0239).
 masts(root,([[-46,-22],[-48.9,-48.2],[-44.3,19.7],[-64.6,46]] as const).map(([x,z],i)=>({x,z,h:21.5+.4*i,pole:'tube' as const,foot:.40,neck:.20,colour:0xaeb4b2,aim:[4,-6] as const,lamps:{cols:3,rows:2,gap:[.62,.62] as const},plain:true})),{lit:false,low})
 // The score board at the corner of the canal, a van beside it, and what the crew leaves about.
 {const f=new Face(b,-43.6,0,-70.6,.62),k=paint('steel',0x1b1e20);f.box(k,-2.9,2.9,2.2,5.5,-.35,.0,'');for(const s of [-1,1]){f.box(k,s*2.2-.1,s*2.2+.1,0,2.3,-.3,-.1,'b');b.bar(k,f.at(s*2.2,.1,-1.7),f.at(s*2.2,3.4,-.3),.08,.08)}}
 // The big white tent of the stables begins right behind the end of the stand and looks past it over the lawn.
 {const w=works(stage,83);pavilion(w.k,{x:55,z:74,yaw:PI/2,ground:.1,long:30,wide:14,eave:3.2,rise:2.5,bay:5,sides:['white',['white','open','white'],['white','window','white','white','window','white'],'white'],tones:[0xf0f0eb,0xe8e8e1,0xf3f2ed],folds:.8,welds:true,inner:0x8f908b,under:false});w.end('Tent of the stables')}
 yield
 things.push(...atWork(stage,b,r))
 const frame=group(root);b.into(frame);settle(frame,{cell:70});yield
 if(l.tris){const m=l.build();m.name='Flowers of the show';m.castShadow=false;sc.add(m)}
 cloth.into(group(sc));end()
 return {things,step:s=>{milk.set(s[0]);wave(s[0]/120)},screens:[{x:28.3+.07*Math.sin(.04),y:6,z:-71.33,yaw:.04,w:4.8,h:4.4},{x:-43.6+.04*Math.sin(.62),y:3.85,z:-70.6+.04*Math.cos(.62),yaw:.62,w:5.4,h:2.9}]}
}
const inner=(x:number,z:number)=>x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]
export const labaule:Setting={fair:null,whole,land:{plants:trees().map(p=>({...p,up:0})),keep:(x,z,h)=>!inner(x,z)&&!(h===0&&x>50&&x<210&&z<-46&&z>-190&&z>-1.05*x)&&(h<=0||hypot(x,z)<900)}}
