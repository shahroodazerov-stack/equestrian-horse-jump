// The wind hedge of a Spanish ring (Vejer, photographs 0174, 0182, 0206, 0232): cypresses that were planted two strides apart thirty years
// ago and have grown into one. From below it is a cliff of hanging boughs with black holes between them, along the top nearly level, because
// a tractor with a saw goes by every few winters, and what has grown since stands out of it as soft tips. One dark core and one mesh of sprays.
import * as T from 'three'
import type {P3} from '../fences-craft'
import {Leaves} from '../planters-leaves'
import {lot} from '../lived'

const {sin,cos,PI,hypot,min,max,round,floor}=Math
export type Row={line:readonly (readonly [number,number])[],h:number,
 // Half its depth, how far apart its boughs lie, and on which side of the way along it one looks at it: 1 on the left.
 deep?:number,gap?:number,side:1|-1,
 // How much the top goes up and down, and where one died and a young one took its place: how far along, how high.
 wave?:number,young?:readonly (readonly [number,number])[],seed:number}
export function cypressWall(root:T.Object3D,rows:readonly Row[],low:boolean,name='Cypress hedge',lit=1){   // `lit`: how much of the lamps of a night class reaches it
 const l=new Leaves(low,rows[0].seed*7+3),pos:number[]=[],idx:number[]=[],tint=new T.Color()
 for(const q of rows){
  const {line,h,side,seed}=q,D=q.deep??1.35,gap=(q.gap??1)*(low?1.9:1),S=[0];for(let i=1;i<line.length;i++)S.push(S[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const L=S[S.length-1],at=(s:number)=>{let i=1;while(i<line.length-1&&S[i]<s)i++;const f=(s-S[i-1])/(S[i]-S[i-1]),a=line[i-1],b=line[i],l_=S[i]-S[i-1];return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,ox:side*(b[1]-a[1])/l_,oz:-side*(b[0]-a[0])/l_,ux:(b[0]-a[0])/l_,uz:(b[1]-a[1])/l_}}
  const top=(s:number)=>{let y=h+(q.wave??.35)*(.6*sin(s*.17+seed)+.4*sin(s*.61+seed*2)+.35*sin(s*1.9+seed*3));for(const [a,b] of q.young??[]){const d=(s-a)/1.5;y-=(y-b)*Math.exp(-(d**4))}const e=min(s,L-s);return y*(e<1.4?.80+.20*sin(PI/2*e/1.4):1)}
  // How far the skin stands out at a height v of 1: hollow at the foot, full at the middle, drawn in under the top. Every tree pushes its own
  // boughs forward, and between two of them there is a fold down to the ground.
  const tree=(s:number)=>{const k=s/1.75+.35*sin(s*.8+seed),f=k-floor(k);return [floor(k),f] as const}
  const fold=(s:number,v:number)=>{const [,f]=tree(s);return -.42*Math.exp(-((min(f,1-f)/.13)**2))*(.5+.5*sin(v*7+s*.7))+.20*sin(s*1.3+v*4.1+seed)*sin(v*8.3-s*.5)+.13*sin(s*3.1-v*13)}
  const out=(s:number,v:number)=>D*(v<.12?.72+.28*v/.12:v<.72?1:Math.sqrt(max(0,1-((v-.72)/.28)**2.6))*.92+.08)+fold(s,v)*(v>.9?.4:1)
  const P=(s:number,v:number):P3=>{const a=at(s),o=out(s,v);return [a.x+a.ox*o,top(s)*v,a.z+a.oz*o]}
  // The core: a hand and a half behind the sprays, down the far side as a plain sheet.
  const nu=round(L/(low?2.4:1.1)),nv=low?4:8,base=pos.length/3,m=nv+3
  for(let i=0;i<=nu;i++){const s=L*i/nu,a=at(s),y=top(s);for(let j=0;j<=nv;j++){const p=P(s,j/nv*.97);pos.push(p[0]-a.ox*.34,p[1],p[2]-a.oz*.34)}pos.push(a.x-a.ox*D*.8,y*.80,a.z-a.oz*D*.8,a.x-a.ox*D,0,a.z-a.oz*D)
   if(i)for(let j=1;j<m;j++){const b=base+i*m+j,c=b-m;side>0?idx.push(c-1,c,b-1,c,b,b-1):idx.push(c-1,b-1,c,c,b-1,b)}}
  // The boughs. Each is a branch as long as an arm and a half that comes out of the dark, lifts itself and lets its end hang; its sprays lie on it like scales.
  const du=.80*gap,dv=.66*gap,n=round(L/du);let c=0
  for(let i=0;i<n;i++){const s0=(i+.5)*du,H=top(min(L-.1,s0)),k=max(2,round((H+D*.9)/dv));for(let j=0;j<k;j++){c++
   const r=(e:number)=>lot([seed*13+i,j,e]),s=max(.15,min(L-.15,s0+(r(1)-.5)*du*1.1+(j%2)*du*.5)),y_=(j+.5+.7*(r(2)-.5))/k,over=y_*(H+D*.9)/H,crown=over>1
   // What reaches past the shoulder lies on the top, behind the edge.
   const v=crown?.985:over*.97,a=at(s),p=P(s,v),back=crown?(over-1)*H/(D*.9)*D*1.25*r(3):0,[id,f]=tree(s),own=lot([id,seed,5]),near=min(f,1-f),dark=near<.13?.62:1
   if(crown){p[0]-=a.ox*back;p[2]-=a.oz*back}
   const lift=crown?1.15:.30+.75*max(0,v-.55)-.28*(v<.2?1:0)+.35*(r(4)-.5),way=(r(5)-.5)*.9,long=(.62+.55*r(6))*(gap>1?1.25:1),dir=new T.Vector3(a.ox*.85+a.ux*way,lift,a.oz*.85+a.uz*way).normalize(),sunny=(.74+.52*r(7))*dark*(.86+.28*own)*(.80+.24*v)*lit
   const N:P3=[a.ox*(crown?.35:.9)+a.ux*way*.4,crown?.95:.42,a.oz*(crown?.35:.9)+a.uz*way*.4],q_=low?2:20
   // Under them the long ones, half in the dark; what one sees are the last sprays, a hand or two long, each with its own light.
   for(let e=0;e<q_;e++){const under=!low&&e<6,t=under?(e+.35+.4*r(10+e))/6:low?(e+.35+.4*r(10+e))/q_:.18+.90*((e-6+.8*r(10+e))/14)**.8,wide=(r(20+e)-.5)*(under?.62:.98)*(1.1-.5*t)*gap,sink=-.30*t*t*(crown?.3:1),x=p[0]+dir.x*long*(t-.55)+a.ux*wide,y=p[1]+dir.y*long*(t-.55)+sink-.10,z=p[2]+dir.z*long*(t-.55)+a.uz*wide
    const d:P3=[dir.x*.75+a.ux*wide*1.2,dir.y+(crown?.55:.42-.75*t)+(r(30+e)-.5)*.5,dir.z*.75+a.uz*wide*1.2],hue=.90+.20*r(40+e)
    // Blue green where it is old, yellow at the ends of this spring, and one tree is never quite the colour of the next.
    const lit_=under?.50:low?1:.72+.62*r(90+e)*(.4+.6*t);tint.setRGB(lit_*sunny*hue*(2.35+.95*t+.35*own),lit_*sunny*hue*(2.45+.60*t),lit_*sunny*(1.50+.25*(1-own)-.35*t))
    l.twig('cypressT',x,max(.02,y),z,d,(low?4.6:under?1.10+.55*r(50+e):.42+.46*r(50+e)**1.4)*(gap>1&&!low?1.45:1),(r(60+e)-.5)*1.3,{out:N,n:N,ao:min(1,(.34+.66*t)*(crown?1:.80+.20*v)),sway:.10,tint})}
   // Tips that have grown since the saw.
   if(crown&&r(8)<.55){const g=.45+.75*r(9)**2;for(let e=0;e<(low?1:3);e++)l.twig('cypressT',p[0]+(r(70+e)-.5)*.22,p[1]+g*e*.30-.1,p[2]+(r(73+e)-.5)*.22,[(r(76+e)-.5)*.35,1,(r(79+e)-.5)*.35],(low?3.4:g*1.7*(1-.22*e)+.7),r(82+e)*PI,{n:[a.ox*.5,.8,a.oz*.5],ao:.72+.14*e,sway:.28,tint:tint.setRGB(2.9*sunny,2.8*sunny,1.35*sunny)})}
  }}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
 const core=new T.Mesh(g,new T.MeshStandardMaterial({color:0x18200f,roughness:1,side:T.DoubleSide}));core.name=name+', inside';core.castShadow=core.receiveShadow=true;root.add(core)
 const m=l.build();m.name=name;m.castShadow=false;root.add(m);return m
}
