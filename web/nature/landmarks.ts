// Every cross-country fence is a landmark. A rider at a gallop has to see from a
// hundred metres what is coming, so each one has wings of its own idea, tall
// banners, red on the right and white on the left, a mown approach and people
// who have come to watch it. What the horse has to jump stays as it is: nothing
// solid stands between the flags, in the run-up or where a horse lands.
import * as T from 'three'
import {rand} from '../mesh'
import {inWater,waterAt} from '../../content/country'
import type {Course,Gate} from '../../content/courses'
import {sow,type Kind} from '../flora'
import {cast,roster} from '../crowd'
import {Kit,L,houseMaterial,type C} from '../wild-houses'
import type {Relief} from '../wild-relief'
import * as W from './wings'

// The flags stand .30 outside the judged width. Wings begin there.
export const gap=.30
const slateC:C=[.10,.105,.115]
// An idea: its name, its wings, whether it spans the fence, how much larger than drawn, and what stands behind it.
type Idea=readonly [name:string,wing:W.Wing,over?:boolean,size?:number,behind?:W.Wing]
// At sixty metres a thing of three metres is a dot between the ears. Wings are half as large again as life.
const grown=1.5
const own:Record<string,readonly Idea[]>={
 // Burghley has 22 fences and as many ideas. They follow the names in content/country.ts.
 autumn:[['Cider press',W.vats([.40,.265,.135]),false,1.55,W.firScreen()],['Picnic',W.parasols(),false,1.5,W.yewScreen()],['Harvest wagons',W.haywagon(),false,1.45,W.firScreen()],['Apple store',W.barnOver(),true],['Apple baskets',W.baskets(),false,1.5,W.yewScreen()],['Yew gate',W.yewArch(),true],['Trout',W.trout([.17,.21,.13],[.80,.66,.44]),false,2],['Woodshed',W.woodshed(),false,1.45,W.firScreen()],['Owls',W.owls(),false,1.6,W.firScreen()],['Lychgate',W.gableOver(),true],['Bee skeps',W.skeps(),false,1.7,W.yewScreen()],['Red squirrels',W.squirrels(),false,1.7,W.firScreen([.030,.056,.024],1.35)],['Stag gate',W.stagPiers(),false,1.6,W.yewScreen(undefined,undefined,.8)],['Battlements',W.turrets(),false,1.6,W.yewScreen()],['Urns',W.urns(),false,1.6,W.yewScreen()],['Wheelwright',W.wheels([.68,.60,.44],[.50,.045,.02]),false,1.7,W.yewScreen(undefined,undefined,1.15)],['Shepherd',W.hut([.50,.60,.52]),false,1.4,W.yewScreen()],['Swans',W.swans(),false,1.6],['Giant pumpkins',W.pumpkins(),false,1.5,W.paleScreen()],['Dovecotes',W.dovecotes(),false,1.6,W.yewScreen()],['Yew garden',W.topiary(),false,1.6,W.wallScreen()],['Garland arch',W.archOver(),true,1,W.yewScreen()]],
 alps:[['Ranch gate',W.ranchOver(),true],['Pine trunks',W.trunks([.19,.115,.070],[.70,.50,.29])],['Trout',W.trout([.16,.20,.17],[.66,.44,.33])],['Tipis',W.tipis()],['Hay wagon',W.haywagon([.36,.075,.035],[.62,.50,.16])],['Owls',W.owls([.45,.36,.25])],['Woodshed',W.woodshed([.16,.10,.065],[.66,.47,.27])],['Elk',W.stags([.50,.36,.20])],['Wagon wheels',W.wheels([.66,.46,.14],[.56,.12,.04])]],
 jungle:[['Canoes',W.canoes()],['Fruit baskets',W.baskets([[.72,.24,.02],[.74,.50,.04],[.30,.36,.05]])],['Thatched stall',W.huts()],['Great jars',W.jars([.56,.235,.105])],['Gate of palm thatch',W.gableOver([.42,.31,.15],[.40,.27,.14],L.thatch),true],['Parasols',W.parasols([.70,.50,.06],[.04,.22,.24])],['Pumpkins',W.pumpkins([[.68,.30,.05],[.30,.34,.10],[.60,.16,.03]])],['White urns',W.urns([.68,.66,.60])]],
 // The bright things of the seaside twice over, each time in other paint, and never the same two in a row.
 shore:[['Lighthouse',W.lighthouse(),false,1.7],['Tan sails',W.sails(),false,1.6],['Beach huts',W.beachhuts(),false,1.6],['Net loft',W.barnOver([.36,.13,.06],[.06,.056,.052],[[.70,.20,.02],[.66,.64,.58]]),true],['Blue sails',W.sails([.06,.16,.30],[.50,.08,.03]),false,1.7],['Parasols',W.parasols([.68,.66,.60],[.05,.17,.33]),false,1.5],['Swans',W.swans(),false,1.7],['Brancaster casks',W.casks([.30,.25,.19]),false,1.6],['Striped tower',W.lighthouse(),false,1.8],['White sails',W.sails([.66,.64,.58],[.05,.14,.11]),false,1.7],['Blue huts',W.beachhuts([[.05,.19,.33],[.62,.12,.05],[.66,.42,.05],[.06,.24,.17]]),false,1.6],['Boathouse',W.gableOver([.26,.21,.13],[.30,.235,.165],L.thatch),true],['Tan luggers',W.sails([.46,.11,.035],[.028,.026,.025]),false,1.6],['Red parasols',W.parasols([.68,.66,.60],[.46,.035,.025]),false,1.5],['Geese',W.swans([.70,.68,.62]),false,1.6],['Flint piers',W.piers([.25,.245,.23]),false,1.6]],
 blossom:[['Stone lanterns',W.lanterns()],['Sake barrels',W.casks([.60,.52,.38],[.64,.56,.42])],['Red parasols',W.parasols([.56,.05,.025],[.60,.075,.03])],['Farm gate',W.gableOver([.24,.20,.145],[.115,.080,.052],L.thatch),true],['Clipped pines',W.topiary([.045,.085,.028])],['Cranes',W.swans([.72,.71,.68])],['Blossom arch',W.archOver([.080,.130,.035],[[.72,.42,.50],[.74,.62,.64]],[.50,.045,.02]),true],['Tea jars',W.jars([.10,.17,.17])]],
 lavender:[['Aqueduct',W.archesOver([.50,.37,.235]),true],['Amphoras',W.jars()],['Wine vats',W.vats([.38,.21,.10],true)],['Cypress and stone',W.cones()],['Lemon baskets',W.baskets([[.74,.56,.05],[.72,.50,.03],[.40,.44,.06]])],['Garden urns',W.urns([.58,.45,.30])],['Wine cart',W.haywagon([.42,.10,.035],[.60,.42,.12],[.26,.20,.36])],['Gate piers',W.piers([.55,.42,.28],'urn')],['Parasols',W.parasols([.68,.62,.47],[.50,.30,.10])]],
 heather:[['Whisky casks',W.casks([.36,.205,.10])],['Castle gate',W.turrets([.34,.335,.32],[.05,.12,.34])],['Copper still',W.still()],['Stags',W.stags([.52,.40,.25])],['Cairns',W.cairns()],['Lych roof',W.gableOver(slateC,[.38,.27,.16]),true],['Salmon',W.trout([.12,.15,.17],[.60,.46,.40])],['Larch trunks',W.trunks([.20,.125,.080],[.68,.44,.25])],['Owls',W.owls()]],
 bluegrass:[['Horseshoes',W.horseshoes()],['Bourbon barrels',W.casks([.42,.235,.11])],['White dovecotes',W.dovecotes()],['Hay wagon',W.haywagon([.42,.05,.03],[.68,.66,.60])],['Rose arch',W.archOver([.055,.115,.024],[[.56,.022,.03],[.60,.05,.07]]),true],['Horse barn',W.barnOver([.055,.085,.070],[.68,.66,.60],[[.50,.03,.02]],L.shingle),true],['Box garden',W.topiary([.040,.090,.024])],['Limestone piers',W.piers([.50,.46,.38])],['Wagon wheels',W.wheels([.68,.66,.60],[.05,.16,.10])]]
}
export const ideaOf=(c:Course,g:Gate):Idea|undefined=>{const l=own[c.land??''];return l&&g.k&&g.num>0?l[(g.num-1)%l.length]:undefined}
// Metres of flower colour that belong to each place: two for a fence, no more.
type Dye=Parameters<typeof sow>[5]
const beds:Record<string,readonly Dye[]>={alps:[['yellow','white'],['violet','white'],['white','yellow'],['violet','lilac']],jungle:[['pink','rose'],['orange','yellow'],['rose','pink'],['red','yellow']],shore:[['white','white'],['pink','white'],['violet','white'],['white','yellow']],autumn:[['white','white'],['red','red'],['yellow','yellow'],['white','rose'],['orange','yellow']],blossom:[['pink','white'],['rose','pink'],['white','pink'],['pink','lilac']],lavender:[['violet','lilac'],['white','violet'],['violet','violet'],['red','pink']],heather:[['violet','lilac'],['white','lilac'],['violet','rose'],['yellow','white']],bluegrass:[['red','red'],['white','white'],['red','white'],['rose','red']]}

