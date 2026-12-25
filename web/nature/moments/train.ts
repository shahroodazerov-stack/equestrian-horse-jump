// The Highlands: a steam train comes out of the hill, runs over the long viaduct across the glen and races the rider
// round his bend, until it draws away and is gone into the cutting. The smoke stays behind over the heather.
import * as T from 'three'
import {noise,type Relief} from '../../wild-relief'
import {wayOf,type Way} from '../progress'
import {breath} from '../wind'
import {cue,type Plan} from './cue'
import {lineOf,viaduct,earth,type Line} from './railway'
import {train as built,vehicles,length,chimney,whistle} from './engine'
import {cloud} from './steam'

// Where the engine is (metres from the mouth of the tunnel) when he has come to this metre of the course. Chosen so
// that he has it a little to the left of his horse's ears all the way round the bend, and loses it before fence 9.
const race:readonly (readonly [number,number])[]=[[950,-75],[985,-10],[1010,38],[1060,134],[1120,228],[1200,346],[1260,448],[1300,516],[1340,590],[1380,672],[1420,756]]
const from=race[0][0],pace=10,hill=(u:number,a:number,b:number)=>{const x=Math.min(1,Math.max(0,(u-a)/(b-a)));return x*x*(3-2*x)}
export const lines=new WeakMap<Relief,Line>()
export const railOf=(r:Relief)=>{let l=lines.get(r);if(!l)lines.set(r,l=lineOf());return l}
// Between two points of the table the pace changes softly.
export function goal(m:number){
 const n=race.length;if(m<=from)return race[0][1]+(m-from)*1.9;if(m>=race[n-1][0])return race[n-1][1]+(m-race[n-1][0])*1.9
 let i=0;while(race[i+1][0]<m)i++;const k=(j:number)=>{const a=race[Math.max(0,j-1)],b=race[Math.min(n-1,j+1)];return (b[1]-a[1])/(b[0]-a[0])},[x0,y0]=race[i],[x1,y1]=race[i+1],h=x1-x0,u=(m-x0)/h,u2=u*u,u3=u2*u
 return y0*(2*u3-3*u2+1)+h*k(i)*(u3-2*u2+u)+y1*(3*u2-2*u3)+h*k(i+1)*(u3-u2)
}
// It runs by the clock and yields to him: whoever rides faster has a faster train, whoever stops is left behind.
export const run=(t:number,way:{at:number})=>{const free=goal(from+pace*t),his=goal(way.at),d=his-free;return free+46*Math.tanh(d/46)}

