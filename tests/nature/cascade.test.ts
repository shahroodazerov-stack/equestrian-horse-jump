// The falls of Deodoro and Montana stand beside the water that is jumped (web/nature/cascade.ts): before the eyes of the
// rider all the way down to it, and nowhere in the way of a horse, a house, a fence or a macaw.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails,riverOf} from '../../content/country'
import {suggested} from '../../content/courses'
import {liftOn,relief} from '../../web/wild-relief'
import {wayOf} from '../../web/nature/progress'
import {cascadeOf} from '../../web/nature/cascade'
import {wallOf} from '../../web/wild-falls'
import {settle} from '../../web/wild-homes'
import {flights} from '../../web/nature/moments/macaws'
let seen=0
for(const c of trails){
 const fall=cascadeOf(c);if(!fall)continue
 const r=relief(c)!,way=wayOf(r),w=wallOf(r)!,{f,r:river}=riverOf(c)!,both=[...c.route,...suggested(c,true)],p:[number,number,number]=[0,0,0],clear=(x:number,v:number)=>both.reduce((m,q)=>Math.min(m,(q[0]-x)**2+(q[1]-v)**2),1e9)**.5;seen++
 for(const [x,v] of both)assert.ok(fall.up(x,v)===0&&Math.abs(liftOn(c,x,v))<1e-6,`${c.land}: the rock lifts the ride`)
 let least=1e9,tall=0;for(let a=w.ends[0];a<=w.ends[1];a+=1)for(let h=0;h<1;h+=.1){const q=w.point(a,h);if(!q)continue;const d=clear(q[0],-q[2]);if(d<least)least=d;if(!h)tall=Math.max(tall,w.crown(a)-w.foot(a))}
 assert.ok(least>=9,`${c.land}: rock ${least.toFixed(1)} m from the way`)
 // Where he goes into the water, and what he sees before that: the lens looks along the way, thirty-nine degrees to each side.
 let wet=0;for(let i=0;i<c.route.length;i++){const [s,t]=f.local(...c.route[i] as [number,number]);if(s<0&&Math.abs(t-river.centre(s))<river.wide(s)){wet=way.metres[i];break}}
 const looks:string[]=[];let whole=0
 for(let b=80;b>=10;b-=5){way.point(wet-b,0,p);const eye=[p[0]-6*Math.cos(p[2]),p[1]-6*Math.sin(p[2])],ang=(a:number)=>{const [x,v]=w.at(a,5),t=Math.atan2(v-eye[1],x-eye[0])-p[2];return Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))*57.3},A=[-.8,0,.8].map(k=>ang(k*w.W));looks.push(`${b}: ${Math.min(...A).toFixed(0)}-${Math.max(...A).toFixed(0)}`);if(Math.max(...A)<38)whole+=5
  if(b<=70&&b>=15)assert.ok(Math.min(...A)<33,`${c.land}: ${b} m before the water the fall stands ${A[1].toFixed(0)} degrees beside`)}
 assert.ok(whole>=40,`${c.land}: the whole of it is seen for ${whole} m`)
 // Not a macaw through the rock.
 let wing=1e9;if(c.land==='jungle')for(const b of flights(r,false))for(let i=0;i<b.X.length;i++)for(let a=w.ends[0];a<=w.ends[1];a+=1.5){const [x,v]=w.at(a,w.face(a,.5)),d=Math.hypot(b.X[i]-x,b.V[i]-v);if(b.Y[i]<w.crown(a)+1.5&&d<wing)wing=d}
 assert.ok(wing>3,`a macaw ${wing.toFixed(1)} m from the rock`)
 for(const h of settle(new T.Group(),r,new T.Vector3(.3,.8,.4).normalize(),false).solid)assert.ok(fall.up(h.x,-h.z)<.5,`${c.land}: a house on the rock`)
 for(const g of c.g)assert.ok(fall.up(g.p[0],g.p[1])===0)
 console.log(c.land,'water at',wet.toFixed(0),'rock',tall.toFixed(0),'m high,',least.toFixed(1),'m from the way; degrees beside straight ahead',looks.join(', '),wing<1e9?`macaws ${wing.toFixed(1)} m from it`:'')
}
assert.equal(seen,2)
