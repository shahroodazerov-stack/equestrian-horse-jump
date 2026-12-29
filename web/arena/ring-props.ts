// What stands in a ring between its fences: hedges and trees, carts, boats and
// walls, spare fences and the course designer's things. Each piece is drawn
// about its own middle in metres, +z is its face. ring-sets.ts says which of
// them a place has, ring-dress.ts puts them where no horse is asked to go.
import * as T from 'three'
import {arc,Craft,gilt,iron,lamp,M,painted,pantiles,spiral,type Mat,type P2,type P3} from './fences-craft'
import {baluster,boards,course,prism} from './fences-parts'
import {spareFence,spareWings,stripes} from './fences'
import {agave,ball,blade,bush,caisse,chest,clipped,cone,earth,lilies,palm,pot,shoots,tree,trunk,tufts,vessel,type G,type Size} from './planters'
import {Leaves,type Sprig} from './planters-leaves'
import {canes,cypress,grow,limb,pad,spruce,stonePine,type Kind} from './planters-trees'
const {PI,sin,cos,min,max,round,sqrt,abs}=Math
export type Prop=(g:G)=>void
const C=(h:number)=>new T.Color(h),oak=(c=0xa9794a)=>M('oak',c,{rough:.7,wear:.4}),wood=(c:number)=>M('wood',c,{rough:.8,wear:.55}),stone=(c=0xb3ab9a)=>M('stone',c,{wear:.5,rough:.9}),leafy=M('hedge',0x43602a,{rough:.7,wear:0}),deep=M('hedge',0x1d3014,{rough:1,wear:0}),bark=M('bark',0x7d6248,{wear:.1}),water=M('glaze',0x14343c,{rough:.03,wear:0}),black=iron(0x1d2124)
// What a piece is to the ring: a tree or a low planted thing stands in it, `out` stands behind the
// boards (whatever a horse cannot jump and a gardener did not plant). All the rest may be inside.
export type Kin='tree'|'low'|'out'
export const kin=new WeakMap<Prop,Kin>()
// Trees that somebody has cut into a shape: where there is a loose one it goes first.
export const potted=new WeakSet<Prop>()
export const is=<P extends Prop>(k:Kin,p:P)=>{kin.set(p,k);return p}
const piece=(p:Prop)=>p,woody=(p:Prop)=>is('tree',p),shorn=(p:Prop)=>{potted.add(p);return woody(p)},flat=(p:Prop)=>is('low',p),yard=(p:Prop)=>is('out',p)
// A piece inside another one: its leaves turn with it.
export const put=(g:G,p:Prop,x:number,z:number,ry=0,s=1,y=0)=>{
 const l=new Leaves(g.l.low,17+g.l.pos.length%97,g.l.fine);g.k.in(x,y,z,()=>p({...g,l}),{ry,s})
 g.l.take(l,new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s,s,s)).setPosition(x,y,z))
}
// A gardener fills no two boxes alike: of each planted thing there are three, and the ring takes
// them in turn.
export const others=new WeakMap<Prop,Prop[]>()
export const planted=(size:Size):Prop=>{const p=[0,1,3].map(n=>piece(g=>vessel(g.site,size,g.k,g.l,g.site+n)));others.set(p[0],p);return p[0]}

