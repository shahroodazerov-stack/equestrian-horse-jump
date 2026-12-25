// The strap lies in the cheek: skin gives way below it and stands up beside it, lids and lips stay, and nothing opens.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {dent,pressCheeks,softness} from '../../web/faces/press'
test('in the cheek it is deep, on bone it is not, and it ends within two fingers',()=>{
 assert.ok(softness(-.03,-.05,.055)>.8);for(const [x,y,z] of [[-.03,.01,.07],[0,.02,.05],[.03,-.07,.01],[.012,0,.031]])assert.ok(softness(x,y,z)<.05,`${x} ${y} ${z}`)
 assert.ok(dent(0)<-.0015&&dent(.006)>.0008&&dent(.018)===0);let last=dent(0);for(let d=0;d<.02;d+=.0005){assert.ok(Math.abs(dent(d)-last)<.0005);last=dent(d)}
})
test('strap, buckle and beard go with the skin, and the light turns with it',()=>{
 // A head for a ball, a band over its cheek, a buckle on the band and one hair beside it.
 const face=[.35,.64,0] as const,ball=new T.SphereGeometry(.075,160,120).translate(.31,.60,0) as T.BufferGeometry,g=(p:number[],w=1)=>{const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:p.length/3*4},()=>w),4));return o}
 const on=(a:number,h:number,off:number)=>{const y=-a,z=Math.sqrt(Math.max(0,1-y*y-off*off));return [.31+(.075+h)*off,.60+(.075+h)*y,(.075+h)*z]}
 const band:number[]=[];for(let a=.0;a<.6;a+=.02)for(const o of [-.08,-.04,0,.04,.08])band.push(...on(a,.0012,o))
 const hide=g(band),hard=g([...on(.2,.004,0),.31,.72,0]),hair=g(on(.2,.0002,.16)),was=[ball,hide,hard,hair].map(q=>q.attributes.position.clone()),light=ball.attributes.normal.clone()
 const t=performance.now(),deep=pressCheeks(ball,hair,hide,hard,face);assert.ok(performance.now()-t<900)
 const by=(q:T.BufferGeometry,k:number,i:number)=>{const p=q.attributes.position,w=was[k],r=(v:T.BufferAttribute|T.InterleavedBufferAttribute)=>Math.hypot(v.getX(i)-.31,v.getY(i)-.60,v.getZ(i));return r(p)-r(w as T.BufferAttribute)}
 assert.ok(deep>.0008&&deep<.0022,'deepest '+deep);let up=0,turned=0;const p=ball.attributes.position,n=ball.attributes.normal,seam=new Map<string,number[]>()
 for(let i=0;i<p.count;i++){up=Math.max(up,by(ball,0,i));assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-4);turned=Math.max(turned,Math.hypot(n.getX(i)-light.getX(i),n.getY(i)-light.getY(i),n.getZ(i)-light.getZ(i)));if(p.getZ(i)<0)assert.equal(by(ball,0,i),0)
  const k=[was[0].getX(i),was[0].getY(i),was[0].getZ(i)].map(v=>Math.round(v*1e5)).join(),e=[p.getX(i),p.getY(i),p.getZ(i)],s=seam.get(k);if(s)assert.ok(Math.hypot(...s.map((v,a)=>v-e[a]))<2e-5,'a seam opens');else seam.set(k,e)}
 assert.ok(up>.0004&&up<.0012,'beside it '+up);assert.ok(turned>.08,'the light did not turn')
 // The middle of the band goes in, the buckle with it, what is up on the helmet does not.
 const m=2+5*10;assert.ok(by(hide,1,m)<-.0007,'strap '+by(hide,1,m));assert.ok(Math.abs(by(hard,2,0)-by(hide,1,m))<.0005,'the buckle stays behind');assert.equal(by(hard,2,1),0);assert.ok(by(hair,3,0)>0,'the hair beside it')
 // The leather stays on top of the skin.
 for(let i=0;i<hide.attributes.position.count;i++)assert.ok(Math.hypot(hide.attributes.position.getX(i)-.31,hide.attributes.position.getY(i)-.60,hide.attributes.position.getZ(i))>.0735)
})
