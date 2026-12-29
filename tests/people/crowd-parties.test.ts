// The public of all venues: calm clothes, company, room between groups, and
// feelings that depend on nothing but the state of the ride.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,groundsAt,hours,stops,visit} from '../../content/circuit'
import {schooling,xc} from '../../content/courses'
import {crush,invite,rows} from '../../web/people/crowd-parties'
import {colourFor,coolness,dressOf,guestList,railKit,seatedKit,standingKit} from '../../web/people/crowd-wardrobe'
import {feel} from '../../web/people/crowd-mood'
import {Happens} from '../../content/ride-events'
import {attendance} from '../../web/season'
import {reservation} from '../../web/seating'
import {rand} from '../../web/mesh'
import type {Person} from '../../web/crowd'

const tone=new T.Color(),chroma=(c:number)=>{tone.setHex(c);const {r,g,b}=tone.convertLinearToSRGB();return Math.max(r,g,b)-Math.min(r,g,b)}
// Four blocks of fourteen rows on the right-hand side of the ring.
function stand(){
 const people:Person[]=[],r=rand(9)
 for(let b=0;b<4;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-1.5)*10.5-4.6+col*.614,yaw:-Math.PI/2+(r()-.5)*.3,size:1,phase:r()*6.283,shade:1})
 for(let z=-40;z<40;z+=.7+1.6*r()*r())people.push({x:46.9+.3*r(),y:0,z,yaw:-Math.PI/2,size:1,phase:r()*6.283,shade:1,stand:true})
 people.push({x:46.6,y:0,z:50,yaw:-Math.PI/2,size:1,phase:1,shade:1,stand:true,who:24})
 return people
}
let brightest=0
for(let site=0;site<stops.length;site++)for(const hour of hours(site)){
 const c=visit(coursesAt(site)[0],site,0,stops[site].sand,hour==='night'&&site===0,hour==='evening'),people=stand(),before=structuredClone(people),guests=invite(people,c)
 assert.deepEqual(people,before,'Seating changed the places of the venue')
 assert.deepEqual(invite(people,c),guests,'A second visit found other people')
 const seated=guests.filter(g=>g.sheet==='seated'),offered=people.filter(p=>!p.stand).length,share=seated.length/offered
 assert(Math.abs(share-attendance(c))<.02,stops[site].city+' sold '+share)
 // Nobody is dressed in a colour that shouts, and dark clothes outnumber pale ones except in the heat.
 const loud=seated.filter(g=>chroma(g.cloth)>.46).length/seated.length
 // In the August of Versailles 24 of 150 people in one photograph (1117) wore red, orange, royal blue or a bright green.
assert(loud<(stops[site].place==='versailles'?.18:.12),stops[site].city+' '+hour+' has '+Math.round(100*loud)+'% loud colours');brightest=Math.max(brightest,loud)
 for(const list of [guestList(seatedKit,c),guestList(standingKit,c),guestList(railKit,c)]){const sum=list.reduce((a,b)=>a+b,0);assert(Math.abs(sum-1)<.02&&list.every(v=>v>=0),'Guest list of '+stops[site].city+' adds up to '+sum)}
 // No coats in a heat wave, no bare arms in the winter hall.
 const t=coolness(c);if(t<1)assert(seated.every(g=>seatedKit[g.who!]!=='W'));if(t>2.4)assert(seated.every(g=>seatedKit[g.who!].replace(/[ab]/,'')!=='S'))
 assert.equal(guests.filter(g=>g.who===24&&g.x===46.6).length,1,'A steward left the post')
 // The lane stays inside its paving, and off the rail.
 for(const g of guests)if(g.y<.1&&g.sheet!=='seated')assert(g.x>45.4&&g.x<47.8,'Someone stands in the ring or in the boards: '+g.x)
}
const full=stand(),at=(site:number,k:number)=>attendance(visit(groundsAt(site)[0][k],site,0,stops[site].sand))
assert(at(1,0)>at(1,1)&&at(2,1)>at(2,4)&&at(1,0)>.99&&at(23,0)<.7,'Attendance does not follow the class')
// Whole parties stay away: a taken seat has company more often than by chance.
{
 const c=visit(schooling,21,0,true),g=invite(full,c).filter(p=>p.sheet==='seated'),runs=rows(g,.95),single=runs.filter(r=>r.length===1).length/g.length
 assert(single<.10,'People sit alone: '+single);crush(g);const middle=g.filter(p=>p.packed>.6).length/g.length;assert(middle>.35&&middle<1);console.log({sold:attendance(c),people:g.length,runs:runs.length,single,packed:middle})
}
for(const q of [0,.3,.7,.999])for(const r of [0,.5,.99])assert(Number.isFinite(colourFor(dressOf(),1,r,q)))
// Feelings.
{
 const mood=feel(schooling),s=new Float32Array(200),g=schooling.g[2];s[19]=-1;s[24]=2;s[4]=6;s[0]=1200
 s[1]=g.p[0]-60;s[2]=g.p[1];const far=mood.read(s).hush;s[1]=g.p[0]-12;const near=mood.read(s);assert(near.hush>far+.4&&near.breath===0)
 s[19]=.4;assert.equal(mood.read(s).breath,1);s[19]=-1
 s[64+2]=1180;assert(mood.read(s).groan.age>0&&mood.read(s).groan.power>=.85);s[0]=1100;assert.equal(mood.read(s).groan.age,-1,'They groan before the rail falls')
 s[0]=1200;const told={events:[{type:Happens.Rattle,tick:1150,index:-1,value:1,limb:0,plane:0,u:0,v:0}],version:22,at:()=>[3,4] as const};assert(Math.abs(mood.read(s,Infinity,told).gasp.power-.5)<1e-6&&mood.read(s,Infinity,told).gasp.z===-4);s[0]=1100;assert(mood.read(s,Infinity,told).gasp.age<0,'They hear what has not happened');s[0]=1200
 const again=JSON.stringify(mood.read(s));s[0]=9000;mood.read(s);s[0]=1200;assert.equal(JSON.stringify(mood.read(s)),again,'A rewind felt different')
 s[24]=schooling.g.length-1;assert(mood.read(s,2).polite===2&&mood.read(s,2).roar===0);s[64+2]=0;assert(mood.read(s,2).roar===2)
 assert.equal(feel(xc).read(s,2).roar,0)
}
console.log('Loudest stand',Math.round(100*brightest)+'%')
// No choir: about a third sit across their chairs, to either side, and nobody with their back to the ring.
{
 const row:Person[]=Array.from({length:600},(_,i)=>({x:(i%30)*.55-8,y:1.6+.4*Math.floor(i/30),z:-30-.84*Math.floor(i/30),yaw:0,size:1,phase:i*.7%6.283,shade:1,stand:false,seated:true}) as unknown as Person)
 const sat=invite(row,visit(coursesAt(5)[0],5,0,stops[5].sand)).filter(q=>q.sheet==='seated'),across=sat.filter(q=>Math.abs(q.yaw)>.32)
 assert(sat.length>400&&across.length>.18*sat.length&&across.length<.45*sat.length,`${across.length} of ${sat.length} sit across their chair`)
 assert(across.some(q=>q.yaw>0)&&across.some(q=>q.yaw<0)&&sat.every(q=>Math.abs(q.yaw)<1.25),'Somebody has turned away from the ring')
 console.log('Across their chairs',Math.round(100*across.length/sat.length)+'%')
}
