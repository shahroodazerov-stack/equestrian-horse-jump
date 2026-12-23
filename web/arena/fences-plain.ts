// The two quieter wings of each family. They take the wall, the gate or the
// panel that stands under the first fence, between posts and finials of the
// place, so that a whole course belongs together without one wing for all.
import * as T from 'three'
import {gilt,iron,lamp,M,painted,type Craft,type Mat} from './fences-craft'
import {black,CX,cos,feet,max,PI,post,prism,sin,X0,X1,type Job} from './fences-parts'
import {vessel} from './planters'
import {Leaves} from './planters-leaves'
type Top='ball'|'pyramid'|'urn'|'spear'|'disc'|'lantern'|'cone'|'acorn'|'cap'|'cross'|'pine'|'float'|'horn'
const top:Record<Top,(k:Craft,m:Mat,a:Mat,x:number,y:number)=>void>={
 ball:(k,m,a,x,y)=>{k.box(m,x,y+.015,0,.12,.03,.12);k.ball(a,x,y+.075,0,.05,12)},
 pyramid:(k,m,a,x,y)=>{k.box(m,x,y+.015,0,.13,.03,.13);prism(k,a,[[.075,.03],[0,.13]],4,x,y,0,PI/4)},
 urn:(k,m,a,x,y)=>{k.box(m,x,y+.015,0,.12,.03,.12);k.turn(a,[[.035,.03],[.018,.05],[.05,.09],[.058,.13],[.05,.15],[.022,.17],[0,.19]],x,y,0,{n:14})},
 spear:(k,m,a,x,y)=>{k.box(m,x,y+.01,0,.09,.02,.09);k.turn(a,[[.02,.02],[.034,.045],[.014,.065],[.036,.10],[0,.20]],x,y,0,{n:9})},
 disc:(k,m,a,x,y)=>{k.box(m,x,y+.012,0,.10,.024,.10);k.in(x,y+.09,0,()=>k.turn(a,[[0,-.018],[.066,-.018],[.072,0],[.066,.018],[0,.018]],0,0,0,{n:18,rx:PI/2}))},
 lantern:(k,m,a,x,y)=>{k.box(m,x,y+.01,0,.10,.02,.10);k.box(lamp(0xffd08a,1.1),x,y+.07,0,.06,.09,.06,{b:0});for(const s of [-1,1])for(const t of [-1,1])k.box(m,x+s*.034,y+.07,t*.034,.010,.10,.010,{b:0});prism(k,a,[[.066,.12],[.012,.165],[0,.18]],4,x,y,0,PI/4)},
 cone:(k,m,a,x,y)=>{k.box(m,x,y+.012,0,.11,.024,.11);k.turn(a,[[.055,.024],[0,.17]],x,y,0,{n:14})},
 acorn:(k,m,a,x,y)=>{k.turn(m,[[.05,0],[.055,.02],[.03,.035]],x,y,0,{n:14});k.turn(a,[[.03,.035],[.05,.06],[.052,.075],[.044,.085],[.036,.12],[0,.155]],x,y,0,{n:14})},
 cap:(k,m,a,x,y)=>{k.box(m,x,y+.012,0,.13,.024,.13);k.box(a,x,y+.036,0,.10,.024,.10)},
 cross:(k,m,a,x,y)=>{k.box(m,x,y+.012,0,.11,.024,.11);for(const s of [-1,1])k.beam(a,[x-s*.055,y+.03],[x+s*.055,y+.15],0,.022,.022)},
 pine:(k,m,a,x,y)=>{k.box(m,x,y+.012,0,.11,.024,.11);k.ball(a,x,y+.095,0,[.045,.065,.045],12);for(let i=0;i<8;i++){const g=i*PI/4;k.rod(painted(0x1f6a3d),[x,y+.15,0],[x+.035*cos(g),y+.21,.035*sin(g)],.008,.001,4)}},
 float:(k,m,a,x,y)=>{k.turn(m,[[.05,0],[.05,.02],[.02,.03]],x,y,0,{n:12});k.ball(a,x,y+.085,0,.058,12)},
 horn:(k,m,a,x,y)=>{for(const s of [-1,1])k.box(a,x+s*.035,y+.05,0,.02,.11,.10,{rz:-s*.35})}
}
// Posts, their paint, what they carry and what it is made of.
const st=(c:number)=>M('stone',c,{wear:.45}),pl=(c:number)=>M('plaster',c,{wear:.4,rough:.85}),oak=(c:number)=>M('oak',c,{rough:.6,wear:.4})
const posts:[Mat,Top,Mat][]=[
 [pl(0xf7f4ea),'ball',painted(0x0f63a8)],[painted(0xf4f1e4),'pyramid',M('zinc',0x6f8a86,{metal:.35,rough:.5})],[M('wood',0xf0e6cf,{rough:.75,wear:.6}),'cap',painted(0x8f2c24)],[st(0xd9d3c3),'ball',st(0xd9d3c3)],
 [M('travertine',0xe2d2b2,{wear:.5}),'pine',M('clay',0xbd6b41)],[iron(0x7f9d93),'spear',gilt()],[M('oak',0x8a3f1c,{rough:.12,wear:.06}),'ball',M('zinc',0xdfe6ea,{rough:.12,metal:1})],[oak(0x7a1838),'spear',M('brass',0xc99b4c,{rough:.3,metal:1})],
 [painted(0xd5232b),'disc',painted(0xfbfaf6)],[M('brick',0xa4604a,{wear:.45}),'ball',st(0xe6dfcd)],[painted(0xf7f6ee,{wear:.6}),'cap',painted(0x24456b)],[st(0xf5efdd),'urn',gilt()],
 [st(0xe6dabb),'urn',st(0xe6dabb)],[painted(0xfaf7ee),'cone',painted(0x1f5fa8)],[M('brick',0xa96a55,{wear:.5}),'pyramid',M('zinc',0x5f8478,{metal:.3,rough:.5})],[M('granite',0x9d9a94),'ball',gilt()],
 [oak(0xc79a62),'cone',M('shingle',0x8d7458)],[painted(0xfbfaf4),'acorn',painted(0xef7d22)],[M('wood',0x9a8f80,{wear:.4}),'float',painted(0xc8352e)],[M('coral',0xe9dcc0),'pine',M('glaze',0xe8a83c,{rough:.35})],
 [pl(0xf2a7a0),'horn',pl(0x7fd0cb)],[iron(0x1d2124),'acorn',iron(0x1d2124)],[pl(0x0f6a52),'disc',M('clay',0xe9b642,{rough:.5})],[painted(0xfaf8f0),'cap',painted(0x101418)],
 [painted(0xb4262a,{rough:.25}),'lantern',gilt()],[oak(0xc9a26e),'cap',iron(0x24282b)],[M('wood',0x9a8468,{wear:.5}),'disc',painted(0xe9c347)],[M('sandstone',0xc4764a,{rough:.95}),'pyramid',M('sandstone',0xcf8656,{rough:.9})],
 [painted(0xfaf6ec),'float',painted(0xe98a3a)],[pl(0xfaf8f1),'urn',st(0xeee6d2)],[pl(0xfaf7ee),'ball',painted(0x2a63a3)],[M('stone',0xd9c9a6),'ball',M('glaze',0x1f7f95,{rough:.12})]
]
type Fill=(j:Job)=>void
const put=(j:Job,fill:Fill,x:number,y:number,z:number,o:Partial<Job>)=>{const l=new Leaves(j.l.low,j.site+3);j.k.in(x,y,z,()=>fill({...j,...o,l}));j.l.take(l,new T.Matrix4().makeTranslation(x,y,z))}
// Panel between two posts, a second one of half the height above it.
export function plain(j:Job,fill:Fill){
 const {k,H,site}=j,[m,t,a]=posts[site],y=H-.20,brick=m.s==='brick'||m.s==='travertine'||m.s==='granite'||m.s==='sandstone'||m.s==='coral'||m.s==='stone'||m.s==='plaster',s=brick?.13:.085
 const x0=X0+s/2+.01,x1=X1-s/2-.01;for(const x of [x0,x1]){post(k,m,x,0,y,s);top[t](k,m,a,x,y)}
 if(brick)k.box(m,CX,.045,0,X1-X0+.04,.09,.46,{b:.014});else feet(k,m.metal?black:M('wood',0x6b5a48,{rough:.85}),[x0,x1],.86)
 k.box(m,CX,y-.10,0,x1-x0-s,.055,brick?.10:.06);k.box(m,CX,.10,0,x1-x0-s,.05,brick?.12:.07)
 const F=y-.30,w=(x1-x0-s)/2
 put(j,fill,CX,.125,.02,{w,F:max(.3,F*.62)});k.box(m,CX,.125+F*.62+.03,0,2*w,.045,.08)
 // Above it a rail or two, open to the sky, so that the wing stays light.
 for(const u of [-.5,0,.5])k.box(m,CX+u*w,.125+F*.81+.03,0,.030,F*.38-.06,.030)
}
// A low wall with the vessel of the place on it, the post behind.
export function low(j:Job,fill:Fill){
 const {k,l,H,site}=j,[m,t,a]=posts[site],h=.46,y=H-.30,s=.085
 put(j,fill,CX,0,.05,{w:.44,F:h});k.in(CX,0,-.13,()=>k.box(m,0,h/2,0,.88,h-.02,.05));k.box(m,CX,h+.012,-.03,.94,.030,.36,{b:.008})
 for(const x of [X0+.05,X1-.05]){post(k,m,x,h+.02,y-(x<CX?.34:0),s,-.15);k.in(0,0,-.15,()=>top[t](k,m,a,x,y-(x<CX?.34:0)))}k.beam(m,[X0+.09,y-.44],[X1-.09,y-.44],-.15,.05,.03)
 const own=new Leaves(l.low,site+9);k.in(CX,h+.028,0,()=>vessel(site,'wing',k,own),{s:.86});l.take(own,new T.Matrix4().makeScale(.86,.86,.86).setPosition(CX,h+.028,0))
}
// Under the poles of that fence: a trough of box with a painted front.
export function sill({k,l,w,F,p:[b,c]}:Job){
 const h=F*.62;k.box(painted(b,{wear:.55}),0,h/2,-.02,2*w,h,.13,{b:.01});k.box(painted(c,{wear:.5}),0,h*.55,.047,2*w-.12,h*.30,.012);k.box(M('hedge',0x43602a,{rough:.9,wear:0}),0,h+(F-h)*.45,-.02,2*w-.05,(F-h)*.9,.10,{b:.015})
 const n=l.low?60:150;l.skin('box',Math.round(n*w),.075,(u,v)=>v<.55?{p:[(u-.5)*2*(w-.04),F-.02,-.07+.10*v/.55],n:[0,1,.2]}:{p:[(u-.5)*2*(w-.04),h+(F-h)*(v-.55)/.45,.035],n:[0,.3,1]})
}
