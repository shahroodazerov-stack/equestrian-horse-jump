import * as T from 'three'
import {rand,V,box} from './mesh'
import {standees} from './crowd'

// Each pane looks into a room of its own, drawn by following the line of
// sight to its walls, with people, lamps and blinds inside. By day the room
// is a hundredth as bright as the lawn, so mostly the sky shows, bent a
// little differently by every sheet of glass.
// `line`: how high the far side of the ring stands in the mirror, as the sine of its height. `through`: the share of the light
// that a clear pane lets through. Sun glass keeps half of it, and only then does one see from across the ring that it is there.
// `far`: what stands below that line, as light as the mirror shows it, where it is not trees and a stand in the shade.
// line: how high the skyline in the mirror is. through: how much one sees through it. far: what is mirrored under that line.
// lift: the mirror looks so much higher into the sky, where the photographed one has hills that do not stand here.
// lamps: the colour of the light inside after dark, where it is not that of an ordinary room.
// tent: behind all these panes lies one hall under cloth, with tables in rows: its floor, how deep it is, how high the lining hangs.
export type Pane={lamps?:readonly [number,number,number],tent?:readonly [number,number,number],line?:number,through?:number,far?:readonly [number,number,number],lift?:number,
 // From dusk on: how light the rooms are, 1 the usual house with people in it. Offices beside a floodlit ring are black to the lens.
 late?:number,
 // Over the skyline of trees stand houses, some of them high, as in the panes round a ring in a city.
 town?:boolean}
