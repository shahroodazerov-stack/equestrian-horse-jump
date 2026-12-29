// The way in at Paris Bercy. A great round begins here: he comes out of the warm-up on the level under the seats, down a black passage with
// one red lamp in it, and the curtain at its mouth is drawn for him and falls shut behind him. No photograph of that hall was to be had. It is
// built like the yard under any large arena of its time: concrete, posts, ducts, tubes in pairs, barriers of galvanised pipe.
import * as T from 'three'
import {rand} from '../mesh'
import type {LampOf} from '../engine/render/lamps'
import {Body,type P3} from './body'
import type {Work} from './parts'
import {arrows} from './bercy-signs'
import {hang} from './real/drapes'
import {ledSheet} from './real/led'
import {blocks,dim,practice,shining,trodden} from './real/lit-room'
import type {Put} from './real/ringside'
import {paint,settle} from './surfaces'

const {PI,max,min,abs,exp,round,hypot}=Math
export const way={x0:-15.96,x1:-10.84,z:60.6,end:81,high:3.4},mid=(way.x0+way.x1)/2
const hall={x0:-34,x1:8.5,z:119,high:5.7},lane=2.75

// The curtain that keeps the light of the yard out, three metres in, and the boards with arrows before it. Both open for whoever comes:
// the cloth is pushed together at the posts, the boards swing in to the drapes. s is the state of the ride.
export function mouth(low:boolean,gain:number){
 const g=new T.Group();g.name='Curtain of the gate';const half=mid-way.x0,cloths:T.Group[]=[],leaves:T.Object3D[]=[]
 const sheet=ledSheet([arrows],{metres:10.4,wide:1024,high:128,gain});sheet.strip([[half-.21,0],[.02,0]],{y:.06,h:.90,row:0,pace:.55})
 const face=sheet.build(),frame=new Body(),steel=paint('steel',0x1b1c20);frame.slab(steel,half/2-.09,.51,.045,half-.20,1.0,.05)
 for(const e of [1,-1]){
  // Seen from the ring the left half hangs at the high side of x. Each is built from its post inwards.
  const b=new Body(),c=new T.Group();hang(b,paint('canvas',0x1a1a1d),[e>0?.05:half+.10,0],[e>0?-half-.10:-.05,0],0,3.5,{pitch:.46,deep:.13,seed:77+e,low});b.into(c);settle(c,{cast:false});c.position.set(e>0?way.x1:way.x0,0,way.z+2.35);g.add(c);cloths.push(c)
  const leaf=new T.Group(),back=new T.Group();if(e>0){frame.into(back);settle(back,{cast:false})}else for(const o of leaves[0].children[1].children)back.add(new T.Mesh((o as T.Mesh).geometry,(o as T.Mesh).material))
  const m=e>0?face:new T.Mesh(face.geometry,face.material);m.name='Boards of the gate';leaf.add(m,back);leaf.position.set(e>0?way.x1-.17:way.x0+.17,0,way.z+2.05);g.add(leaf);leaves.push(leaf)
 }
 let open=0,was=-1
 const put=()=>{const k=open*open*(3-2*open);for(const c of cloths)c.scale.x=1-.68*k
  // Closed, the leaves lie across the way; the one at the high side of x turns half round for that.
  leaves[0].rotation.y=PI+PI/2*k*.97;leaves[1].rotation.y=-PI/2*k*.97}
 put()
 return {group:g,step(s:Float32Array){sheet.tick(s[0]/120);const near=-s[2]>57.2&&abs(s[1]-mid)<4,t=s[0]/120,dt=t-was;was=t;const goal=near?1:0;open=near||dt<0||dt>.5?goal:max(0,open-dt/2.6);put()}}
}
// The passage from the curtain to the hall, and the hall. What it gives back is laid into the scene as it is.
export function wayIn(b:Body,low:boolean){
 const {x0,x1,z:front,end}=way,lit=shining(),sand=trodden(.014),block=blocks(lit),k=paint('canvas',0x0a0a0b)
 for(const [x,e] of [[x0,-1],[x1,1]] as const)hang(b,paint('canvas',0x121214),e>0?[x,front]:[x,end],e>0?[x,end]:[x,front],0,way.high,{pitch:.55,deep:.10,seed:e+31,low})
 b.leaf(k,[x0,way.high,front],[x1,way.high,front],[x1,way.high,end],[x0,way.high,end])
 // Where the hall begins the cloth is tied back on both sides.
 hang(b,paint('canvas',0x1a1a1d),[x1+.05,end-.3],[x1-1.0,end-.3],0,way.high,{pitch:.24,deep:.16,seed:5,low});hang(b,paint('canvas',0x1a1a1d),[x0+.85,end-.3],[x0-.05,end-.3],0,way.high,{pitch:.22,deep:.16,seed:8,low})
 const con=(e:number):P3=>[e,e*.97,e*.915],near=end+.06,r=rand(1984),{x0:a,x1:c,z:far,high:H}=hall
 // Tubes hang in pairs over every second bay and burn a warm grey. Some have failed.
 const rows=[-29.2,-21.3,mid-.4,-5.4,2.6],pool=(x:number,z:number)=>{let e=0;for(const q of rows)e+=exp(-(((x-q)/2.9)**2));return (.050+.150*min(1.15,e)*(.80+.20*Math.cos((z-84)*2*PI/7.4)))*(1-.5*max(0,(z-104)/15))}
 for(const x of rows)for(let z=near+1.6;z<far-1.5;z+=low?7.4:3.7){if(r()<.10)continue;for(const o of low?[0]:[-.09,.09]){const e=r()<.06?.7:1.9;lit.quad([[x+o-.03,H-.62,z],[x+o+.03,H-.62,z],[x+o+.03,H-.62,z+1.5],[x+o-.03,H-.62,z+1.5]],[[e,e*.97,e*.88]])}if(!low)block([x-.17,H-.60,z-.05],[x+.17,H-.52,z+1.55],con(.10))}
 // The slab over it with its beams, a duct along each side, the red pipe of the sprinklers and a tray of cables.
 lit.quad([[a,H,near],[c,H,near],[c,H,far],[a,H,far]],[con(.030),con(.030),con(.022),con(.022)])
 for(let z=near+3.6;z<far;z+=7.4)block([a,H-.48,z],[c,H,z+.42],con(.050))
 {const n=low?6:12;for(const [x,R] of [[-25.2,.42],[-1.6,.34]] as const)for(let i=0;i<n;i++){const p=(t:number)=>[x+R*Math.cos(t*2*PI/n),H-1.05+R*Math.sin(t*2*PI/n)] as const,[u,v]=p(i),[w,q]=p(i+1),e=(t:number)=>{const y=Math.sin(t*2*PI/n);return .055+.055*max(0,-y)+.02*abs(Math.cos(t*2*PI/n))};lit.quad([[u,v,near],[w,q,near],[w,q,far],[u,v,far]],[con(e(i)),con(e(i+1)),con(e(i+1)*.8),con(e(i)*.8)])
   if(!low)for(let z=near+1.9;z<far;z+=3.7){const G=1.05,g=(m:number,s:number)=>[x+(m-x)*G,H-1.05+(s-H+1.05)*G] as const,[u1,v1]=g(u,v),[w1,q1]=g(w,q);lit.quad([[u1,v1,z],[w1,q1,z],[w1,q1,z+.07],[u1,v1,z+.07]],[con(e(i)*1.35)])}}
  block([-17.35,H-.78,near],[-17.28,H-.71,far],[.10,.012,.010]);block([-9.9,H-.86,near],[-9.4,H-.80,far],con(.045));if(!low)for(const o of [.06,.17,.24,.38])block([-9.9+o,H-.80,near],[-9.9+o+.05,H-.76,far],o===.24?[.012,.020,.045]:con(.016))}
 // Walls of concrete as it came out of the forms: lengths of 2.6 m with a joint between them, a dado of grey paint that is scraped, a worn yellow line over it.
 const wall=(p:readonly [number,number],q:readonly [number,number],f:number)=>{const L=hypot(q[0]-p[0],q[1]-p[1]),n=low?2:max(1,round(L/2.6)),at=(t:number,o=0):readonly [number,number]=>[p[0]+(q[0]-p[0])*t-(q[1]-p[1])/L*o,p[1]+(q[1]-p[1])*t+(q[0]-p[0])/L*o]
  for(let i=0;i<n;i++){const [A,B]=[at(i/n),at((i+1)/n)],e=f*(.88+.24*r());for(const [y,t,u,v] of [[0,1.15,.034,.046],[1.15,1.23,.10,.10],[1.23,3.2,.088,.075],[3.2,H,.075,.034]] as const){const K=y===1.15?(e_:number):P3=>[e_,e_*.70,e_*.10]:con;lit.quad([[A[0],y,A[1]],[B[0],y,B[1]],[B[0],t,B[1]],[A[0],t,A[1]]],[K(u*e),K(u*e),K(v*e),K(v*e)])}
   if(!low&&i){const [C,D]=[at(i/n-.006,.02),at(i/n+.006,.02)];lit.quad([[C[0],1.24,C[1]],[D[0],1.24,D[1]],[D[0],H,D[1]],[C[0],H,C[1]]],[con(.036*f),con(.036*f),con(.016*f),con(.016*f)])}}}
 wall([a,near],[a,far],1);wall([c,far],[c,near],.9);wall([a,far],[c,far],.85);wall([way.x0-.16,near],[a,near],.62);wall([c,near],[way.x1+.16,near],.62)
 lit.quad([[way.x0-.16,way.high,near],[way.x1+.16,way.high,near],[way.x1+.16,H,near],[way.x0-.16,H,near]],[con(.040),con(.040),con(.020),con(.020)])
 // A frame of steel round the mouth of the passage, striped where a lorry would hit it.
 for(const x of [way.x0-.16,way.x1])for(let i=0;i<(low?1:7);i++){const h=low?way.high:i<6?.28:way.high-1.68,y=low?0:i*.28;block([x,y,near-.14],[x+.16,y+h,near+.12],low||i===6?con(.085):i%2?[.20,.135,.012]:con(.018))}
 block([way.x0-.16,way.high-.03,near-.14],[way.x1+.16,way.high+.16,near+.12],con(.085))
 // Posts, square, with the same stripes at their foot.
 for(const x of [-25.2,-17.9,-8.4,-1.6])for(const z of low?[98.4,113.2]:[91.0,98.4,105.8,113.2]){if(z<95&&(x===-17.9||x===-8.4))continue;const e=.62+1.9*pool(x,z);block([x-.31,1.0,z-.31],[x+.31,H-.48,z+.31],con(.105*e));for(let i=0;i<4;i++)block([x-.32,i*.25,z-.32],[x+.32,i*.25+.25,z+.32],i%2?[.19*e,.125*e,.012*e]:con(.022))}
 // At the far end a rolling door for lorries, a pair of doors for people with a green light over them; one more pair beside the passage.
 {const z=far-.05,[u,v]=[-20.6,-15.6];lit.quad([[u,0,z],[v,0,z],[v,4.5,z],[u,4.5,z]],[con(.070),con(.070),con(.052),con(.052)]);if(!low)for(let i=1;i<18;i++)lit.quad([[u,i*.25,z-.02],[v,i*.25,z-.02],[v,i*.25+.035,z-.02],[u,i*.25+.035,z-.02]],[con(.034)]);for(const x of [u-.14,v])block([x,0,z-.12],[x+.14,4.6,z],[.17,.115,.010]);block([u-.14,4.5,z-.3],[v+.14,4.95,z],con(.060))}
 for(const [u,z,o] of [[-10.9,far-.05,-1],[-7.0,near+.05,1]] as const){for(const e of [0,1]){block([u+e*.96,0,min(z,z+.05*o)],[u+e*.96+.94,2.12,max(z,z+.05*o)],[.030,.042,.050]);block([u+e*.96+(e?.08:.60),.98,min(z,z+.12*o)],[u+e*.96+(e?.34:.86),1.02,max(z,z+.12*o)],con(.16))}block([u-.07,2.12,min(z,z+.07*o)],[u+1.97,2.20,max(z,z+.07*o)],con(.055));lit.quad([[u+.62,2.42,z+.08*o],[u+1.28,2.42,z+.08*o],[u+1.28,2.66,z+.08*o],[u+.62,2.66,z+.08*o]],[[.05,.70,.26]])}
 // Beside the passage hang the starting order and the plan of the course, taped up.
 {const z=near+.02;block([-19.6,.92,z],[-17.2,2.16,z+.05],con(.10));const s=z+.06;for(const [x,y,w,h] of [[-19.46,1.22,.42,.60],[-18.96,1.20,.42,.60],[-18.44,1.40,.62,.44],[-18.40,1.02,.30,.21],[-17.70,1.26,.42,.60]] as const){const e=.23+.06*r();lit.quad([[x,y,s],[x+w,y,s],[x+w,y+h,s],[x,y+h,s]],[con(e*.92),con(e),con(e*1.05),con(e)]);if(low)continue
    if(w>.5){for(let i=0;i<9;i++){const X=x+.07+.46*r(),Y=y+.05+.33*r();lit.quad([[X,Y,s+.004],[X+.035,Y,s+.004],[X+.035,Y+.012,s+.004],[X,Y+.012,s+.004]],[i%3?con(.03):[.20,.02,.015]])}}else for(let i=1;i<9;i++)lit.quad([[x+.03,y+h-h*i/9.5,s+.004],[x+w*(.55+.4*r()),y+h-h*i/9.5,s+.004],[x+w*.7,y+h-h*i/9.5+.012,s+.004],[x+.03,y+h-h*i/9.5+.012,s+.004]],[con(.05)])}}
 // Sand: thin and trodden in the passage, where the red lamp gives it its light, deep in the hall.
 {const m=low?8:22,l=low?8:20;for(let i=0;i<l;i++)for(let j=0;j<m;j++){const X=(q:number)=>a+(c-a)*q/m,Z=(q:number)=>near+(far-near)*q/l,K=(p:number,q:number)=>dim([1,.90,.76],pool(X(q),Z(p))*1.12);sand.quad([[X(j),Z(i)],[X(j+1),Z(i)],[X(j+1),Z(i+1)],[X(j),Z(i+1)]],[K(i,j),K(i,j+1),K(i+1,j+1),K(i+1,j)])}}
 // Barriers as the town puts them up for every crowd: a bent tube, bars, two feet. They stand end to end and none quite in line.
 const barrier=(x:number,z:number,yaw:number)=>{const u=Math.cos(yaw),v=-Math.sin(yaw),e=.10+.62*pool(x,z),K=con(e),at=(t:number)=>[x+u*t,z+v*t] as const,bar=(t0:number,y0:number,t1:number,y1:number,w:number)=>{const [p,q]=[at(t0),at(t1)],flat=abs(y1-y0)<.01;for(const [ox,oz] of [[-v*w,u*w],[v*w,-u*w]] as const)lit.quad(flat?[[p[0]+ox,y0-w,p[1]+oz],[q[0]+ox,y0-w,q[1]+oz],[q[0]+ox*.4,y0+w,q[1]+oz*.4],[p[0]+ox*.4,y0+w,p[1]+oz*.4]]:[[p[0]+ox-u*w,y0,p[1]+oz-v*w],[p[0]+ox+u*w,y0,p[1]+oz+v*w],[p[0]+ox+u*w,y1,p[1]+oz+v*w],[p[0]+ox-u*w,y1,p[1]+oz-v*w]],flat?[dim(K,.8),dim(K,.8),dim(K,1.5),dim(K,1.5)]:[dim(K,.85),dim(K,1.1),dim(K,1.1),dim(K,.85)])}
  for(const y of [.20,1.08])bar(-1.08,y,1.08,y,.019);for(const t of [-1.08,1.08])bar(t,.12,t,1.08,.019);if(!low)for(let i=1;i<14;i++)bar(-1.08+i*2.16/14,.20,-1.08+i*2.16/14,1.08,.008)
  for(const t of [-.82,.82]){const [X,Z]=at(t);block([X-abs(v)*.30-abs(u)*.025,0,Z-abs(u)*.30-abs(v)*.025],[X+abs(v)*.30+abs(u)*.025,.035,Z+abs(u)*.30+abs(v)*.025],dim(K,.8))}}
 for(const e of [-1,1])for(let i=0;i<4;i++)barrier(mid+e*(lane+.06*r()),near+1.35+i*2.24,PI/2+.05*(r()-.5))
 for(let i=0;i<5;i++){barrier(mid-lane-1.25-i*2.24,90.4+.1*r(),.04*(r()-.5));if(i<4)barrier(mid+lane+1.25+i*2.24,90.4+.1*r(),.04*(r()-.5))}
 if(!low)for(let i=0;i<6;i++){barrier(-28.6+.1*r(),92.0+i*2.26,PI/2+.05*(r()-.5));barrier(1.0+.1*r(),92.0+i*2.26,PI/2+.05*(r()-.5))}
 practice(lit,block,pool,[[-23.6,101.8,[.50,.045,.03],1.25],[-7.4,102.6,[.035,.05,.16],1.40]],low)
 return {stood:sand.stood,meshes:()=>{const m=lit.mesh();m.name='The yard under the seats';return [m,sand.mesh()]}}
}
// Who works there, and what lies about.
export function atYard(k:Work,G:Put[]):[number,number,number][]{
 const from=G.length,feet:[number,number,number][]=[],L=mid-lane,R=mid+lane
 G.push({kind:'trunk',x:R+.95,z:82.6,yaw:-PI/2+.05},{kind:'trunk',x:R+.92,z:83.9,yaw:-PI/2-.09},{kind:'trunk',x:R+1.9,z:82.4,yaw:.04},{kind:'bag',x:R+.9,y:.88,z:83.85,yaw:.7},{kind:'chair',x:R+1.0,z:86.4,yaw:-1.7},{kind:'chair',x:R+1.15,z:87.4,yaw:-1.3},{kind:'can',x:R+.6,z:85.3,yaw:.4},
  {kind:'barrow',x:L-1.5,z:85.7,yaw:.7},{kind:'broom',x:L-3.2,z:81.5,yaw:-PI/2+.1,lean:[.18,0]},{kind:'crate',x:L-.7,z:83.0,yaw:.2},{kind:'carton',x:L-.75,z:83.75,yaw:-.15},{kind:'hose',x:L-4.2,z:81.9,yaw:1.2},{kind:'extinguisher',x:-20.2,z:81.4,yaw:PI},{kind:'stool',x:L-1.0,z:88.3,yaw:.3},
  {kind:'cone',x:-26.4,z:93.8},{kind:'cone',x:-2.8,z:109.6},{kind:'director',x:-9.7,z:97.0,yaw:-2.2})
 for(const [x,z,yaw,as] of [[L-.75,84.6,PI/2+.2,undefined],[L-.65,87.4,PI/2-.3,'crew'],[R+.75,88.9,-PI/2+.2,undefined],[R+1.5,89.3,-PI/2-.5,undefined],[-9.9,98.3,2.4,undefined],[-19.6,103.4,-.8,'crew'],[-3.2,104.4,.6,undefined],[-15.2,115.6,PI-.3,undefined]] as const){k.person(x,0,z,false,yaw,as);feet.push([x,z,.46])}
 for(const g of G.slice(from))if(!g.y&&g.kind!=='broom'&&g.kind!=='extinguisher')feet.push([g.x,g.z,{trunk:.80,barrow:.62,chair:.42,director:.42,hose:.42}[g.kind as string]??.34])
 return feet
}
// Whoever walks here has light on him too.
export const wayLamps:readonly LampOf[]=[
 {at:[mid,3.2,76.5],aim:[mid,0,75.6],power:1.05,beam:30,field:170,spill:0,tint:[1,.46,.32],size:.4,reach:10},
 {at:[mid-.4,5.0,84.5],aim:[mid,0,84.8],power:.52,beam:82,field:125,spill:.05,kelvin:4100,size:1.2,reach:12},
 {at:[mid,3.2,70.5],aim:[mid,0,70.2],power:.95,beam:30,field:170,spill:0,tint:[1,.24,.14],size:.4,reach:10},
 {at:[mid-.4,5.0,92.5],aim:[mid,0,92.0],power:.52,beam:82,field:125,spill:.05,kelvin:4100,size:1.2,reach:12}]
