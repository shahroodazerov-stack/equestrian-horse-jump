// A TABLE AT THE RAIL, as somebody has it who rides past it two metres away: a cloth that hangs in folds, a place for each of six with what
// is left of lunch on it, wine that has been drunk from, a bottle of water, flowers in a small pot. The tables farther back wear the plain
// one of furniture.ts. Read off photographs of the guests' tables in Miami Beach, New York and Mexico City.
import * as T from 'three'
import {inside,type Floor} from '../../../content/small'
import type {Body,P3} from '../body'
import {membrane} from '../joinery'
import {paint} from '../surfaces'
import {linen} from './furniture'
import {lot} from './garden'
import type {Stage} from './stage'
import {stamp,type At,type Works} from './works'

const {PI,sin,cos,max,min,floor,sqrt}=Math,top=.745,R=.775
// Where things stand, for each of two tables that are laid. x and z from the middle; a guest sits at every sixth of the round.
const places=(v:number)=>Array.from({length:6},(_,i)=>{const a=i*PI/3+.10*(lot(i,v,1)-.5),at=(r:number,t:number)=>[r*sin(a+t),r*cos(a+t)] as const,q=(k:number)=>lot(i,v*7+k,3);
 return {a,q,plate:q(1)<.8?at(.565+.03*q(2),.04*(q(3)-.5)):undefined,wine:q(4)<.75?at(.40+.05*q(5),.30+.1*q(6)):undefined,red:q(7),water:q(8)<.6?at(.33+.05*q(9),-.12-.2*q(10)):undefined,napkin:q(11)<.55?at(.60,-.36-.08*q(12)):undefined}})
// One flower: petals all round a ball, the inner ones darker, none in the place of the next.
function blossom(b:Body,m:T.Material,x:number,y:number,z:number,r:number,seed:number){
 for(let k=0,n=12;k<n;k++){const h=1-1.55*(k+.5)/n,a=k*2.4+seed,w=sqrt(max(0,1-h*h)),j=.82+.36*lot(k,seed,2),d:P3=[w*sin(a),h,w*cos(a)],s:P3=[cos(a)*r*.42,0,-sin(a)*r*.42],p=(t:number,e:number,up=0):P3=>[x+d[0]*r*t*j+s[0]*e,y+d[1]*r*t*j+up,z+d[2]*r*t*j+s[2]*e],t=.72+.4*lot(k,seed,3)
  b.hue=[t,t*.97,t*.95];b.leaf(m,p(.2,-.5),p(.2,.5),p(1,.9,-.12*r),p(1,-.9,-.12*r))}
 b.hue=undefined}
