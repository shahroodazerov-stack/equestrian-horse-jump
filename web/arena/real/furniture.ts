// What the guests of a show sit on and at, once each; `stamp` in works.ts puts it up as often as it stands there.
import {paint} from '../surfaces'
import type {stamp} from './works'

type Body_=Parameters<Parameters<typeof stamp>[2]>[0]
// A chair of slats with arms and a cushion: its wood and its cloth.
export const chairsOf=(wood=0x3a2e25,pad=0xe8e2d3)=>(b:Body_)=>{const m=paint('fibre',wood),q=paint('canvas',pad);for(const x of [-.22,.22])for(const z of [-.2,.22])b.bar(m,[x,0,z],[x*.95,z<0?.86:.62,z<0?-.26:z],.035,.035);b.slab(m,0,.41,0,.48,.05,.46);b.slab(q,0,.455,.01,.44,.05,.42);for(let i=0;i<4;i++)b.bar(m,[-.22,.52+i*.1,-.225-.008*i],[.22,.52+i*.1,-.225-.008*i],.02,.06);for(const x of [-.23,.23])b.bar(m,[x,.63,-.22],[x,.63,.22],.045,.03)}
export const chairs=chairsOf()
// The same chair for the light setting: seat, back in one piece, four legs.
export const plainOf=(wood=0x3a2e25,pad=0xe8e2d3)=>(b:Body_)=>{const m=paint('fibre',wood);for(const x of [-.22,.22])for(const z of [-.2,.22])b.bar(m,[x,0,z],[x*.95,z<0?.86:.43,z<0?-.26:z],.035,.035,false);b.slab(paint('canvas',pad),0,.44,0,.46,.07,.44);b.slab(m,0,.67,-.235,.42,.30,.02)}
export const plainChairs=plainOf()
// The chair that is hired by the thousand: one shell of plastic on four legs, its back open above the seat.
export const shell=(colour:number)=>(b:Body_)=>{const m=paint('fibre',colour);for(const x of [-.20,.20])for(const z of [-.19,.20])b.bar(m,[x*1.12,0,z*1.12],[x,.43,z],.034,.034,false);b.slab(m,0,.445,.005,.45,.035,.44);for(const x of [-.205,.205])b.bar(m,[x,.44,-.20],[x,.83,-.285],.05,.03,false);b.bar(m,[-.225,.74,-.265],[.225,.74,-.265],.03,.19);b.bar(m,[-.2,.53,-.222],[.2,.53,-.222],.022,.04,false)}
// What has been laid on it, and what is left of lunch: plates, glasses, a napkin, a menu, a few leaves in a glass.
const laid=(b:Body_,low:boolean)=>{const china=paint('render',0xf4f2ea),glass=paint('glass',0x7f8c90),cloth=paint('canvas',0xf1efe9);for(const [x,z] of low?[[-.36,.22],[.3,-.34]]:[[-.38,.24],[.30,-.38],[.44,.18],[-.28,-.40]])b.turn(china,x,z,[[.10,.747],[.125,.757],[0,.757]],low?6:10);for(const [x,z,h] of low?[[.18,.1,.115]]:[[.20,.12,.115],[-.16,.33,.15],[.05,-.46,.11],[-.47,-.06,.15],[.26,.40,.11]])b.turn(glass,x,z,[[.026,.747],[.033,.747+h],[0,.747+h*.99]],low?5:7)
 b.turn(glass,-.03,-.04,[[.042,.747],[.05,.86],[0,.86]],low?5:8);const leaf=paint('canvas',0x4d6a34);for(let i=0;i<(low?3:7);i++){const a=i*2.4,r=.07+.05*(i%3),h=.98+.05*(i%4),x=-.03+r*Math.sin(a),z=-.04+r*Math.cos(a),c=.03*Math.cos(a),d=.03*Math.sin(a);b.leaf(leaf,[-.03-c,.84,-.04+d],[-.03+c,.84,-.04-d],[x+c,h,z-d],[x-c,h-.02,z+d])}
 if(!low){b.slab(cloth,.02,.757,.30,.13,.02,.17,'b');b.slab(cloth,-.47,.754,.16,.10,.012,.15,'b');b.slab(paint('render',0x2c3a55),.46,.752,-.12,.11,.006,.20,'b');b.slab(paint('fibre',0x18191c),.12,.753,-.26,.075,.009,.15,'b')}}
// A round table under a cloth that comes down to the floor and stands there in folds, none as deep as the next.
export const table=(b:Body_)=>linen()(b)
export const linen=(colour=0xf0eee8,low=false)=>(b:Body_)=>{const c=paint('canvas',colour),n=low?12:54,R=.77,P=(i:number,t:number):[number,number,number]=>{const a=2*Math.PI*i/n,f=low?0:Math.cos(a*9+1.1*Math.sin(a*2))*(.55+.45*Math.sin(a*3+1)),r=R+t*(.03+.062*f)+(t>.98?.012:0);return [r*Math.sin(a),.745-(t*.735),r*Math.cos(a)]}
 for(let i=0;i<n;i++){b.tri(c,[0,.745,0],P(i,0),P(i+1,0),[1,0,0]);for(const [t,u] of low?[[0,1]]:[[0,.07],[.07,.5],[.5,1]])b.quad(c,P(i,u),P(i+1,u),P(i+1,t),P(i,t),[0,1,0])}
 laid(b,low)}
