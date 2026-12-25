// Water at home. Nobody digs a hole for one exercise a week: a sheet of pond liner over
// four old beams, filled with the hose. A lath lies on the far edge, and two short wings
// stand where the horse is meant to jump off.
import * as T from 'three'
import type {Course,Gate} from '../../content/courses'
import {field} from '../venue/kit'
import {Craft,M,iron,painted} from '../arena/fences-craft'
import {group,rand} from '../mesh'
import {surface} from '../open-water'
import {poolWater} from '../pond'
import {faded,wing} from './gear'
const {sin,abs,PI}=Math
export function homeWater(sc:T.Scene,c:Course,g:Gate,i:number,low:boolean,material:T.Material){
 const [x,v]=g.p,local=group(sc,x,field(c,x,-v),-v),w=g.w/2,l=g.l,q=rand(77+i*31);local.userData.fence=true;local.rotation.y=-Math.atan2(...g.d)
 const {material:clear,set}=poolWater([w,l/2]),before=clear.onBeforeCompile
 // The liner is black, and the hose has brought green with it.
 clear.onBeforeCompile=(s,r)=>{before.call(clear,s,r);s.fragmentShader=s.fragmentShader.replace('vec3 vinyl=vec3(.020,.120,.285)','vec3 vinyl=vec3(.021,.027,.022)').replace('vec3(.34,.27,.18),sand*.30','vec3(.20,.155,.10),sand*.62')}
 clear.envMapIntensity=.72;const key=clear.customProgramCacheKey();clear.customProgramCacheKey=()=>key+'-home'
 const sheet=new T.Mesh(new T.PlaneGeometry(g.w,l,low?32:60,low?24:46),clear);sheet.geometry.rotateX(-PI/2);sheet.position.z=-l/2;sheet.receiveShadow=true;sheet.name='Open water';local.add(sheet)
 {const p=sheet.geometry.getAttribute('position'),shades:number[]=[];for(let j=0;j<p.count;j++){p.setY(j,.052);shades.push(1,1,1,0)}sheet.geometry.setAttribute('color',new T.Float32BufferAttribute(shades,4))}
 const pool=surface(sheet.geometry as T.PlaneGeometry,g),k=new Craft(low,300+i,low?.5:.9)
 const beam=(l_:number,x:number,z:number,ry:number,tone:number)=>{const n=l_>3?2:1,p=l_/n;for(let j=0;j<n;j++)k.in(x,0,z,()=>k.box(M('oak',[0x6d5f4d,0x5e5243,0x7a6a55,0x54483b][(tone+j)%4],{wear:.95}),-l_/2+p*(j+.5),.047,.004*(q()-.5),p-.012,.094,.13,{b:.014,ry:(q()-.5)*.008}),{ry})}
 beam(g.w+.30,0,.085,0,i);beam(g.w+.26,0,-l-.085,0,i+2);for(const s of [-1,1])beam(l-.02,s*(w+.085),-l/2,PI/2,i+(s>0?1:3))
 // The liner goes over the beams and lies in folds outside, held down with what was there.
 const black=M('glaze',0x17191a,{rough:.42,wear:.5}),over=(len:number,x:number,z:number,ry:number,seed:number)=>k.in(x,0,z,()=>k.skin(black,low?14:34,5,(u,v)=>{
  const a=(u-.5)*len,f=sin(a*7.3+seed)*.6+sin(a*17+seed*2.1)*.4,e=[-.075,-.055,.062,.080,.20+.05*f,.34+.07*f+.05*sin(a*1.7+seed)][Math.round(v*5)],h=[.050,.100,.101,.090,.018+.012*Math.max(0,f),.008+.010*Math.max(0,-f)][Math.round(v*5)]
  return [a,h,e]
 },{t:.004}),{ry})
 over(g.w+.1,0,.085,0,i);over(g.w+.1,0,-l-.085,PI,i+3);over(l,w+.085,-l/2,PI/2,i+5);over(l,-w-.085,-l/2,-PI/2,i+8)
 for(const [a,z] of [[-w*.72,.36],[-w*.10,.40],[w*.55,.35],[w*.34,-l-.37],[-w*.5,-l-.36]] as const)k.ball(M('stone',[0x8b8271,0x77705f,0x968c78][Math.floor(q()*3)],{wear:.8}),a+.2*(q()-.5),.045,z,[.10+.04*q(),.055,.075+.03*q()],9)
 // Whoever touches the lath has been in the water. It is whitewashed again every spring.
 k.box(painted(0xd9d3c4,{wear:.8,rough:.7}),0,.103,-l-.045,g.w-.06,.018,.075,{b:.004})
 // A plank on its edge to jump from, and a wing on each side that was sawn off for this.
 k.box(M('wood',0x7b6d59,{wear:.85}),0,.11,.47,g.w-.36,.19,.030,{rz:.004});for(const a of [-1.2,.2,1.3])if(abs(a)<w)k.box(M('oak',0x5f5142,{wear:.8}),a,.05,.44,.06,.10,.22)
 for(const s of [-1,1])k.in(s*(w+.30),0,.40,()=>wing(k,s>0?2:0,faded[(g.num+(s>0?2:0))%faded.length],1.04+.05*q(),s<0),{rz:.012*s,ry:s*.12})
 // The hose still lies there at one of them, and a watering can for the rest.
 if(i%2){for(let j=0;j<22;j++){const t=j/22,u=(j+1)/22,at=(t:number):[number,number,number]=>[w+.5+t*3.4,.02,-l*.55+.5*sin(t*5)+t*.9];k.rod(M('canvas',0x5a7a4e,{rough:.55,wear:.4}),at(t),at(u),.0125,.0125,5)}k.rod(iron(0x9a8a5a,{metal:.8}),[w+.5,.02,-l*.55],[w+.16,.11,-l*.55],.014,.012,7)}
 const o=k.build(material);o.name='Water tray of home';local.add(o)
 return {local,parts:[] as T.Group[],pool,ford:undefined,range:undefined,update:(s:Float32Array,_cam=0,_rails?:unknown)=>{pool.draw(s[0]);set(s[0])}}
}