function glass(sky:Record<string,T.IUniform>|undefined,night:boolean,indoor:boolean,clear:boolean,dusk=false,coat=0,{line,through=1,far,lift=0,lamps,tent,late=1,town}:Pane={}){
 // The panes of a tent are toughened glass in frames: each hangs a little askew, none is bent like old glass, or the clouds in it are drawn with a comb.
 const wave=tent?'.0012':'.006',open=!!sky?.plate&&!indoor,day=open&&!night,people=standees()
 const m=new T.ShaderMaterial({name:'Glass',transparent:clear,depthWrite:!clear,
  defines:{...(open?{SKY:''}:{}),...(indoor?{HALL:''}:{}),...(clear?{CLEAR:''}:{}),...(people?{PEOPLE:''}:{}),...(tent&&!clear?{TENT:''}:{})},
  uniforms:{tent:{value:V(...(tent??[0,1,1]))},people:{value:people??null},plate:sky?.plate??{value:null},azimuth:sky?.azimuth??{value:0},bias:sky?.bias??{value:1},gain:sky?.gain??{value:0},
   sun:sky?.sun??{value:V(0,1,0)},disc:sky?.disc??{value:0},tint:sky?.tint??{value:V(1,1,1)},
   outside:{value:day?1.5:(indoor?.55:.25)*late},inside:{value:day?dusk?2.1*late:.24:(indoor?.75:.62)*late},lamp:{value:day?dusk?4*late:1.1:2.6},warm:{value:night&&lamps?V(...lamps):dusk?V(1,.72,.42):V(1,.93,.82)},
   coat:{value:night?0:coat},around:{value:day?far?V(...far):coat?V(.17,.205,.215):V(.075,.085,.055):V(.03,.03,.035)}},
  vertexShader:`attribute vec4 at;attribute float kind;varying vec4 pane;varying float seed;varying vec3 along,out_,place;
   void main(){pane=at;seed=kind;out_=normal;along=normalize(cross(vec3(0.,1.,0.),normal));vec4 w=modelMatrix*vec4(position,1.);place=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec4 pane;varying float seed;varying vec3 along,out_,place;
   uniform sampler2D people,plate;uniform float azimuth,bias,gain,disc,outside,inside,lamp,coat;uniform vec3 sun,tint,around,warm,tent;
   float h1(float n){return fract(sin(n*91.7+3.1)*43758.5453);}
   float soft(float e,float w){return smoothstep(-w,w,e);}
   vec3 heavens(vec3 d){
    #ifdef SKY
    float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);
    vec3 x=min(pow(textureLod(plate,vec2(u,max(.0008,e)),0.).rgb,vec3(2.2)),.9975);vec3 c=x/(1.-x)*gain;
    float a=acos(clamp(dot(d,sun),-1.,1.))*57.3;
    return c+tint*disc*(6.*smoothstep(.9,.3,a)+.12*exp(-a/2.6));
    #else
    return around*1.4;
    #endif
   }
   void main(){
    vec3 eye=normalize(place-cameraPosition),n=normalize(out_);
    float k=floor(seed*1024.)+.5,front=max(.02,-dot(eye,n));
    #if defined(TENT)
    // A tent of a show is one hall from end to end. Lamps on the floor wash the folds of the lining along the back, bulbs hang in
    // rows over the tables, and between those and the glass sit the guests, dark against the wall behind them.
    vec3 d=vec3(dot(eye,along),eye.y,front),p=vec3(dot(place,along),place.y-min(tent.x,place.y-pane.y-.05),0.);/* a hall that lies lower than the others has its floor where its own panes begin */
    float up=(tent.z-p.y)/max(d.y,1e-4),down=p.y/max(-d.y,1e-4),back=tent.y/d.z,t=min(back,min(up,down));vec3 q=p+d*t,cloth=vec3(.60,.585,.56),room;
    float bay=floor(q.x/2.7),u_=(fract(q.x/2.7)-.5)*2.7+.5*(h1(bay)-.5),wide_=.30+.30*max(q.y,0.),wash=exp(-u_*u_/(wide_*wide_))*exp(-max(q.y,0.)*.40)*(.55+.6*h1(bay+3.)),pleat=.80+.20*sin(q.x*31.+2.*sin(q.x*5.3));
    if(t==back){room=cloth*pleat*(warm*wash*.42+warm*.034);
     // A door to the kitchen stands open somewhere, and a counter runs along a third of the wall.
     float bar=soft(2.3-abs(fract(q.x/13.7+.3)-.5)*13.7,.02);room=mix(room,vec3(1.,.80,.56)*(.030+.075*soft(q.y-1.12,.01)*soft(2.25-q.y,.01)*(.35+.65*h1(floor(q.x*8.)+floor(q.y*2.4)*17.))),bar*soft(2.3-q.y,.02));}
    else if(t==up){float sag=.5+.5*cos(q.x*6.2831853/5.2);room=cloth*warm*(.022+.085*exp(-(tent.y-q.z)*.42))*(.55+.45*sag);}
    else room=vec3(.05,.045,.04)*(.02+.10*exp(-(tent.y-q.z)*.5))*warm;
    float dayIn=outside*.17;room+=cloth*(t==down?.35:t==up?.75:pleat*.6)*dayIn*exp(-q.z*.21)*.3183;
    for(int i=3;i>=0;i--){
     float row=float(i),zt=1.5+row*2.6+.5*h1(row*3.1+2.),to=zt/d.z;vec3 o=p+d*to;if(to>t)continue;
     // Bulbs on a wire, one table apart.
     {float cell=floor(o.x/1.9+row*.37),a=(fract(o.x/1.9+row*.37)-.5)*1.9,h=o.y-(tent.z-.62-.10*h1(cell+row));float r=length(vec2(a,h)),px=max(length(fwidth(o))*.7,.004),w=.04+px;room+=vec3(1.,.76,.48)*inside*(1.9*.0016/(w*w)*exp(-r*r/(w*w)*1.4)*(1.+px*9.)+.06*exp(-r*r/.035));}
     float cell=floor(o.x/2.3+row*.61),a=(fract(o.x/2.3+row*.61)-.5)*2.3;float hush=exp(-zt*.21)*dayIn+inside*.085;
     #ifdef PEOPLE
     for(int j=0;j<2;j++){
      float f=cell*3.7+row*19.3+float(j)*7.1;if(h1(f+10.)>.80)continue;float s_=(float(j)*2.-1.)*(.46+.16*h1(f+11.));vec2 v=vec2((a-s_)/.977+.5,(o.y+(h1(f+15.)<.75?.46:0.))/1.954+.02);if(v.x<.02||v.x>.98||v.y<.02||v.y>.98)continue;
      float who=floor(h1(f+12.)*16.)*8.+step(.5,h1(f+13.))*(h1(f+14.)>.5?1.:7.);vec2 at_=(vec2(mod(who,16.),floor(who/16.))+vec2(v.x,1.-v.y))*vec2(.0625);vec4 s=texture2D(people,vec2(at_.x,1.-at_.y));
      room=mix(room,s.rgb*(hush*vec3(1.,.90,.78)+warm*.006),smoothstep(.35,.65,s.a));
     }
     #endif
     {float top=soft(.76-o.y,.006)*soft(.82-abs(a),.01);room=mix(room,vec3(.62,.60,.56)*hush*(.45+.55*smoothstep(.1,.74,o.y))*(.85+.15*sin(a*37.)),top);
      vec2 c=vec2(a-.2*(h1(cell+row*5.)-.5),o.y-.86);room+=vec3(1.,.62,.28)*inside*(.9*smoothstep(.022,.012,length(c*vec2(1.,.6)))+.05*exp(-dot(c,c)/.02))*step(.3,h1(cell*1.7+row));}
    }
    #elif !defined(CLEAR)
    // Room space: x along the wall, y up from its floor, z into the house.
    vec3 d=vec3(dot(eye,along),eye.y,front),p=vec3(pane.xy,0.);
    float deep=3.6+2.8*h1(k),floor_=min(.5,.25*pane.w),roof=pane.w+.35;
    vec3 far=vec3(d.x>0.?pane.z:0.,d.y>0.?roof:-floor_,deep),t3=(far-p)/(abs(d)+1e-4)*sign(vec3(d.x,d.y,1.))*vec3(1.);
    t3=abs((far-p)/max(abs(d),1e-4));
    float t=min(t3.x,min(t3.y,t3.z));vec3 q=p+d*t;
    float grey=.40+.32*h1(k+1.);vec3 wall=mix(vec3(grey),vec3(.40,.27,.16),step(.62,h1(k+2.))*.75)*vec3(1.,.97,.91),c=wall;
    float glow=0.;
    if(t==t3.y){
     if(d.y>0.){vec2 g=abs(fract(vec2(q.x/1.6,q.z/1.7))-.5);glow=soft(.17-g.x,.02)*soft(.33-g.y,.02);c=vec3(.62);}
     else c=mix(vec3(.13,.085,.055),vec3(.16,.16,.17),step(.5,h1(k+3.)))*(.8+.3*step(.5,fract(q.x*3.)));
    }else if(t==t3.z){
     float door=pane.z*(.2+.6*h1(k+4.));vec2 e=vec2(abs(q.x-door)-.46,q.y+floor_-2.05);
     c=mix(c,vec3(.17,.10,.06),soft(-max(e.x,e.y),.02));
     vec2 f=abs(vec2(q.x-pane.z*h1(k+5.),q.y+floor_-1.65))-vec2(.42,.31);
     float pic=soft(-max(f.x,f.y),.015);c=mix(c,mix(vec3(.07),vec3(.45,.42,.34),soft(-max(f.x,f.y)-.05,.01))*(.6+.6*h1(floor(q.x*9.)+floor(q.y*7.)+k)),pic*step(.3,h1(k+6.)));
    }
    // Daylight falls off behind the sill. The lamps reach every corner.
    float day=exp(-q.z*.55)*outside*.17,lit=inside*(.55+.45*q.y/roof)+day;
    vec3 room=c*lit*warm*.3183+glow*lamp*warm*vec3(1.,.97,.90);
    #ifdef HALL
    // Behind the arches of a hall no daylight reaches the walls. Their corners lie in the shade,
    // and one lamp on the wall at the back lights the plaster round it, as in a cloakroom.
    vec3 near_=min(q+vec3(0.,floor_,0.),vec3(pane.z,roof+floor_,deep)-q-vec3(0.,floor_,0.)),nook=1.-.50*exp(-max(near_,0.)/.7);
    vec3 bulb=vec3(pane.z*(.28+.44*h1(k+31.)),min(3.5+.6*h1(k+32.),roof-.6)-floor_,deep-.30),to=q-bulb;float on=step(.18,h1(k+33.));
    room*=2.*nook.x*nook.y*nook.z;room+=on*c*vec3(1.,.80,.56)*.62/(.70+dot(to,to));
    room+=on*vec3(1.,.82,.58)*1.5*soft(.10-length(cross(d,bulb-p)/length(d)),.018);
    #endif
    room*=mix(.30,1.,step(.22,h1(k+7.)));
    // A table, and whoever stands behind it.
    float zt=1.1+.8*h1(k+8.),tt=zt/d.z;vec3 b=p+d*tt;
    #ifdef PEOPLE
    for(int i=0;i<2;i++){
     float f=float(i)*3.7+k,zp=zt+.5+.9*h1(f+9.);if(h1(f+10.)>.62)continue;
     vec3 o=p+d*(zp/d.z);vec2 v=vec2((o.x-pane.z*(.12+.76*h1(f+11.)))/.977+.5,(o.y+floor_)/1.954+.02);
     if(v.x<.02||v.x>.98||v.y<.02||v.y>.98||o.y>roof)continue;
     float who=floor(h1(f+12.)*16.)*8.+step(.5,h1(f+13.))*(h1(f+14.)>.5?1.:7.);
     // The sheet lies the right way up, its first row at the top, as in web/crowd.ts.
     vec2 at_=(vec2(mod(who,16.),floor(who/16.))+vec2(v.x,1.-v.y))*vec2(.0625);vec4 s=texture2D(people,vec2(at_.x,1.-at_.y));
     float l=inside*.8+exp(-zp*.55)*outside*.2;room=mix(room,s.rgb*l*vec3(1.,.94,.84)*.3183,smoothstep(.35,.65,s.a));
    }
    #endif
    float top=.74-floor_;
    if(b.y<top&&h1(k+15.)<.7)room=mix(room,mix(vec3(.55,.53,.49),vec3(.12,.075,.045),step(.4,h1(k+16.)))*(inside*.6+exp(-zt*.55)*outside*.17)*.3183,soft(top-b.y,.02)*soft(b.y-top+.3,.02));
    // Blinds drawn to the heights people left them at. Nobody hangs one in an arch of seven metres.
    // A wide window has several, each with a gap beside it and a dark hem.
    float part=max(1.,floor(pane.z/1.25+.5)),slat=floor(pane.x/pane.z*part),own=k+slat*2.3,across=fract(pane.x/pane.z*part)*pane.z/part;
    float drop=h1(k+17.)<.42&&h1(own+17.)<.7?.10+.62*h1(k+18.)+.16*h1(own+18.):0.,rise=pane.y/pane.w-1.+drop,blind=step(pane.w,5.)*soft(rise,.004)*soft(min(across,pane.z/part-across)-.018,.003);
    vec3 cloth=mix(vec3(.62,.59,.52),vec3(.50,.52,.53),h1(k+19.))*(outside*.30+inside*.35)*.3183*(.90+.10*sin(pane.y*260.)*smoothstep(.012,.003,fwidth(pane.y)));
    cloth*=(1.-.5*soft(.026-rise*pane.w,.003))*(.78+.22*smoothstep(0.,.5,rise*pane.w));
    float side=h1(k+20.)<.35?1.:0.,folds=.8+.2*sin(pane.x*46.+2.*sin(pane.x*9.)),cur=side*soft(max(.13-pane.x/pane.z,pane.x/pane.z-.87),.004);
    room=mix(room,cloth,blind*.94);room=mix(room,vec3(.42,.38,.33)*folds*(outside*.35+inside*.3)*.3183,cur*(1.-blind));
    #endif
    // Float glass is flat only on average.
    vec3 bow=
    #ifdef CLEAR
    // A pane that one looks through is a new one and hangs straight.
    ${town?'.05*':'.3*'}
    #endif
    (along*(h1(k+21.)-.5)*.030+vec3(0.,(h1(k+22.)-.5)*.026,0.)+along*${wave}*sin(pane.y*2.7+k)+vec3(0.,${wave}*sin(pane.x*2.1+k*1.7),0.));
    vec3 r=reflect(eye,normalize(n+bow));
    float f=.115+coat+(.885-coat)*pow(1.-front,5.);
    // Below the skyline stand the far side of the ring and the ground.
    float line=${line===undefined?'(coat>.0?.042:.085)':line.toFixed(4)}+(coat>.0?.006:.03)*sin(atan(r.z,r.x)*7.)+.012*sin(atan(r.z,r.x)*31.)${town?'*.5':''};${town?`
    line-=.022*sin(atan(r.z,r.x)*7.);{float a_=atan(r.z,r.x)*57.3,i_=floor(a_/1.7),j_=floor(a_/.62);line+=.020*h1(i_+3.)*step(.45,h1(i_))+.010*h1(j_+8.);line+=.034*step(.90,h1(floor(a_/2.1)+17.));}`:''}
    ${town?'// A front that leans towards the ring, behind a deep roof, throws back less of the sky than a pane that stands free.\n    f=.075+.925*pow(1.-front,5.);':''}
    vec3 mirror=mix(around*(r.y>0.?${far?'.95+.10':'.62+.25'}*sin(atan(r.z,r.x)*83.)*sin(r.y*160.):${far?'1.':'1.55'}),${town?'min(vec3(.62,.80,.98),heavens(normalize(vec3(r.x*.5-.2,r.y*1.2+.06,r.z))))':`heavens(normalize(r+vec3(0.,${(1e-4+lift).toFixed(4)},0.)))`},smoothstep(line-.012,line+.012,r.y));
    #ifdef CLEAR
    ${through<1?`// What the pane keeps, and a trace of green from its edge. The rest is what stands behind it.
    {float keep=1.-${through.toFixed(3)}*(1.-f);gl_FragColor=vec4((mirror*f+around*.10*vec3(.80,1.,.98))/keep,keep);}`:'gl_FragColor=vec4(mirror,clamp(f+.05,0.,1.));'}
    #else
    gl_FragColor=vec4(room*(.80-coat*1.6)*mix(vec3(1.),vec3(.72,.95,1.),min(1.,coat*4.))+mirror*f,1.);
    #endif
    #include <colorspace_fragment>
   }`})
 return m
}
export function pane(...args:Parameters<typeof box>){
 box(...args).userData.glazed=true
}
// `coat`: how much more than plain glass the panes throw back, for the grey sun glass of a new house.
export function glazing(sc:T.Scene,root:T.Group,night:boolean,indoor:boolean,name='Gallery glazing',clear=false,coat=0,o:Pane={}){
 const points:number[]=[],axis:number[]=[],at:number[]=[],index:number[]=[],kind:number[]=[]
 const r=rand(1753)
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.userData.glazed)return
  const normal=V(0,0,1).transformDirection(o.matrixWorld)
  const count=Math.max(1,Math.round(o.scale.x/4))
  for(let i=0;i<count;i++){
   const j=points.length/3,wide=o.getWorldScale(V()),w=wide.x/count,h=wide.y,seed=r()
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const p=V((i+u)/count-.5,v-.5,.5+.021/o.scale.z).applyMatrix4(o.matrixWorld)
    points.push(p.x,p.y,p.z);axis.push(normal.x,normal.y,normal.z)
    at.push(u*w,v*h,w,h);kind.push(seed)
   }
   index.push(j,j+1,j+2,j,j+2,j+3)
  }
 })
 if(!index.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(axis,3))
 g.setAttribute('at',new T.Float32BufferAttribute(at,4))
 g.setAttribute('kind',new T.Float32BufferAttribute(kind,1))
 g.setIndex(index)
 const sky=(sc.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms
 // Towards evening somebody has put the lights on.
 const mat=glass(sky,night,indoor,clear,!!sc.userData.dusk,coat,o)
 const mesh=new T.Mesh(g,mat)
 mesh.name=name
 mesh.userData.glazing=true;mesh.userData.indoor=indoor
 sc.add(mesh)
}