// ---- green ----
// Cut mass with its last growth on it, for what is seen from across the ring.
const mass=(g:G,x:number,y:number,z:number,w:number,h:number,d:number,ry=0,leaf:Sprig='box',tint?:T.Color)=>{
 const {k,l}=g;if(leaf==='box'){
  clipped(g,x,y,z,w,h,d,ry,undefined,'box',.85)
  // Along the upper edges the last growth stands out from the cut.
  const c=cos(ry),s=sin(ry);shoots(g,round(w*9),(a,b)=>{const f=b<.5?1:-1,u=(a-.5)*w,q=f*d*.46;return {p:[x+u*c+q*s,y+h-.02,z-u*s+q*c],n:[f*s*.5,.8,f*c*.5]}});return
 }
 k.in(x,y,z,()=>k.box(leafy,0,h/2,0,w,h,d,{b:min(.04,d*.2)}),{ry});const c=cos(ry),s=sin(ry),P=(a:number,b:number,q:number):P3=>[x+a*c+q*s,y+b,z-a*s+q*c],A=w*d,B=w*h*2,E=d*h*2,S=A+B+E
 l.skin(leaf,round(64*S),.15,(a,b)=>{const t=a*S;if(t<A)return {p:P((t/A-.5)*w,h,(b-.5)*d),n:[0,1,0]};if(t<A+B){const u=(t-A)/B*2,f=u<1?1:-1;return {p:P((u%1-.5)*w,b*h,f*d/2),n:[f*s,0,f*c]}}const u=(t-A-B)/E*2,f=u<1?1:-1;return {p:P(f*w/2,b*h,(u%1-.5)*d),n:[f*c,0,-f*s]}},{tint})
}
type Top='balls'|'cones'|'steps'|'piers'|'plain'
// A length of clipped hedge. Its ends carry what the gardener likes.
export const hedge=(w:number,h:number,top:Top='plain',leaf:Sprig='box',tint?:number|T.Color)=>piece(g=>{
 const c=typeof tint==='number'?C(tint):tint;if(top==='steps'){for(let i=0;i<3;i++)mass(g,(i-1)*w/3,0,0,w/3,h*[1,.72,.46][i],.55,0,leaf,c);return}
 mass(g,0,0,0,w,h,.55,0,leaf,c)
 if(top==='piers')for(const s of [-1,1])mass(g,s*(w/2-.1),0,0,.62,h+.38,.72,0,leaf,c)
 if(top==='balls')for(const s of [-1,1])ball(g,s*(w/2-.28),h+.20,0,.30)
 if(top==='cones')for(const s of [-1,1])cone(g,s*(w/2-.28),h-.02,0,.27,.72)
})
export const hedgeCorner=(a:number,h:number,leaf:Sprig='box')=>piece(g=>{mass(g,-.2,0,-a/2+.3,a,h,.55,0,leaf);mass(g,-a/2+.07,0,.2,a*.72,h,.55,PI/2,leaf);ball(g,-a/2+.07,h+.2,-a/2+.3,.34)})
export const hedgeArc=(R:number,turn:number,h:number,leaf:Sprig='box',tint?:number)=>piece(g=>{const n=max(4,round(R*turn/.8));for(let i=0;i<n;i++){const a=-turn/2+turn*(i+.5)/n;mass(g,R*sin(a),0,-R*cos(a)+R*.35,R*turn/n+.12,h,.5,-a,leaf,tint===undefined?undefined:C(tint))}})
// What a small tree stands in. The white box with a ball on each corner belongs to the
// orangeries of Versailles and, in green, to the hall in Paris; every other place has its
// own way of keeping a tree alive in a ring.
const square=(g:G,m:Mat,w:number,h:number,t:number,rim=0)=>{const {k}=g;chest(k,m,0,.03,0,w,h-.03,w,t);if(rim)for(const s of [-1,1]){k.box(m,0,h,s*(w-t)/2,w+rim*2,rim*1.3,t+rim*2,{b:.006});k.box(m,s*(w-t)/2,h,0,t+rim*2,rim*1.3,w-2*t-rim,{b:.006})}k.box(M('soil',undefined,{wear:0}),0,h-.05,0,w-t,.03,w-t,{b:0});return h-.04}
export const tub=(g:G):number=>{
 const {k,paint,site}=g
 switch(site){
  case 11:caisse(g,0,0,1.15,painted(paint[1]));return .52
  case 5:caisse(g,0,0,1.15,painted(0x1c3026,{rough:.42,wear:.05}));return .52
  // Aachen: zinc tubs from the town nursery. Rotterdam: a galvanised ring from the docks.
  case 1:return stand(g,'tank')
  case 17:{const m=M('zinc',0x9aa6ab,{rough:.42,metal:.7,wear:.55});k.turn(m,Array.from({length:13},(_,i)=>[.45+(i%2?.014:0),.02+i*.036] as P2),0,0,0,{n:20});k.turn(m,[[.47,.44],[.48,.47],[.44,.47],[.43,.40]],0,0,0,{n:20});earth(g,0,.42,0,.43);return .42}
  // Dublin: the trough a horse drank from. Wellington: sawn coral rock.
  case 3:return square(g,M('granite',0xa7a59c,{wear:.6,rough:.9}),.74,.46,.09)
  case 19:return square(g,M('coral',0xe9ddc2,{wear:.45,rough:.9}),.76,.50,.10)
  // London: lead. New York: oiled steel that has gone brown.
  case 9:{const m=M('zinc',0x6f777c,{rough:.62,metal:.45,wear:.35}),y=square(g,m,.70,.50,.04,.018);for(let i=0;i<4;i++)k.in(0,.28,0,()=>k.bar(m,[[0,-.11],[.15,0],[0,.11],[-.15,0]],.353,.018,.014,true),{ry:i*PI/2});return y}
  case 21:return square(g,M('rust',0x7a4a30,{rough:.85,wear:.4}),.72,.50,.02,.012)
  case 10:return stand(g,'cask')
  case 12:case 29:return stand(g,'clay')
  // La Baule and Stockholm: willow, with the two ears it is carried by.
  case 13:case 15:{const m=M('wicker',site===13?0xc9a878:0x8f6a45,{rough:.85,wear:.3});k.turn(m,[[.34,0],[.38,.03],[.45,.26],[.47,.44],[.50,.46],[.47,.485],[.43,.46],[.42,.40]],0,0,0,{n:20});for(const s of [-1,1])k.in(s*.47,.44,0,()=>k.bar(m,arc(0,0,.10,.10,0,PI,9),0,.028,.03),{ry:PI/2});earth(g,0,.40,0,.42);return .40}
  // Hamburg: four courses of the brick the town is built of.
  case 14:{const b=M('brick',0x9b4a38,{wear:.4});for(let j=0;j<6;j++)k.in(0,.035+j*.072,0,()=>chest(k,b,0,-.033,0,.74,.066,.74,.11),{ry:(j%2?.004:-.004)});k.box(M('soil',undefined,{wear:0}),0,.40,0,.56,.03,.56,{b:0});return .41}
  // Miami: a cast ring in the pink of the beach houses.
  case 20:{k.turn(M('plaster',0xf0a9a0,{rough:.7,wear:.3}),[[.30,0],[.34,.02],[.44,.42],[.46,.46],[.44,.49],[.38,.49],[.37,.42]],0,0,0,{n:22});earth(g,0,.44,0,.37);return .44}
 }
 return stand(g,'clay')
}
// Cut with string and patience: cone, spiral, balls on one stem, or a column.
export const topiary=(kind:'cone'|'spiral'|'balls'|'column',h:number,foot:'box'|'pot'|'plinth'|'ground'='box',m?:Mat)=>shorn(g=>{
 const {k,l}=g,y=foot==='ground'?0:foot==='plinth'?.42:foot==='box'?tub(g)-.02:.44
 if(foot==='pot'){pot(k,m??M('clay',0xbd6b41,{wear:.45,rough:.8}),0,0,.32,.46);earth(g,0,.42,0,.28)}
 if(foot==='plinth'){const s=m??stone(0xe0d3b6);k.box(s,0,.05,0,.72,.10,.72,{b:.012});k.box(s,0,.23,0,.58,.30,.58,{b:.01});k.box(s,0,.40,0,.68,.05,.68,{b:.012})}
 const H=h
 if(kind==='cone'){cone(g,0,y,0,H*.24,H);return}
 if(kind==='column'){k.turn(leafy,[[.26,0],[.30,.1],[.27,H*.6],[.12,H*.93],[0,H]],0,y,0,{n:12});l.skin('cypress',round(90*H),.24,(a,b)=>{const t=b,q=.30*(1-t**4*.85),v=a*2*PI;return {p:[q*cos(v),y+.02+t*H*.97,q*sin(v)],n:[cos(v),.15,sin(v)]}});return}
 if(kind==='balls'){k.rod(bark,[0,y,0],[0,y+H*.96,0],.035,.02,7);let v=y;for(const q of [.36,.27,.19]){const r=q*H/1.7;ball(g,0,v+r*1.05,0,r);v+=r*2.35}return}
 // A screw of box: one groove cut round a cone, deep enough to see the stem.
 const turns=3.2,R=H*.23,out=(a:number,t:number)=>{const f=t*turns-a/(2*PI),q=f-Math.floor(f);return R*(1-t)**.85*(.24+.76*sin(PI*min(1,max(0,q*1.12-.06)))**.55)+.012},at=(a:number,t:number):P3=>[out(a,t)*cos(a),y+.05+t*(H-.05),out(a,t)*sin(a)]
 k.rod(bark,[0,y-.02,0],[0,y+.2,0],.04,.035,7);k.skin(leafy,34,46,(u,v)=>at(-u*2*PI,v*.985),{t:.001,back:false,scale:[.8,2]})
 const on=(a:number,b:number)=>{const t=1-(1-b*.97)**.6,q=.30+.42*a,k_=Math.floor(b*977)%4,w=2*PI*(t*turns-q+k_);return {p:at(w,t),n:[cos(w)*.92,.36,sin(w)*.92] as P3}}
 l.skin('boxT',round(150*H*H*.36),.13,on,{tint:new T.Color(1.12,1.12,1.02)});shoots(g,round(9*H),on)
})
type Pot='box'|'clay'|'jar'|'tank'|'cube'|'brass'|'cask'|'ground'
const stand=(g:G,p:Pot):number=>{
 const {k}=g
 if(p==='box'||p==='cube'&&g.site!==6)return tub(g)
 if(p==='clay'){pot(k,M('clay',0xbd6b41,{wear:.45,rough:.8}),0,0,.42,.56,0,.13);earth(g,0,.52,0,.38)}
 else if(p==='jar'){k.turn(M('plaster',0xf7f2e6,{rough:.75,wear:.45}),[[.22,0],[.25,.03],[.40,.26],[.44,.44],[.36,.60],[.30,.66],[.35,.70],[.34,.73],[.28,.72]],0,0,0,{n:20});earth(g,0,.66,0,.29)}
 else if(p==='tank'){k.turn(M('zinc',0xaeb6b8,{rough:.45,metal:.6,wear:.4}),[[.40,0],[.42,.18],[.41,.19],[.43,.36],[.42,.37],[.44,.54],[.46,.56],[.41,.56],[.40,.50]],0,0,0,{n:20});earth(g,0,.50,0,.41)}
 else if(p==='cube'){k.box(black,0,.02,0,.62,.04,.62);chest(k,painted(0xfbfaf6,{rough:.2,wear:.12}),0,.04,0,.72,.54,.72,.04);k.box(M('soil',undefined,{wear:0}),0,.52,0,.62,.03,.62,{b:0})}
 else if(p==='brass'){k.turn(M('brass',0xc9974c,{rough:.30,metal:1,wear:.15}),[[.26,0],[.27,.03],[.15,.07],[.16,.11],[.38,.17],[.50,.34],[.52,.46],[.55,.50],[.47,.49]],0,0,0,{n:24});earth(g,0,.46,0,.47)}
 else if(p==='cask'){cask(g,0,0,.40,.50);earth(g,0,.45,0,.36)}
 return {box:.52,clay:.52,jar:.66,tank:.50,cube:.52,brass:.46,cask:.45,ground:0}[p]
}
const cask=({k}:G,x:number,z:number,r:number,h:number,y=0,m=oak(0x94643a),lid=false)=>{k.turn(m,[[r*.88,0],[r*.98,h*.3],[r*1.0,h*.5],[r*.98,h*.7],[r*.88,h],[r*.80,h],[r*.78,h-.05]],x,y,z,{n:16});for(const v of [.12,.32,.68,.88])k.turn(iron(0x33302c,{wear:.6}),[[r*(.88+.12*sin(PI*v))+.010,h*v-.022],[r*(.88+.12*sin(PI*v))+.010,h*v+.022]],x,y,z,{n:16});if(lid)k.turn(m,[[r*.80,h-.03],[0,h-.03]],x,y,z,{n:14})}
// A tree on one stem in the tub of the place.
export const standard=(leaf:Sprig,h:number,r:number,p:Pot,o:{fruit?:number,flower?:Sprig,dye?:number,tint?:number,size?:number,flat?:number}={})=>shorn(g=>{
 const y=stand(g,p);tree(g,0,y,0,h-y,r,leaf,{fruit:o.fruit===undefined?undefined:M('glaze',o.fruit,{rough:.45,wear:0}),flower:o.flower?[o.flower,g.d[o.dye??0]]:undefined,tint:o.tint===undefined?undefined:C(o.tint),size:o.size??.24,n:round(80*(r/.35)**1.7),flat:o.flat})
})
// A real small tree. `flat` below one spreads it, above one draws it up like a birch.
const kinds:Partial<Record<Sprig,Kind>>={olive:'olive',broad:'lime',vine:'birch',ivy:'thorn',citrus:'bay'}
export const crown=(leaf:Sprig,h:number,r:number,o:{stems?:number,size?:number,tint?:number,flower?:Sprig,flat?:number,m?:Mat,kind?:Kind}={})=>woody(g=>{
 const {c,R}=grow(g,[0,0,0],h,r,{kind:o.kind??kinds[leaf]??'lime',stems:o.stems??2,flat:o.flat,tint:o.tint===undefined?undefined:C(o.tint),bark:o.m})
 if(o.flower)g.l.dome(o.flower,c,[R[0]*.95,R[1]*.95,R[2]*.95],round(46*r*r),.20,{from:-.4,bloom:true,tints:g.d[0],shade:.65})
})
export const spruces=(...at:[number,number,number][])=>woody(g=>{for(const [i,[x,z,h]] of at.entries())spruce(g,x,0,z,h,i%3===1?C(0xc4d8d4):undefined)})
export const palms=(...at:[number,number,number][])=>woody(g=>{for(const [i,[x,z,h]] of at.entries())palm(g,x,0,z,h,1.2+.18*h,17,i%2?-.05:.05)})
export const cypresses=(...at:[number,number,number][])=>woody(g=>{for(const [x,z,h] of at)cypress(g,x,z,h)})
// Umbrella pine, cut from the wind of the coast.
export const umbrella=(h:number,r:number)=>woody(g=>stonePine(g,h,r))
// Pads of needles, each held open by hand, on a stem that was bent for forty years.
export const cloudPine=(h:number)=>woody(g=>{
 const {k}=g,m=M('bark',0x6a4c38,{wear:.05}),p:P3[]=([[0,0,0],[.13,.16,.02],[.10,.34,.03],[-.08,.54,-.04],[-.03,.70,-.02],[.09,.86,.03],[0,1,0]] as P3[]).map(q=>q.map(v=>v*h) as P3);limb(k,m,p,h*.052,h*.012,9,{roots:.6,dark:.2})
 for(const [i,[u,v,w,r]] of ([[.36,.36,.06,.24],[-.35,.52,-.03,.25],[.31,.68,-.09,.20],[-.22,.83,.09,.17],[.02,1.03,0,.18]] as const).entries()){const a=p[[1,3,5,5,6][i]];if(i<4)limb(k,m,[a,[(a[0]+u*h)/2,(v-.02)*h,w*h*.4],[u*h,(v-.02)*h,w*h]],h*.017,h*.006,5,{dark:.3});pad(g,u*h,v*h,w*h,r*h,r*.36*h,r*.85*h)}
})
export const bamboo=(h:number,w:number,n:number)=>woody(g=>canes(g,h,w,n))
export const bank=(leaf:Sprig,flower:Sprig,rx:number,h:number,dye=0,tint?:number)=>flat(g=>{const n=g.k.low?max(1,round(rx/1.3)):round(rx/.42);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*rx*1.7/n,e=h*(.72+.28*cos(i*2.1)),z=.18*sin(i*2.7);g.k.ball(deep,x,0,z,[rx/n*.85,e*.8,.42],7);bush(g,[x,e*.12,z],[rx/n*1.15,e*.86,.56],leaf,flower,g.d[(dye+(i%3===2?1:0))%g.d.length],round((g.k.low?34:62)*h/.8),g.k.low?.38:.30,g.k.low?.34:.27,1.25,tint===undefined?undefined:C(tint))}})
// Grass that the wind combs, with flowers in it.
export const drift=(grass:Sprig,w:number,d:number,h:number,n:number,flower?:Sprig,dye?:number)=>flat(g=>{tufts(g,grass,0,0,0,w,d,n,h*.8,h,{tint:grass==='grass'?C(0xc6d8a0):grass==='feathergrass'?new T.Color(1.22,1.18,1.06):undefined,dull:grass==='feathergrass'?.13:0},3);if(flower)tufts(g,flower,0,0,.06,w*.9,d,round(n*.7),h*.6,h*.9,{bloom:true,tint:dye===undefined?g.d[0][0]:C(dye)},2)})
export const agaves=(n:number,s:number,m?:Mat)=>flat(g=>{for(let i=0;i<n;i++)agave(g,(i-(n-1)/2)*s*1.05,0,.2*sin(i*2),s*(.8+.25*((i*.6)%1)),m,18)})

