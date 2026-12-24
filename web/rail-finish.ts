import * as T from 'three'
import {weathered} from './wear'
import {ageOf} from './arena/wear'

// Gloss enamel on turned timber. Cups rub the ends, hooves the middle.
// How much of both there is depends on how long the poles have been with the place.
export const railFinish=(site?:number)=>{
 const age=site===undefined?.3:ageOf(site),m=weathered(new T.MeshStandardMaterial({name:'Painted jumping pole',vertexColors:true,roughness:.36}),{pole:true,grain:.8,chips:site===undefined?.75:.55+.62*ageOf(site),grime:site===undefined?.45:.28+.38*ageOf(site)}),wear=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),n=(v:number)=>v.toFixed(3)
 m.onBeforeCompile=(s,r)=>{
  wear.call(m,s,r)
  // A pole of four metres is never quite straight, and never quite dry: it opens along
  // the grain, and the side it lay on keeps the colour of the sand.
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>','if(abs(normal.x)<.5)transformed.z+=.007*(1.-4.*(uv.x-.5)*(uv.x-.5));\n#include <project_vertex>')
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`{
    float L=wearAt.x,turn=wearA.y,fine=fwidth(turn)*.32,split=0.;
    for(int i=0;i<4;i++){
     float k=float(i),line=k*.382+.09*sin(k*5.1+turn*0.)+.011*sin(L*2.7+k*2.)+.0035*sin(L*13.+k*5.),away=abs(fract(turn-line+.5)-.5)*.32;
     float open_=smoothstep(.10,.75,sin(L*(1.05+.21*k)+k*2.4))*${n(.55+.45*age)},wide=.0011*open_;
     split=max(split,open_*(1.-smoothstep(wide,wide+max(fine,.0004),away))*min(1.,.0016/max(fine,.0004)));
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.040,.028),split*.85);
    float lay=1.-smoothstep(.07,.19,abs(fract(turn-.70+.5)-.5)),sand=texture2D(wearMap,vec2(L*.7,turn*.9)).b*.6+texture2D(wearMap,vec2(L*3.1,turn*2.7)).g*.4;
    float soil=lay*smoothstep(.34,.70,sand);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(.17,.125,.075),soil*${n(.24+.20*age)});
    // Brush marks: fine lines along the pole that catch the light.
    float hair=sin(turn*420.+3.*sin(L*2.)+5.*texture2D(wearMap,vec2(L*.23,turn*3.)).r);
    diffuseColor.rgb*=1.+.030*hair*(1.-smoothstep(.003,.012,fwidth(turn)));
    wearRough+=.25*soil+.3*split;wearHigh-=.0012*split;
   }
   #include <roughnessmap_fragment>`)
 }
 m.customProgramCacheKey=()=>key()+'split'
 return m
}
