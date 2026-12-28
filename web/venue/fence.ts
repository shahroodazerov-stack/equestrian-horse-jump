// One jump of the course: wings, poles, fillers, water, flags and number.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {Course,Gate,label} from '../../content/courses'
import {ochre} from '../anthemion'
import {hungBoard} from '../arena/fence-boards'
import {rockWings} from '../arena/fence-rock'
import {floorAt,linesIn} from '../arena/fence-floor'
import {makeOf} from '../arena/fence-style'
import {apart,design as designOfPlace,dress,floorTone,poleTone,tonesOf} from '../arena/fences'
import {identity} from '../arena/identity'
import {numberMarker} from '../arena/numbers'
import {gearLine} from '../arena/real/gear-draw'
import {gears} from '../arena/real/gears'
import {flagUp} from '../arena/real/jumps'
import {layOf} from '../arena/real/lots'
import {flagPost,lineSign} from '../arena/ring-line'
import {aqueductPanel,coping} from '../aqueduct'
import {gunwale} from '../caique'
import {countryJump,shore,skins,type Skins} from '../country-fence'
import {ultramarine} from '../courtyard'
import {fenceDepth} from '../fence-depth'
import {relief} from '../floodlights'
import {pot} from '../flora'
import {shimmer} from '../ford'
import {groundLine} from '../ground-line'
import {homeMaterial} from '../home'
import {homeFence} from '../home/fences'
import {huntGate} from '../hunt-gate'
import {fall,polePose,water} from '../impacts'
import {lagoon} from '../island'
import {hoistFlag} from '../jump-flags'
import {laurel} from '../laurel'
import {timePost} from '../line-post'
import {postPlace} from './line-place'
import {colour as meanderColour} from '../meander'
import {bake,box,clip,group,mesh,rod,V} from '../mesh'
import {poolside,surface} from '../open-water'
import {walnut} from '../pergola'
import {cup,flatCup,pole} from '../poles'
import {around,pondWater,poolWater,type Tray} from '../pond'
import {trays} from '../arena/real/water'
import {railFinish} from '../rail-finish'
import type {Rails} from '../rail-motion'
import {socketRange,sortSockets,standard,wingBoard} from '../standard'
import {rocking} from './rocking'
import {decorateWing,filler,marker,wingStyle} from '../wings'
import {blue,cos,field,metal,navy,pi,plaque,red,sin,white} from './kit'
export function obstacle(sc:T.Scene,c:Course,g:Gate,i:number,low=false,skin?:Skins,enamel?:T.Material){
 const [x,v]=g.p,local=group(sc,x,field(c,x,-v),-v),p=group(local)
 local.userData.fence=true
 local.rotation.y=-Math.atan2(...g.d)
 const w=g.w*.5,h=g.h,k=g.k,style=g.style,ink=c.circuit?.site&&style%3===1?stops[c.circuit.site].trim:[navy,blue,0x2b80bc,0xae4528,0x406247,0x167b85,0x8e2635][style]
 const design=wingStyle(c,g),own=designOfPlace(c,g),site=c.circuit?.site??0
 const fan=design==='anthemion'
 const trim=own?identity(site).paint[0]:fan?ochre:design==='pergola'?walnut:design==='island'?lagoon:design==='caique'?gunwale:design==='courtyard'?ultramarine:design==='pegasus'?0x183747:design==='ionic'?0xf09829:design==='lattice'?0xe7dabc:design&&c.circuit?.site?stops[c.circuit.site].trim:ink
 const make=own?makeOf(own):undefined,rows=own?.rails??3
 const parts:T.Group[]=[]
 // Every pole lies in its cups by itself. `order` is that of the physics: from the top
 // down, first the front plane and then the back one.
 const order:{rail:T.Group,j:number,b:number,level:number,rest?:T.Quaternion}[]=[]
 // At home the fences are older, and nobody hangs flags and numbers on them.
 const home=c.home&&k!==2?homeFence(local,c,g,i,low,homeMaterial(low),enamel??railFinish(0)):undefined
 if(home){parts.push(...home.parts);order.push(...home.order)}
 else for(let side of [-1,1]){
  const place=k||c.mode===2?undefined:postPlace(c,g,side)
  // The track runs over this end of the line: a white mark on the ground is all that lies there.
  if(!k&&c.mode!==2&&!place){rod(p,white,V((w+.14)*side,0,0),V((w+.14)*side,.014,0),.11,.11,20);continue}
  // A show with a set of its own has the flags on its wings, and leaves at the line.
  const set=c.mode===2?undefined:gears[site];if(set&&!k&&gearLine(local,site,set,place!.at*side,side,!!g.num,low))continue
  let x=place?place.at*side:(w+.14)*side,y=design==='aqueduct'?h+.095:k?Math.max(1.55,h+.44):2.08,staff=y+(own&&k===1?flagUp(own):0)
  if(!(set&&k===1)&&k!==2&&(c.mode!==2||!k)&&(c.mode===2||apart(site)||!flagPost(local,site,x,staff+.29,0,low)))rod(p,white,V(x,0,0),V(x,staff+.29,0),.032)
  if(set&&k===1){}
  else if(c.mode!==2){if(k<3)for(const z of k===2?[.02,-g.l]:[0])hoistFlag(p,k===2?side*(w+.17):x,k===2?1.93:staff+.282,z,side)}
  else if(!k)marker(p,x,y,side)
  else if(k<3){
   let flag=new T.BufferGeometry(),f=side===1?.405:.335
   const pts=[0,0,0,side*f,0,0,side*f,-.224,0,0,-.224,0]
   if(side>0)pts[4]=-.112
   flag.setAttribute('position',new T.Float32BufferAttribute(pts,3));flag.setIndex(side>0?[0,3,1]:[0,1,3,1,2,3])
   flag.computeVertexNormals()
   // Slim posts stand at all four corners of an open water.
   for(const z of k===2?[.02,-g.l]:[0])mesh(p,flag,side<0?white:red,k===2?side*(w+.17):x,k===2?1.93:y+.276,z).castShadow=true
  }
  if(!k){
   // The sign of the place stands outside the cell and its cable, off every line.
   const far=x+side*1.61,u=g.p[0]+far*g.d[1],t=g.p[1]-far*g.d[0],signed=!!c.circuit&&c.mode!==2&&Math.abs(u)<43.4&&Math.abs(t)<58.4&&!c.route.some(q=>Math.hypot(u-q[0],t-q[1])<2.8)&&lineSign(local,site,far,side,!!g.num,low)
   timePost(local,p,x,side,!!g.num,c.circuit?stops[c.circuit.site].trim:navy,!signed&&place?.board!==false)
   continue
  }
  if(k!==1){
   if(c.mode===2){
    const h0=field(c,g.p[0]+x*g.d[1],-v+x*g.d[0])-local.position.y,at=(y:number)=>V(x,h0*Math.max(0,1-y)+y,0)
    // A plastic pole clipped to a driven stake, ringed for the longer way round.
    rod(p,0x5b5148,at(-.12),at(.62),.034,.032,8);rod(p,white,at(.42),at(1.98),.021,.021,10)
    rod(p,0x23262a,at(.44),at(.48),.039,.039,10);rod(p,0x23262a,at(.55),at(.59),.039,.039,10)
    rod(p,side>0?red:white,at(1.36),at(1.52),.024,.024,10);if(g.alt)rod(p,0x15181b,at(1.2),at(1.30),.024,.024,10)
    if(side>0){
     const u=x+.34,ground=field(c,g.p[0]+u*g.d[1],-v+u*g.d[0])-local.position.y,centre=ground+.60
     box(p,0x6a5a48,u,ground+.26,.105,.055,.72,.045)
     box(p,g.alt?0x14181c:navy,u,centre,.135,.47,.47,.018)
     plaque(local,label(g).replace(' • wide',' +'),u,centre,.151,.43)
    }
    continue
   }
   if(side>0)numberMarker(local,site,label(g),w+.95,1.02,low)
   continue
  }
  const X=x+.365*side
  const foot=design==='span'?0x467624:design==='aqueduct'?0x64746b:design==='meander'?meanderColour(side):trim
  // The fences of a show get their wings from `dress` below, all at once.
  if(design){if(!own)decorateWing(local,p,c,g,side,y,low)}
  else if(style===3||style===5)huntGate(p,side,w,y,ink,low)
  else{
   wingBoard(p,'post',white,X+.307*side,y*.432,0,.104,y*.86,.106)
   wingBoard(p,'shoe',ink,X+.307*side,.069,0,.193,.138,.77)
   if(style===0){
    relief(local,X,low)
   }else if(style===2||style===6){
    for(let j=-2;j<3;j++)rod(p,white,V(X+.104*j,.14,0),V(X+.104*j,y*.83,0),.056,.05,8)
    for(let j of [.175,y*.8,y*.861])box(p,ink,X,j,0,.7,.095,.208)
   }else if(style===4){
    laurel(p,X-.019*side,side,y,ink,low)
   }
  }
  for(let j=0;j<(g.l?2:1);j++){
   let z=-j*g.l,level=h-(g.l&&!j?.11:0)
   const span=design==='span',top=j&&span?level+.14:y
   // The braced beam of an old set has been painted over in the colour of the day.
   const paint=own?own.make%4===3?identity(site).paint[1]:0xf6f3ea:fan?ochre:design==='pergola'?walnut:design==='aqueduct'?0xa6b5a3:!j&&design==='meander'?foot:white
   if(!own?.gear)standard(p,side,w,z,top,level,paint,foot,!j||span,design!=='aqueduct',low,!!make&&make!=='b')
   if(design==='aqueduct')box(p,metal,side*(w+.039),level-.075,z,.155,.048,.18)
  }
  if(!design)pot(p,X,.43,style)
  if(set&&own){}
  else if(side===1&&c.mode!==2)numberMarker(local,site,label(g),site&&own?w+(own.giant?1.76:1.42)+.11*(g.num%3):X+.36+(own?.12:0),site&&own?.30+.17*(g.num%2):own?.62:1.05,low)
  else if(side===1){
   const z=design?.968:.85
   plaque(local,label(g),X+.36,.28,z,.52);box(p,navy,X+.36,.28,z-.035,.654,.559,.058)
   if(design){
    box(p,navy,X+.36,.558,z-.119,.653,.082,.227)
    box(p,blue,X+.36,.595,z-.119,.667,.025,.234)
    box(p,navy,X+.36,.038,z-.119,.665,.074,.236)
   }
  }
 }
 if(k===1&&!home){
  if(own)dress(local,own,g,Math.max(1.55,h+.44),low)
  if(design==='aqueduct'){
   // Offset the imitation stonework towards the takeoff side. The
   // coping must slip off the cups and fall behind the entire panel.
   aqueductPanel(p,g.w,h,low)
   const rail=group(local,0,h,0)
   coping(rail,g.w+.162)
   bake(rail,true);parts.push(rail);order.push({rail,j:0,b:0,level:h})
  }else{
   if(!own)filler(p,g,design,low)
   const cream=design==='lattice',wave=(design==='athens'||design==='ionic')&&h-(g.l?.11:0)>.9
   for(let j=0;j<(g.l?2:1);j++){
    let z=-j*g.l,level=h-(g.l&&!j?.11:0)
    for(let b=0;b<rows;b++){
     if(b&&own&&j)continue
     if(b&&(fan&&(j||b===2)||design==='courtyard'||design==='caique'))continue
     if(!own&&!j&&b===2&&(wave||cream||design==='meander'))continue
     const rail=group(local,0,level-b*.305,z+.045*b)
     const height=level-b*.305,depth=z+.045*b
     for(const side of [-1,1])cup(p,side,w,height,depth,low,b)
     // Every set of poles has its own fields. Those of one plane belong together.
     const layout=design==='meander'||(style===0&&c.night)?-1:own?layOf(own)??own.make*2+site+(own.wing==='S'?0:j):style+(c.circuit?.site??0)
     // The loose pole is already a single coloured mesh. Keep its UVs
     // outside the static wing batch so the wear follows the fall.
     const finish=enamel??railFinish(c.circuit?.site)
     pole(rail,g.w+.162,0,0,layout,low,a=>own?poleTone(own,a):
      fan?(a%2?0xffdb86:ochre):design==='pergola'?(Math.abs(a-4)===2?0xffebbb:a%2?0xa46439:walnut):design==='island'?(a%2?0x9fdcf3:0x3b8ac5):design==='caique'?white:design==='ionic'?(Math.abs(a-4)===3?0x164898:0xf38c23):design==='courtyard'?ultramarine:design==='span'?(a===4||Math.abs(a-4)===3?white:0xcd251e):design==='pegasus'?(a%2?0xe5a83b:0xffda75):design==='meander'?(a===4?white:meanderColour(a-4)):a%2||(!b&&style===0&&c.night)?white:trim,finish,(.381966*i+.5437*j+.2741*b)%1)
     if(b===0)parts.push(rail)
     order.push({rail,j,b,level:height})
    }
   }
   // Planks and gates come after all poles, in the front plane and a little nearer.
   own?.hung.forEach((d,n)=>{
    const b=own.rails+n,rail=group(local,0,d.y,.045*b),wood=hungBoard(own,d,n,g.w,tonesOf(own),low,enamel??railFinish(site))
    for(const side of [-1,1])flatCup(p,side,w,d.y,.045*b,low)
    wood.castShadow=wood.receiveShadow=true;rail.add(wood);order.push({rail,j:0,b,level:d.y})
   })
   // Last the poles that lie on the ground or are crossed there. Nothing but their weight holds them.
   if(own)linesIn(floorAt(c,g)).forEach(([p0,p1],n)=>{
    const m=V(...p0).add(V(...p1)).multiplyScalar(.5),way=V(...p1).sub(V(...p0)),long=way.length(),rail=group(local,m.x,m.y,m.z)
    if(way.x<0)way.negate()
    const rest=new T.Quaternion().setFromUnitVectors(V(1,0,0),way.normalize());rail.quaternion.copy(rest)
    pole(rail,long,0,0,layOf(own)??own.make*2+site+1,low,a=>floorTone(own,a),enamel??railFinish(site),(.19*n+.11*g.num)%1);order.push({rail,j:0,b:own.rails+own.hung.length+n,level:m.y,rest})
   })
  }
  // The rear edge of the sill clears the lowest fixed rail.
  if(!design&&(style===4||style===3))groundLine(p,g.w,ink,low)
 }
 let wind:ReturnType<typeof shimmer>|undefined
 let pool:ReturnType<typeof surface>|undefined,ford:T.MeshStandardMaterial|undefined
 if(k===2||water(g,c)){
  const still=k===2?undefined:pondWater(),tone=k===2&&c.mode!==2&&c.circuit?trays[stops[c.circuit.site].place??'']:undefined
  const l=still?14:g.l,width=g.w+(still?6:0)
  const pond:T.Mesh=new T.Mesh(new T.PlaneGeometry(width,l,k===2?(low?32:60):low?32:52,k===2?(low?24:46):low?46:72));local.add(pond);pond.receiveShadow=true
  // A blue tray lies nearly still: it mirrors the hedge before it, the stands and the clouds.
  let look:Tray|undefined
  if(tone){look={tone};if(!low){local.updateMatrixWorld();const m=local.localToWorld(new T.Vector3(0,.16,-l*.5)),a=around(pond,[m.x,m.y,m.z]);look.mirror={map:a.map,ready:a.ready,from:new T.Vector4(m.x,m.y,m.z,9)};pond.geometry.addEventListener('dispose',()=>a.dispose())}}
  const water_=still??poolWater([g.w/2,g.l/2],look);pond.material=water_.material
  pond.geometry.rotateX(-pi/2);pond.position.z=-l*.5;pond.castShadow=false
  const pos=pond.geometry.getAttribute('position'),shades:number[]=[]
  for(let j=0;j<pos.count;j++){
   let a=pos.getX(j),b=pos.getZ(j)-l*.5
   const u=Math.abs(a)/(width/2),vEdge=Math.abs(b+l*.5)/(l*.5)
   if(still){
    a*=1+.042*sin(1.3*b)+.028*sin(2.9*b)+.019*cos(b*4.86)
    b+=vEdge*(.21*sin(a*1.15)+.091*cos(a*3.7))
    pos.setX(j,a);pos.setZ(j,b+l*.5)
   }
   // The pond keeps its depth in the last channel, the pool its foam.
   shades.push(1,1,1,still?.99-.79*clip((Math.max(u,vEdge)-.77)*4):0)
   pos.setY(j,still?.068+field(c,x+a*g.d[1]-b*g.d[0],-v+a*g.d[0]+b*g.d[1])-local.position.y:.052)
  }
  pond.geometry.setAttribute('color',new T.Float32BufferAttribute(shades,4))
  pond.geometry.computeVertexNormals()
  if(still){
   pond.renderOrder=2
   shore(local,g,low,skin??=skins())
   pond.name='Crossing '+g.num
   pond.userData.crossing=true
   const swell=shimmer(pond.geometry)
   wind=tick=>{swell(tick);still.set(tick)}
   ford=still.material
  }else{
   pond.name='Open water'
   pool=surface(pond.geometry as T.PlaneGeometry,g)
   wind=tick=>water_.set(tick)
   poolside(local,p,c,g)
  }
 }
 const cloth=k>=3?countryJump(local,g,low,skin??=skins(),c):undefined
 const sockets=k===1?sortSockets(p):0
 bake(p,true)
 let range:ReturnType<typeof socketRange>|undefined
 if(k===1)for(const o of p.children)if(o instanceof T.Mesh){
  fenceDepth(o.geometry)
  if(sockets)range=socketRange(o.geometry,sockets)
 }
 for(const {rail,level,rest} of order){rail.userData.jumpingPole=true;rail.userData.level=level;if(rest)rail.userData.rest=[rail.position.clone(),rest];else rail.rotation.order='YZX'}
 const drops=parts.map((_,j)=>fall(g,j)),rock=k===1&&!low?rocking(local,i,g.w,g.l,Math.max(home?.update?2:1.55,g.h+.44)):undefined,lean=k===1&&!low?rockWings(local,i,g.l):undefined
 return {local,parts,pool,ford,range,update:(s:Float32Array,cam=0,rails?:Rails)=>{
  pool?.draw(s[0])
  wind?.(s[0])
  cloth?.(s[0])
   rock?.(rails,s[0]);lean?.(rails,s[0])
   home?.update?.()
  const tick=s[64+i]
  order.forEach(({rail,j,b,level},k)=>{
   // How it lies follows from its weight and from what hit it. The page draws z the other way round.
   const pose=rails?.at(i,k,s[0])
   if(pose){
    rail.position.set(pose.x,pose.y,-pose.z)
    rail.quaternion.set(-pose.q[0],-pose.q[1],pose.q[2],pose.q[3])
    rail.userData.rolling=pose.moving;rail.userData.fallen=pose.y<level-.06
    return
   }
   if(rail.userData.rest){const [p,q]=rail.userData.rest as [T.Vector3,T.Quaternion];rail.position.copy(p);rail.quaternion.copy(q);rail.userData.rolling=rail.userData.fallen=false;return}
   // A standalone course inspection can supply a state without a ride history. Then
   // only the top pole falls. Restore all three axes on every rewind.
   const t=!b&&!rails?.history&&tick&&(j===0?tick<0:tick>0)?Math.max(0,(s[0]-Math.abs(tick))/120):0
   const {y,slide,tilt}=b?{y:level,slide:0,tilt:0}:polePose(drops[j],t)
   rail.position.set(0,y,-g.l*j+.045*b-slide)
   rail.rotation.set(0,0,tilt*(i%2?-1:1),'YZX')
   rail.userData.rolling=false;rail.userData.fallen=t>0
  })
 }}
}