// ---- stone and wall ----
export const rocks=(c:number,...at:[number,number,number,number,number][])=>piece(({k})=>{const m=M(c===0xcf8a5a||c===0xb9643c?'sandstone':'stone',c,{wear:.2});at.forEach(([x,z,a,h,b],q)=>k.in(x,0,z,()=>{const f=(t:number,p:number)=>1+.13*sin(t*3+q)*cos(p*2+q*2)+.09*sin(t*7+q*3+p*4);k.skin(m,14,8,(u,v)=>{const t=-u*2*PI,p=-.35+v*(PI/2+.35),c=max(0,cos(p))**.6;return [a*c*cos(t)*f(t,p),h*sin(p)*f(t,p)*.98,b*c*sin(t)*f(t,p)]},{t:.001,back:false,scale:[a*5,h*2]})},{ry:q}))})
// Stones that lie where the last glacier left them, laid dry, cope on edge.
export const dryWall=(w:number,h:number,c=0x9a968c)=>piece(({k})=>{const m=[0,-.06,.08,-.13].map(d=>M('stone',C(c).multiplyScalar(1+d*2).getHex(),{wear:.45,rough:.95}));let y=0;while(y<h-.14){const e=.11+.05*k.r();let x=-w/2;while(x<w/2-.05){const s=min(w/2-x,.20+.30*k.r());k.box(m[(k.r()*4)|0],x+s/2,y+e/2,(k.r()-.5)*.04,s-.01,e-.008,.42-.12*y/h,{b:.02,rz:(k.r()-.5)*.03});x+=s}y+=e}for(let x=-w/2;x<w/2;x+=.12)k.box(m[(k.r()*4)|0],x+.06,y+.08,0,.10,.17,.34,{b:.02,rz:.14+(k.r()-.5)*.12})})
export const blockWall=(m:Mat,cap:Mat,w:number,h:number,flowers?:[Sprig,Sprig,number])=>piece(g=>{const {k}=g,n=max(2,round(h/.30));for(let i=0;i<n;i++)course(k,m,-w/2,w/2,h/n*i,h/n*(i+1),0,.32,round(w/.55),i%2*.5);k.box(cap,0,h+.03,0,w+.1,.07,.42,{b:.015});for(const s of [-1,1]){k.box(m,s*(w/2),h/2+.08,0,.42,h+.16,.46,{b:.012});k.box(cap,s*w/2,h+.19,0,.54,.07,.56,{b:.015});k.ball(cap,s*w/2,h+.36,0,.15,12)}if(flowers)for(let i=0,q=round((w-.8)/.55);i<q;i++)bush(g,[(i-(q-1)/2)*.55,h+.08,0],[.34,.28,.26],flowers[0],flowers[1],g.d[(flowers[2]+i)%g.d.length],30,.22,.22,1.3)})
// Lime wash, a band of colour at the foot, clay tiles along the top.
export const limeWall=(w:number,h:number,band:number,tile=0xc7693f,wash=0xfaf7ee)=>piece(({k})=>{const m=M('plaster',wash,{wear:.5,rough:.9}),t=M('clay',tile,{wear:.35,rough:.8});k.box(m,0,h/2,0,w,h,.30,{b:.02});k.box(M('plaster',band,{wear:.6,rough:.9}),0,.13,0,w+.012,.26,.312,{b:.004});for(const a of [0,PI])k.in(0,0,0,()=>pantiles(k,t,-w/2-.03,w/2+.03,h+.09,0,.26,.10,.13),{ry:a});k.rod(t,[-w/2-.04,h+.14,0],[w/2+.04,h+.14,0],.05,.05,8)})
export const balustrade=(m:Mat,w:number)=>piece(({k})=>{k.box(m,0,.09,0,w,.18,.34,{b:.015});k.box(m,0,.86,0,w,.12,.32,{b:.02});const n=round(w/.24);for(let i=0;i<n;i++)baluster(k,m,(i-(n-1)/2)*w/n,.18,0,.62,.075);for(const s of [-1,1]){k.box(m,s*w/2,.48,0,.42,.96,.42,{b:.015});k.turn(m,[[.08,.96],[.06,1.0],[.16,1.09],[.19,1.2],[.14,1.22]],s*w/2,0,0,{n:16})}})
export const columns=(m:Mat,h:number)=>piece(({k})=>{const col=(x:number,z:number,H:number,cap:boolean)=>{k.box(m,x,.07,z,.66,.14,.66,{b:.015});k.turn(m,[[.30,.14],[.31,.20],[.25,.24],[.255,H*.4],[.215,H-.14]],x,0,z,{n:16});for(let i=0;i<14;i++){const a=i*2*PI/14;k.rod(m,[x+.245*cos(a),.26,z+.245*sin(a)],[x+.205*cos(a),H-.16,z+.205*sin(a)],.022,.018,4)}if(cap){k.turn(m,[[.215,H-.14],[.23,H-.10],[.33,H-.02],[.33,H]],x,0,z,{n:18});k.box(m,x,H+.05,z,.70,.10,.70,{b:.01})}else k.turn(m,[[.215,H-.14],[.16,H-.06],[.05,H-.10],[0,H-.09]],x,0,z,{n:9})};col(-.75,-.1,h,true);col(.75,-.1,h*.58,false);k.in(.35,.24,.85,()=>k.turn(m,[[0,-.42],[.24,-.42],[.24,.42],[0,.42]],0,0,0,{n:16,rz:PI/2}),{ry:.5});k.box(m,-.35,.12,.75,.5,.24,.4,{b:.02,ry:.7})})
export const obelisk=(m:Mat,h:number)=>piece(({k})=>{k.box(m,0,.08,0,1.0,.16,1.0,{b:.015});k.box(m,0,.42,0,.70,.52,.70,{b:.012});k.box(m,0,.71,0,.82,.07,.82,{b:.015});for(const s of [-1,1])for(const t of [-1,1])k.ball(gilt(),s*.22,.80,t*.22,.06,10);prism(k,m,[[.36,.86],[.24,h-.28]],4,0,0,0,PI/4);prism(k,gilt(),[[.24,h-.28],[0,h]],4,0,0,0,PI/4)})
// Round basin with a bowl on a stem. The water is still.
export const basin=(m:Mat,R:number,jet=true)=>piece(({k,l,r})=>{k.turn(m,[[R*1.04,0],[R*1.04,.10],[R*.96,.14],[R*.97,.42],[R*1.06,.48],[R*1.06,.56],[R*.90,.56],[R*.88,.40]],0,0,0,{n:32});k.turn(water,[[R*.89,.44],[0,.441]],0,0,0,{n:28});if(jet){k.turn(m,[[.20,.40],[.16,.52],[.09,.62],[.10,.98],[.14,1.04],[.44,1.14],[.52,1.24],[.50,1.26],[.40,1.21]],0,0,0,{n:22});k.turn(water,[[.43,1.21],[0,1.212]],0,0,0,{n:18})}for(let i=0;i<9;i++){const a=i*2.4,q=R*(.5+.3*r());l.card('pad',q*cos(a),.452,q*sin(a),.26,.26,{pitch:-PI/2,yaw:a,sway:0,n:[0,1,0]})}})
// A pond a horse could drink from: water, stones round it, reeds at the back.
export const pond=(a:number,b:number,c:number,reed:Sprig='reed',extra?:(g:G)=>void)=>piece(g=>{const {k,l,r}=g,R=(t:number)=>1+.10*sin(t*3+1)+.05*sin(t*5);k.skin(water,30,4,(u,v)=>{const t=u*2*PI;return [a*v*R(t)*cos(-t),.035,b*v*R(t)*sin(-t)]},{t:.001,back:false});const n=round((a+b)*5.5);for(let i=0;i<n;i++){const t=i/n*2*PI,s=.13+.12*r();k.in(a*R(-t)*cos(t),0,b*R(-t)*sin(t),()=>k.ball(M('stone',c,{wear:.25}),0,s*.28,0,[s*1.25,s*.75,s],8),{ry:-t+r()})}for(let i=0;i<9;i++){const t=PI+.35+i*.29;l.tuft(reed,a*.93*cos(t),0,b*.93*sin(t),.55,.9+.4*r(),3)}for(let i=0;i<8;i++){const t=i*2.4,q=.30+.4*r();l.card('pad',a*q*cos(t),.045,b*q*sin(t),.34,.34,{pitch:-PI/2,yaw:t,sway:0,n:[0,1,0]})}extra?.(g)})
// ---- timber, wheels and boats ----
const wheel=(k:Craft,m:Mat,x:number,y:number,z:number,r:number,ry=0,n=10)=>k.in(x,y,z,()=>{k.bar(m,arc(0,0,r-.03,r-.03,0,2*PI,20).slice(0,-1),0,.065,.065,true);k.bar(iron(0x33302c),arc(0,0,r+.008,r+.008,0,2*PI,20).slice(0,-1),0,.012,.07,true);for(let i=0;i<n;i++)k.beam(m,[.05*cos(i*2*PI/n),.05*sin(i*2*PI/n)],[(r-.05)*cos(i*2*PI/n),(r-.05)*sin(i*2*PI/n)],0,.032,.032);k.in(0,0,0,()=>k.turn(m,[[0,-.12],[.055,-.12],[.075,0],[.055,.12],[0,.12]],0,0,0,{n:10,rx:PI/2}))},{ry})
const bale=(k:Craft,x:number,y:number,z:number,ry=0,w=.92)=>k.in(x,y,z,()=>{k.box(M('reed',0xd8b765,{rough:.95,wear:.1}),0,.21,0,w,.42,.46,{b:.045});for(const s of [-1,1])k.box(M('canvas',0xb4502f,{wear:0}),s*w*.22,.212,0,.014,.432,.472,{b:0})},{ry})
export const bales=(n=6)=>yard(({k})=>{const at:[number,number,number,number][]=[[-.48,0,0,0],[.48,0,.04,.04],[-.05,0,-.52,-.03],[0,.42,-.08,.10],[.95,0,-.5,1.2],[-.02,.84,-.12,-.2],[-1.0,0,-.45,1.5]];for(const [x,y,z,a] of at.slice(0,n))bale(k,x,y,z,a)})
export type Load='hay'|'flowers'|'casks'|'fruit'
// A farm wagon with ladders for sides. What it carries is the harvest here.
export const wagon=(body:number,wheels:number,load:Load,leaf:Sprig='geranium',flower:Sprig='geraniums')=>yard(g=>{
 const {k,l,d}=g,m=wood(body),w=painted(wheels,{wear:.7}),y=.78
 for(const s of [-1,1]){wheel(k,w,-.85,.50,s*.72,.50);wheel(k,w,.85,.40,s*.72,.40)}for(const [x,q] of [[-.85,.5],[.85,.4]])k.box(m,x,q,0,.09,.09,1.36);for(const [x,q] of [[-.85,.62],[.85,.57]])k.box(m,x,q,0,.12,y-q+.02,.9)
 for(const z of [-.3,.3])k.box(m,0,y-.06,z,2.7,.09,.08);k.in(0,y,0,()=>k.box(m,0,0,0,2.6,.05,1.10));for(const s of [-1,1]){for(const h of [.18,.46])k.box(m,0,y+h,s*(.56+h*.22),2.6,.07,.035,{rx:s*.22});for(let i=0;i<7;i++)k.box(m,(i-3)*.42,y+.30,s*.615,.05,.62,.04,{rx:s*.22})}
 for(const s of [-1,1])for(let i=0;i<4;i++)k.box(m,s*1.31,y+.10+.13*i,0,.03,.11,1.12+.05*i);k.rod(m,[1.3,.55,0],[2.7,.07,.12],.045,.035,8);k.box(m,2.68,.09,.12,.05,.05,.8)
 if(load==='hay'){for(const [x,z,a,q] of [[-.75,-.02,PI/2,0],[-.22,.0,PI/2,0],[.32,0,PI/2,0],[.86,0,PI/2,0],[-.45,.0,.05,.42],[.52,.02,-.06,.42],[.04,0,.1,.84]])bale(k,x,y+.03+q,z,a)}
 else if(load==='casks')for(const [x,z,h] of [[-.8,0,.66],[-.1,-.1,.72],[.62,.05,.62]])cask(g,x,z,.33,h,y+.03,oak(0x94643a),true)
 else if(load==='fruit')for(let i=0;i<4;i++){const x=(i-1.5)*.6;k.in(x,y+.03,0,()=>chest(k,oak(0xc79a62),0,0,0,.54,.36,.86,.025));for(let j=0;j<26;j++)k.ball(M('glaze',i%2?0xe8791b:0xe9c021,{rough:.45,wear:0}),x+((j*.618)%1-.5)*.44,y+.38+.05*((j*.37)%1),((j*.755)%1-.5)*.74,.055,6)}
 if(load!=='hay'){for(let i=0;i<5;i++)for(const s of [-1,1])l.trail(leaf,(i-2)*.5,y+.55,s*.62,.12,.05,.36,3,{w:.2})}
 if(load==='flowers'){k.ball(deep,0,y+.2,0,[1.2,.42,.46],10);for(let i=0;i<7;i++){const x=(i-3)*.37;bush(g,[x,y+.36,.14*sin(i*2)],[.34,.46+.10*cos(i*2.2),.52],leaf,flower,d[i%d.length],54,.26,.25,1.35)}}
})
export const barrow=(c:number,leaf:Sprig,flower:Sprig)=>yard(g=>{const {k}=g,m=painted(c,{wear:.7});wheel(k,m,.62,.24,0,.24,0,8);for(const s of [-1,1]){k.rod(m,[.62,.24,s*.10],[-.95,.62,s*.30],.022,.022,7);k.rod(m,[-.35,.5,s*.24],[-.42,0,s*.28],.02,.02,6)}k.in(0,.45,0,()=>chest(k,m,-.05,0,0,.86,.26,.62,.025),{rz:-.10});bush(g,[-.05,.70,0],[.44,.36,.34],leaf,flower,g.d[0],52,.25,.24,1.3)})
// Clinker, built by eye. A garden in it, or its sail at half.
export const boat=(hull:number,strake:number,o:{sail?:[number,number],flowers?:[Sprig,Sprig]|'net',L?:number}={})=>yard(g=>{
 const {k,l,d}=g,L=o.L??3.6,W=.72,at=(u:number,s:number,q=0):P3=>{const t=2*u-1,w=(W-q)*(1-abs(t)**2.6),e=abs(s);return [L/2*t*(1-.07*(1-e)),.12+q*.8+.62*e**1.9*(1-.10)+.30*t*t*e+.16*t*t*(1-e),w*Math.sign(s)*e**.62]}
 const m=painted(hull,{wear:.6}),n=k.fine<.6?3:5
 for(const s of [-1,1])for(let i=0;i<n;i++)k.skin(i===n-1?painted(strake,{wear:.6}):m,18,1,(u,v)=>{const e=(i+v)/n,p=at(u,s*max(.0001,e));return [p[0],p[1],p[2]+s*.014*(1-v)]},{t:.018,scale:[L,.2],back:wood(0xb99868)})
 const run=(e:number,c:Mat,r:number)=>{for(const s of [-1,1])for(let i=0;i<12;i++)k.rod(c,at(i/12,s*e),at((i+1)/12,s*e),r,r,5)};run(1,oak(0xc79a62),.026);k.box(oak(0x8d6239),0,.08,0,L*.8,.12,.07);for(const x of [-.8,0,.85])k.box(oak(0xc79a62),x,.56,0,.22,.035,1.24*(1-abs(2*x/L)**2.6))
 for(const x of [-.7,.7]){k.box(wood(0x6b5a48),x,.09,0,.12,.18,1.0);for(const s of [-1,1])k.box(wood(0x6b5a48),x,.24,s*.42,.10,.24,.10,{rx:s*.5})}
 if(o.flowers==='net'){for(let i=0;i<7;i++)k.ball(painted([0xc8352e,0xf08a2a,0xfaf8f0][i%3],{wear:.5}),.35+((i*.618)%1-.5)*.8,.62+.08*(i%2),((i*.755)%1-.5)*.6,.10,10);k.ball(M('canvas',0x7f8f6a,{wear:.2}),-.55,.58,0,[.55,.20,.36],9)}
 else if(o.flowers)for(let i=0;i<6;i++){const x=(i-2.5)*L*.13;bush(g,[x,.55,.06*sin(i*2)],[.34,.40+.08*cos(i*2),.40*(1-abs(2*x/L)**2.6)+.12],o.flowers[0],o.flowers[1],d[i%d.length],46,.25,.25,1.35)}
 if(o.sail){const M_=oak(0xc79a62);k.rod(M_,[.35,.2,0],[.42,2.9,0],.045,.028,8);const a:P3=[1.55,1.15,.05],b:P3=[-1.0,3.15,-.02];k.rod(M_,a,b,.03,.018,7);const c:P3=[-1.35,1.05,.10];k.skin(M('canvas',o.sail[0],{rough:.85,wear:.2}),8,8,(u,v)=>{const p=[0,1,2].map(i=>a[i]+(b[i]-a[i])*u) as P3,q=[0,1,2].map(i=>a[i]+(c[i]-a[i])*u) as P3;return [p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v,p[2]+(q[2]-p[2])*v+.22*sin(PI*v)*sin(PI*min(1,u*1.05))+.05]},{t:.006,scale:[2,2]})}
})
// ---- iron, light, cloth ----
export const lampPost=(h:number,c:Mat=black,arms=1)=>yard(({k})=>{k.turn(c,[[.20,0],[.21,.06],[.14,.14],[.12,.30],[.14,.34],[.06,.46],[.055,h*.55],[.075,h*.57],[.045,h*.60],[.036,h-.55],[.07,h-.50]],0,0,0,{n:14});const L=(x:number,y:number)=>{prism(k,c,[[.05,0],[.11,.03]],6,x,y,0);prism(k,lamp(0xfff0d0,.35),[[.10,.03],[.15,.36]],6,x,y,0);prism(k,c,[[.19,.36],[.13,.44],[.03,.52],[0,.60]],6,x,y,0)};if(arms===1)L(0,h-.52);else{for(const s of [-1,1]){k.bar(c,[...arc(s*.22,h-.62,.22,.18,PI/2+s*PI/2,PI/2+s*PI/2+(s>0?PI/2:-PI/2),7),[s*.42,h-.44]],0,.024,.03);L(s*.42,h-.86+.30)}L(0,h-.44)}})
export const lanternPole=(h:number,n=3)=>yard(({k,paint})=>{const m=painted(0x2b2a28,{rough:.3}),red=M('canvas',0xc8232a,{glow:.35,wear:0});k.box(stone(0x8f8c86),0,.10,0,.42,.20,.42,{b:.02});k.rod(m,[0,.1,0],[0,h,0],.045,.035,9);k.box(m,0,h-.12,0,1.5,.06,.06);k.box(painted(paint[0]),0,h+.02,0,.22,.05,.22);for(let i=0;i<n;i++){const x=n===1?0:(i/(n-1)-.5)*1.3,y=h-.62-.10*(i%2);k.rod(m,[x,h-.12,0],[x,y+.26,0],.006,.006,4);k.turn(red,[[.09,-.20],[.20,-.10],[.225,0],[.20,.10],[.09,.20]],x,y,0,{n:14});for(const s of [-1,1])k.turn(gilt(),[[.095,-.03],[.095,.03]],x,y+s*.22,0,{n:12});k.rod(gilt(),[x,y-.24,0],[x,y-.46,0],.016,.024,6)}})
export const stoneLantern=(h:number,m=M('granite',0x9c9a92,{wear:.3}))=>piece(({k})=>{const s=h/1.6;k.in(0,0,0,()=>{prism(k,m,[[.34,0],[.34,.08],[.24,.16]],6,0,0,0);k.turn(m,[[.12,.16],[.105,.5],[.12,.54],[.105,.58],[.12,.80]],0,0,0,{n:12});prism(k,m,[[.13,.80],[.26,.90],[.26,.97]],6,0,0,0);prism(k,lamp(0xffd9a0,.35),[[.15,.97],[.15,1.20]],6,0,0,0);for(let i=0;i<6;i++){const a=PI/6+i*PI/3;k.box(m,.17*cos(a),1.085,.17*sin(a),.06,.23,.06,{ry:-a})}prism(k,m,[[.20,1.20],[.42,1.22],[.40,1.27],[.14,1.42],[.07,1.44]],6,0,0,0);k.turn(m,[[.05,1.44],[.09,1.50],[.05,1.56],[0,1.62]],0,0,0,{n:10})},{s})})
export const brassLantern=(h:number)=>yard(({k})=>{const s=h/1.4,m=M('brass',0xc9974c,{rough:.3,metal:1,wear:.15});k.in(0,0,0,()=>{k.box(M('marble',0x4a4642,{rough:.15}),0,.12,0,.6,.24,.6,{b:.01});prism(k,m,[[.24,.24],[.26,.30],[.20,.34]],8,0,0,0);prism(k,lamp(0xffc27a,1.4),[[.17,.34],[.17,.92]],8,0,0,0);for(let i=0;i<8;i++){const a=PI/8+i*PI/4;k.rod(m,[.20*cos(a),.34,.20*sin(a)],[.20*cos(a),.94,.20*sin(a)],.014,.014,4);k.in(0,.63,0,()=>k.bar(m,arc(0,0,.055,.12,0,2*PI,8).slice(0,-1),.185,.014,.012,true),{ry:i*PI/4})}prism(k,m,[[.20,.92],[.27,.95],[.22,1.06],[.10,1.18],[.03,1.24]],8,0,0,0);k.bar(m,arc(0,1.31,.07,.07,0,2*PI,10).slice(0,-1),0,.018,.018,true)},{s})})
export const fireBowl=(h=1.2)=>yard(({k})=>{const m=M('rust',0x8a5236,{rough:.8});for(let i=0;i<3;i++){const a=i*2.094;k.rod(m,[.34*cos(a),0,.34*sin(a)],[.16*cos(a),h-.25,.16*sin(a)],.028,.022,6)}k.turn(m,[[.10,h-.30],[.34,h-.16],[.46,h],[.43,h],[.30,h-.13],[0,h-.18]],0,0,0,{n:20});for(let i=0;i<7;i++)k.rod(bark,[.22*cos(i*2.4),h-.10,.22*sin(i*2.4)],[-.14*cos(i*2.4+.5),h+.10+.03*i,-.14*sin(i*2.4+.5)],.035,.025,5);k.ball(lamp(0xff7a28,1.6),0,h-.04,0,[.2,.07,.2],8)})
// Cloth on a pole with an arm, in the three paints of the show.
export const banner=(h=3.1,flip=false,glow=.16)=>yard(({k,paint:[a,b,c]})=>{const s=flip?-1:1,pole=painted(0xf3efe4,{wear:.3}),w=.78,H=h-.95,cl=(q:number)=>M('canvas',q,{rough:.8,wear:.1,glow});k.box(iron(0x2a2d31),0,.03,0,.55,.06,.55,{b:.01});k.rod(pole,[0,.03,0],[0,h,0],.036,.028,9);k.ball(gilt(),0,h+.05,0,.065,10);k.rod(pole,[0,h-.10,0],[s*(w+.06),h-.10,0],.016,.016,6);const at=(u:number,v:number):P3=>[s*(.05+w*u),h-.12-H*v+.02*sin(u*5),(.05*sin(v*7+u*3)+.03*sin(u*9))*v];for(const [v0,v1,q] of [[0,.12,c],[.12,.80,a],[.80,.88,b],[.88,1,c]] as const)k.skin(cl(q),5,v1-v0>.3?7:2,(u,v)=>at(s>0?u:1-u,v1+(v0-v1)*v),{t:.006,scale:[w,H*(v1-v0)]})
 // A roundel sewn on both sides: ring and lozenge.
 for(const e of [-1,1])for(const [R,q,z] of [[.27,b,.012],[.215,a,.018],[.13,c,.024]] as const)k.skin(cl(q),R===.13?4:16,1,(u,v)=>{const g=-u*2*PI*e,p=at(.5+R*v*cos(g)/w,.42-R*1.05*v*sin(g)/H);return [p[0],p[1],p[2]+e*z]},{t:.001,back:false})})
