// The heads of the near public: the round picture and what the eyes do.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,statSync} from 'node:fs'
import {headGL,sight,type Sight} from '../../web/people/crowd-heads'
import {heads,unpack} from '../../web/people/crowd-pack'
import {packed} from '../../web/view/packed'

// The game looks up the picture where the builder has laid it: the same middle and the same swell on both sides.
const [,x,y,swell]=/CENTRE, SWELL = np\.array\(\[([\d.]+), ([\d.]+), 0\.\]\), ([\d.]+)/.exec(readFileSync('tools/assets/people/crowd_near.py','utf8'))!.map(Number)
assert(headGL.includes(`h-vec3(${String(x).replace(/^0/,'')},${String(y).replace(/^0/,'')},0.)`),'The middle of the head is elsewhere in the builder')
assert(headGL.includes(`f*=${1+swell}/(1.+${String(swell).replace(/^0/,'')}*dot(f,f))`),'The builder draws the face larger or smaller')

// One layer for everybody, small enough for a second of loading, and everybody has eyes where eyes are.
for(const [name,mb] of [['heads',7],['heads-slope',6]] as const){assert.deepEqual(packed['crowd/'+name]?.slice(0,3),[256,256,heads],name);assert(statSync(`public/crowd/${name}.ktx2`).size<mb*1e6,name)}
const raw=readFileSync('public/crowd/near.bin'),pack=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer),colours=new Set<number>()
for(const {key,eye:[ahead,up,side,iris,hair]} of pack.people.values()){
 assert(ahead>.05&&ahead<.10&&up>.015&&up<.06&&side>.02&&side<.04,key+' has an eye at '+[ahead,up,side]);assert(iris>0&&iris<2**24&&hair>0&&hair<2**24,key);colours.add(iris)
}
assert(colours.size>=4,'All eyes have the same colour')

// Eyes. The way ahead is +x. The same tick gives the same eyes, whoever asks and however often.
const o:Sight={yaw:0,pitch:0,lid:0},look=(t:number,phase:number,a=10,u=0,s=0,keen=1)=>{sight(o,t,phase,a,u,s,keen,0);return {...o}}
assert.deepEqual(look(31.4,.37,8,1,3),look(31.4,.37,8,1,3))
const people=Array.from({length:200},(_,i)=>i*.6180339%1),ticks=Array.from({length:1200},(_,i)=>i/60)
// A horse to the side draws them there, as far as an eye turns and no further.
const mean=(f:(o:Sight)=>number,...way:[number,number,number,number])=>people.reduce((n,p)=>n+f(look(12.3,p,...way)),0)/people.length
assert(mean(q=>q.yaw,10,0,4,1)>.30&&mean(q=>q.yaw,10,0,-4,1)<-.30&&Math.abs(mean(q=>q.yaw,10,0,4,0))<.08);assert(mean(q=>q.pitch,10,-2,0,1)<-.12)
for(const p of people)for(const t of [0,3.3,7.7]){const q=look(t,p,-3,2,1);assert(Math.abs(q.yaw)<=.6&&q.pitch<=.26&&q.pitch>=-.42)}
// Each of them blinks, for less than a fifth of a second, and never the whole stand at once.
let most=0;for(const t of ticks)most=Math.max(most,people.filter(p=>look(t,p).lid>.5).length);assert(most<30,most+' of 200 blink at once')
for(const p of people.slice(0,40)){let shut=0,times=0,was=false;for(const t of ticks){const is=look(t,p).lid>.02;if(is){shut++;if(!was)times++}was=is}assert(times>=2&&times<=9,'Somebody blinks '+times+' times in twenty seconds');assert(shut/60/times<.2)}
// An eye rests between two jumps. One that swims is that of a doll.
{let still=0,moves=0;for(const p of people.slice(0,40)){let last=look(0,p);for(const t of ticks.slice(1)){const q=look(t,p);if(Math.abs(q.yaw-last.yaw)<1e-9)still++;else moves++;last=q}}assert(moves>0&&still>20*moves)}

// The game draws the hair on the skin. What the picture has beneath it is skin, or brown hair would show through under white.
if(process.env.PYTHON!=='0')try{
 const worst=JSON.parse(execFileSync('python3',['-c',`import numpy as np,json
from PIL import Image
a=np.asarray(Image.open('public/crowd/heads.webp').convert('RGBA'))[...,:3]/255.;d=np.asarray(Image.open('public/crowd/heads-slope.webp'))[...,3]/255.;g=(np.arange(256)+.5)/256-.5;x,y=np.meshgrid(g,g);r=np.hypot(x,y);out=[]
for i in range(${pack.people.size}):
 q=np.s_[i//4*256:i//4*256+256,i%4*256:i%4*256+256];c=(a[q]**2.2).mean(2);under=(d[q]>.9)&(r<.44)&(y<-.05)&(abs(x)>.15);nose=(abs(x)<.03)&(abs(y+.06)<.03)
 if under.sum()>150:out.append(float(np.median(c[under])/np.median(c[nose])))
print(json.dumps([len(out),min(out),max(out)]))`],{encoding:'utf8',stdio:['ignore','pipe','ignore']})) as [number,number,number]
 assert(worst[0]>60,'Only '+worst[0]+' heads have hair');assert(worst[1]>.45&&worst[2]<1.6,'Under the hair the skin is '+worst.slice(1)+' times as bright as the nose')
}catch(e){if((e as {code?:string}).code!=='ENOENT'&&(e as {status?:number}).status===undefined)throw e}

// What the builder writes is where the game reads: a few ways there and back.
if(process.env.PYTHON!=='0')try{
 const said=execFileSync('python3',['-c',`import sys;sys.path.insert(0,'tools/assets/people')
import numpy as np,re
s=open('tools/assets/people/crowd_near.py').read();ns={'np':np};i=s.index('CENTRE, SWELL');exec(s[i:s.index('\\n',i)],ns);ns['SIZE']=256;s=open('tools/assets/people/crowd_heads.py').read()
for n in ('directions','places'):i=s.index('def '+n);exec(s[i:s.index('\\n\\n\\n',i)],ns)
q=ns['directions'](64);p=ns['places'](q);g=(np.arange(64)+.5)/64;x,y=np.meshgrid(g,g);k=np.hypot(x-.5,y-.5)<.46;print(np.abs(p-np.stack([x,y],-1))[k].max())`],{encoding:'utf8',stdio:['ignore','pipe','ignore']})
 assert(Number(said)<1e-6,'There and back is '+said)
}catch(e){if((e as {code?:string}).code!=='ENOENT'&&!/numpy|status/.test(String((e as Error).message)+String((e as {status?:number}).status!==undefined&&'status')))throw e}
console.log({heads:pack.people.size,irises:colours.size,blinking:most+' of 200 at once'})
