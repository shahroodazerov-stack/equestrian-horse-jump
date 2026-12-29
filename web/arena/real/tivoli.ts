// The football ground next door to the Hauptstadion. From the lawn it stands in the gap between two stands and through the glass of their
// ends: an octagon of yellow sheet on black trusses over a house of grey concrete. Drawn from two aerial pictures and the view from the street.
import type {P3} from '../body'
import {P} from '../parts'
import {paint} from '../surfaces'
import type {Stage} from './stage'
import {works} from './works'
const {sin,cos,PI,hypot,round}=Math
export function tivoli(s:Stage,at:readonly [number,number],turn:number){
 const {k,end}=works(s,233),{b,low}=k,co=cos(turn),si=sin(turn),W=(u:number,y:number,v:number):P3=>[at[0]+u*co+v*si,y,at[1]-u*si+v*co]
 const eight=(a:number,c:number,q:number)=>[[-a+q,-c],[a-q,-c],[a,-c+q],[a,c-q],[a-q,c],[-a+q,c],[-a,c-q],[-a,-c+q]] as const
 const O=eight(86,67,21),I=eight(58,39,9),F=eight(79,60,18),yellow=paint('sheet',0xe0ac0c),lower=paint('sheet',0xc4940f),band=paint('steel',0xe3b413),black=paint('steel',0x1c1e20),grey=paint('concrete',0xb3b2ac),dark=paint('concrete',0x3d3f40),pane=paint('glass',0x50616b),ring=paint('steel',0xb9bfc1)
 const y0=18.2,y1=23.6
 for(let e=0;e<8;e++){
  const A=O[e],B=O[(e+1)%8],C=I[(e+1)%8],D=I[e],L=hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(2,round(L/(low?13:6.6))),nx=(B[1]-A[1])/L,nz=-(B[0]-A[0])/L,way:P3=[(B[0]-A[0])/L,0,(B[1]-A[1])/L]
  const out=(t:number,y:number)=>W(A[0]+(B[0]-A[0])*t,y,A[1]+(B[1]-A[1])*t),inn=(t:number,y:number)=>W(D[0]+(C[0]-D[0])*t,y,D[1]+(C[1]-D[1])*t),mix=(t:number,q:number,up=0):P3=>{const a=out(t,y0),c=inn(t,y1);return [a[0]+(c[0]-a[0])*q,a[1]+(c[1]-a[1])*q+up,a[2]+(c[2]-a[2])*q]}
  for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n
   // Two courses of sheet with a gutter between them, the lower one weathered.
   b.quad(yellow,mix(t,0),mix(u,0),mix(u,.52),mix(t,.52),way);b.quad(yellow,mix(t,.53,.12),mix(u,.53,.12),mix(u,.94),mix(t,.94),way);b.quad(lower,mix(u,0,-.25),mix(t,0,-.25),mix(t,1,-.25),mix(u,1,-.25),way)
   b.quad(ring,mix(t,.94,.05),mix(u,.94,.05),mix(u,1,.05),mix(t,1,.05),way);b.quad(ring,mix(u,1,.05),mix(t,1,.05),mix(t,1,-1.1),mix(u,1,-1.1),way)}
  for(let i=0;i<=n;i++){const t=i/n
   // The trusses stand on top of the sheet: a chord from the eaves to a mast head, a tie down to the inner edge and three posts.
   const top=mix(t,.55,4.2);b.bar(black,mix(t,-.02,.1),top,.26,.34,false);b.bar(black,top,mix(t,1,.3),.22,.26,false);if(!low)for(const [q,h] of [[.28,2.1],[.55,4.1],[.78,2.2]] as const)b.bar(black,mix(t,q,.05),mix(t,q,h),.16,.16,false)
   if(!low&&i<n){b.bar(black,mix(t,.28,.2),mix((i+1)/n,.55,4.1),.10,.10,false);b.bar(black,mix(t,.55,4.1),mix((i+1)/n,.55,4.1),.16,.2,false)}}
  // The house under it: an open ground floor with columns, a strip of windows between two yellow bands, dark louvres, a parapet of concrete.
  const G=F[e],H=F[(e+1)%8],l=hypot(H[0]-G[0],H[1]-G[1]),m=Math.max(2,round(l/(low?14:7))),at_=(t:number,y:number,o=0)=>W(G[0]+(H[0]-G[0])*t+nx*o,y,G[1]+(H[1]-G[1])*t+nz*o)
  for(const [h0,h1,c,o] of [[0,3.9,dark,-1.6],[3.9,4.9,band,.1],[4.9,7.7,pane,0],[7.7,8.8,band,.1],[8.8,14.4,dark,-1.2],[14.4,16.6,grey,.2]] as const)b.quad(c,at_(1,h0,o),at_(0,h0,o),at_(0,h1,o),at_(1,h1,o),way)
  for(let i=0;i<=m;i++){const t=i/m;b.bar(grey,at_(t,0,-.2),at_(t,14.5,-.2),.55,.7);b.bar(grey,at_(t,9.2,-.9),at_(t,y0-.4,3.6),.4,.6,false);if(!low&&i<m)for(let j=1;j<5;j++)b.bar(ring,at_(t+j/5/m,4.9,.05),at_(t+j/5/m,7.7,.05),.08,.08)}
 }
 void P;void PI;end('Football ground next door')
}
