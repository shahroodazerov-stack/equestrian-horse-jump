// The beaver pond of Montana. They dammed the burn some thirty years ago, and the wood that stood in the hollow drowned:
// its trunks are silver now and stand on their heads in water that nothing moves. Dam, lodge, reeds and trunks, and the
// same trunks and the same lodge once more upside down (snags.ts), because still water is only as good as what hangs in it.
import * as T from 'three'
import {rand} from '../mesh'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {noise,type Relief} from '../wild-relief'
import {limb,mix3} from './place-kit'
import {pondEdge,pondTop,roomsOf} from './rooms'
import {glass,mirrorSnags,raiseSnags,type Snag} from './snags'
import {growStems,type Spot} from './stems'
import type {Ground} from './sites'
import type {Air} from './streams'

const peeled:C=[.36,.29,.19],grey:C=[.29,.265,.225],mud:C=[.075,.055,.035],{sin,cos,max,min,abs}=Math
const drowned=new WeakMap<Relief,{list:Snag[],lodge?:T.BufferGeometry}>()
export function beaver(g:Ground){
 const {root,r,o,q,low,clock}=g,w=o.pond!,s=w.side,L_=pondTop(r.c,o),S=w.shore,m0=S[0][0],m1=S[S.length-1][0],list:Snag[]=[],reeds:Spot[]=[],sedge:Spot[]=[],pink:Spot[]=[],lodgeAt:readonly [number,number]=[1121,25]
 // Trunks: a few by themselves near the ride, the rest in ranks where the wood was.
 const put=(m:number,off:number,h:number)=>{const e=g.at(m,s*off);if(e.free<6.4||!e.seen||pondEdge(o,m,off)>-.5||list.some(p=>Math.hypot(p.x-e.x,p.z+e.v)<2.1)||Math.hypot(m-lodgeAt[0],off-lodgeAt[1])<5.4)return;list.push({x:e.x,y:e.y-.2,z:-e.v,h,kind:h<4?2:q()<.5?0:1,turn:q()*6.283,lean:(q()<.2?.30:.09)*(q()-.5)*2,burnt:0,wet:L_-e.y+.2})}
 for(const [m,off,h] of [[1094,15.6,9.2],[1086,20,7.4],[1112,12.4,8.5],[1126,11.0,10.5],[1128.5,13.6,6.0],[1141,12.2,7.6],[1106,17.5,9.8],[1147,15.5,3.0],[1118,15.8,2.4]] as const)put(m,off,h)
 for(let i=0;i<(low?26:62);i++)put(m0+(m1-m0)*q(),16+28*q()**.8,q()<.22?1.6+2.2*q():6+7.5*q())
 raiseSnags(root,list,low,'Drowned trunks')
 // The lodge: a heap of sticks over mud, as high as a man, and the dam, whose crest just holds the water.
 const k=new Kit(),stick=(a:P,b:P,t:number)=>{const m:P=[(a[0]+b[0])/2+.10*(q()-.5),(a[1]+b[1])/2+.05*(q()-.5),(a[2]+b[2])/2+.10*(q()-.5)];limb(k,low?[a,b]:[a,m,b],t,t*(.45+.3*q()),low?4:6,q()<.3?mix3(peeled,grey,.4*q()):mix3(grey,mud,.55*q()),.12,L.boards,true)}
 {const e=g.at(lodgeAt[0],s*lodgeAt[1]),R=3.1,H=1.75,n=low?7:15,m=low?3:6,top=(a:number,u:number):P=>{const d=R*(1+.12*sin(a*3+1))*u;return [e.x+d*cos(a),L_-.45+(H+.45)*(1-u**1.7)*(.92+.16*noise(cos(a)*2+3,sin(a)*2+u*3)),-e.v+d*sin(a)]}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i/n*6.283,b=(i+1)/n*6.283;k.face(top(b,(j+1)/m),top(a,(j+1)/m),top(a,j/m),top(b,j/m),L.rubble,mud,.8+.4*q())}
  for(let i=0,N=low?70:250;i<N;i++){const a=q()*6.283,u=.10+.92*Math.sqrt(q()),p=top(a,u),t=q()<.55?a+Math.PI+.7*(q()-.5):q()*6.283,l=.7+1.5*q(),d=(v:number):P=>{const x=p[0]+v*l*cos(t),z=p[2]+v*l*sin(t),A=Math.atan2(z+e.v,x-e.x),U=min(1.15,Math.hypot(x-e.x,z+e.v)/R);return [x,max(L_-.3,top(A,U)[1]+.05+.10*q()+(v>0?.16*q():0)),z]};stick(d(-.5),d(.5),.022+.045*q()*q())}}
 const lodge=k.p.length?k.geometry(true):undefined
 {const N=low?90:330,line=(u:number):readonly [number,number]=>[m1-1.2+1.6*sin(u*3.1)-1.6*abs(u-.5),8.6+u*(S[S.length-1][2]-6)];for(let i=0;i<N;i++){const u=q(),[m,off]=line(u),e=g.at(m+(q()-.5)*1.5,s*(off+.4*(q()-.5)));if(e.free<5.4)continue;const a=q()<.6?q()*6.283:1.0+.5*q(),l=.6+1.5*q(),y=max(e.y,L_-.15)+.05+.34*q();stick([e.x-l/2*cos(a),y-.10*q(),-e.v-l/2*sin(a)],[e.x+l/2*cos(a),y+.22*q(),-e.v+l/2*sin(a)],.02+.05*q()*q())}
  for(let i=0,n=low?8:24;i<n;i++){const [m,off]=line((i+.5)/n),e=g.at(m,s*off);if(e.free<5.4)continue;k.box(e.x,max(e.y,L_-.35)+.10,-e.v,1.4,.55,1.2,L.rubble,mud,q()*3,.8+.4*q())}}
 {const G=k.geometry();G.computeBoundingSphere();const e=new T.Mesh(G,houseMaterial(0));e.name='Dam and lodge';e.castShadow=e.receiveShadow=true;e.userData.far=low?160:320;root.add(e)}
 // Reeds stand in the shallows in belts with open water between them, sedge on the brink.
 for(let i=0,n=low?3500:15000;i<n;i++){const m=m0-3+(m1-m0+6)*q(),off=6.5+40*q(),d=pondEdge(o,m,off);if(d>1.3||d<-3.4)continue;const belt=noise(m*.10+4,off*.05)*.7+noise(m*.33,off*.21+8)*.3,e=g.at(m,s*off);if(e.free<4.75||!e.seen&&d<0)continue;const near=off<13;if(d<.1&&belt>(near?.56:.45)&&d>-3.4*(belt-.2))reeds.push({x:e.x,y:max(e.y,L_-.55)+.02,z:-e.v,s:.75+.45*q()});else if(d>-.35&&q()<.55)sedge.push({x:e.x,y:e.y-.02,z:-e.v,s:.8+.6*q()});else if(d>.5&&q()<.25)pink.push({x:e.x,y:e.y-.02,z:-e.v,s:.8+.3*q(),hue:[1,1.2,1]})}
 growStems(root,'reed',reeds,clock,low,'Reeds');growStems(root,'sedge',sedge,clock,low,'Sedge at the pond');growStems(root,'fireweed',pink,clock,low,'Fireweed at the pond')
 drowned.set(r,{list,lodge})
}
// What hangs in the water. It needs the light of the finished land, so it comes with the water itself (wild-water.ts).
export function pondGlass(root:T.Object3D,r:Relief,{key,fill,sun,clock,low}:Air){
 const d=drowned.get(r),o=roomsOf(r.c).find(e=>e.pond);if(!d||!o||low)return
 const p={level:pondTop(r.c,o),relief:r.ground,box:r.box,cells:new T.Vector2(r.nx,r.nz),key,fill,sun,clock};mirrorSnags(root,d.list,p,150)
 if(d.lodge){const e=new T.Mesh(d.lodge,glass(p,'vertex'));d.lodge.computeBoundingSphere();e.name='Lodge in the water';e.renderOrder=3;e.userData.far=150;e.userData.noShadow=e.userData.horizon=true;root.add(e)}
}