const luck=(k:number,s:number)=>{let h=Math.imul(k|0,374761393)+Math.imul(s,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
export const train:Plan={
 claim(r,keep,trees){
  const line=railOf(r),way=wayOf(r),p:[number,number,number]=[0,0,0],e:[number,number,number]=[0,0,0],done=new Set<string>()
  for(let s=-40;s<line.end+26;s+=7){line.at(s,0,p);keep.push({x:p[0],v:p[2],r:s<0||s>line.end?9:14})}
  // From the saddle to the arches, and a little beyond them, nothing stands before the eye.
  for(let m=1000;m<1370;m+=14){way.point(m,0,e);for(let s=36;s<line.end-20;s+=20){line.at(s,0,p);const dx=p[0]-e[0],dv=p[2]-e[1],l=Math.hypot(dx,dv),off=Math.atan2(dv,dx)-e[2];if(Math.abs(Math.atan2(Math.sin(off),Math.cos(off)))>.72)continue
   for(let d=15;d<l+26;d+=11){const x=e[0]+dx/l*d,v=e[1]+dv/l*d,k=Math.round(x/12)+' '+Math.round(v/12);if(done.has(k))continue;done.add(k);keep.push({x:Math.round(x/12)*12,v:Math.round(v/12)*12,r:8.5})}}}
  // Old pines over the tunnel, birches where the banks begin.
  for(const [s,n,h,name] of [[-26,13,15,'pine3'],[-34,-9,17,'pine4'],[-44,6,14,'pine3'],[-22,-17,13,'pine4'],[4,-30,9,'birch1'],[-14,27,11,'birch1'],[line.end+22,15,13,'pine4'],[line.end+32,-7,15,'pine3'],[line.end-30,-24,10,'birch1'],[474,-20,9,'birch1'],[492,-27,11,'birch1']] as const){line.at(s,n,p);if(r.near(p[0],p[2])>12){trees.push({kind:name[0]==='b'?'cypress':'pine',x:p[0],v:p[2],h,name});keep.push({x:p[0],v:p[2],r:2.4})}}
 },
 raise({root,r,way,sun,key,sky,low}){
  const line=railOf(r),since=cue(from,pace),stone=viaduct(r,line,low);root.add(stone)
  const ground=root.children.find(o=>o.userData.groundGrid) as T.Mesh|undefined;if(ground)root.add(earth(r,line,ground.material as T.Material))
  const t=built(low),smoke=cloud(low?90:300,sun,key,sky,'Steam of the train');t.mesh.visible=false;root.add(t.mesh,smoke.mesh)
  const p:[number,number,number]=[0,0,0],a=new T.Vector3(),b=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),none=new T.Matrix4().makeScale(0,0,0)
  let S=-1e4,time=0
  const place=(s:number,n:number,y:number,o:T.Vector3)=>{line.at(s,n,p);return o.set(p[0],p[1]+y,-p[2])}
  const moment={name:'Steam train',from:985,to:1400,at:new T.Vector3(),level:0,
   step(now:number){
    time=now;const u=since(now,way);S=run(u,way);const last=S-length
    t.mesh.visible=S>line.mouth-10&&last<line.end+12;t.run.value=S
    place(Math.max(line.mouth-20,Math.min(line.end+20,S)),0,2.5,moment.at);moment.level=hill(S,-60,20)*(1-hill(last,line.end-120,line.end+90))
    if(!t.mesh.visible)return
    t.cars.forEach((m,i)=>{const o=vehicles[i],s=S-o.back+(i?0:0);if(s<line.mouth-15||s>line.end+15){m.copy(none);return}
     // Each stands on its two bogies, so a coach cuts the bend a little, as it does in life.
     place(s+o.base/2,0,.05,a);place(s-o.base/2,0,.05,b);X.copy(a).sub(b).normalize();Z.set(-X.z,0,X.x).normalize();Y.crossVectors(Z,X);a.add(b).multiplyScalar(.5)
     // The engine is built round its driving axle, not round its middle.
     if(!i)a.addScaledVector(X,o.back)
     // It nods and sways a little on the joints of the rails.
     a.y+=.006*Math.sin(S*.55+i*2.1);a.addScaledVector(Z,.012*Math.sin(S*.21+i*1.7));m.makeBasis(X,Y,Z).setPosition(a)})
   },
   roam(eye:T.Vector3){
    smoke.begin()
    if(S>-60&&S<line.end+900){
     const V=17,wind=breath.value,blow=wind.z*4.4,gap=low?4.4:1.9,out=S+chimney[0]
     const drift=(age:number)=>{const g=age-(1-Math.exp(-age*.7))/.7;return blow*g}
     // The blast: four beats to a turn of the wheels. Each is a ball that rises, opens and is left behind over the coaches.
     // A few of them live long, and are what still hangs over the glen when the train has gone.
     for(let k=Math.floor(Math.min(out,line.end-1)/gap);k*gap>line.mouth+1.5;k--){
      const s=k*gap,age=(out-s)/V,rare=k%9===0,some=k%3===0,life=rare?52:some?19:8.5;if(age>52)break;if(age>life||age<0)continue
      const l=luck(k,1),l2=luck(k,2),l3=luck(k,3),hard=.72+.56*noise(k*.09,2.7),up=1-Math.exp(-1.25*age),R=.42+1.75*up*hard+.40*age**.88,on=1.8*(1-Math.exp(-2.2*age))
      place(s+on+(l3-.5)*R*.5,(l-.5)*R*.75,chimney[1]-.15+4.4*up*hard+.34*age+(l2-.5)*R*.55,a);const g=drift(age);a.x+=wind.x*g;a.z+=wind.y*g
      // Half way over the fireman puts coal on: from there the smoke stands before a pale sky, and white would be lost in it.
      const fired=1-.86*hill(s,370,460)
      const thin=Math.exp(-age/(rare?17:some?9:6))*(1-hill(age,life*.55,life))*(1-(rare?.62:.25)*hill(age,3,13))
      smoke.puff(a.x,a.y,a.z,R*1.25,age<1?age*.55:.55+1.6*(1-Math.exp(-(age-1)*.16))+.05*age,l,.97*thin*Math.min(1,.55+age*3),.16+.84*hill(age+2.2*noise(k*.17,9.1),.5,4.2)*(.62+.38*l2)*fired)
     }
     // Before the engine comes the smoke that it pushes through the tunnel, and it goes on breathing out for a while.
     for(let k=0;k<(low?8:26);k++){const s=-46+k*3.4,age=(S-s)/V;if(age<0||age>9)continue;const l=luck(k,5),l2=luck(k,6),R=1.5+1.25*age**.8;place(line.mouth+1+5*(1-Math.exp(-.6*age))+(l-.5)*3,(l2-.5)*(2+1.6*age),4.4+2.2*l+1.15*age,a);const g=drift(age);a.x+=wind.x*g;a.z+=wind.y*g;smoke.puff(a.x,a.y,a.z,R*1.3,.5+.30*age,l,.80*Math.min(1,age*2)*(1-hill(age,3,9)),.55+.4*l2)}
     // The cocks of the cylinders are open until it has the bridge under it: white clouds low on both sides.
     if(S>line.mouth&&S<line.end)for(const e of [-1,1])for(let k=Math.floor((S+5.9)/1.15);;k--){const s=k*1.15,age=(S+5.9-s)/V;if(age>2.1||s<line.mouth)break;const open=1-hill(s,95,190)+.55*Number(k%26<5);if(open<.05||low&&k%2)continue;const l=luck(k,8+e),l2=luck(k,11+e),R=.22+1.15*(1-Math.exp(-1.5*age));place(s+2.2*(1-Math.exp(-3*age)),e*(1.35+2.3*(1-Math.exp(-2.4*age))*(.6+.7*l)),.55+.5*age+.6*l2*age,a);const g=drift(age);a.x+=wind.x*g;a.z+=wind.y*g;smoke.puff(a.x,a.y,a.z,R*1.25,.25+.9*age,l,.78*open*(.35+.65*hill(noise(k*.31,e*3),.3,.62))*(1-hill(age,.35,2)),1)}
     // Two calls of the whistle: one when it sees the light, one for him, half way over.
     for(let k=0;k<22;k++){const age=k*.055+.055*((S/V/.055)%1),s=S-age*V,on=(s>14&&s<52)||(s>60&&s<76)||(s>300&&s<348);if(!on||S>line.end)continue;const l=luck(Math.round((S/V/.055|0)-k),4),R=.12+.95*age;place(s+whistle[0]+1.5*(1-Math.exp(-4*age)),whistle[2]+(l-.5)*R*.5,whistle[1]+4.6*(1-Math.exp(-2.2*age))+.4*age,a);const g=drift(age);a.x+=wind.x*g;a.z+=wind.y*g;smoke.puff(a.x,a.y,a.z,R*1.2,.2+1.2*age,l,.9*(1-hill(age,.45,1.2)),1)}
    }
    smoke.end(eye);void time
   }}
  return moment
 }
}
export type {Way}
