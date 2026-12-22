// The coat. Relief, occlusion and pigment masks are baked from the sculpt
// along the lay of the hair. Colour, markings, sweat and dirt are mixed in
// the shader so that the six horses share one set of maps.
import * as T from 'three'
import {clip,rand} from './mesh'

// An envelope reconstructed from the official clock, stride phase and pace.
// Canter and gallop use one respiratory cycle per stride. Quieter gaits
// blend into the resting oscillator, which drifts a little between breaths.
export function breathing(seconds:number,phase:number,speed:number){
 const weight=clip((speed-3.1)/1.5)
 const quiet=Math.sin(2*Math.PI*seconds/3.47+.106*Math.sin(.91*seconds))
 return quiet*(1-weight)+weight*Math.sin(2*Math.PI*(phase-.18))
}
const maps:Partial<Record<'relief'|'pigment',T.Texture>>={}
let pending:Promise<void>|undefined
export function loadHide(){
 return pending??=Promise.all((['relief','pigment'] as const).map(async name=>{
  const img=new Image();img.src='./horse/'+name+'.webp';await img.decode()
  const t=maps[name]=new T.Texture(img);t.anisotropy=8;t.needsUpdate=true
 })).then(()=>{})
}
// One tile of white noise. Short strokes along the coat are integrated
// from it in the fragment shader where the camera is close enough.
let noise:T.DataTexture|undefined
function grain(){
 if(noise)return noise
 const data=new Uint8Array(256*256),r=rand(7706)
 for(let i=0;i<data.length;i++)data[i]=Math.floor(256*r())
 noise=new T.DataTexture(data,256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
 noise.generateMipmaps=true;noise.anisotropy=4;noise.needsUpdate=true
 return noise
}
type Coat={
 coat:number[],pale:number[],dark:number[]  // linear reflectance of the body, the soft parts and the points
 points:number,mealy:number                 // how far each mask reaches
 gloss:number,dapple?:number
 star?:boolean,stripe?:boolean,snip?:boolean
 socks:number[]                             // height of the white on LH, LF, RH and RF
}
const coats:Coat[]=[
 {coat:[.098,.0315,.0118],pale:[.205,.083,.034],dark:[.0115,.0088,.0078],points:1,mealy:.75,gloss:1,star:true,socks:[.205,0,0,0]},
 {coat:[.0115,.0088,.0076],pale:[.036,.021,.013],dark:[.0095,.0078,.0072],points:1,mealy:.8,gloss:1.15,socks:[0,0,0,0]},
 {coat:[.185,.054,.0165],pale:[.34,.14,.055],dark:[.120,.034,.0125],points:.72,mealy:.7,gloss:1.05,stripe:true,socks:[.23,0,0,0]},
 {coat:[.40,.385,.365],pale:[.56,.54,.50],dark:[.052,.049,.050],points:.82,mealy:.8,gloss:.72,dapple:1,socks:[0,0,0,0]},
 {coat:[.40,.225,.083],pale:[.60,.42,.23],dark:[.0125,.0095,.008],points:1,mealy:.75,gloss:.95,socks:[0,0,0,0]},
 {coat:[.034,.0165,.0092],pale:[.155,.064,.025],dark:[.0100,.0080,.0074],points:1,mealy:1,gloss:1.1,snip:true,socks:[.235,.165,.25,.15]}
]
export const coatOf=(mount:number)=>coats[mount]
export type Film={soil:T.Vector4,bed:T.Color}
export function hide(mount:number,low:boolean){
 const c=coats[mount]??coats[0]
 const state=new T.Vector3(),film:Film={soil:new T.Vector4(),bed:new T.Color(0x694f32)}
 const material:T.MeshPhysicalMaterial&{defines?:Record<string,unknown>}=new T.MeshPhysicalMaterial({
  color:0xffffff,roughness:.46,ior:1.5,
  anisotropy:.62,anisotropyRotation:Math.PI/2,
  sheen:.42,sheenRoughness:.42,sheenColor:new T.Color().setRGB(...c.coat as [number,number,number]).lerp(new T.Color(.5,.46,.4),mount===1?.05:mount===5?.10:.18)
 })
 if(maps.relief&&maps.pigment){
  material.normalMap=maps.relief
  material.defines={...material.defines,HIDE_RICH:low?0:1}
  material.onBeforeCompile=shader=>{
   const v=(a:number[])=>({value:new T.Vector3(...a as [number,number,number])})
   Object.assign(shader.uniforms,{pigmentMap:{value:maps.pigment},strands:{value:grain()},hideMotion:{value:state},
    coatTone:v(c.coat),paleTone:v(c.pale),darkTone:v(c.dark),reachOf:{value:new T.Vector4(c.points,c.mealy,c.gloss,c.dapple??0)},
    socks:{value:new T.Vector4(...c.socks as [number,number,number,number])},blaze:{value:new T.Vector3(c.star?1:0,c.stripe?1:0,c.snip?1:0)},
    soil:{value:film.soil},bed:{value:film.bed}})
   shader.vertexShader='varying vec3 restAt,restLay;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n restAt=position;restLay=tangent.xyz;')
   shader.fragmentShader=`
    varying vec3 restAt,restLay;
    uniform sampler2D pigmentMap,strands;uniform vec3 hideMotion,coatTone,paleTone,darkTone,blaze,bed;uniform vec4 reachOf,socks,soil;
    float hideHorn,hideBare,hideSweat,hideWhite,hideFine,hideAO;vec3 hideDye;
    float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float cloud3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
    // Nearest and second nearest cell. Dapples are pale discs in a dark net.
    vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;
     for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);
      vec3 o=g+vec3(h1(i+g),h1(i+g+17.3),h1(i+g+31.9))*.8+.1-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}
     return sqrt(vec2(a,b));}
   `+shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 mask=texture2D(pigmentMap,vNormalMapUv).rgb;
    hideAO=texture2D(normalMap,vNormalMapUv).b;
    vec3 R=restAt;float side=R.z<0.?0.:1.,front=step(0.,R.x);
    float px=length(fwidth(R));
    float cloudA=cloud3(R*9.)-.5,cloudB=cloud3(R*31.)-.5,cloudC=cloud3(R*vec3(110.,60.,110.))-.5;
    // Fine hair. Two projections keep strokes over the crest and the face.
    hideFine=0.;
    #if HIDE_RICH==1
    {
     float shown=1.-smoothstep(.0009,.0042,px);
     if(shown>0.){
      vec3 lay=normalize(restLay);
      vec2 p0=(R.xy+vec2(.68,-.58)*R.z)*6.8,ds=(lay.xy+vec2(.68,-.58)*lay.z)*.0125;
      hideFine=shown*(texture2D(strands,p0-2.*ds).r*.12+texture2D(strands,p0-ds).r*.23+texture2D(strands,p0).r*.30+texture2D(strands,p0+ds).r*.23+texture2D(strands,p0+2.*ds).r*.12-.5)*2.;
     }
    }
    #endif
    // Horn below the coronet, tilted towards the heel.
    float centre=front>.5?.699:-.710;
    float coronet=.070+.30*(R.x-centre)+.0035*cloudB+.002*cloudC;
    hideHorn=smoothstep(.0016,-.0016,R.y-coronet)*step(R.y,.14);
    float muzzle=smoothstep(1.375,1.455,R.x+.12*(1.52-R.y))*step(1.2,R.y);
    float dark=clamp(mask.r*reachOf.x,0.,1.),pale=clamp(mask.g*reachOf.y,0.,1.);
    float tone=(mask.b-.5);
    vec3 dye=mix(coatTone,paleTone,pale);
    // Warm and cool drift over the large muscles.
    dye*=1.+.20*cloudA+.10*cloudB;dye.r*=1.+.10*cloudA;
    if(reachOf.w>0.){
     vec3 q=R*vec3(15.5,16.5,14.)+.55*vec3(cloudA,cloudB,cloudA)+.25*vec3(cloudB,cloudA,cloudB);vec2 c=cells(q);
     // Round pale centres that run together where the coat has whitened.
     float disc=smoothstep(.62,.16,c.x+.10*cloudB)*smoothstep(.02,.30,c.y-c.x);
     float where=smoothstep(.70,1.05,R.y)*(1.-smoothstep(.45,1.0,R.x))*(.40+.60*smoothstep(.35,-.55,R.x))*(.75+.5*cloudA);
     float leg=smoothstep(1.02,.55,R.y);
     dye*=mix(1.06,.56+.62*disc,clamp(where,0.,1.)*.80);
     dye=mix(dye,vec3(.12,.115,.118)*(1.+.8*cloudA),leg*.62);
     dye*=1.+.35*tone;
    }
    dye=mix(dye,darkTone*(1.+.5*cloudA),dark);
    // Sun-bleached tips and shadowed roots along each strand.
    dye*=clamp(1.+1.2*tone+.42*hideFine,.4,1.8);
    // White markings show pink skin where the hair is thin.
    float limb=front>.5?(side<.5?socks.y:socks.w):(side<.5?socks.x:socks.z);
    float edge=limb+.016*cloudB+.010*tone+.012*cloudA-.02*(R.x-centre);
    hideWhite=limb>0.?smoothstep(.004,-.004,R.y-edge)*step(R.y,.5):0.;
    float bridge=smoothstep(1.17,1.21,R.x)*step(1.4,R.y);
    float ragged=.013*cloudB+.022*tone+.010*cloudC+.012*(cloud3(R*vec3(60.,24.,60.))-.5);
    // White hairs thin out among the brown along the edge of the star.
    float star=length(vec2(R.z*1.05+.005+.010*cloudA,(R.y-1.925)*.66+.22*abs(R.z)-.012*cloudA))+ragged*1.25+.030*tone;
    hideWhite=max(hideWhite,blaze.x*bridge*smoothstep(.0315,.0135,star+.0085*hideFine));
    float width=.010+.016*exp(-900.*(R.y-1.93)*(R.y-1.93))+.006*smoothstep(1.62,1.54,R.y)+.004*sin(R.y*21.);
    hideWhite=max(hideWhite,blaze.y*bridge*smoothstep(.003,-.003,abs(R.z+.004*sin(R.y*17.))-width+ragged)*smoothstep(1.985,1.955,R.y+.4*abs(R.z))*smoothstep(1.475,1.50,R.y));
    hideWhite=max(hideWhite,blaze.z*bridge*smoothstep(.0215,.017,length(vec2(R.z-.006,(R.y-1.555)*.7))+ragged));
    dye=mix(dye,vec3(.58,.545,.49)*clamp(1.+1.1*tone+.45*hideFine,.5,1.25),hideWhite);
    // Bare skin inside the nostrils, on the lips and round the eye.
    hideBare=clamp(smoothstep(.80,1.,mask.r)*muzzle+(1.-smoothstep(.10,.32,hideAO))*step(1.2,R.x),0.,1.);
    vec3 skin=mix(vec3(.026,.021,.021),vec3(.33,.155,.125),hideWhite*.8);
    dye=mix(dye,skin,hideBare*.65);
    // Neck, breast, flank and between the thighs darken as the horse works.
    float wet=max(max(exp(-dot((R-vec3(.78,1.55,0.))*vec3(3.,2.6,0.),(R-vec3(.78,1.55,0.))*vec3(3.,2.6,0.))),.9*exp(-dot((R.xy-vec2(.62,1.12))*vec2(4.4,3.6),(R.xy-vec2(.62,1.12))*vec2(4.4,3.6)))),.85*exp(-dot((R.xy-vec2(-.42,1.12))*vec2(4.6,3.8),(R.xy-vec2(-.42,1.12))*vec2(4.6,3.8))));
    hideSweat=clamp(hideMotion.y,0.,.9)*smoothstep(.18,.62,wet+.42*cloudA+.22*cloudB)*(1.-hideHorn);
    dye*=1.-.36*hideSweat;
    // Horn: tubules down the wall, growth rings, paler under a sock.
    {
     float a=atan(R.z-sign(R.z)*.167,R.x-centre+.02);
     float tubule=cloud3(vec3(a*62.,R.y*22.,3.))-.5,rings=cloud3(vec3(a*3.,(R.y-.30*(R.x-centre))*210.,7.))-.5;
     vec3 horn=mix(vec3(.036,.028,.023),vec3(.29,.205,.128),clamp(hideWhite*.95+.10+.35*max(0.,cloudA),0.,1.));
     horn*=1.+.55*tubule+.32*rings;horn=mix(horn,horn*1.6+.012,smoothstep(-.010,0.,R.y-coronet)*.6);
     dye=mix(dye,horn,hideHorn);
     float load=front>.5?(side<.5?soil.y:soil.w):(side<.5?soil.x:soil.z);
     float film=load*smoothstep(.075+.05*cloudA,.0,R.y)*clamp(.75+1.3*cloudB+.8*cloudC,0.,1.)+.10*smoothstep(.30,.02,R.y)*clamp(.5+cloudA+cloudB,0.,1.);
     dye=mix(dye,bed*(1.+.4*cloudC),clamp(film,0.,.85));
    }
    hideDye=dye;diffuseColor.rgb=dye;
   `).replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=roughness;
    roughnessFactor+=.10*hideFine-.10*tone-.13*hideSweat+.05*cloudA+.06*pale;
    roughnessFactor=mix(roughnessFactor,.40+.12*cloudB,hideBare*.8);
    // The rims of the lids are damp rather than mirror-bright.
    float rim=(1.-smoothstep(.10,.42,hideAO))*step(1.2,R.x)*(1.-muzzle);roughnessFactor=mix(roughnessFactor,.62,rim);
    roughnessFactor=mix(roughnessFactor,.46+.2*cloudC,hideHorn);
    roughnessFactor=clamp(roughnessFactor,.22,.9);
   `).replace('#include <normal_fragment_maps>',`
    vec3 hairN;{
     vec2 m=(texture2D(normalMap,vNormalMapUv).xy*2.-1.)*1.02;
     float flat_=mix(1.,.35,smoothstep(.0035,.012,px));
     hairN=vec3(m,sqrt(max(.05,1.-dot(m,m))));
     hairN.y+=.34*hideFine*(1.-hideHorn)*(1.-.7*hideBare);
     hairN.xy*=mix(flat_,1.,.6);
    }
    #if HIDE_RICH==1
    // The bare skin of the muzzle has a leathery grain with pits for hairs.
    float close_=hideBare*(1.-smoothstep(.0005,.0014,px));
    if(close_>.01){
     vec3 g=R*vec3(620.,560.,620.);float e0=cloud3(g)+.55*cloud3(g*2.3);
     vec3 d_=vec3(cloud3(g+vec3(.35,0.,0.))+.55*cloud3(g*2.3+vec3(.8,0.,0.)),cloud3(g+vec3(0.,.35,0.))+.55*cloud3(g*2.3+vec3(0.,.8,0.)),cloud3(g+vec3(0.,0.,.35))+.55*cloud3(g*2.3+vec3(0.,0.,.8)))-e0;
     hairN.x-=close_*.62*dot(d_,normalize(restLay));hairN.y-=close_*.62*dot(d_,vec3(0.,.6,sign(R.z)*.8));
    }
    #endif
    normal=normalize(tbn*hairN);
   `).replace('#include <lights_physical_fragment>',`
    #include <lights_physical_fragment>
    float furry=(1.-hideHorn)*(1.-.85*hideBare);
    material.anisotropy*=furry;
    material.alphaT=mix(pow2(material.roughness),1.,pow2(material.anisotropy));
    material.specularColor*=mix(.85,1.12*reachOf.z,furry)*(1.-.35*hideWhite);
    // A polished coat glints strand by strand, not as one sheet of satin.
    material.specularColor*=mix(1.,clamp(.86+2.4*hideFine+1.1*tone,.12,2.4),furry);
    material.sheenColor*=clamp(dot(hideDye,vec3(.3,.6,.1))/max(.004,dot(coatTone,vec3(.3,.6,.1))),.08,1.3)*furry*(1.-.6*hideSweat)*(.4+.6*hideAO);
    vec3 strandT=normalize(tbn[0]-normal*dot(tbn[0],normal));
    float returnWeight=furry*reachOf.z*(.55+.45*hideAO)*(1.-.5*hideWhite);
   `).replace('#include <lights_physical_pars_fragment>',`
    #include <lights_physical_pars_fragment>
    // Light that enters a strand, crosses it and returns. It takes the
    // colour of the pigment and lands lower than the surface glint.
    vec3 strandReturn(vec3 L,vec3 V,vec3 N,vec3 S,vec3 dye,float weight){
     vec3 H=normalize(L+V);float along=dot(H,normalize(S-N*.16)),across=dot(H,cross(N,S));
     float lobe=exp2(-22.*along*along-5.5*across*across);
     return pow(max(dye,vec3(0.)),vec3(.62))*lobe*weight*.235*saturate(dot(N,L)*1.15+.05);
    }
   `).replace('#include <lights_fragment_begin>',`
    #undef RE_Direct
    #define RE_Direct(L,P,N,V,C,M,R) RE_Direct_Physical(L,P,N,V,C,M,R);R.directSpecular+=L.color*strandReturn(L.direction,V,N,strandT,hideDye,returnWeight)
    #include <lights_fragment_begin>
    #undef RE_Direct
   `).replace('#include <aomap_fragment>',`
    vec3 open3=pow(vec3(max(hideAO,.02)),1.-.35*sqrt(hideDye));
    reflectedLight.indirectDiffuse*=open3;
    float seen=clamp(pow(dot(normal,normalize(vViewPosition))+hideAO,2.)-1.+hideAO,0.,1.);
    reflectedLight.indirectSpecular*=mix(seen,1.,.12)*mix(1.,.72,furry);
   `)
  }
  material.customProgramCacheKey=()=>'hide-1'+(low?'-low':'')
 }
 return {material,state,film}
}
