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
   // Where the saw went through: rings about a heart that is never in the middle, checks
   // that opened as it dried, the brush that ran over the edge. Some ends were painted with
   // the rest, some have a plug of black rubber. Drawn, so that no vertex leaves its place.
   if(abs(normalize(wearN).x)>.7){
    vec2 e=wearAt.yz/.051;float own=wearA.y-.5-.17*e.y,seed=fract(own*7.13+.31*step(0.,wearN.x)),far=length(e);
    vec2 heart=.34*vec2(cos(seed*40.),sin(seed*40.)),q=e-heart;float a=atan(q.y,q.x),R=length(q*vec2(1.,.92)),beat=30.+14.*seed;
    float fine2=1.-smoothstep(.25,.9,fwidth(R)*beat*.32),ring=.5+.5*sin(R*beat+1.1*sin(a*3.+seed*20.)+.5*sin(a*7.));
    vec3 wood=mix(vec3(.30,.205,.120),vec3(.150,.095,.052),mix(.45,ring*ring,fine2));
    wood=mix(wood,vec3(dot(wood,vec3(.33)))*1.05,${n(.25+.45*age)});
    float open2=0.;for(int i=0;i<3;i++){float k=float(i),at=seed*6.28+k*2.2+.3*sin(k*5.+seed*9.),d=abs(fract((a-at)/6.283+.5)-.5)*6.283*R;open2=max(open2,(1.-smoothstep(.012,.012+max(.03,fwidth(R)*1.5),d))*step(R,.55+.4*fract(seed*5.+k*.37)));}
    wood=mix(wood,vec3(.028,.020,.014),open2*.85);
    float lap=smoothstep(.80,.90,far+.05*sin(a*5.+seed*30.)+.03*sin(a*13.));
    float dirt=smoothstep(.35,.8,texture2D(wearMap,e*.11+seed).b);
    vec3 end_=mix(wood,diffuseColor.rgb,lap*.9);
    if(seed>.80){end_=mix(vec3(.022,.023,.025),vec3(.045),smoothstep(.70,.74,far)*(1.-smoothstep(.80,.84,far)))*(1.+.5*(1.-smoothstep(.0,.16,far)));dirt*=1.6;}
    else if(seed>.52)end_=mix(diffuseColor.rgb*(.86+.10*ring*fine2),wood,.18+.55*open2);
    diffuseColor.rgb=mix(end_,end_*.55+vec3(.085,.062,.037),dirt*${n(.30+.30*age)});wearRough+=.38;
   }
   #include <roughnessmap_fragment>`)
 }
 m.customProgramCacheKey=()=>key()+'split-end'
 return m
}