export const parasol=(a:number,b:number,chairs=2)=>yard(({k})=>{const n=10;k.box(iron(0x2a2d31),0,.04,0,.6,.08,.6,{b:.02});k.rod(oak(0xd9b884),[0,.05,0],[0,2.62,0],.028,.022,8);for(let i=0;i<n;i++)k.skin(M('canvas',i%2?a:b,{rough:.8,wear:.1}),3,4,(u,v)=>{const g=(i+u)*2*PI/n,R=1.42*v,q=1-.05*sin(PI*u)*v;return [R*q*sin(g),2.58-.52*v**1.35-.03*sin(PI*u)*v,R*q*cos(g)]},{t:.005,scale:[.8,1.5]});for(let i=0;i<n;i++){const g=i*2*PI/n;k.skin(M('canvas',i%2?b:a,{rough:.8,wear:.1}),2,1,(u,v)=>{const q=g+u*2*PI/n;return [1.41*sin(q),2.06-.15*(1-v)*(1-.35*abs(u-.5)*2)+.0,1.41*cos(q)]},{t:.004,scale:[.8,.15]})}
 k.turn(oak(0xd9b884),[[.34,.70],[.34,.735],[0,.735]],.0,0,.0,{n:18});k.rod(oak(0xd9b884),[0,.1,0],[0,.70,0],.04,.04,8);k.box(M('canvas',0xfaf8f0),.08,.742,.10,.21,.008,.30,{ry:.4,b:0})
 for(let i=0;i<chairs;i++)k.in(i?.85:-.85,0,.15+.1*i,()=>{const w=oak(0xb98d58),c=M('canvas',i?b:a,{wear:.2});for(const s of [-1,1]){k.beam(w,[-.25,.02],[.25,.62],s*.24,.03,.025);k.beam(w,[.25,.02],[-.25,.62],s*.24,.03,.025);k.box(w,-.23,.80,s*.24,.035,.42,.028,{rz:.10});k.box(w,0,.66,s*.27,.55,.028,.06)}k.box(c,0,.46,0,.46,.015,.50,{b:0});k.box(c,-.255,.90,0,.012,.20,.50,{rz:.10,b:0})},{ry:i?2.6:.5})})
