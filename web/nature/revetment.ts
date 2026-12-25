// Norfolk, where the way runs along the wet sand: what is left of a sea defence. Two winters of storms took the boards
// and most of the piles; the rest stands in the wash, black with weed at the foot, silver on top, leaning as the sea has
// left it, and runs ahead of him to where it is lost. Between the piles one looks out at the birds.
import * as T from 'three'
import {rand} from '../mesh'
import {houseMaterial,Kit,L,type C,type P} from '../wild-houses'
import {noise,type Relief} from '../wild-relief'
import {clearOf,hides,sightsOf} from './rooms'
import {wayOf} from './progress'

// Metres along the course, how far to the side, how tall the tallest pile is.
export const defences:Record<string,readonly (readonly [from:number,to:number,off:number,tall:number])[]>={shore:[[706,787,-6.9,2.15],[859,927,-7.4,1.9]]}
export function revetment(root:T.Object3D,r:Relief,low:boolean){
 const list=defences[r.c.land??''];if(!list)return
 const way=wayOf(r),clear=clearOf(r),sights=sightsOf(r.c),p:[number,number,number]=[0,0,0]
 for(const [no,[from,to,off,tall]] of list.entries()){
  const k=new Kit(),q=rand(5300+no),piles:{x:number,v:number,y:number,h:number,lean:number,out:number,m:number}[]=[]
  for(let m=from;m<to;m+=1.05+.5*q()){
   // The sea took them in runs: a gap, a close rank, three stumps.
   const left=noise(m*.061+no*9,4),worn=noise(m*.23,7);if(left<.33||q()<.08)continue
   way.point(m,off+.45*(q()-.5)+1.6*(noise(m*.02,no+3)-.5),p);const [x,v]=p;if(clear(x,v)<5.2||sights.some(s=>hides(s,x,v,.3)))continue
   piles.push({x,v,y:r.height(x,v),h:tall*(.34+.66*Math.min(1,(left-.33)/.22))*(.62+.5*worn),lean:.20*(q()-.5),out:.16*(q()-.6),m})
  }
  const weed:C=[.030,.036,.018],wet:C=[.052,.044,.034],grey:C=[.235,.215,.180]
  for(const o of piles){
   const w=.25+.07*q(),dx=o.lean,dz=o.out,at=(h:number):P=>[o.x+dx*h,o.y+h,-o.v+dz*h],f=.8+.4*q(),t=(c:C):C=>[c[0]*f,c[1]*f,c[2]*f]
   // Three lengths of one trunk: weed, wet wood, wood that the wind has bleached; the head is split and rounded by the surf.
   const a=Math.min(.42,o.h*.45),b=Math.min(1.0,o.h*.72);k.beam(at(-.6),at(a),w*1.10,L.boards,t(weed),w*1.10);k.beam(at(a-.02),at(b),w*1.02,L.boards,t(wet),w*1.0);k.beam(at(b-.02),at(o.h),w*.96,L.boards,t(grey),w*.94)
   if(low)continue
   k.beam(at(o.h-.01),at(o.h+.05),w*.74,L.plain,t([.20,.18,.15]),w*.7);k.box(o.x+dx*b,o.y+b-.18,-o.v+dz*b,w*1.16,.05,w*1.16,L.plain,[.11,.050,.028])
  }
  // Long timbers still hold some of them together, bolted on the side of the sea; one has come down at its end.
  for(let i=0;i+2<piles.length;i++){const a=piles[i],b=piles[i+2];if(b.m-a.m>3.9||noise(a.m*.09,21+no)<.44)continue
   way.point(a.m,off,p);const sx=Math.sin(p[2])*.20,sz=Math.cos(p[2])*.20,end=noise(a.m*.31,5)<.30?.16:1
   for(const up of [.52,1.15]){if(Math.min(a.h,b.h)<up+.08)continue;const f=.75+.5*q(),c:C=up<.8?[.062*f,.058*f,.038*f]:[.165*f,.148*f,.118*f];k.beam([a.x-sx,a.y+up,-a.v-sz],[b.x-sx,b.y+up*end,-b.v-sz],.10,L.boards,c,.24)}}
  if(!k.p.length)continue
  const g=k.geometry();g.computeBoundingSphere();const o=new T.Mesh(g,houseMaterial(0));o.name='Sea defence '+no;o.castShadow=!low;o.receiveShadow=true;o.userData.far=low?170:320;root.add(o)
 }
}