// The wind moves the banners. The step of the landscape sets the seconds.
export const flutter={value:0}
let cloth:T.MeshStandardMaterial|undefined
const silk=()=>{
 if(cloth)return cloth
 const m=cloth=new T.MeshStandardMaterial({name:'Banner cloth',vertexColors:true,side:T.DoubleSide,roughness:.78});m.onBeforeCompile=s=>{
  s.uniforms.flutter=flutter;s.vertexShader='attribute vec4 hang;uniform float flutter;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;{
   // hang: how far from the mast, how far down, the bearing of the cloth, a number of its own.
   float t=flutter+hang.w*7.,a=hang.x,g=.55+.45*sin(t*.61+hang.w*5.),w=sin(3.1*t-3.4*a-1.3*hang.y)*.10*a+sin(5.7*t-5.*a+2.1*hang.y)*.035*a;vec2 along=vec2(cos(hang.z),-sin(hang.z)),out_=vec2(sin(hang.z),cos(hang.z));
   transformed.xz+=out_*(w*(.6+g)+a*a*.22*g)-along*a*a*.10*g;transformed.y-=.05*a*a*(1.4-g)+.02*a*sin(3.7*t-2.*a);}`)
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n// Light comes through thin cloth.\ntotalEmissiveRadiance+=diffuseColor.rgb*.06;')
 };m.customProgramCacheKey=()=>'landmark-banner';return m
}
export function landmarks(root:T.Group,r:Relief,low:boolean){
 const {c}=r,colours=beds[c.land!]??beds.autumn,hang:number[]=[],pos:number[]=[],rgb:number[]=[],idx:number[]=[];let skin:T.Material|undefined
 for(const g of c.g){
  const idea=ideaOf(c,g);if(!idea||g===c.g.at(-1))continue
  const [name,wing,over,size=over?1:grown,behind]=idea,S=size,q=rand(g.num*6151+77),turn=Math.atan2(-g.d[0],g.d[1]),cs=Math.cos(turn),sn=Math.sin(turn),edge=g.w/2+gap,all=new Kit(),k0=c.fords?.includes(g.num)
  const world=(x:number,z:number)=>[g.p[0]+x*cs+z*sn,-g.p[1]-x*sn+z*cs] as const
  // Things in the water stand on the water, not on its bed.
  const floor=(X:number,Z:number)=>Math.max(r.height(X,-Z),(waterAt(c,X,-Z)??-99)-.05)
  const add=(side:number,x:number,z:number,spin:number,build:(k:Kit)=>void,{up=0,tip=0,size=1}={})=>{
   const o=new Kit();o.far=low;build(o);const a=Math.cos(spin),b=Math.sin(spin),e=Math.cos(tip),f=Math.sin(tip)
   // Whatever leans in over the flag is moved out until it stands clear. Only what spans the fence starts between the flags.
   if(x>0){let near=9;for(let i=0;i<o.p.length;i+=3)near=Math.min(near,(o.p[i]*a+(o.p[i+1]*f+o.p[i+2]*e)*b)*size);x+=Math.max(0,.05-near-x)}
   const [X0,Z0]=world(side*(edge+x),z),y=floor(X0,Z0)+up
   for(let i=0;i<o.p.length;i+=3){
    const turned=(px:number,py:number,pz:number):[number,number,number]=>{const Y=py*e-pz*f,Z=py*f+pz*e;return [side*(px*a+Z*b),Y,-px*b+Z*a]}
    const [u,v,w]=turned(o.p[i]*size,o.p[i+1]*size,o.p[i+2]*size),[nu,nv,nw]=turned(o.n[i],o.n[i+1],o.n[i+2])
    // A mirrored side turns its triangles round, so its normals point the other way as well.
    all.p.push(X0+u*cs+w*sn,y+v,Z0-u*sn+w*cs);all.n.push(side*(nu*cs+nw*sn),side*nv,side*(-nu*sn+nw*cs))
   }
   for(const v of o.m)all.m.push(v);for(const v of o.c)all.c.push(v)
  }
  for(const side of [-1,1] as const){
   const dye=colours[g.num%colours.length]
   const site=(S:number):W.Site=>({side,low,q,put:(x,z,spin,build,more={})=>add(side,x*S,z*S-g.l*.5,spin,build,{...more,up:(more.up??0)*S,size:(more.size??1)*S}),bed:(x,z,size,up=0,tall=1)=>{x*=S;z*=S;up*=S;size*=.4+.6*S;const [X,Z]=world(side*(edge+x),z-g.l*.5);if(up<.1&&inWater(c,X,-Z)&&!k0)return;const e=size*(.92+.16*q());sow(root,`bed${Math.floor(q()*3)}` as Kind,new T.Vector3(X,floor(X,Z)+up,Z),q()*6.28,new T.Vector3(e,e*1.15*tall,e),dye)}});wing(site(S));if(!k0)behind?.(site(1))
   // The mast: a peeled pole with a painted band, ten metres tall, and its long banner.
   const mx=over?name==='Yew gate'?6.6:5.4:3.1+1.75*S,mz=over?2.4:3.1,tall=10.4,ink:C=side>0?[.40,.006,.012]:[.66,.655,.63],[X,Z]=world(side*(edge+mx),mz),y=floor(X,Z)
   add(side,mx,mz,0,k=>{const n=low?6:9,w=(i:number,s:number,h:number):[number,number,number]=>[s*Math.sin(i/n*6.2832),h,s*Math.cos(i/n*6.2832)];for(const [h0,h1,s0,s1,t] of [[-.4,1.2,.058,.055,[.60,.59,.56]],[1.2,1.75,.056,.054,ink],[1.75,tall,.054,.034,[.60,.59,.56]]] as [number,number,number,number,C][])for(let i=0;i<n;i++)k.face(w(i,s0,h0),w(i+1,s0,h0),w(i+1,s1,h1),w(i,s1,h1),L.plain,t);W.round_(k,0,tall+.05,0,.075,.085,.075,L.plain,[.55,.40,.12],8,6);k.beam([0,tall-.10,0],[1.82,tall-.10,0],.035,L.plain,[.72,.71,.68])})
   const n=low?4:7,m=low?5:10,v0=pos.length/3,seed=q(),wide=1.8,long=5.4
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    // Two tails at the foot. The cloth hangs from a yard and is loose at its free edge.
    const u=i/n,cut=j===m?-.42*Math.abs(2*u-1):0,x=side*(.03+u*wide),h=tall-.13-long*(j/m)+(j===m?.42+cut:0);pos.push(X+x*cs,y+h,Z-x*sn);hang.push(u*.9*(.25+.75*j/m)+.25*j/m,j/m*long,turn+(side<0?Math.PI:0),seed);const v=j/m,band=v>.05&&v<.21?[.44,.30,.07]:side<0&&(v<.05||v>.88)?[.030,.055,.16]:ink;rgb.push(...band.map(v=>v*(.92+.16*Math.abs(Math.sin(i*1.3+j*.4)))))
    if(i<n&&j<m){const a=v0+j*(n+1)+i;if(side>0)idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);else idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
   }
  }
  people(r,g,low,q,world,add)
  const geo=all.geometry(),o=new T.Mesh(geo,skin??=houseMaterial(.25));o.name='Landmark '+g.num+' · '+name;o.castShadow=o.receiveShadow=true;geo.computeBoundingSphere();o.userData.far=low?200:300;root.add(o)
 }
 if(!idx.length)return
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(pos,3));f.setAttribute('color',new T.Float32BufferAttribute(rgb,3));f.setAttribute('hang',new T.Float32BufferAttribute(hang,4));f.setIndex(idx);f.computeVertexNormals();f.computeBoundingSphere()
 const o=new T.Mesh(f,silk());o.name='Fence banners';o.castShadow=!low;o.receiveShadow=true;root.add(o)
}
// Who is there: a judge on a chair under an umbrella with a table for the
// clipboard, a photographer beyond the landing, a couple with a rug on the grass.
function people(r:Relief,g:Gate,low:boolean,q:()=>number,world:(x:number,z:number)=>readonly [number,number],add:(side:number,x:number,z:number,spin:number,build:(k:Kit)=>void,more?:{up?:number,tip?:number,size?:number})=>void){
 const {c}=r,side=g.num%2?1:-1,edge=g.w/2+gap,dry=(x:number,z:number)=>{const [X,Z]=world(x,z);return !inWater(c,X,-Z)&&r.near(X,-Z)>5.2}
 const face=(X:number,Z:number)=>Math.atan2(g.p[0]-X,-g.p[1]-Z)
 const stand=(x:number,z:number,who:number,more={})=>{if(!dry(x,z))return;const [X,Z]=world(x,z);roster.push({x:X,y:r.height(X,-Z),z:Z,yaw:face(X,Z)+(q()-.5)*.3,size:1,phase:q()*6.28,shade:1,stand:true,who,dyed:true,...more})}
 for(const z of [6.6,9.5,-7.5]){
  const out=9.6-edge;if(!dry(side*9.6,z)||!dry(side*11,z))continue
  const paint:readonly [C,C]=([[[.70,.68,.62],[.055,.20,.12]],[[.70,.68,.62],[.52,.045,.03]],[[.70,.68,.62],[.045,.11,.30]],[[.72,.52,.07],[.70,.68,.62]]] as const)[g.num%4]
  add(side,out,z,0,k=>{
   // The umbrella leans against the sun, its panels in two colours.
   const n=low?8:12,p=(i:number,s:number,h:number):[number,number,number]=>[s*Math.cos(i/n*6.2832),h,s*Math.sin(i/n*6.2832)];k.beam([.55,0,-.2],[.55,2.55,-.2],.05,L.plain,[.55,.54,.50])
   for(let i=0;i<n;i++){const t=paint[i%2],o=(v:[number,number,number]):[number,number,number]=>[v[0]+.55,v[1]+v[0]*.10,v[2]-.2];k.face(o(p(i+1,1.45,2.18)),o(p(i,1.45,2.18)),o(p(i,.80,2.52)),o(p(i+1,.80,2.52)),L.plain,t);k.tri(o(p(i+1,.80,2.52)),o(p(i,.80,2.52)),o([0,2.66,0]),L.plain,t)}
   const dark:C=[.05,.075,.055];for(const a of [-1,1]){k.beam([a*.27,0,.24],[a*.27,.95,-.30],.035,L.plain,[.30,.30,.30]);k.beam([a*.27,0,-.28],[a*.27,.62,.22],.035,L.plain,[.30,.30,.30]);k.box(a*.30,.66,0,.05,.03,.46,L.boards,[.40,.28,.15])}k.box(0,.44,0,.52,.04,.46,L.plain,dark);k.face([-.26,.50,-.22],[.26,.50,-.22],[.26,.98,-.32],[-.26,.98,-.32],L.plain,dark)
   k.box(1.05,.68,.15,.75,.04,.5,L.boards,[.45,.32,.18]);for(const a of [-1,1])for(const b of [-1,1])k.box(1.05+a*.32,.34,.15+b*.2,.03,.68,.03,L.plain,[.3,.3,.3]);k.box(1.0,.71,.15,.23,.02,.32,L.plain,[.72,.71,.68]);W.round_(k,1.28,.78,.05,.05,.08,.05,L.plain,[.05,.14,.10],8,6)
  })
  const [X,Z]=world(side*9.6,z);roster.push({x:X,y:r.height(X,-Z)+.02,z:Z,yaw:face(X,Z),size:1,phase:q()*6.28,shade:.92,stand:false,who:(g.num*7+3)%cast.seated,dyed:true});stand(side*10.5,z-.75,cast.steward[g.num%3]);break
 }
 for(const z of [-9.5,-12,8.5])if(dry(-side*7.4,z)){stand(-side*7.4,z,cast.lens[g.num%3],{dyed:false,size:.96});break}
 // People come in twos and threes, a family with a child, friends who talk to each other while they wait.
 // Each group has a place of its own, well apart from the next, and nobody lines up along the rope.
 const spots=[[-side,11.5,10.2],[side,14.6,9.4],[-side,6.4,8.8],[side,-9.6,10.4],[-side,-14.5,9.6]] as const
 for(let i=0,n=low?2:4,k=g.num%2;n>0&&i<spots.length;i++){
  const [e,z0,x0]=spots[(i+k)%spots.length],x=e*(x0+1.4*q()),z=z0+1.8*(q()-.5);if(!dry(x,z)||!dry(x-e,z))continue;n--
  const m=2+Math.floor(q()*(low?2:3.4)),[CX,CZ]=world(x,z),turn=q()*6.28,kid=q()<.45?m-1:-1
  for(let j=0;j<m;j++){const a=turn+j*2.399+.5*q(),d=m<3?.42:.36+.40*Math.sqrt(j+.3),u=x+d*Math.cos(a),w=z+d*Math.sin(a),[X,Z]=world(u,w),talk=q()<.34&&j!==kid;if(!dry(u,w))continue
   roster.push({x:X,y:r.height(X,-Z),z:Z,yaw:talk?Math.atan2(CX-X,CZ-Z):face(X,Z)+(q()-.5)*.5,size:j===kid?.66+.12*q():.94+.10*q(),phase:q()*6.28,shade:1,stand:true,who:cast.country[(g.num*5+i*7+j*5)%12],dyed:true})}
 }
}
