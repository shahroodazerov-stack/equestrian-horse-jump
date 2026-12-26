// DEEP BEDS AT THE FEET OF THE FENCES. In every photograph from Lexington, Burghley or Blair the timber rises out of flowers: a
// mound of dark bark mulch with stones or half logs at its edge, planted so closely that no soil shows, as high as a hand
// along the front of the fence and as high as his knee beside the flags. Each land plants what its gardeners have: petunias in
// Kentucky, ling and white daisies in the Highlands, thrift by the sea. They are planted in drifts, a stride of one colour
// and then the next. Between the flags nothing stands higher than the lower third of the fence, and the plate with the number
// stays free. All beds of a course are one call to the card (batch.ts).
import * as T from 'three'
import {fordsOf,type Course,type Gate} from '../../content/courses'
import {rand} from '../mesh'
import {noise,type Relief} from '../wild-relief'
import {Pieces,type Form} from './batch'
import {breadth} from './ground-steps'
import {greatOf} from './landmarks'
import {dry} from './ashore'
import {skin} from './company'
import {dissolve} from './edges'
import {kinds,shape,Weave,plain,type C,type V3} from './company-shapes'

const {sin,cos,sqrt,max,min,abs,floor,hypot,PI}=Math
type Q=()=>number
const mul=(a:C,k:number):C=>[a[0]*k,a[1]*k,a[2]*k],mix=(a:C,b:C,u:number):C=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
// ── Plants, each a clump a foot wide ───────────────────────────────────────────────────
// Leaves on a cushion: they lie one over the other and look outwards.
function cushion(o:Weave,q:Q,fine:number,R:number,H:number,t:C,size:number,many:number){
 const n=fine>1?many:fine?Math.ceil(many*.42):Math.ceil(many*.20),s0=size*(fine>1?1:fine?1.5:2.2)
 for(let i=0;i<n;i++){const v=(i+.5)/n,up=1-v*1.02,a=i*2.39996+.5*q(),e=sqrt(max(0,1-up*up)),x=R*e*cos(a),z=R*e*sin(a),y=H*max(.05,up)*(.78+.3*q()),s=s0*(.75+.5*q()),d:V3=[cos(a)*(.35+.6*e),.30+.5*up,sin(a)*(.35+.6*e)],w:V3=[-sin(a)*s*.42,.10*s*(q()-.5),cos(a)*s*.42],b:V3=[x,y,z],m:V3=[x+d[0]*s*.55,y+d[1]*s*.55,z+d[2]*s*.55],k:V3=[x+d[0]*s,y+d[1]*s*.72,z+d[2]*s],c=mul(t,(.55+.55*up+.25*q())*(q()<.12?1.35:1)),N:V3=[d[0]*.5,.8,d[2]*.5]
  const f=.10+.5*y,A=o.at(b,N,mul(c,.55),[0,0],plain,.7,f,.45+.5*up),B=o.at([m[0]+w[0],m[1],m[2]+w[2]],N,c,[0,0],plain,.9,f,.6+.45*up),D=o.at([m[0]-w[0],m[1],m[2]-w[2]],N,mul(c,.88),[0,0],plain,.9,f,.6+.45*up),K=o.at(k,N,mul(c,1.15),[0,0],plain,1,f,.7+.35*up);o.tri(A,B,D);o.tri(B,K,D)}}