// ---- the things of one place ----
export const hut=(c:number,trim:number,roof:number,o:{w?:number,h?:number,door?:number,shingle?:boolean,stripes?:number,m?:Mat}={})=>yard(({k})=>{
 const w=o.w??1.5,h=o.h??1.75,m=o.m??painted(c,{wear:.6}),t=painted(trim,{wear:.5}),d=w*.95
 k.box(wood(0x8a7a66),0,.06,.12,w+.1,.12,d+.34);for(let i=0;i<4;i++)k.in(0,0,0,()=>{const n=9,W=i%2?d:w,D=i%2?w:d;for(let j=0;j<n;j++){const x=(j-(n-1)/2)*W/n,top=i%2?h:h+.55*(1-abs(x)/(W/2));k.cut(o.stripes!==undefined&&j%2?painted(o.stripes,{wear:.6}):m,[[x-W/n/2+.003,.12],[x+W/n/2-.003,.12],[x+W/n/2-.003,i%2?h:h+.55*(1-abs(x+W/n/2)/(W/2))],[x,top],[x-W/n/2+.003,i%2?h:h+.55*(1-abs(x-W/n/2)/(W/2))]],D/2-.012,.024)}},{ry:i*PI/2})
 for(const s of [-1,1])for(const e of [-1,1])k.box(t,s*w/2,h/2+.06,e*d/2,.07,h-.06,.07)
 const a=Math.atan2(.55,w/2),run=Math.hypot(.55,w/2)+.16;for(const s of [-1,1])k.in(s*(w/4+.05),h+.275+.03,0,()=>{k.box(o.shingle?M('shingle',roof,{wear:.3}):painted(roof,{wear:.5}),0,0,0,run,.05,d+.36);for(const e of [-1,1])k.box(t,0,-.03,e*(d/2+.18),run,.10,.03)},{rz:-s*a})
 k.box(t,0,.92,d/2+.012,.80,1.62,.03);const q=painted(o.door??trim,{wear:.4});for(let j=0;j<5;j++)k.box(q,(j-2)*.135,.90,d/2+.03,.130,1.50,.025);for(const y of [.4,1.4])k.box(q,0,y,d/2+.05,.66,.07,.02);k.ball(gilt(),.24,.95,d/2+.06,.03,8);k.turn(t,[[.13,-.02],[.13,.02],[.09,.02]],0,h+.13,d/2+.02,{n:16,rx:PI/2})
})
export const windPump=(h=3.4)=>yard(({k})=>{const m=M('zinc',0xaeb6b8,{rough:.45,metal:.6,wear:.5}),L=(y:number)=>.62-.48*y/h;for(const s of [-1,1])for(const e of [-1,1])k.rod(m,[s*.62,0,e*.62],[s*.14,h,e*.14],.026,.02,5);for(let i=0;i<4;i++){const y=i*h/4,q=L(y),p=L(y+h/4);for(let j=0;j<4;j++)k.in(0,0,0,()=>{k.rod(m,[-q,y,q],[p,y+h/4,p],.010,.010,4);k.rod(m,[-p,y+h/4,p],[p,y+h/4,p],.012,.012,4)},{ry:j*PI/2})}k.in(0,h+.05,.30,()=>{for(let i=0;i<14;i++)k.in(0,0,0,()=>k.box(m,0,.44,0,.15,.42,.012,{ry:.5}),{rz:i*2*PI/14});for(const r of [.24,.62])k.bar(m,arc(0,0,r,r,0,2*PI,18).slice(0,-1),-.03,.014,.014,true);k.turn(painted(0xa9542f),[[0,-.12],[.09,-.10],[.09,.08],[0,.12]],0,0,0,{n:10,rx:PI/2})});k.rod(m,[0,h+.05,.2],[0,h+.05,-.55],.02,.02,6);k.cut(painted(0xa9542f,{wear:.7}),[[-.0,-.16],[.42,-.24],[.42,.24],[0,.16]],0,.012);k.in(0,h+.05,-.55,()=>k.cut(painted(0xe9c347,{wear:.7}),[[0,-.10],[.55,-.26],[.55,.26],[0,.10]],0,.012),{ry:PI/2})})
export const waterTank=(h=3.6)=>yard(g=>{const {k}=g,s=iron(0x3a3f44,{wear:.6}),b=h*.46;for(const x of [-.52,.52])for(const z of [-.52,.52])k.rod(s,[x,0,z],[x*.92,b,z*.92],.05,.045,6);for(let j=0;j<4;j++)k.in(0,0,0,()=>{for(const e of [-1,1])k.rod(s,[-.5*e,.12,.5],[.48*e,b-.1,.48],.014,.014,4);k.box(s,0,b,.48,1.1,.09,.06)},{ry:j*PI/2});k.turn(oak(0x8a5f3c),[[0,b+.06],[.66,b+.06],[.64,h-.55],[.60,h-.55]],0,0,0,{n:22});for(let i=0;i<6;i++){const y=b+.16+i*(h-b-.8)/5;k.turn(s,[[.672,y-.012],[.672,y+.012]],0,0,0,{n:22})}k.turn(M('zinc',0x6f777c,{metal:.5,rough:.5}),[[.74,h-.56],[.04,h-.06],[0,h]],0,0,0,{n:16})})
export const bell=(h=2.5)=>yard(g=>{const {k}=g,m=oak(0xb98c57),b=M('brass',0xb98a3e,{rough:.35,metal:1,wear:.3});for(const s of [-1,1]){k.box(m,s*.85,h/2,0,.14,h,.14);k.beam(m,[s*.85,h*.62],[s*.40,h-.12],0,.09,.09);k.box(m,s*.85,.07,0,.16,.14,1.1);for(const e of [-1,1])k.box(m,s*.85,.38,e*.28,.08,.75,.08,{rx:-e*.62})}k.box(m,0,h-.06,0,2.2,.16,.16);for(const s of [-1,1])k.box(M('shingle',0x8d7458),0,h+.17,s*.25,2.4,.05,.62,{rx:s*.62});k.box(M('bark',0x5a3320,{wear:.1}),0,h-.42,0,.42,.10,.10,{b:.03});for(const s of [-1,1])k.box(M('bark',0x5a3320,{wear:.1}),s*.2,h-.3,0,.08,.34,.10);k.turn(b,[[.44,h-1.42],[.45,h-1.36],[.38,h-1.05],[.33,h-.70],[.22,h-.52],[0,h-.48]],0,0,0,{n:22,s:[1,1,.78]});k.ball(b,0,h-1.42,0,.08,8)})
export const clock=(h=2.7)=>yard(({k,paint:[r,w,b]})=>{const m=painted(b,{rough:.3});k.turn(m,[[.24,0],[.25,.05],[.10,.14],[.06,.4],[.055,h-.5]],0,0,0,{n:14});k.in(0,h-.1,0,()=>{k.turn(painted(r),[[0,-.10],[.44,-.10],[.46,0],[.44,.10],[0,.10]],0,0,0,{n:26,rx:PI/2});for(const e of [0,PI])k.in(0,0,0,()=>{k.turn(painted(w,{wear:0}),[[.38,.105],[0,.106]],0,0,0,{n:24,rx:PI/2});for(let i=0;i<12;i++)k.in(0,0,0,()=>k.box(m,0,.32,.112,i%3?.018:.034,.075,.008,{b:0}),{rz:i*PI/6});k.beam(m,[0,-.03],[.13,.15],.118,.032,.008);k.beam(m,[0,-.05],[-.20,.20],.124,.022,.008);k.beam(painted(r),[.03,-.10],[-.05,.27],.13,.010,.006)},{ry:e})})})
export const lifeguard=(a:number,b:number)=>yard(({k})=>{const m=painted(a,{wear:.5}),w=painted(b,{wear:.5});for(const s of [-1,1]){k.box(w,s*.44,1.0,.28,.09,2.05,.09,{rx:-.14});k.box(w,s*.44,1.25,-.36,.09,2.55,.09,{rx:.10});for(const y of [.5,1.0])k.box(w,s*.44,y,-.02,.05,.08,.95)}for(let i=0;i<6;i++)k.box(m,0,1.62,.32-i*.11,1.0,.03,.10);for(let i=0;i<6;i++)k.box(m,0,1.74+i*.13,-.30-.012*i,1.0,.11,.03);for(let i=0;i<5;i++)k.box(w,0,.28+i*.28,.42-.04*i,.90,.06,.05);for(const s of [-1,1])k.box(m,s*.48,1.92,.02,.08,.04,.66);const f=M('canvas',0xd63a2a,{wear:.1});k.in(.62,1.1,.1,()=>k.bar(f,arc(0,0,.24,.24,0,2*PI,18).slice(0,-1),0,.10,0,true),{ry:PI/2})})
export const surfboards=(...c:number[])=>yard(({k})=>{const n=c.length;k.box(oak(0xc9b592),0,.55,-.10,n*.52+.2,.08,.08);for(const s of [-1,1]){k.box(oak(0xc9b592),s*(n*.26),.35,-.10,.08,.7,.08);k.box(oak(0xc9b592),s*(n*.26),.04,0,.09,.08,.8)}c.forEach((q,i)=>k.in((i-(n-1)/2)*.52,.02,.05,()=>{const m=M('glaze',q,{rough:.16,wear:.1}),L=2.05+.12*(i%2),R=(v:number)=>.235*(sin(PI*min(1,.10+.90*v))**.55)*(1-.18*v);for(const e of [1,-1])k.skin(m,6,14,(u,v)=>{const s=(u-.5)*2*e;return [s*R(v),L*v,e*.028*sqrt(max(0,1-s*s))-.10*v*v]},{t:.001,back:false});for(const e of [1,-1])k.skin(painted(0xfbf7ee),2,10,(u,v)=>{const s=(u-.5)*2*e;return [s*.022,.04+(L-.1)*v,e*.031-.10*v*v]},{t:.001,back:false})},{rx:-.10}))})
export const anchor=()=>yard(({k})=>{const m=iron(0x23303a,{wear:.6});k.in(0,.10,0,()=>k.in(0,0,0,()=>{k.box(m,0,.85,0,.11,1.55,.09);k.bar(m,arc(0,.72,.62,.68,PI+.35,2*PI-.35,14),0,.12,.09);for(const s of [-1,1])k.cut(m,[[s*.50,.36],[s*.74,.42],[s*.62,.72]],0,.10);k.box(m,0,1.42,0,.07,.08,1.1);k.bar(m,arc(0,1.72,.11,.11,0,2*PI,12).slice(0,-1),0,.035,.035,true)},{rz:.16}),{rx:-.12});k.box(stone(0xd8d2c4),0,.08,-.02,1.5,.16,.7,{b:.02});for(let i=0;i<9;i++)k.in(-.6+i*.15,.20-.01*i,.24,()=>k.bar(m,arc(0,0,.075,.05,0,2*PI,8).slice(0,-1),0,.022,.022,true),{rx:i%2?PI/2:0})})
// A wall with a round way through it, roofed with dark tiles.
export const moonGate=()=>yard(({k})=>{const m=M('plaster',0xf3efe4,{wear:.4,rough:.9}),t=M('clay',0x4a4d50,{rough:.7,wear:.3}),r=.98,cy=1.14,hole=arc(0,cy,r,r,-PI/2,1.5*PI,30).slice(0,-1);k.cut(m,[[-1.75,0],[1.75,0],[1.75,2.38],[-1.75,2.38]],0,.24,{holes:[hole]});for(const e of [-1,1])k.bar(M('stone',0x7c7a74,{wear:.3}),hole.map(([x,y]):P2=>[x*1.03,max(.05,cy+(y-cy)*1.03)]),e*.12,.10,.04,true);for(const a of [0,PI])k.in(0,0,0,()=>pantiles(k,t,-1.82,1.82,2.52,0,.34,.16,.15),{ry:a});k.rod(t,[-1.86,2.58,0],[1.86,2.58,0],.06,.06,8);for(const s of [-1,1])k.bar(t,[[s*1.84,2.56],[s*1.98,2.62],[s*2.08,2.76]],0,.07,.07);k.box(M('stone',0x7c7a74),0,.07,0,3.6,.14,.30,{b:.01})})
// Split bamboo tied with black cord, as round a tea garden.
export const bambooFence=(w:number,h=1.15)=>piece(({k})=>{const b=M('reed',0xc2b06a,{rough:.45,wear:.1}),d=M('oak',0x8d6b45),n=round(w/.085);for(const s of [-1,0,1])k.rod(d,[s*w/2,0,-.04],[s*w/2,h+.06,-.04],.05,.048,8);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w/n;k.rod(b,[x,.02,0],[x,h*(.94+.05*((i*.618)%1)),0],.024,.022,5)}for(const y of [.22,.55,.88])for(const e of [-1,1])k.rod(b,[-w/2,h*y,e*.035],[w/2,h*y,e*.035],.020,.020,6);for(let i=0;i<w/.5;i++)for(const y of [.22,.55,.88])k.box(black,-w/2+.25+i*.5,h*y,0,.03,.06,.11,{b:0})})
// Gravel combed round a stone, a ring for every breath.
export const raked=(R:number,c:number)=>yard(g=>{const {k,l}=g,m=M('pebble',0xece7da,{size:.3,wear:0});k.turn(m,[[R,0],[R,.03],[0,.03]],0,0,0,{n:32});for(let i=2;i<R/.13;i++)k.turn(m,[[i*.13-.035,.03],[i*.13,.052],[i*.13+.035,.03]],.0,0,0,{n:max(18,round(i*4))});put(g,rocks(c,[-.12,0,.34,.85,.30],[.34,.16,.30,.34,.26]),0,0);l.dome('moss',[.05,.05,.02],[.62,.10,.50],40,.14,{from:.05,sway:.02,shade:.7});k.turn(oak(0x8d6b45),[[R+.05,0],[R+.05,.07],[R,.07],[R,.03]],0,0,0,{n:32})})
// Posts, beams and what climbs over them: shade for a gardener.
export const arbour=(m:Mat,leaf:Sprig,flower:Sprig,dye=0,h=2.5)=>yard(g=>{const {k,l,d}=g,t=.09;for(const x of [-.95,.95])for(const z of [-.45,.45]){k.box(m,x,h/2,z,t,h,t);k.box(m,x,.06,z,t+.06,.12,t+.06)}for(const z of [-.45,.45])k.box(m,0,h+.03,z,2.5,.11,.07);for(let i=0;i<7;i++)k.box(m,(i-3)*.36,h+.12,0,.05,.08,1.35);for(const x of [-.95,.95])for(let j=0;j<4;j++)k.box(m,x,.5+j*.42,0,.025,.035,.86)
 const climb=(x:number,y:number,z:number,s:number,n:number)=>{l.dome(leaf,[x,y,z],[s,s*.62,s*.9],n,.27,{from:-.7,shade:.42});l.dome(flower,[x,y+.02,z],[s*1.06,s*.7,s*.95],round(n*.85),.25,{from:-.6,bloom:true,tints:[d[dye][0],d[dye][0],d[dye][1]],shade:.6})};for(const s of [-1,1]){for(let j=0;j<4;j++)climb(s*(.95+.04*sin(j*2)),.3+j*.62,.1*sin(j*3),.30+.02*j,20);climb(s*.7,h+.18,0,.48,38)}climb(0,h+.26,.05,.52,40)})
