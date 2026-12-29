// A city that is really there. Footprints, heights and distances are those of the map (tools/assets/places/skyline.py),
// in the axes of the ring; nothing is composed. A town over the water begins behind the far edge of the ground and
// ends before the sky does, so it is built in its real size, and `shrunk` then draws all of it at a third of its size
// and a third of its distance: from the ring that is the same picture.
import {luck,part,Site,type Kit,type Skin} from './kit'
import {clutter,mast,tank} from './roofs'
import {stained,tall} from './towers'

export type Row=readonly number[]
const {max,min,hypot,floor}=Math,forms=[0,1,2,3,4] as const
const mixed=(a:number,b:number,t:number)=>[16,8,0].reduce((v,q)=>v|Math.round((a>>q&255)*(1-t)+t*(b>>q&255))<<q,0)
// Two miles of air take the warmth out of brick and limestone, but a black tower stays black beside a white one: the grey
// blue of the harbour as light as the wall itself.
const aired=(c:number)=>{const l=.3*(c>>16&255)+.59*(c>>8&255)+.11*(c&255),q=(f:number)=>min(255,Math.round(l*f));return mixed(c,q(.86)<<16|q(1.)<<8|q(1.22),(c>>16&255)>(c&255)?.44:.40)}
// `pale`: a town that is painted white every other year, and its roofs with it. Its balconies are too deep to let one see the sky in
// the glass, so from far away it is wall with holes in it.
// `told`: what a photograph says about the front of one house, by its number.
export function raised(k:Kit,rows:readonly Row[],low:boolean,pale=false,told?:ReadonlyMap<number,Partial<Skin>>){
 const skins=new Map<string,number>()
 for(const [kind,paint_,top,foot,roof,d,own,...xz] of rows){
  const colour=pale?mixed(paint_,0xf6f4ef,.45):d>1500?aired(paint_):paint_,form=pale&&d>760&&kind%10===2?1:forms[kind%10],shape=floor(kind/10),y0=foot/2,y1=roof/2,h=y1-y0,r=(n:number)=>luck(own,n)
  if(low&&(d>3400||h<24&&d>1900))continue
  const all:[number,number][]=[];for(let i=0;i<xz.length;i+=2)all.push([xz[i]/2,xz[i+1]/2])
  const [cx,cz]=all.reduce((a,b)=>[a[0]+b[0]/all.length,a[1]+b[1]/all.length],[0,0]),p=all.map(([x,z]):[number,number]=>[x-cx,z-cz]),span=max(...p.map(q=>hypot(...q))),old=form<2,site=new Site(k,cx,cz,0,'map '+own)
  // A storey, a bay and what is behind the panes: from the time in which such a wall was built. The parts of one house share it.
  const id=[own,form,colour,y0>40?1:0].join(),w=skins.get(id)??k.skin({form,wall:stained(colour,pale?.98:.80),trim:stained(colour,pale?.90:form===3?.86:.74),glass:pale?[0x4d636a,0x586b70,0x47585e][floor(3*r(3))]:form===3?stained(colour,.42+.12*r(3)):[0x2b3238,0x333b40,0x262a2d][floor(3*r(3))],shine:pale?.05:form===3?.10+.07*r(4):form===2?.14:.07,
   storey:form===3?3.95:old?3.5+.4*r(1):3.8,bay:form===3?1.55:form===1?2.6+.8*r(2):form===2?6:2.7+.9*r(2),wide:form===3?1.46:form===1?1.4+.3*r(5):form===2?5.6:1.35+.4*r(5),tall:form===3?3:form===2?pale?2.5:2:1.95,sill:form===3?.5:pale&&form===2?.2:.85,reveal:form===3?.04:old?.34:.18,foot:y0>40?0:old?7:9,seed:r(7),
   use:old&&h<110&&r(8)<.45?1:0,lit:.14+.14*r(9),warm:old?3+.6*r(6):4,blinds:pale?form===2?.16:.5:old?.4:.25,aged:pale?.2+.25*r(3):old?.55+.4*r(3):.15,plant:form===3&&h>150?24:0,...told?.get(own)})
  skins.set(id,w)
  if(shape){
   // A roof of copper or slate over the last walls. The map gives the height of its point.
   const e=min(h,span*(shape===2?.9:1.25)),y=y1-e,q=top||stained(colour,.8),at=(f:number)=>p.map(([x,z]):[number,number]=>[x*f,z*f]),steps=shape===2?[[1,0],[.92,.4],[.7,.72],[.38,.93],[.02,1]]:[[1,0],[.03,1]]
   if(y>y0+.5)site.tube(p,p,y0,y,w);for(let i=1;i<steps.length;i++)site.tube(at(steps[i-1][0]),at(steps[i][0]),y+e*steps[i-1][1],y+e*steps[i][1],w,part.plain,q)
   continue
  }
  site.tube(p,p,y0,y1,w);if(form!==4)site.solid(p,y0,y1,w);if(!y0)site.foot(p)
  if(low||y0>15&&h<20||form===4)continue
  // What a roof carries: the house for lifts and fans, set back from the edge, a parapet of its own, a tank, a mast.
  const q=pale?.22+.14*r(11):.42+.24*r(11),up=pale?2.6+1.6*r(12):3.5+4*r(12),house=p.map(([x,z]):[number,number]=>[x*q+(r(13)-.5)*3,z*q]),grey=pale?stained(colour,.93):old?stained(colour,.82):[0x6b7072,0x8b8d8a,0x55595b][floor(3*r(14))]
  site.tube(house,house,y1-.2,y1+up,w,part.plain,grey);if(span>14)site.lump(-2.2,2.6,-2,2,y1+up,y1+up+2.6,w,stained(grey,.9))
  if(d<2600)clutter(site,span*.8,span*.8,y1,w,own,3)
  if(old&&!pale&&h<130&&r(15)<.6)tank(site,(r(16)-.5)*span*.7,(r(17)-.5)*span*.5,y1,.9+.35*r(18),w,true)
  if(h>140&&r(19)<.4)mast(site,0,0,y1+up,16+26*r(20),.7,w)
  if(h>110)site.lamp(0,y1+up+1,0,0xff2a14,2.4,1,.8)
 }
}
// One World Trade Center, whose walls no footprint tells: a square of 62 m that turns into a square on its corner,
// 417 m to the roof, and on it a ring of aerials and a mast to 541.
export function freedom(k:Kit,x:number,z:number,yaw:number,low:boolean){tall(new Site(k,x,z,yaw,'One World Trade Center'),{W:62.5,D:112,H:417,seed:3,low,glass:0x3f70a6,shine:.14,bright:0x8fabc9,steel:0x4b545c})}
// The whole town as seen from `eye`, a man in the ring, whose feet stand `ground` over the water.
export function shrunk(k:Kit,s:number,eye:number,ground:number){
 const Y=(y:number)=>eye+(y-ground-eye)*s
 for(let i=0;i<k.p.length;i+=3){k.p[i]*=s;k.p[i+1]=Y(k.p[i+1]);k.p[i+2]*=s}
 for(let i=0;i<k.at.length;i+=4){k.at[i]*=s;k.at[i+1]=Y(k.at[i+1]);k.at[i+2]*=s;k.at[i+3]=Y(k.at[i+3])}
 // Storey, bay, width and height of a window, sill, reveal; the foot, the wash of light and the roof before a wall are heights.
 for(const r of k.rows){for(const i of [12,13,14,15,16,17])r[i]*=s;r[18]=Y(r[18])}
 k.lamps=k.lamps.map(l=>l.map((v,i)=>i<6?i%3===1?Y(v):v*s:v))
 for(const o of k.solids){o.c=o.c.map(([x,,z])=>[x*s,0,z*s]);o.y0=Y(o.y0);o.y1=Y(o.y1)}
 for(const f of k.feet)f.c=f.c.map(([x,z])=>[x*s,z*s])
}