// A flower with a face: petals round an eye. `cup`: how far its rim stands forward of its throat.
function face(o:Weave,p:V3,n:V3,r:number,petals:number,c:C,eye:C,cup:number,fine:number,turn:number,open=1,deep=.0){
 const l=hypot(...n)||1,N=n.map(e=>e/l) as V3,X=abs(N[1])>.95?[1,0,0]:[N[2]/hypot(N[0],N[2]),0,-N[0]/hypot(N[0],N[2])],Y=[N[1]*X[2]-N[2]*X[1],N[2]*X[0]-N[0]*X[2],N[0]*X[1]-N[1]*X[0]],at=(a:number,e:number,h:number):V3=>[0,1,2].map(i=>p[i]+X[i]*cos(a)*e+Y[i]*sin(a)*e+N[i]*h) as V3,L:V3=[N[0]*.55,N[1]*.55+.45,N[2]*.55],f=.08+.55*p[1]
 if(fine<1){const s=petals>7?1:1.05,q=[0,1,2,3].map(i=>o.at(at(turn+i*PI/2,r*s,cup*r),L,c,[0,0],plain,.9,f,open));o.tri(q[0],q[1],q[2]);o.tri(q[0],q[2],q[3]);return}
 const m=fine>1?petals:min(petals,6),mid=o.at(p,L,mix(c,eye,.75),[0,0],plain,.7,f,open*.8),half=PI/m
 // Every petal is a kite: narrow at the throat, a little brighter at its rim.
 for(let i=0;i<m;i++){const a=turn+i*2*half,k=1+.12*sin(i*2.7+turn*9),w=petals>7?.80:1.04,u=o.at(at(a-half*w,r*(petals>7?.74:.80)*k,cup*r*.7),L,mul(c,.86-deep),[0,0],plain,.9,f,open),t=o.at(at(a,r*k,cup*r),L,mul(c,1.08),[0,0],plain,.9,f,open),v=o.at(at(a+half*w,r*(petals>7?.74:.80)*k,cup*r*.7),L,mul(c,.94-deep),[0,0],plain,.9,f,open);o.tri(mid,u,t);o.tri(mid,t,v)}
 if(fine>1){const e=r*(petals>7?.30:.20),z=[0,1,2,3,4].map(i=>o.at(at(turn+i*1.2566,e,r*.10+cup*r*.1),[N[0],N[1]+.3,N[2]],mul(eye,.9+.1*(i%2)),[0,0],plain,.3,f,open));o.tri(z[0],z[1],z[2]);o.tri(z[0],z[2],z[3]);o.tri(z[0],z[3],z[4])}
}
const over=(q:Q,i:number,n:number,R:number,H:number,least=-.05):[V3,V3]=>{const up=1-(i+.5)/n*(1-least),a=i*2.39996+.6*q(),e=sqrt(max(0,1-up*up)),k=.94+.16*q();return [[R*e*cos(a)*k,max(.03,H*(.06+.94*max(0,up)))*k,R*e*sin(a)*k],[e*cos(a)*1.1+.3*(q()-.5),.35+.75*up,e*sin(a)*1.1+.3*(q()-.5)]]}
type Plant={wide:number,tall:number,make:(o:Weave,q:Q,fine:0|1|2,c:C,c2:C)=>void}
const leaf:C=[.050,.105,.026],grey:C=[.105,.130,.085],yolk:C=[.62,.38,.025]
const stalk=(o:Weave,a:V3,b:V3,r:number,c:C,fine:number)=>{if(fine)o.limb([a,b],r*(fine>1?1:1.6),r*.7,c,3,0,.4*b[1])}
const plants:Record<string,Plant>={
 // Petunias hang over each other like a blanket: far more flower than leaf.
 petunia:{wide:.20,tall:.27,make:(o,q,fine,c,c2)=>{cushion(o,q,fine,.19,.20,leaf,.075,54);const n=fine>1?30:fine?17:9;for(let i=0;i<n;i++){const [p,d]=over(q,i,n,.205,.245),v=mul(q()<.12?c2:c,.80+.32*q());face(o,p,d,(fine>1?.040:fine?.050:.068)*(.85+.3*q()),5,v,mix(v,[.08,.05,.02],.55),.30,fine,q()*6,.62+.45*max(0,d[1]-.2),.05)}}},
 // Small flat flowers, thick as a carpet.
 impatiens:{wide:.20,tall:.24,make:(o,q,fine,c,c2)=>{cushion(o,q,fine,.19,.18,[.040,.115,.028],.070,58);const n=fine>1?34:fine?18:9;for(let i=0;i<n;i++){const [p,d]=over(q,i,n,.20,.22);face(o,p,[d[0]*.7,d[1]+.3,d[2]*.7],(fine>1?.031:fine?.042:.062)*(.85+.3*q()),5,mul(q()<.2?c2:c,.82+.3*q()),[.40,.05,.10],.02,fine,q()*6,.7+.35*d[1])}}},
 // Heads of many small flowers on stalks over round leaves.
 geranium:{wide:.21,tall:.36,make:(o,q,fine,c,c2)=>{cushion(o,q,fine,.19,.21,[.060,.130,.030],.085,46);const n=fine>1?9:fine?7:5;for(let i=0;i<n;i++){const [p,d]=over(q,i,n,.17,.22,.15),h=.09+.06*q(),t:V3=[p[0]+d[0]*.03,p[1]+h,p[2]+d[2]*.03],v=q()<.15?c2:c;stalk(o,p,t,.003,[.10,.16,.05],fine);const m=fine>1?13:fine?5:2;for(let j=0;j<m;j++){const [a,b]=over(q,j,m,.040,.036,-.5);face(o,[t[0]+a[0],t[1]+a[1]-.01,t[2]+a[2]],b,fine>1?.0165:fine?.030:.050,5,mul(v,.70+.45*q()),mix(v,[.3,.02,.02],.4),.1,fine>1?1:0,q()*6)}}}},
 // White daisies with a yellow heart, and with other dyes the asters of October.
 daisy:{wide:.22,tall:.46,make:(o,q,fine,c,c2)=>{cushion(o,q,fine,.17,.15,[.050,.100,.030],.080,34);const n=fine>1?17:fine?12:7;for(let i=0;i<n;i++){const a=i*2.4+q(),d=.20*sqrt((i+.5)/n),h=.24+.22*q()-.25*d,t:V3=[d*1.25*cos(a),h,d*1.25*sin(a)];stalk(o,[d*.5*cos(a),0,d*.5*sin(a)],t,.0026,[.080,.130,.040],fine);face(o,t,[.5*cos(a)+.4*(q()-.5),1,.5*sin(a)+.4*(q()-.5)],(fine>1?.034:fine?.042:.058)*(.85+.3*q()),12,mul(q()<.12?c2:c,.84+.22*q()),yolk,.08,fine,q()*6,1)}}},
 // Thrift: a cushion of needles, and round pink heads on bare stalks that nod in the wind.
 thrift:{wide:.20,tall:.27,make:(o,q,fine,c,c2)=>{const m=fine>1?70:fine?26:10;for(let i=0;i<m;i++){const a=i*2.4,d=.15*sqrt((i+.5)/m),l=.075+.04*q(),w=fine>1?.0035:fine?.008:.018,b:V3=[d*cos(a),.0,d*sin(a)],t:V3=[b[0]*1.35,l+.04,b[2]*1.35];o.quad([b[0]-w*sin(a),0,b[2]+w*cos(a)],[b[0]+w*sin(a),0,b[2]-w*cos(a)],[t[0]+w*.3*sin(a),t[1],t[2]],[t[0]-w*.3*sin(a),t[1],t[2]],mul([.070,.115,.045],.7+.6*q()),.7,[0,0,.05,.05],.8,[.3*cos(a),.9,.3*sin(a)])}
  const n=fine>1?18:fine?12:7;for(let i=0;i<n;i++){const a=i*2.4+q(),d=.16*sqrt((i+.5)/n),h=.15+.10*q(),t:V3=[d*1.3*cos(a),h,d*1.3*sin(a)];stalk(o,[d*cos(a),.02,d*sin(a)],t,.0018,[.16,.14,.07],fine);const v=mul(q()<.2?c2:c,.75+.4*q());o.bead(t,fine>1?.0145:fine?.019:.028,v,.3*h,fine>1?2:1,.8);if(fine>1)for(let j=0;j<5;j++){const [e,g]=over(q,j,5,.015,.012,-.2);face(o,[t[0]+e[0],t[1]+e[1],t[2]+e[2]],g,.0085,5,mul(v,1.15),v,.1,1,q()*6)}}}},
 // The round cushions of an autumn show: nothing but flowers, each of many narrow petals.
 mum:{wide:.23,tall:.30,make:(o,q,fine,c,c2)=>{cushion(o,q,fine,.20,.22,[.050,.085,.028],.07,34);const n=fine>1?46:fine?22:11;for(let i=0;i<n;i++){const [p,d]=over(q,i,n,.225,.275,-.02),v=mul(mix(c,c2,q()*q()),.76+.36*q());face(o,p,d,(fine>1?.029:fine?.043:.062)*(.85+.3*q()),10,v,mix(v,c2,.6),.30,fine,q()*6,.6+.42*d[1],.10)}}},
 // Iris: blades like swords, and at their height three petals that hang and three that stand.
 iris:{wide:.19,tall:.68,make:(o,q,fine,c,c2)=>{const m=fine>1?17:fine?11:6;for(let i=0;i<m;i++){const a=i*2.4,d=.10*sqrt((i+.5)/m),l=.46+.18*q(),w=fine>1?.011:fine?.015:.026,e=a+q(),b:V3=[d*cos(a),0,d*sin(a)],k=.10+.12*q(),h:V3=[b[0]+k*.4*cos(a),l*.62,b[2]+k*.4*sin(a)],t:V3=[b[0]+k*1.3*cos(a),l,b[2]+k*1.3*sin(a)],c_=mul([.075,.140,.050],.7+.6*q()),sx=-sin(e)*w,sz=cos(e)*w;o.quad([b[0]-sx,0,b[2]-sz],[b[0]+sx,0,b[2]+sz],[h[0]+sx*.9,h[1],h[2]+sz*.9],[h[0]-sx*.9,h[1],h[2]-sz*.9],c_,.9,[0,0,.18,.18],.8,[cos(a)*.6,.6,sin(a)*.6]);const A=o.at([h[0]-sx*.9,h[1],h[2]-sz*.9],[cos(a)*.6,.6,sin(a)*.6],c_,[0,0],plain,.9,.18,.95),B=o.at([h[0]+sx*.9,h[1],h[2]+sz*.9],[cos(a)*.6,.6,sin(a)*.6],c_,[0,0],plain,.9,.18,.95),K=o.at(t,[0,1,0],mul(c_,1.25),[0,0],plain,1,.4,1);o.tri(A,B,K)}
  const n=fine>1?5:fine?4:3;for(let i=0;i<n;i++){const a=i*2.4+q(),d=.07+.06*q(),h=.52+.16*q(),t:V3=[d*cos(a),h,d*sin(a)];stalk(o,[d*.5*cos(a),0,d*.5*sin(a)],t,.004,[.09,.15,.06],fine);const s=fine>1?.052:fine?.058:.07,w0=q()*6;for(let j=0;j<(fine?6:3);j++){const e=w0+j*(fine?PI/3:2.09),fall=j%2===0||!fine,cx=cos(e),cz=sin(e),v=mul(fall?c:c2,.85+.25*q()),o1:V3=[t[0]+cx*s*.55,t[1]+(fall?.012:s*.62),t[2]+cz*s*.55],o2:V3=[t[0]+cx*s*(fall?1.15:.42),t[1]+(fall?-.045:s*1.25),t[2]+cz*s*(fall?1.15:.42)],px=-cz*s*.42,pz=cx*s*.42;o.quad(t,[o1[0]+px,o1[1],o1[2]+pz],o2,[o1[0]-px,o1[1],o1[2]-pz],v,1,[.4,.42,.44,.42],1,[cx*.4,.8,cz*.4])}}}},
 // Bromeliads: a vase of stiff leaves, its heart red as if painted.
 bromeliad:{wide:.27,tall:.36,make:(o,q,fine,c,c2)=>{const n=fine>1?24:fine?15:9;for(let i=0;i<n;i++){const u=i/n,a=i*2.39996+.2*q(),l=.18+.17*u,up=1.15-.95*u,w=(.022+.012*u)*(fine>1?1:fine?1.25:1.7),t=u<.42?mix(c,c2,q()*.5):mix([.055,.135,.035],[.14,.17,.05],q()),dx=cos(a),dz=sin(a),p=(v:number):V3=>[dx*l*(v*(.5+.5*u)+.35*u*v*v),.03+l*(up*v-.42*v*v*(.4+u)),dz*l*(v*(.5+.5*u)+.35*u*v*v)],N:V3=[-dx*.3,.9,-dz*.3],row=(v:number,k:number,s:number)=>{const e=p(v);return [o.at([e[0]-dz*w*k,e[1],e[2]+dx*w*k],N,mul(t,s),[0,0],plain,.7,.05*v,.6+.45*v),o.at([e[0]+dz*w*k,e[1],e[2]-dx*w*k],N,mul(t,s*.9),[0,0],plain,.7,.05*v,.6+.45*v)] as const};const A=row(0,.7,.55),B=row(.55,1,1),e=p(1),K=o.at(e,N,mul(t,1.2),[0,0],plain,.7,.05,1);o.tri(A[0],A[1],B[1]);o.tri(A[0],B[1],B[0]);o.tri(B[0],B[1],K)}
  if(fine)for(let i=0;i<4;i++){const a=i*1.57,t:V3=[.03*cos(a),.24+.05*q(),.03*sin(a)];o.quad([-.012,.08,0],[.012,.08,0],[t[0]+.02,t[1],t[2]],[t[0]-.02,t[1],t[2]],mul(c,1.2),.6,[0,0,.05,.05],1,[cos(a),.6,sin(a)])}}},
 // Rosemary and lavender: grey spires, a breath of blue at their tips.
 rosemary:{wide:.22,tall:.44,make:(o,q,fine,c,_c2)=>{const n=fine>1?34:fine?18:9;for(let i=0;i<n;i++){const a=i*2.4,d=.17*sqrt((i+.5)/n),h=(.42-.6*d)*(.75+.4*q()),lean=.35*d/.17*.12,b:V3=[d*.6*cos(a),0,d*.6*sin(a)],t:V3=[d*cos(a)+lean*cos(a),h,d*sin(a)+lean*sin(a)],m=fine>1?7:fine?3:1;for(let j=0;j<m;j++){const u=.12+.88*(j+.5)/m,e=j*2.4+i,p:V3=[b[0]+(t[0]-b[0])*u,h*u,b[2]+(t[2]-b[2])*u],l=(fine>1?.050:fine?.085:.16)*(1.1-.4*u),w=l*(fine>1?.16:.22),k=u>.62&&q()<.55?mul(c,.8+.4*q()):mul(grey,.65+.6*q());o.quad([p[0]-w*sin(e),p[1]-l*.3,p[2]+w*cos(e)],[p[0]+w*sin(e),p[1]-l*.3,p[2]-w*cos(e)],[p[0]+w*.6*sin(e)+l*.7*cos(e),p[1]+l*.7,p[2]-w*.6*cos(e)+l*.7*sin(e)],[p[0]-w*.6*sin(e)+l*.7*cos(e),p[1]+l*.7,p[2]+w*.6*cos(e)+l*.7*sin(e)],k,.6,[.1*u,.1*u,.12*u,.12*u],.5+.5*u,[cos(e)*.6,.7,sin(e)*.6])}}}},
 // Tall phlox: heads of flower on leafy stems, for the back of a bed.
 phlox:{wide:.25,tall:.74,make:(o,q,fine,c,c2)=>{const n=fine>1?9:fine?7:5;for(let i=0;i<n;i++){const a=i*2.4+q(),d=.17*sqrt((i+.5)/n),h=.48+.22*q(),t:V3=[d*1.35*cos(a),h,d*1.35*sin(a)];stalk(o,[d*cos(a),0,d*sin(a)],t,.004,[.08,.13,.04],fine);const m=fine>1?9:fine?5:2;for(let j=0;j<m;j++){const u=.12+.75*j/m,e=j*1.57+i,l=fine>1?.10:fine?.13:.22,w=l*.17,p:V3=[d*cos(a)*(1+.35*u),h*u,d*sin(a)*(1+.35*u)];o.quad(p,[p[0]+cos(e)*l*.5-sin(e)*w,p[1]+l*.22,p[2]+sin(e)*l*.5+cos(e)*w],[p[0]+cos(e)*l,p[1]+l*.12,p[2]+sin(e)*l],[p[0]+cos(e)*l*.5+sin(e)*w,p[1]+l*.22,p[2]+sin(e)*l*.5-cos(e)*w],mul(leaf,.8+.6*q()),.9,[.1,.2,.25,.2],.5+.4*u,[cos(e)*.4,.85,sin(e)*.4])}
  const k=fine>1?17:fine?7:3,v=q()<.18?c2:c;for(let j=0;j<k;j++){const [g,b]=over(q,j,k,.062,.075,-.15);face(o,[t[0]+g[0],t[1]+g[1]-.02,t[2]+g[2]],b,fine>1?.0165:fine?.029:.052,5,mul(v,.78+.4*q()),mix(v,[.5,.06,.2],.5),.05,fine>1?1:0,q()*6)}}}}
}
// ── The bed itself ─────────────────────────────────────────────────────────────────────
const bark:C=[.052,.034,.022]
const parts:Record<string,(o:Weave,q:Q,fine:0|1|2)=>void>={
 // Half a metre of mulch, a low heap with chips on it. It lies over the next one by a third.
 soil:(o,q,fine)=>{const n=fine>1?14:8,rows=fine?3:2,at:number[][]=[];for(let j=0;j<=rows;j++){const v=j/rows,r=.42*(1-v),row:number[]=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.2832,w=r*(1+.10*sin(a*3+1));row.push(o.at([w*cos(a),-.10+.20*sin(min(1,v*1.25)*PI/2),w*sin(a)],[cos(a)*.6*(1-v),1,sin(a)*.6*(1-v)],mul(bark,.8+.5*(((i%n)*7+j*3)%5)/4),[0,0],plain,0,0,.8))}if(j)for(let i=0;i<n;i++){const b=at[j-1];o.tri(b[i],row[i],b[i+1]);o.tri(b[i+1],row[i],row[i+1])}at.push(row)}
  for(let i=0,m=fine>1?34:fine?10:0;i<m;i++){const a=q()*6.283,d=.38*sqrt(q()),e=q()*6.283,l=.018+.028*q(),w=.007+.006*q(),y=-.095+.205*sin(min(1,(1-d/.42)*1.25)*PI/2);o.quad([d*cos(a)-l*cos(e)-w*sin(e),y,d*sin(a)-l*sin(e)+w*cos(e)],[d*cos(a)+l*cos(e)-w*sin(e),y+.008,d*sin(a)+l*sin(e)+w*cos(e)],[d*cos(a)+l*cos(e)+w*sin(e),y+.012,d*sin(a)+l*sin(e)-w*cos(e)],[d*cos(a)-l*cos(e)+w*sin(e),y+.004,d*sin(a)-l*sin(e)-w*cos(e)],mul([.105,.066,.040],.6+1.1*q()),0,[0,0,0,0],.95,[0,1,0])}},
 // A field stone set on edge, one of three.
 stone:(o,q,fine)=>{const n=fine>1?9:6,rows=fine>1?5:3,s=[.11+.03*q(),.085+.025*q(),.075+.02*q()],p=[q()*6,q()*6,q()*6],g=.75+.4*q(),at:number[][]=[];for(let j=0;j<=rows;j++){const v=j/rows*PI,row:number[]=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.2832,k=1+.13*sin(a*2+p[0]+v*2)+.10*sin(a*3+p[1])*sin(v*2+p[2]),d:V3=[sin(v)*cos(a),cos(v),sin(v)*sin(a)],b=(e:number)=>Math.sign(e)*abs(e)**.8;row.push(o.at([b(d[0])*s[0]*k,.035+b(d[1])*s[1]*k,b(d[2])*s[2]*k],d,mul([.235,.225,.200],g*(.8+.35*((i*5+j*3)%4)/3)*(.55+.45*(d[1]*.5+.5))),[0,0],plain,0,0,.6+.45*(d[1]*.5+.5)))}if(j)for(let i=0;i<n;i++){const b=at[j-1];o.tri(b[i],b[i+1],row[i]);o.tri(b[i+1],row[i+1],row[i])}at.push(row)}},
 // Half a round of timber, 62 cm, lying with its bark outwards.
 log:(o,q,fine)=>{const L=.31,r=.075+.012*q();o.limb([[-L,.035,0],[0,.04,.004],[L,.035,0]],r,r*.96,[.150,.105,.068],fine>1?10:fine?7:5,0,0,(j,i)=>.72+.5*(((i*7+j*2)%5)/4));for(const e of [-1,1]){const n=fine>1?10:6,m=o.at([e*(L+.001),.035,0],[e,0,0],[.40,.28,.155],[0,0],plain,0,0,.95),w:number[]=[];for(let i=0;i<n;i++){const a=i/n*6.2832;w.push(o.at([e*L,.035+r*cos(a),r*sin(a)],[e,0,0],mul([.33,.225,.125],.8),[0,0],plain,0,0,.95))}for(let i=0;i<n;i++)o.tri(m,w[e>0?i:(i+1)%n],w[e>0?(i+1)%n:i])}},
 // A trough of three boards for the front of a fence, a metre and ten long.
 trough:(o,_q,fine)=>{const L=.55,D=.135,h=.21,c:C=[.265,.175,.100],b=(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,t:C)=>{const p=(i:number,j:number,k:number):V3=>[i?x1:x0,j?y1:y0,k?z1:z0],f=(a:V3,e:V3,g:V3,k:V3,n:V3,s:number)=>o.quad(a,e,g,k,mul(t,s),0,[0,0,0,0],.95,n);f(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),[0,0,1],1);f(p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0),[0,0,-1],.8);f(p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1),[1,0,0],.9);f(p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),[-1,0,0],.9);f(p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),[0,1,0],1.15)}
  for(const s of [-1,1])for(let i=0;i<(fine?2:1);i++){const y=fine?.01+i*h/2:0,e=fine?h/2-.008:h;b(-L,L,y,y+e,s*D-.014,s*D+.014,mul(c,.9+.18*i))}for(const s of [-1,1])b(s*L-.016,s*L+.016,0,h+.015,-D-.02,D+.02,mul(c,1.12));b(-L,L,.05,h-.03,-D,D,bark)}
}
// ── What each land plants ──────────────────────────────────────────────────────────────
type Dye=readonly [C,C]
type Sort=readonly [kind:string,from:number,to:number,...dyes:Dye[]]
type Plan={edge:'stone'|'log'|'none',low:readonly Sort[],mid:readonly Sort[],tall:readonly Sort[],trough:readonly Sort[]}
const white:C=[.76,.745,.69],cream:C=[.70,.62,.40],pink:C=[.66,.17,.33],rose:C=[.56,.045,.17],red:C=[.50,.020,.022],violet:C=[.17,.045,.36],lilac:C=[.44,.27,.58],yellow:C=[.72,.46,.03],orange:C=[.70,.19,.015],rust:C=[.42,.085,.020],wine:C=[.22,.014,.045],magenta:C=[.46,.030,.29],blue:C=[.10,.13,.46],own:C=[1,1,1]
export const planting:Record<string,Plan>={
 bluegrass:{edge:'stone',low:[['petunia',.85,1.1,[red,rose],[white,cream],[violet,lilac],[rose,pink]]],mid:[['petunia',1.1,1.45,[violet,lilac],[white,cream],[red,rose]],['geranium',.95,1.2,[red,rose]]],tall:[['phlox',.75,.95,[white,pink],[pink,white],[magenta,pink]],['daisy',1,1.25,[white,cream]]],trough:[['petunia',.85,1.05,[white,cream],[red,rose],[violet,lilac]]]},
 heather:{edge:'stone',low:[['heath',.40,.55,[own,own]],['daisy',.55,.68,[white,cream]],['heath',.38,.5,[own,own]]],mid:[['daisy',.8,1.05,[white,cream]],['heath',.55,.75,[own,own]]],tall:[['heath',.9,1.2,[own,own]],['daisy',1.05,1.3,[white,cream]]],trough:[['heath',.36,.45,[own,own]],['daisy',.5,.6,[white,cream]]]},
 blossom:{edge:'stone',low:[['petunia',.75,.95,[pink,white],[white,pink]],['impatiens',.9,1.1,[rose,pink]]],mid:[['azalea',.40,.55,[own,own]],['iris',.85,1.0,[violet,lilac],[blue,lilac],[white,lilac]]],tall:[['iris',1.0,1.2,[violet,lilac],[blue,violet],[white,lilac]],['azalea',.6,.75,[own,own]]],trough:[['impatiens',.85,1.0,[pink,white],[white,pink]]]},
 lavender:{edge:'stone',low:[['geranium',.70,.85,[red,rose],[white,cream],[pink,white]]],mid:[['rosemary',.85,1.15,[lilac,violet]],['geranium',.95,1.2,[red,rose],[pink,white]]],tall:[['rosemary',1.2,1.6,[lilac,violet]],['oleander',.45,.55,[own,own]]],trough:[['geranium',.70,.8,[red,rose],[pink,white]]]},
 shore:{edge:'log',low:[['thrift',.95,1.2,[pink,rose],[pink,white],[white,pink]]],mid:[['thrift',1.3,1.6,[pink,rose],[rose,pink]],['daisy',.8,1.0,[white,cream]],['limonium',.55,.75,[own,own]]],tall:[['marram',.55,.75,[own,own]],['daisy',1.1,1.35,[white,cream]],['limonium',.8,1.0,[own,own]]],trough:[['thrift',.85,1.0,[pink,rose],[white,pink]]]},
 alps:{edge:'log',low:[['geranium',.70,.85,[red,rose],[pink,white],[white,cream]],['petunia',.8,1.0,[violet,lilac],[white,cream]]],mid:[['daisy',.8,1.0,[white,cream]],['geranium',.95,1.15,[red,rose]]],tall:[['lupin',.7,.9,[own,own]],['daisy',1.1,1.3,[yellow,cream]]],trough:[['geranium',.70,.8,[red,rose],[white,cream]]]},
 autumn:{edge:'log',low:[['mum',.72,.92,[yellow,orange],[rust,orange],[wine,rust],[orange,yellow]]],mid:[['mum',1.0,1.3,[rust,yellow],[yellow,cream],[wine,rust]],['daisy',.9,1.1,[lilac,violet],[violet,lilac]]],tall:[['daisy',1.2,1.5,[violet,lilac],[lilac,violet],[magenta,lilac]],['seedgrass',.45,.6,[own,own]]],trough:[['mum',.72,.85,[orange,yellow],[wine,rust],[yellow,cream]]]},
 jungle:{edge:'log',low:[['impatiens',.9,1.15,[pink,white],[orange,red],[white,pink],[magenta,pink]]],mid:[['bromeliad',.8,1.15,[red,orange],[magenta,rose],[orange,yellow]],['impatiens',1.2,1.5,[magenta,pink],[orange,red]]],tall:[['bromeliad',1.4,1.75,[red,orange],[magenta,rose]],['lady',.5,.65,[own,own]]],trough:[['impatiens',.85,1.0,[pink,white],[orange,red]]]}
}
export type Bed={kind:string,no:number,dye?:Dye,x:number,v:number,y:number,yaw:number,s:number,tall:number,tone:number,g:Gate,z:number,at:number,inside:boolean,lie?:number}
const made=new WeakMap<Relief,Bed[]>()
// The first three questions of a course and the start box are where most of the public stands.
export const early=(c:Course)=>c.g.filter(g=>g.num&&g.num<=3)
// How high anything may stand between the flags.
export const third=(g:Gate)=>g.h/3
export function bedsOf(r:Relief):readonly Bed[]{
 const had=made.get(r);if(had)return had
 const {c}=r,o=planting[c.land??''],out:Bed[]=[];if(!o)return out
 made.set(r,out)
 for(const g of c.g){
  if(!g.num||g.k<3||g.k>5||g===c.g.at(-1)||fordsOf(c).includes(g.num))continue
  const q=rand(g.num*4801+(g.part||0)*977+g.alt*131+c.land!.length*53),first=g.num<=3,turn=Math.atan2(-g.d[0],g.d[1]),cs=cos(turn),sn=sin(turn),great=greatOf(c,g),half=g.w/2,edge=max(half+.12,breadth(c,g)),drop=c.steps?.some(e=>hypot(e.p[0]-g.p[0],e.p[1]-g.p[1])<7)
  const world=(x:number,z:number):[number,number]=>[g.p[0]+x*cs+z*sn,g.p[1]+x*sn-z*cs],own=q()*90
  // Beside a flag that another way passes there is no bed, and none where the ground is cut or wet.
  const may=(X:number,v:number,room:number,inside:boolean)=>dry(r,X,v,.3)&&!c.g.some(p=>p!==g&&p.k&&abs((X-p.p[0])*p.d[1]-(v-p.p[1])*p.d[0])<p.w/2+room+.1&&abs((X-p.p[0])*p.d[0]+(v-p.p[1])*p.d[1])<8)&&(inside||r.near(X,v)>half-.05)
  const put=(kind:string,x:number,z:number,s:number,more:Partial<Bed>={},room=.2)=>{const [X,v]=world(x,z),inside=abs(x)<half;if(!may(X,v,room,inside))return false;out.push({kind,no:floor(q()*(plants[kind]?3:kinds[kind]?2:3)),x:X,v,y:r.height(X,v),yaw:q()*6.283,s,tall:(plants[kind]?.tall??kinds[kind]?.tall??.1)*s,tone:.86+.24*q(),g,z,at:x,inside,...more});return true}
  const sort=(list:readonly Sort[],x:number,z:number)=>{const n=noise(x*1.15+own,z*1.3+own*.7),k=list[floor(noise(x*.55+own*1.3,z*.8+3)*7.9)%list.length],[kind,a,b,...dyes]=k;return {kind,s:a+(b-a)*q(),dye:plants[kind]?dyes[floor(n*9.7)%dyes.length]:undefined}}
  // The heap: from beside the flag outwards, deepest at the flag, its front in a bow.
  const wide=(first?2.35:1.75)*(g.w<3?.72:1),front=first?1.15:.95
  for(const side of [-1,1]){
   if(great&&side<0)continue
   if(!first&&q()<(g.alt?.45:.12))continue
   const a0=edge-.30,rim=(x:number)=>{const u=(x-a0)/wide;return u<0||u>1?-1:front*(1-u**2.6)*(.92+.12*sin(x*3+own))+.10},back=-.35-(g.l>.9?.45:0)
   for(let x=.12;x<wide;x+=.42)for(let z=back+.2;z<rim(a0+x)-.18;z+=.40)put('soil',side*(a0+x+.08*(q()-.5)),z+.08*(q()-.5),.95+.25*q())
   // Its edge.
   if(o.edge!=='none'){const line:[number,number][]=[];for(let u=0;u<=1.0001;u+=.02)line.push([a0+wide*u,rim(a0+wide*u)]);line.push([a0+wide+.02,back]);let run=9;const step=o.edge==='log'?.64:.215;for(let i=1;i<line.length;i++){const [x0,z0]=line[i-1],[x1,z1]=line[i],l=hypot(x1-x0,z1-z0);for(let t=0;t<l;t+=.02){run+=.02;if(run<step)continue;run=0;const e=t/l,x=x0+(x1-x0)*e,z=z0+(z1-z0)*e;put(o.edge,side*x,z,.9+.25*q(),{yaw:turn+Math.atan2(z1-z0,side*(x1-x0))*-1+.10*(q()-.5)},.1)}}}
   for(let x=.02,odd=0;x<wide-.10;x+=.215,odd++)for(let z=back+.06+(odd%2)*.11;z<rim(a0+x)-.16;z+=.225){
    const X=a0+x+.07*(q()-.5),Z=z+.07*(q()-.5),depth=(rim(X)-Z)/(front-back),inside=X<half,plate=side>0&&Z>-.32&&abs(X-half-.64)<.52
    const at=sort(inside||plate?o.low:depth<.30?o.low:depth<.64||X>half+1.35?o.mid:o.tall,side*X,Z);let s=at.s;const tall=plants[at.kind]?.tall??kinds[at.kind].tall
    if(inside)s=min(s,(third(g)-.10)/tall);if(plate)s=min(s,.26/tall);if(s*tall<.10)continue
    put(at.kind,side*X,Z,s,{dye:at.dye})}
  }
  // Along the front, between the flags: a low band, or troughs with a gap in the middle. Only where nobody has cut a step before it.
  if(great||drop||g.corner||g.alt||(!first&&(g.num*7+(g.part||0))%5>2))continue
  const most=third(g),style=(g.num+c.land!.length)%2
  if(style){for(let x=-half+.42;x<half-.36;x+=.42)put('soil',x,.40,.62+.10*q(),{},0);const step=o.edge==='log'?.64:.215;if(o.edge!=='none')for(let x=-half+step/2+.1;x<half-.08;x+=step)put(o.edge,x,.66+.03*(q()-.5),.72+.12*q(),{yaw:turn+.12*(q()-.5)},0)
   for(let x=-half+.18,odd=0;x<half-.12;x+=.19,odd++){const z=odd%2?.30:.50,at=sort(o.low,x,z),tall=plants[at.kind]?.tall??kinds[at.kind].tall,s=min(at.s*.95,(most-.05)/tall);if(s*tall>.10)put(at.kind,x,z,s,{dye:at.dye},0)}}
  else{const n=max(2,floor((g.w-.7)/1.28)),gap=(g.w-n*1.12)/(n+1);for(let i=0;i<n;i++){const x=-half+gap*(i+1)+1.12*(i+.5),z=.36;if(!put('trough',x,z,1,{yaw:turn,tall:.225,no:0},0))continue
    for(let j=0;j<5;j++){const at=sort(o.trough,x+j*.05,z),tall=plants[at.kind]?.tall??kinds[at.kind].tall,s=min(at.s,(most-.15)/tall);if(s*tall<.09)continue;put(at.kind,x-.43+.215*j,z+.03*(q()-.5),s,{dye:at.dye,lie:.15,tall:s*tall+.15},0)}}}
 }
 return out
}
export function raiseBeds(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){
 const list=bedsOf(r);if(!list.length)return
 const mat=skin(r,clock,true),pieces=new Pieces('Deep beds',mat),ids=new Map<string,number>(),e=new T.Euler(),turn=new T.Quaternion()
 const geo=(b:Bed,fine:0|1|2)=>{if(!plants[b.kind]&&!parts[b.kind])return shape(b.kind,r.c.land!+'-feet',fine,b.no);const o=new Weave(),q=rand(b.no*77+b.kind.length*991+5);if(parts[b.kind])parts[b.kind](o,q,fine);else plants[b.kind].make(o,q,fine,b.dye![0],b.dye![1]);return o.geometry()}
 for(const b of list){
  const key=b.kind+b.no+(b.dye?b.dye.flat().join():'');let id=ids.get(key)
  if(id===undefined){const small=!!parts[b.kind],form=(fine:0|1|2,to:number):Form=>({g:geo(b,fine),to});ids.set(key,id=pieces.shape(low?[form(1,small?6:5),form(0,small?46:60)]:small?[form(2,9),form(1,60)]:[form(2,8),form(1,24),form(0,120)]))}
  turn.setFromEuler(e.set(0,b.yaw,0));const up=b.lie??(parts[b.kind]?b.kind==='soil'?0:.02:.055)
  pieces.put(id,new T.Matrix4().compose(new T.Vector3(b.x,b.y+up,-b.v),turn,new T.Vector3(b.s,b.s,b.s)),new T.Color(b.tone,b.tone,b.tone*.98))
 }
 const o=pieces.raise(root,low);if(o)dissolve(o,mat)
}