// A leaf with a fold down its middle that bends over under its own weight.
function blade(b:Body,m:T.Material,x:number,y:number,z:number,a:number,long:number,wide:number,rise:number){
 const n=4,P=(t:number)=>[x+sin(a)*long*(cos(rise)*t+.25*t*t),y+long*(sin(rise)*t-.55*t*t*cos(rise)),z+cos(a)*long*(cos(rise)*t+.25*t*t)] as const
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,w0=wide*sin(PI*min(1,.12+.88*t0)),w1=i===n-1?0:wide*sin(PI*min(1,.12+.88*t1)),A=P(t0),B=P(t1);for(const e of [-1,1]){const o=(q:readonly number[],w:number):P3=>[q[0]+cos(a)*w*e,q[1]+.35*w,q[2]-sin(a)*w*e];e>0?b.leaf(m,A as P3,o(A,w0),o(B,w1),B as P3):b.leaf(m,B as P3,o(B,w1),o(A,w0),A as P3)}}}
// `petals`: the colours of the flowers on it.
const laid=(cloth:number,petals:readonly number[],v:number)=>(b:Body)=>{
 const c=paint('canvas',cloth),fold=(a:number)=>{const q=.5+.5*sin(a*8+1.7*sin(a*2+v)+v*2);return q**1.7*(.55+.45*sin(a*3+1+v*2.1))}
 // Over the edge of the board it bends, then it falls, and at the floor it spreads.
 membrane(b,c,(u,w)=>{const a=-2*PI*u,t=max(0,(w-.14)/.86),e=min(1,w/.14),r=R-.022+.022*sin(e*PI/2)+t**1.25*(.022+.082*fold(a))+.02*max(0,t-.9)*10*(.4+.6*fold(a+.2)),y=top-.02*(1-cos(e*PI/2))-(top-.028)*t;return [r*sin(a),y,r*cos(a)]},64,6,false,'v')
 for(let i=0;i<36;i++){const p=(k:number):P3=>[(R-.022)*sin(k*PI/18),top,(R-.022)*cos(k*PI/18)];b.tri(c,[0,top,0],p(i),p(i+1),[1,0,0])}
 const china=paint('render',0xf6f4ee),steel=paint('steel',0xb9bdc0),serviette=paint('canvas',cloth===0xd9d6cd?0xe6e3db:0xe0dcd0)
 for(const s of places(v)){
  const dir=(r:number,t:number,y:number):P3=>[r*sin(s.a)+t*cos(s.a),y,r*cos(s.a)-t*sin(s.a)]
  if(s.plate){const [x,z]=s.plate;b.turn(china,x,z,[[.05,top+.001],[.085,top+.006],[.126,top+.018],[.129,top+.020],[.123,top+.0195],[.086,top+.010],[0,top+.009]],20)
   const eaten=s.q(13);if(eaten<.75)for(let k=0;k<5;k++){const e=k*2.1+6*eaten,r=.018+.045*lot(k,v,s.a),h=.006+.010*lot(k,s.a,5);b.turn(paint('canvas',[0x8a5f33,0x6f7f38,0xb8432f,0xd9b65a,0x5d4128][floor(5*lot(k,s.a,7))]),x+r*sin(e),z+r*cos(e),[[.012+.01*lot(k,v,6),top+.009],[.010,top+.009+h*.7],[0,top+.009+h]],7)}
   // Whoever has finished lays them together on the plate.
   const done=s.q(14)<.5,F=(t:number,y:number,k:number)=>b.bar(steel,dir(.565-.10+.03*k,t,y),dir(.565+.09+.02*k,t*(done?.9:1),y-(done?.004:0)),.010,.0035);if(done){F(.012,top+.021,0);F(-.012,top+.021,1)}else{F(.158,top+.004,0);F(-.158,top+.004,0);b.bar(steel,dir(.44,-.158,top+.005),dir(.49,-.158,top+.005),.022,.003)}}
  if(s.napkin){const [x,z]=s.napkin,e=6*s.q(15);membrane(b,serviette,(u,w)=>{const p=(u-.5)*(.17+.03*sin(9*w+e)),q=(w-.5)*(.13+.03*sin(8*u+e)),h=.008+.030*(.5+.5*sin(u*7+e+2.2*sin(w*5)))*sin(PI*min(.96,max(.04,u)))*sin(PI*min(.96,max(.04,w)))+.012*sin(w*11+e)**2*sin(PI*u);return [x+p*cos(e)+q*sin(e),top+h,z-p*sin(e)+q*cos(e)]},6,5,false)}
  if(s.wine&&s.red<.7){const [x,z]=s.wine,full=.012+.022*s.q(16);b.turn(paint('glass',s.red<.28?0x4a0f1c:0xc9b46a),x,z,[[.006,top+.092],[.024,top+.104],[.031,top+.104+full],[0,top+.104+full]],14)}
 }
 // Water in green glass with a paper band, a card with the menu, a telephone, bread.
 {const [x,z]=v?[.16,-.12]:[-.19,.10],G=paint('glass',0x2d5a41);b.turn(G,x,z,[[.030,top],[.037,top+.006],[.037,top+.15],[.031,top+.185],[.0145,top+.232],[.0135,top+.27],[0,top+.27]],16);b.turn(paint('render',0xe8e9e4),x,z,[[.0376,top+.055],[.0376,top+.115]],16);b.turn(paint('sheet',0xc8ccca),x,z,[[.0155,top+.262],[.0158,top+.284],[0,top+.285]],12)}
 {const e=v?.5:-.7,x=v?-.24:.25,z=v?-.20:.16;for(const s of [-1,1])b.quad(paint('render',0xf3f1ea),[x-.055*cos(e),top+.001,z+.055*sin(e)+s*.03],[x+.055*cos(e),top+.001,z-.055*sin(e)+s*.03],[x+.055*cos(e),top+.13,z-.055*sin(e)],[x-.055*cos(e),top+.13,z+.055*sin(e)]);b.quad(paint('render',0xf3f1ea),[x+.055*cos(e),top+.001,z-.055*sin(e)-.03],[x-.055*cos(e),top+.001,z+.055*sin(e)-.03],[x-.055*cos(e),top+.13,z+.055*sin(e)],[x+.055*cos(e),top+.13,z-.055*sin(e)])}
 b.bar(paint('fibre',0x15171b),[.36,top+.005,-.44],[.45,top+.005,-.55],.072,.008)
 if(v){b.turn(paint('timber',0x8d6a3c),.10,.24,[[.07,top+.002],[.095,top+.05],[.088,top+.05],[.07,top+.02],[0,top+.02]],14);for(let k=0;k<4;k++){const a=k*1.6+.4;b.hue=[.9+.25*lot(k,3),.9+.2*lot(k,3),.9];b.turn(paint('canvas',0xb98a50),.10+.042*sin(a),.24+.042*cos(a),[[.030,top+.03],[.034,top+.05],[.022,top+.072],[0,top+.078]],9)}b.hue=undefined}
 // A pot no higher than a hand, so that one sees who sits on the other side.
 const X=v?-.02:.03,Z=v?.03:-.05,green=[paint('canvas',0x4c6a35),paint('canvas',0x5f7a41),paint('canvas',0x3c5530)];b.turn(paint('render',v?0xd8d3c6:0xf1efe8),X,Z,[[.048,top],[.062,top+.05],[.058,top+.10],[.052,top+.10],[.050,top+.085],[0,top+.085]],18)
 for(let i=0;i<15;i++){const a=i*2.4+.5*lot(i,v),k=.75+.5*lot(i,v,3);b.hue=[k,k,k*.95];blade(b,green[i%3],X+.02*sin(a),top+.09,Z+.02*cos(a),a,.10+.07*lot(i,v,1),.016+.010*lot(i,v,2),.35+1.0*lot(i,v,4))}b.hue=undefined
 for(let i=0;i<11;i++){const a=i*2.4+v,q=sqrt((i+.5)/11),r=.085*q;blossom(b,paint('canvas',petals[floor(petals.length*lot(i,v,8))]),X+r*sin(a),top+.185-.055*q*q+.022*lot(i,v,9),Z+r*cos(a),.021+.012*lot(i,v,10),i+v*20)}
}
// The glasses can be looked through: thin at the front, bright at the rim and at both sides.
let clear_:T.MeshStandardMaterial|undefined
const clear=()=>{if(clear_)return clear_;const m=clear_=new T.MeshStandardMaterial({color:0xe6eeee,roughness:.05,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.5});m.name='Glasses';m.userData.kept=true
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{float rim_=1.-abs(dot(normalize(normal),normalize(vViewPosition)));vec3 shine_=reflectedLight.directSpecular+reflectedLight.indirectSpecular;float a_=clamp(.05+.75*rim_*rim_*rim_+dot(shine_,vec3(.33)),0.,.92);outgoingLight=(outgoingLight*(.05+.75*rim_*rim_*rim_)+shine_)/max(.05,a_);diffuseColor.a=a_;}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'glasses';return m}
function glasses(v:number){
 const p:number[]=[],n:number[]=[],ix:number[]=[],turn=(x:number,z:number,rows:readonly (readonly [number,number])[],m=12)=>{const at=p.length/3;for(let i=0;i<rows.length;i++){const a=rows[max(0,i-1)],c=rows[min(rows.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nr=(c[1]-a[1])/l,ny=-(c[0]-a[0])/l;for(let j=0;j<=m;j++){const e=2*PI*j/m;p.push(x+rows[i][0]*sin(e),top+rows[i][1],z+rows[i][0]*cos(e));n.push(nr*sin(e),ny,nr*cos(e));if(i&&j){const k=at+i*(m+1)+j;ix.push(k-m-2,k-m-1,k,k-m-2,k,k-1)}}}}
 for(const s of places(v)){if(s.wine)turn(...s.wine,[[.034,.001],[.030,.004],[.006,.008],[.0038,.02],[.0038,.078],[.010,.088],[.027,.104],[.036,.128],[.037,.150],[.032,.182]]);if(s.water)turn(...s.water,[[.026,.001],[.030,.004],[.0335,.05],[.036,.105]])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g
}
// All the tables of a place. Those by the rail are laid, two different ones by turns, the others have what one sees of them from there.
export function setTables(s:Stage,k:Works,ring:Floor,tables:readonly At[],o:{cloth?:number,petals?:readonly number[],most?:number}={}){
 const {cloth=0xd9d6cd,petals=[0xf3f0e6,0xe9e2cf,0xd9d8a8],most=28}=o,far=(t:At)=>-inside(ring,t[0],t[2]),near=new Set(s.low?[]:[...tables].filter(t=>far(t)<11).sort((a,b)=>far(a)-far(b)).slice(0,most))
 stamp(s,'Tables',linen(cloth,s.low),tables.filter(t=>!near.has(t)),{open:k.under})
 for(const v of [0,1]){const own=[...near].filter((_,i)=>i%2===v);if(!own.length)continue;stamp(s,'Tables at the rail',laid(cloth,petals,v),own,{open:k.under,cell:900})
  const m=new T.InstancedMesh(glasses(v),clear(),own.length),to=new T.Matrix4();own.forEach(([x,y,z,yaw=0],i)=>m.setMatrixAt(i,to.makeRotationY(yaw).setPosition(x,y,z)));m.name='Glasses';m.castShadow=false;m.receiveShadow=true;m.renderOrder=2;m.userData.noShadow=true;m.computeBoundingSphere();s.root.add(m)}
}