// The iron gate of a garden that has long gone, between its two piers.
export const gardenGate=(m:Mat,ir:Mat,flowers=false,h=2.2)=>yard(g=>{const {k,site}=g;for(const s of [-1,1]){k.box(m,s*1.25,.10,0,.66,.20,.66,{b:.015});for(let i=0;i<4;i++)k.box(m,s*1.25,.20+(i+.5)*(h-.3)/4,0,.52,(h-.3)/4-.012,.52,{b:.014});k.box(m,s*1.25,h-.04,0,.70,.10,.70,{b:.02});if(!flowers)k.turn(m,[[.12,h],[.08,h+.05],[.18,h+.14],[.24,h+.30],[.20,h+.33],[.10,h+.35],[.05,h+.44],[0,h+.48]],s*1.25,0,0,{n:18});else put(g,piece(q=>vessel(site,'wing',q.k,q.l)),s*1.25,0,0,.9,h)
  k.in(s*.98,0,0,()=>{const e=-s,W=.94,t=(x:number)=>h*.62+.34*sin(PI/2*x/W);for(const y of [.12,.62])k.box(ir,e*W/2,y,0,W,.035,.035);for(let i=0;i<=8;i++){const x=W*i/8;k.rod(ir,[e*x,.08,0],[e*x,t(x),0],i%8?.011:.02,i%8?.011:.02,5);if(i%8)k.turn(gilt(),[[.0,-.02],[.022,.0],[.008,.03],[0,.10]],e*x,t(x),0,{n:6})}k.bar(ir,Array.from({length:9},(_,i):P2=>[e*W*i/8,t(W*i/8)-.10]),0,.026,.03);for(const q of [-1,1])k.bar(gilt(),spiral(e*W/2+q*.13,.37,.12,1.2,q>0?0:PI,q,.2,12),0,.016,.02)},{ry:s*.5})}})
