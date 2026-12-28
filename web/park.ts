import {canopySun} from './park-light'
import * as T from 'three'
import type {Species,Plant} from './groves'
import {forest} from './forest'
import {rand} from './mesh'
import {stops} from '../content/circuit'

// Keep trunks on the far side of each stand. The projected crowns fill
// the open returns of the banks without reaching into the track or flags.
export function garden(site:number){
 const style=stops[site].scene,plan:Plant[]=[],r=rand(31071+site*37)
 if(style==='hall'||style==='glass')return plan
 function tree(kind:Species,x:number,z:number,w:number,h:number){
  plan.push({kind,x,y:0,z,w,h,yaw:r()*6.283,tint:.65+r()*.65})
 }
 const stone=style==='villa',port=style==='harbour'
 for(const side of [-1,1]){
  if(stone)for(let i=-5;i<=5;i++){
   const h=18+r()*8
   tree('pine',side*(70+r()*5),10.8*i+r()*3,6+r()*3,h)
   if(r()<.45)tree('cypress',side*76,i*11+4,1.35,15+r()*8)
  }
  for(const sx of [-1,1]){
   const gap=port?13:7
   for(let j=0;j<gap;j++){
    const slim=stone||port||style==='crescent'
    const kind=slim&&j%4===0?'cypress':slim&&j%3===0?'pine':'olive'
    const h=6+r()*9+(kind==='cypress'?3:0)
    tree(kind,sx*(54+r()*15),side*(70+r()*14),kind==='cypress'?1.1+r():3+r()*4,h)
   }
  }
  // A second belt set well behind the buildings. Leave a lower centre
  // to preserve the distant skyline over the scoreboard.
  for(let i=-11;i<=11;i++){
   const h=(port?10:14)+r()*15
   const kind=stone||port?'pine':'olive'
   if(!stone)tree(kind,side*(83+r()*23),i*7+r()*4,h*.39,h)
   tree(kind,i*6+r()*6,side*(99+r()*19),h*.39,h*(Math.abs(i)<5?.72:1))
  }
 }
 // The low belt is separate from the moving tree tops. Leave the
 // central opening behind the in-gate unobstructed.
 for(const side of [-1,1])for(const sx of [-1,1]){
  for(let i=0;i<17;i++){
   const t=i/16
   tree('scrub',sx*(39+36*t+r()*2),side*(95-26*t+r()*4),2.2+3*r(),2.3+4.4*r())
  }
  for(let i=0;i<10;i++){
   const t=i/9
   tree('olive',sx*(46+40*t+r()*2),side*(109-30*t+r()*6),3+3*r(),6+5*r())
  }
 }
 // The harbour occupies the entire strip from the sea wall to
 // the back of the houses. Leave the corners planted and put the
 // taller belt behind the roofs, including room for branch movement.
 if(port)for(const p of plan){
  const margin=1.28*p.w+.36
  const x=Math.abs(p.x)-45,z=Math.abs(p.z)-60
  if(x>18.26-margin&&z<margin&&x<62.1+margin){
   if(z>=-1)p.z=Math.sign(p.z)*(60+margin)
   else if(x<21)p.x=Math.sign(p.x)*(45+18.26-margin)
   else p.x=Math.sign(p.x)*(107.1+margin)
  }
  if(z>18.26-margin&&x<margin&&z<62.1+margin){
   if(x>=-1)p.x=Math.sign(p.x)*(45+margin)
   else if(z<21)p.z=Math.sign(p.z)*(60+18.26-margin)
   else p.z=Math.sign(p.z)*(122.1+margin)
  }
 }
 // Move the inner belt outside the Doha gallery, including the
 // radius of the return and the crown's full reach under wind.
 if(style==='crescent')for(const p of plan){
  const u=Math.max(0,Math.abs(p.x)-45),v=Math.max(0,Math.abs(p.z)-60)
  const d=Math.hypot(u,v),clear=31+1.24*p.w
  if(d<clear&&d>0){
   p.x+=Math.sign(p.x)*u*(clear/d-1)
   p.z+=Math.sign(p.z)*v*(clear/d-1)
  }
 }
 return plan
}
// The dressage course is centred thirty metres north of the entrance.
// Cluster windbreaks beyond the seating, leaving a dip behind each short
// end and a second, less regular line against the lower slopes.
export function orchard(){
 const plan:Plant[]=[],r=rand(38917)
 function tree(kind:Species,x:number,z:number,w:number,h:number){
  plan.push({kind,x,y:-.06,z:z-30,w,h,yaw:r()*6.283,tint:.8+r()*.44})
 }
 for(const side of [-1,1]){
  for(let i=-11;i<=11;i++){
   const z=6.8*i+3*r(),h=(8+11*r())*(.81+.24*Math.cos(i*.76+side))
   tree(i%4?'pine':'cypress',side*(53+13*r()),z,i%4?h*.413:1.67,h)
   if(i%2)tree('olive',side*(46+7*r()),z-4,3.7+1.3*r(),5+4*r())
  }
  for(let i=-13;i<=13;i++){
   const x=5.6*i+3*r(),peak=Math.min(1,Math.abs(x)/23)
   // Keep part of the mountain skyline visible beyond the flags.
   const gap=(x-27*side)/21
   const h=(6+peak*(4+8*r())+3*r())*(.94-.44*Math.exp(-gap*gap))
   tree(i%3?'pine':'olive',x,side*(84+24*r()),h*(.36+.11*r()),h)
   if(i%2===0)tree('cypress',x+3,side*(70+9*r()),.94+.92*r(),h*(.6+.38*r()))
  }
  for(let i=-10;i<=10;i++){
   const x=i*4.8+r()*2
   tree('olive',x,side*(58+7*r()),2.8+1.9*r(),4.2+3.9*r())
   for(const j of [-1,1]){
    tree('scrub',x+j*1.25,side*(51+5*r()),1.9+1.3*r(),1.6+2.5*r())
   }
  }
  // Isolated spires and olive trees close the two open corners.
  for(const sx of [-1,1])for(let i=0;i<6;i++){
   const x=sx*(26+3.1*i+1.6*r()),z=side*(52-1.5*i+2*r())
   if(i===2||i===4)tree('cypress',x,z,1.04+r()*.55,7+r()*4)
   else tree('olive',x,z,3+1.1*r(),4.8+r()*3.6)
  }
 }
 return plan
}

export function park(sc:T.Scene,site:number,_low:boolean,night:boolean,dress=false){
 const plan=dress?orchard():garden(site)
 if(!plan.length)return
 const shade=canopySun(plan,site,dress)
 // Under the floodlights only the spill over the back of the stands
 // reaches the planting. By day the taller trees shade the lower ones.
 const wave=forest(sc,plan,dress?0:site,false,{name:'Park',tint:p=>new T.Color().setScalar(night?.42:.62+.38*(shade.get(p)??1))})
 return (s:Float32Array)=>wave(s[0])
}
