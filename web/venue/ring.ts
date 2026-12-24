// The dressage court and the gate through which a jumping ring is entered.
import {entryOf} from '../arena/entry'
import * as T from 'three'
import {stops} from '../../content/circuit'
import {Course} from '../../content/courses'
import {backstage} from '../arena/backstage'
import {gateLane} from '../arena/ringside'
import {attend,cast} from '../crowd'
import {pot} from '../flora'
import {bake,box,clip,group,mesh,rod,V} from '../mesh'
import {approachSoil,looksThrough} from '../passage'
import {illumination} from './illumination'
import {gold,letters,metal,navy,pi,plaque,white} from './kit'
import {soil} from './soil'
// What the way in is strewn with: bark, grit, gravel or red earth. Elsewhere pale sand.
const paths:Record<number,number>={2:0xb08e6a,3:0xb4aea2,4:0xe6cca2,9:0xd8c49c,10:0xcfc0a4,11:0xe9dcc0,12:0xe2cfa6,14:0xa58c6c,15:0xb7ab98,16:0xa99476,17:0xbcae98,18:0xddd2b8,21:0xaeaaa0,22:0xd9a97a,23:0xd9c3a2,24:0xb9aa98,25:0xd2cdc0,26:0xc2915f,27:0xdb9c68,29:0xe0d6c4,30:0xd6a272,31:0xd9bd94}
export function rectangle(sc:T.Scene,low:boolean){
 const p=group(sc)
 p.userData.courtCaster=true
 for(let side of [-1,1]){
  for(let j=0;j<30;j++){
   box(p,white,10.14*side,.176,-1-2*j,.093,.2,1.943)
   box(p,white,10.14*side,.076,-.127-2*j,.267,.152,.121)
  }
  for(let j=0;j<10;j++)if(j!==4&&j!==5||side<0)box(p,white,-9+2*j,.175,-30+side*30,1.943,.21,.084)
 }
 for(let [letter,x,y] of letters){
  let g=group(sc,x*1.06,0,y===0?1.75:y===60?-60.85:-y)
  g.userData.courtCaster=true
  g.rotation.y=x>0?-pi/2:x<0?pi/2:y?0:pi
  box(g,white,0,.32,0,.53,.64,.39)
  plaque(g,letter,0,.37,.198,.42)
  pot(p,x*1.06+.56,.5-y,1)
 }
 bake(p,true)
}
export function inGate(sc:T.Scene,c:Course,low:boolean){
 const x=entryOf(c),p=group(sc,x,0,60),building=group(p)
 // Whoever furnishes the side of the gate has to know where it is.
 sc.userData.gateAt=x;sc.userData.gateSite=c.circuit?.site
 looksThrough(c.circuit?.site===5)
 const soilMat=soil(true,false);soilMat.repeat.set(1.4,4)
 const {sun,soft}=illumination(c)
 const floor=c.circuit?.site?approachSoil(sun,c.night,soft,low,!['glass','hall'].includes(stops[c.circuit.site].scene)):new T.PlaneGeometry(6,26)
 const apron=mesh(p,floor,new T.MeshStandardMaterial({color:paths[c.circuit?.site??0]??0xffffff,map:soilMat,vertexColors:!!floor.attributes.color}),0,-.005,13)
 apron.castShadow=false
 apron.rotation.x=-pi/2
 const gate=group(p,-2.71,0,.05)
 const site=c.circuit?.site
 if(site!==undefined){
  gateLane(building,gate,site,low)
  if(site===5)backstage(p,low)
 }else{
  for(const sign of [-1,1]){
   for(let j=0;j<=7;j++){
    box(building,white,sign*2.86,.67,3*j,.17,1.34,.17)
    if(j<7)for(let k of [.53,1.11])box(building,white,sign*2.86,k,3*j+1.5,.13,.12,2.97)
   }
   box(building,navy,sign*2.835,.84,0,.27,1.68,.27)
   box(building,gold,sign*2.835,1.6,0,.28,.095,.28)
   for(let y of [.35,1.13])rod(building,metal,V(sign*2.71,y-.075,.05),V(sign*2.71,y+.075,.05),.033)
   for(let n=0;n<4;n++)pot(building,sign*(3.28+.49*n),-.52,2+n)
  }
  for(let y of [.35,.74,1.13])box(gate,white,2.71,y,0,5.42,.095,.085)
  for(let x of [.095,2.71,5.3])box(gate,navy,x,.74,0,.118,1.1,.13)
  box(gate,metal,5.3,1.08,.084,.21,.047,.06)
 }
 // Who stands at the gate of a show is said in arena/gate-scenes.ts.
 if(site===undefined){attend(p,V(2.37,0,1.42),Math.PI-.5,{who:cast.steward[1],phase:2.1,stand:true});bake(building,true);bake(gate,true)}
 return (s:Float32Array)=>{
  const t=clip((s[2]+71)/7),open=t*t*(3-2*t)
  gate.rotation.y=open*Math.PI/2
 }
}
