// The cross-country landscapes: real venues, sound tracks, and an
// environment that answers the horse in the same way on every replay.
import assert from 'node:assert/strict'
import * as T from 'three'
import {lands,trails,jumpName,riverOf} from '../content/country'
import {groundAt} from '../content/courses'
import {biomes} from '../web/wild-lands'
import {relief} from '../web/wild-relief'
import {resting} from '../web/flush'
import {kickUp} from '../web/kick-up'
import {follow,wake} from '../web/wake'
import type {Impression} from '../web/footing'

assert.equal(new Set(lands.map(l=>l.id)).size,lands.length)
assert.equal(new Set(lands.map(l=>l.city)).size,lands.length)
let fences=0,birds=0
for(const c of trails){
 const l=lands.find(q=>q.id===c.land)!,jumps=c.g.filter(g=>g.num&&g!==c.g.at(-1)&&!g.alt&&g.part<2),names=jumps.map(g=>jumpName(c,g))
 assert.ok(biomes[l.id],l.id+' has a landscape')
 assert.ok(jumps.length>=14&&jumps.length<=30,l.id+': '+jumps.length+' fences')
 names.forEach((n,i)=>{assert.ok(n&&n.length<19,l.id+' names fence '+(i+1));if(i)assert.notEqual(n,names[i-1],l.id+': two in a row called '+n)})
 fences+=jumps.length
 // The picture and the ride share one ground along the whole track.
 const r=relief(c)!,{f,r:river}=riverOf(c)!
 for(let i=0;i<c.route.length;i+=7){const [x,v]=c.route[i],gap=Math.abs(r.height(x,v)-groundAt(c,x,v)),[s,t]=f.local(x,v);if(l.strand===undefined&&Math.abs(t-river.centre(s))<river.wide(s)+12)continue;assert.ok(gap<.09,`${l.id}: ground off by ${gap.toFixed(3)} m at ${i}`)}
 // So do the places where the pair waits before the start and pulls up after the finish.
 {const R=c.route,n=R.length-1;for(const [p,q] of [[R[0],R[8]],[R[n],R[n-8]]])for(let d=2;d<=28;d+=2){const k=d/Math.hypot(p[0]-q[0],p[1]-q[1]),x=p[0]+(p[0]-q[0])*k,v=p[1]+(p[1]-q[1])*k,gap=Math.abs(r.height(x,v)-groundAt(c,x,v));assert.ok(gap<.09,`${l.id}: ground off by ${gap.toFixed(2)} m, ${d} m outside the track`)}
  const gap=Math.abs(r.height(...c.spawn)-groundAt(c,...c.spawn));assert.ok(gap<.09,`${l.id}: the pair waits ${gap.toFixed(2)} m in the ground`)}
 // Every flock waits clear of the fences and leaves when the horse comes.
 const root=new T.Group(),step=resting(root,r,{value:0},false,[]),flocks=root.userData.flocks as {x:number,v:number,alarm:number,left:number,n:number}[]
 assert.ok(flocks.length>=5,l.id+' has '+flocks.length+' flocks')
 for(const o of flocks){birds+=o.n;for(const g of c.g)assert.ok(Math.hypot(g.p[0]-o.x,g.p[1]-o.v)>7,l.id+': birds in a fence')}
 const s=new Float32Array(200),o=flocks[0];s[4]=8;s[3]=0;s[0]=1000;s[1]=o.x;s[2]=o.v-90;step(s);assert.equal(o.left,Infinity)
 s[0]=1400;s[2]=o.v-10;step(s);assert.equal(o.left,1400);s[0]=1500;s[2]=o.v+40;step(s);assert.equal(o.left,1400,'one departure a visit')
 s[0]=1000;s[2]=o.v-90;step(s);assert.equal(o.left,Infinity,'back in time, back on the ground')
 s[0]=1400;s[2]=o.v-10;step(s);assert.equal(o.left,1400)
}
// Leaves: one handful for a strike, none for a standing horse, none after a cut.
{const root=new T.Group(),k=kickUp(root,'leaves',()=>1,new T.Vector3(0,1,0),new T.Vector3(1,1,1),1,{value:0},false),born=(root.children[0] as T.Mesh).geometry.getAttribute('born')
 const live=()=>{let n=0;for(let i=0;i<born.count;i++)if(born.getW(i)<1e8)n++;return n},m:Impression={x:3,v:4,dir:0,tick:600,limb:0,speed:8}
 k.strike({...m,speed:.5});assert.equal(live(),0);k.strike(m);assert.equal(live(),13);assert.ok(born.getW(0)>=5&&born.getW(0)<5.1);for(let i=0;i<200;i++)k.strike({...m,tick:600+i});assert.equal(live(),born.count);k.clear();assert.equal(live(),0)}
// The wake follows the horse and fades behind it.
{const s=new Float32Array(200);s[4]=9;for(let t=0;t<240;t+=2){s[0]=t;s[2]=t/120*9;follow(s)}assert.ok(wake.value[0].z>.9);const k=wake.value.slice(1).map(w=>w.z);for(let i=1;i<k.length;i++)assert.ok(k[i]<=k[i-1]+1e-6,'older is weaker')}
console.log(`landscapes: ${lands.length} venues, ${fences} fences, ${birds} birds at rest`)