// Three steps with the vessels of the place on them, as a florist shows them.
export const stage=(m:Mat,n=3,w=2.4)=>yard(g=>{const {k,site}=g;for(let j=0;j<n;j++){const y=.12+j*.34,z=.45-j*.42;k.box(m,0,y,z,w,.05,.44);k.box(m,0,y/2,z-.18,w-.06,y,.03);for(const s of [-1,1])k.box(m,s*(w/2-.04),y/2,z,.06,y,.40);const c=j===n-1?2:3;for(let i=0;i<c;i++)put(g,piece(q=>vessel(site,'wing',q.k,q.l)),(i-(c-1)/2)*w/c,z,.2*(i-1),.86,y+.025)}})
export const casks=(c=0x94643a)=>yard(g=>{const {k}=g,m=oak(c);for(const [x,y] of [[-.42,.34],[.42,.34],[0,.90]])k.in(x,y,0,()=>k.in(0,0,0,()=>{k.turn(m,[[0,-.44],[.27,-.44],[.33,-.15],[.34,0],[.33,.15],[.27,.44],[0,.44]],0,0,0,{n:16,rx:PI/2});for(const v of [-.36,-.17,.17,.36])k.turn(iron(0x33302c,{wear:.6}),[[.345-.35*v*v,v-.025],[.345-.35*v*v,v+.025]],0,0,0,{n:16,rx:PI/2})}));for(const s of [-1,1])k.box(m,s*.82,.07,0,.16,.14,.8,{b:.02});cask(g,1.15,.35,.30,.62,0,m,true)})
export const logs=()=>piece(({k})=>{const b=M('bark',0x8d745c,{rough:.95,wear:.05}),e=oak(0xd9b480);let i=0;for(const [n,y] of [[4,.16],[3,.43],[2,.70]])for(let j=0;j<n;j++){const r=.155+.015*sin(i*3),z=(j-(n-1)/2)*.33,s=.06*sin(i++*2);k.rod(b,[-1.15+s,y,z],[1.15+s,y,z],r,r*.95,11);for(const q of [-1,1])k.in(q*1.15+s,y,z,()=>k.turn(e,[[r*.92,0],[r*.9,.006],[0,.006]],0,0,0,{n:11,rz:-q*PI/2}))}for(const s of [-1,1])for(const q of [-1,1])k.box(wood(0x7d6a52),s*.8,.42,q*.72,.07,.85,.07)})
export const pyramid=(c:number)=>yard(({k})=>{const m=M('glaze',c,{rough:.5,wear:.05});for(const [y,n] of [[.20,3],[.52,2],[.84,1]])for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i-(n-1)/2)*.42,z=(j-(n-1)/2)*.42;for(let q=0;q<7;q++)k.in(x,y,z,()=>k.ball(m,.09,0,0,[.11,.17,.10],7),{ry:q*2*PI/7});k.rod(M('bark',0x6a7a3a),[x,y+.15,z],[x+.03,y+.25,z],.02,.014,5)}})
// Organ pipes and barrels, ribbed, a crown of flowers on the oldest.
export const cactus=(h:number,n=5)=>woody(({k,l,r})=>{for(let i=0;i<n;i++){const a=i*2.4,q=i?.20+.13*sqrt(i):0,H=h*(i?.45+.45*r():1),R=.095+.03*r(),x=q*cos(a),z=q*sin(a);k.skin(M('glaze',i%2?0x5f8450:0x547a4a,{rough:.7,wear:0}),20,7,(u,v)=>{const t=-u*2*PI,w=R*(1+.13*cos(t*9))*(v>.86?sqrt(max(0,1-((v-.86)/.14)**2)):.86+.14*min(1,v*3));return [x+w*cos(t),H*v,z+w*sin(t)]},{t:.001,back:false,shade:(u)=>.72+.28*cos(u*2*PI*9)});if(i<2)l.dome('hibiscus',[x,H,z],[.09,.05,.09],5,.13,{bloom:true,tint:C(i?0xf4e6c0:0xe8457a),from:.2})}})
// A smock mill the height of a man on a horse: thatch, white boards, sails.
export const mill=(c=0xfbfaf4,trim=0x1f4e9c)=>yard(({k})=>{const m=painted(c,{wear:.5}),t=painted(trim,{wear:.4}),w=painted(0xef7d22,{wear:.4});prism(k,M('brick',0x9d5a45,{wear:.5}),[[.80,0],[.74,.55]],8,0,0,0);prism(k,t,[[.98,.55],[.98,.62],[.70,.62]],8,0,0,0);prism(k,M('reed',0x9a8460,{wear:.1}),[[.68,.62],[.44,2.15]],8,0,0,0);k.turn(t,[[.50,2.12],[.52,2.2],[.44,2.45],[.24,2.62],[0,2.66]],0,0,0,{n:14});k.box(t,0,1.0,.60,.34,.72,.06,{rx:-.14});k.box(m,0,1.62,.50,.22,.26,.05,{rx:-.14});k.rod(t,[0,2.28,.2],[0,2.32,.72],.06,.05,8);k.in(0,2.32,.72,()=>{for(let i=0;i<4;i++)k.in(0,0,0,()=>{k.box(w,0,.72,0,.05,1.44,.05);for(let j=0;j<7;j++)k.box(m,.13,.30+j*.17,.0,.24,.025,.02,{b:0});k.box(m,.25,.82,0,.025,1.1,.02,{b:0});k.skin(M('canvas',0xf3ead6,{wear:.1}),2,2,(u,v)=>[.03+.22*u,.30+1.05*v,.015+.02*sin(PI*u)],{t:.003})},{rz:i*PI/2+.4})})})
// Painted tiles on a white wall, a seat of stone along its foot.
export const tileWall=(w:number,h:number,art:Mat,cap:Mat,body=M('plaster',0xf8f5ec,{wear:.45,rough:.9}))=>piece(({k})=>{k.box(body,0,h/2,-.06,w,h,.24,{b:.02});k.box(cap,0,h+.03,-.06,w+.1,.07,.34,{b:.015});for(const s of [-1,1]){k.box(body,s*w/2,h/2+.10,-.06,.34,h+.2,.36,{b:.02});k.turn(cap,[[.20,h+.2],[.20,h+.26],[.10,h+.30],[.15,h+.42],[.10,h+.52],[0,h+.56]],s*w/2,0,-.06,{n:14})}const q=.42,n=max(1,round((w-.4)/q)),e=max(1,round((h-.62)/q)),u=(w-.4)/n,v=(h-.62)/e;for(const f of [0,PI])k.in(0,0,-.06,()=>{for(let i=0;i<n;i++)for(let j=0;j<e;j++)k.face(art,(i-(n-1)/2)*u,.56+v*(j+.5),.124,u-.006,v-.006)},{ry:f});k.box(cap,0,.42,.22,w-.3,.07,.42,{b:.015});for(let i=0;i<4;i++)k.box(body,(i-1.5)*(w-.7)/3,.20,.20,.16,.40,.34,{b:.012})})
// ---- spare fences and the crew's gear ----
export const spare=(v:number,w=2.9)=>piece(g=>spareFence(g.k,g.l,g.site,v,w))
export const wingRow=(v:number,n=4)=>piece(g=>spareWings(g.k,g.l,g.site,v,n))
// A trolley with poles for the jump-off, a handle to pull it by.
export const trolley=(n=11)=>piece(({k,site,r})=>{const m=iron(0x2f5a46,{wear:.6});for(const x of [-1.0,1.0]){k.box(m,x,.34,0,.06,.06,.86);for(const s of [-1,1]){k.box(m,x,.62,s*.42,.05,.56,.05);k.in(x,.17,s*.50,()=>{k.turn(M('rust',0x22201e,{rough:.9}),[[.08,-.045],[.16,-.045],[.17,0],[.16,.045],[.08,.045]],0,0,0,{n:14,rx:PI/2});k.turn(painted(0xe9c347),[[0,-.03],[.09,-.03],[.09,.03],[0,.03]],0,0,0,{n:10,rx:PI/2})})}}for(const s of [-1,1])k.box(m,0,.33,s*.28,2.2,.05,.05);k.rod(m,[1.1,.33,0],[1.95,.62,0],.02,.02,6);k.rod(m,[1.95,.62,-.2],[1.95,.62,.2],.018,.018,6);for(let i=0;i<n;i++){const row=i<5?0:i<9?1:2,q=row?row>1?i-9:i-5:i,c=[5,4,2][row],z=(q-(c-1)/2)*.135,y=.42+row*.105;stripes(k,[-1.6+.2*r(),y,z],[1.55+.2*r(),y,z],site)}})
export const poleHeap=()=>piece(({k,site,r})=>{for(const x of [-1,1])k.box(wood(0x8a7a66),x,.05,0,.10,.10,1.0);for(let i=0;i<7;i++){const a=i<4,z=a?(i-1.5)*.17:(i-5)*.17,y=a?.155:.265;stripes(k,[-1.65+.12*r(),y,z+.05*r()],[1.6+.12*r(),y,z-.05*r()],site)}})
export {bush,C,oak,stone,wood,mass,cask,water,blade,lilies}
