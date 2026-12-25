// A small jet trainer with two seats, one behind the other: straight tapered wings, tanks at their tips, intakes at the
// sides, a long bubble of glass. Drawn from the general form of such an aeroplane and in life size: 11 m long, 10.8 m
// from tank to tank. It looks to +x. Dark blue with a white line, white tanks, and green, white and red underneath.
import * as T from 'three'

// One cross section: where along the aeroplane, height of its middle, half its height, half its width.
type Cut=readonly [x:number,y:number,h:number,w:number]
const body:readonly Cut[]=[[5.50,-.13,.02,.02],[5.36,-.13,.10,.10],[5.0,-.11,.22,.21],[4.4,-.05,.38,.34],[3.5,.01,.54,.44],[2.3,.05,.69,.53],[1.0,.05,.76,.60],[-.6,.05,.76,.62],[-2.0,.09,.67,.57],[-3.3,.16,.52,.47],[-4.3,.21,.38,.37],[-5.0,.24,.27,.28]]
const nozzle:readonly Cut[]=[[-5.0,.24,.27,.28],[-4.98,.24,.21,.22],[-4.4,.24,.17,.18]]
// The seat behind is the higher one, so the glass rises to the back and falls quickly.
const glass:readonly Cut[]=[[3.55,.50,.02,.05],[3.15,.52,.26,.26],[2.5,.54,.50,.36],[1.6,.55,.66,.40],[.7,.56,.75,.41],[-.1,.56,.70,.39],[-.8,.56,.48,.32],[-1.5,.58,.22,.20],[-2.1,.60,.02,.04]]
const intake:readonly Cut[]=[[1.95,-.02,.40,.10],[1.86,-.02,.44,.16],[1.2,-.02,.46,.22],[.2,-.02,.44,.24],[-.9,.0,.38,.18],[-2.1,.02,.26,.04]]
const tank:readonly Cut[]=[[2.15,0,.01,.01],[2.0,0,.10,.10],[1.6,0,.20,.20],[.9,0,.27,.27],[-.3,0,.28,.28],[-1.2,0,.20,.20],[-1.75,0,.08,.08],[-1.95,0,.01,.01]]

export function jet(low:boolean){
 const P:number[]=[],K:number[]=[],I:number[]=[]
 const loft=(cuts:readonly Cut[],n:number,part:number,z=0,y=0,square=2)=>{
  const from=P.length/3
  cuts.forEach(([x,cy,h,w],j)=>{for(let i=0;i<n;i++){const a=i/n*6.28319,s=Math.sin(a),c=Math.cos(a),f=(Math.abs(s)**square+Math.abs(c)**square)**(-1/square);P.push(x,y+cy+h*c*f,z+w*s*f);K.push(part)}
   if(j)for(let i=0;i<n;i++){const a=from+(j-1)*n+i,b=from+(j-1)*n+(i+1)%n;I.push(a,b,a+n,b,b+n,a+n)}})
 }
 const n=low?8:18;loft(body,n,0,0,0,2.25);loft(nozzle,low?6:12,2);loft(glass,low?6:14,1);for(const s of [1,-1]){loft(intake,low?6:12,0,s*.60,0,2.8);loft([[1.90,-.02,.35,.06],[1.89,-.02,.01,.01]],low?6:10,2,s*.62)}
 // Wings, tail and fin: a true profile, blunt in front and sharp behind. at: leading edge, trailing edge, height, way out; up: the fin stands.
 const plane=(root:readonly number[],tip:readonly number[],thick:number,side:number,up=false,part=0)=>{
  const m=low?4:9,from=P.length/3
  for(const [e,at] of [root,tip].entries()){const [f,b,y,z]=at,c=f-b;for(let i=0;i<2*m;i++){
   // Round the profile once, from the sharp edge over the back to the front and back underneath.
   const u=i<=m?i/m:(2*m-i)/m,t=.5+.5*Math.cos(u*Math.PI),x=f-c*t,h=thick*c*(1.48*Math.sqrt(t)-.63*t-1.76*t*t+1.42*t**3-.51*t**4)*(i<=m?1:-.8)*(e?.85:1);up?P.push(x,y,h):P.push(x,y+h,z*side);K.push(part)}}
  for(let i=0;i<2*m;i++){const a=from+i,b=from+(i+1)%(2*m),c=a+2*m,d=b+2*m;side>0!==up?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
  // The end is closed.
  for(let i=1;i<2*m-1;i++){const a=from+2*m;side>0!==up?I.push(a,a+i+1,a+i):I.push(a,a+i,a+i+1)}
 }
 for(const s of [1,-1]){plane([1.35,-1.45,-.42,.35],[.62,-.72,-.20,5.0],.125,s);loft(tank,low?6:12,3,s*5.12,-.18);plane([-3.55,-4.95,.40,.15],[-4.10,-4.98,.44,2.1],.09,s)}
 plane([-2.35,-4.85,.45,0],[-4.02,-5.05,2.62,0],.085,1,true)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('part',new T.Float32BufferAttribute(K,1));g.setIndex(I);g.computeVertexNormals();return g
}
export function coat(){
 const m=new T.MeshStandardMaterial({roughness:.34,metalness:0,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float part;varying vec3 own_,way_;varying float part_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nown_=position;way_=normal;part_=part;')
  s.fragmentShader='varying vec3 own_,way_;varying float part_;\n'+s.fragmentShader.replace('#include <map_fragment>',`{vec3 p=own_,c=vec3(.010,.030,.115);vec3 w=normalize(way_);float wing=step(.75,abs(p.z))*step(-2.,p.x),line=abs(p.y-(.10+.012*p.x+.16*smoothstep(2.,5.,-p.x)));
    // A white line along the side that gets thin in front.
    c=mix(c,vec3(.62),smoothstep(.012,-.012,line-.085*smoothstep(5.2,2.6,p.x))*(1.-wing)*step(p.y,1.));
    // Underneath: green on the left, white in the middle, red on the right. The front of the wing stays blue.
    vec3 flag=p.z<-1.75?vec3(.020,.185,.070):p.z>1.75?vec3(.440,.022,.026):vec3(.60);
    c=mix(c,flag,step(w.y,-.25)*wing*step(p.x,.98-.13*abs(p.z)));c=mix(c,flag,step(w.y,-.25)*step(p.x,-3.4)*step(.5,abs(p.z)));
    // White at the top of the fin and on the tanks, black before the glass, where the pilot looks over it.
    c=mix(c,vec3(.62),step(1.95,p.y)*step(p.x,-2.));c=mix(c,vec3(.012),step(3.2,p.x)*step(p.x,4.9)*smoothstep(.55,.72,w.y));
    if(part_>2.5)c=mix(vec3(.62),vec3(.010,.030,.115),step(1.35,p.x));if(part_>.5&&part_<1.5)c=mix(vec3(.010,.012,.014),vec3(.02),step(.96,abs(sin(p.x*1.9+.35))));if(part_>1.5&&part_<2.5)c=vec3(.006);
    // Joints of the sheets.
    float seam=min(abs(fract(p.x*.83)-.5),abs(fract(p.z*.62+.2)-.5)/max(.02,step(.8,abs(p.z))));c*=1.-.22*smoothstep(.012,.004,seam)*step(part_,.5);
    diffuseColor.rgb=c;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=part_>.5&&part_<1.5?.06:part_>1.5&&part_<2.5?.9:roughness;')}
 m.customProgramCacheKey=()=>'jet-trainer';return m
}
