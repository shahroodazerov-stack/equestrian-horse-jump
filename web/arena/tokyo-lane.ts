// What stood along the brown track before the riding hall at Baji Koen in the summer of 2021, from photographs 0935, 1066 and 1068:
// pale blue flowers in low tubs beside the white boards, young conifers in white and in clay pots where the track ends, a water butt.
import * as T from 'three'
import {craftMaterial,Craft,M} from './fences-craft'
import {pot} from './planters'
import {Leaves} from './planters-leaves'
import {cypress} from './planters-trees'
import {group} from '../mesh'
import type {Stage} from './real/stage'

const {PI,cos,sin}=Math
const blue=[new T.Color(.50,.56,.98),new T.Color(.64,.62,1.02),new T.Color(.86,.90,1.06)]
// `south`: the rail at the gate. The flowers stand on the side of the ring, now and then one on the track itself.
export function lane(s:Stage,south:number){
 const {low}=s,k=new Craft(low,415,.7),l=new Leaves(low,47,.6);let q=11;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};r();r()
 const tub=(x:number,z:number,R:number,H:number)=>{
  k.turn(M('glaze',0x5d5f58,{rough:.8,wear:.2}),[[R*.62,0],[R*.78,.16],[R*.80,.18]],x,0,z,{n:low?8:14})
  l.dome('box',[x,.17,z],[R,.20*H,R*.92],low?12:40,.15,{from:-.15,shade:.5})
  for(let i=0,n=low?5:13;i<n;i++){const a=i*2.4+r(),d=R*.78*Math.sqrt((i+.5)/n),h=H*(.70+.55*r())*(1-.25*d/R);l.tuft('lavenders',x+d*cos(a),.16,z+d*sin(a),.20,h,2,{bloom:true,tint:blue[i%7===3?2:i%2]})}
  for(let i=0,n=low?3:9;i<n;i++){const a=i*2.4+1,d=R*(.75+.3*r());l.tuft('geraniums',x+d*cos(a),.13,z+d*sin(a),.15,.13,1,{bloom:true,tint:new T.Color(.96,.97,.92)})}}
 for(const [x,dz,R,H] of [[-17.9,2.08,.34,.42],[-7.4,2.14,.30,.34],[-2.3,2.05,.36,.46],[8.1,2.1,.31,.36],[13.5,2.06,.36,.44],[23.9,2.12,.29,.33],[29.1,2.0,.35,.40],[34.6,4.55,.52,.62],[-20.8,6.2,.44,.5]] as const)tub(x,south+dz,R,H)
 // Conifers waist high to shoulder high, set down by hand: no two at the same distance, a few in clay. Heights are above the rim.
 const tree=(x:number,z:number,h:number,clay=false)=>{const R=.17+.03*r(),H=.30+.05*r();pot(k,clay?M('clay',0xb9683f,{wear:.5}):M('glaze',0xe9e8e2,{rough:.4,wear:.15}),x,z,R,H);cypress({k,l,r},x,z,h*1.3)}
 for(const [x,dz,h,clay] of [[36.1,2.25,1.12],[36.75,2.05,1.0],[37.35,2.5,1.2],[38.3,2.2,1.05],[38.85,2.85,1.15],[39.3,3.5,.95],[-25.1,2.7,1.0],[-25.25,3.35,1.15],[-25.05,3.95,1.05],[-25.3,4.6,1.2],[-25.15,5.2,.98],[-25.35,5.85,1.1],[-25.2,6.6,1.16],[-23.2,2.1,1.1],[-22.6,2.0,.95],[-27.6,5.3,1.25,true],[-27.2,6.1,1.1,true],[-26.6,6.55,1.3,true],[-27.5,6.75,1.2,true]] as const)tree(x+.1*(r()-.5),south+dz+.1*(r()-.5),h,!!clay)
 // The water butt between them: green, a white band, a lid.
 k.turn(M('glaze',0x2f6b63,{rough:.5,wear:.35}),[[.27,0],[.30,.05],[.30,.62],[.29,.66]],37.95,0,south+2.75,{n:low?10:18});k.turn(M('glaze',0xe6e6df,{rough:.5,wear:.2}),[[.303,.42],[.303,.60]],37.95,0,south+2.75,{n:low?10:18});k.turn(M('glaze',0x2b5d57,{rough:.5}),[[.31,.66],[.31,.70],[0,.74]],37.95,0,south+2.75,{n:low?10:18})
 const g=group(s.root);g.name='Along the brown track';const m=k.build(craftMaterial(s.site,low,true),false);m.name='Pots of the track';g.add(m);const f=l.build();f.name='Plants of the track';f.castShadow=!low;g.add(f)
}
