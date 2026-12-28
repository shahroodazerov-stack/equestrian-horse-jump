// Seats, the people booked into them, roofs, floodlights and the score board.
import {entryOf} from '../arena/entry'
import * as T from 'three'
import {stops} from '../../content/circuit'
import {Course} from '../../content/courses'
import {floorOf,sideOf} from '../../content/small'
import {airlight,bridgeAir,floodAir} from '../airlight'
import {glance,outside,strips} from '../arena/glance'
import {mast,masts} from '../arena/masts'
import {settings} from '../arena/places'
import {cabins} from '../arena/palais-stands'
import {whole} from '../arena/whole'
import {architecture} from '../architecture'
import {arenaLight,seatLight,terraceLight} from '../arena-light'
import {chair} from '../batches'
import {switchOn} from '../bulbs'
import {eaves} from '../eaves'
import {lightBank} from '../floodlights'
import {galleryBounce} from '../gallery-bounce'
import {galleryShade} from '../gallery-shade'
import {glazing} from '../glazing'
import {type Plant} from '../groves'
import {handFlags,hoist} from '../hand-flags'
import {housing,results} from '../lamps'
import {ledWall} from '../led-wall'
import {boardHouse} from '../arena/board-house'
import {marquee} from '../marquee'
import {courted} from '../arena/forecourt'
import {mediaBox} from '../media-box'
import {bake,box,clip,group,rand,rod,V} from '../mesh'
import {monitors} from '../notice-board'
import {judgesBoxes} from '../officials'
import {garden,orchard} from '../park'
import {courtFlags,enclosure,perimeter} from '../perimeter'
import {photographers} from '../press'
import {photographed} from '../daylit'
import {coldDish,daylightBank} from '../reflector'
import {bookings} from '../season'
import {lowerTier,reservation,tierSeat,visitors} from '../seating'
import {Bay,Patron,terraces} from '../terrace'
import type {Parts} from '../view/parts'
import {cabinet,scoreOffset,timingEnd} from '../timing'
import {illumination} from './illumination'
import {cells,cos,gold,instances,metal,navy,pi,plane,sin,stone,stripe,white} from './kit'
// A large building gives way between its pieces (view/parts.ts).
const inPieces=(work:unknown):work is Parts<unknown>=>typeof (work as Parts<unknown>|undefined)?.next==='function'
export function* stands(sc:T.Scene,c:Course,performanceMode:boolean,cinematic:boolean,crowns?:Plant[]){
 const dress=c.mode===1,ring=floorOf(c),z0=dress?-30:0,W=dress?20:ring.half+1,L=dress?40:ring.south+1,publicRows=rand(227),clothes=rand(24319)
 const stop=stops[c.circuit?.site??0],sun=illumination(c).sun
 const evening=!dress&&stop.scene==='athens'&&c.night
 const shadeAt=(side:number,x:number,j:number)=>dress?1:evening?terraceLight(side,x,j):seatLight(stop.scene,side,x,j,sun,c.night)
 const athensDay=!dress&&!c.night&&stop.scene==='athens'
 const broadcasts:((s:Float32Array)=>void)[]=[]
 const guests:Patron[]=[],bays:Bay[]=[],seats:number[][]=[],backs:number[][]=[]
 const fabric=dress?stripe():undefined,structure=group(sc)
 const relay=!dress&&!c.circuit?.site?timingEnd(sc,c,performanceMode):undefined
 const posts:T.Vector3[]=[]
 const chairs:number[][]=[],boundary=dress?undefined:perimeter(sc,c,performanceMode,sun,guests,chairs,bays)
 yield
 // The buildings that stand in this place alone.
 if(!dress){const work=settings[stop.place??stop.scene]?.build?.({sc,at:new T.Object3D(),w:0,side:4,low:performanceMode,night:!!c.night,evening:c.circuit?.hour==='evening',trim:stop.trim,gold:stop.gold,seat:stop.seat,site:c.circuit?.site??0,guests,chairs,bays});if(inPieces(work))yield* work}
 yield
 for(let side=0;side<4;side++){
  const long=side%2>0,ang=side*pi/2,edge=sideOf(ring,side),w=dress?long?L:W:edge.half,d=dress?long?W:L:edge.d
  // local Z points inwards
  let st=group(structure,-sin(ang)*d,0,z0-cos(ang)*d),signs=group(sc,st.position.x,0,st.position.z);st.rotation.y=signs.rotation.y=ang
  if(!dress&&side===2){
   // Where a forecourt stands (web/arena/forecourt.ts) there is no room for the tents of before.
   if(c.circuit?.site&&stop.scene!=='glass'&&stop.scene!=='hall'&&!courted(c.circuit.site)){
    for(const {start,finish} of enclosure(side,entryOf(c),ring))
     marquee(st,start,finish,c.circuit.site,performanceMode,guests)
   }
   continue
  }
  if(relay&&side===0)continue
  if(!dress&&(stop.sides?.[side].open||whole(stop,side)))continue
  let sections=Math.round(w*2/11)
  if(fabric)for(let j=0;j<sections;j++){
   let x=(2*j+1)*w/sections-w
   box(st,navy,x,.609,-.18,w*2/sections,1.218,.24);box(st,white,x,1.247,-.15,w*2/sections,.064,.26)
   plane(signs,fabric,w*2/sections-.05,1.16,x,.616,-.049)
   if(j%2===1&&(long||Math.abs(x)>12)){
    rod(st,metal,V(x,0,-1.5),V(x,6.2,-1.5),.044)
    const base=V(x,5.052,-1.5)
    posts.push(st.localToWorld(base))
    rod(st,gold,V(x,6.156,-1.5),V(x,6.243,-1.5),.071,.058,8)
    for(const y of [5.056,6.032])rod(st,white,V(x,y-.026,-1.5),V(x,y+.026,-1.5),.061,.061,8)
   }
  }
  if(!long&&side===2)continue
  // Paris hires its stands for the week: web/arena/palais-stands.ts builds them and
  // books their seats. Only the cabins of the broadcasters come from here.
  // The halls bring their own, web/arena/palexpo.ts.
  if(!dress&&stop.scene==='hall')continue
  if(!dress&&stop.scene==='glass'){for(const x of cabins[side]??[])broadcasts.push(mediaBox(sc,st,x,side,c.circuit!.site,dress,performanceMode));continue}
  const rows=long?dress?8:14:dress?6:12,nBay=Math.floor(w/5.25)
  for(let b=0;b<nBay;b++){
   let x=(b+.5-nBay/2)*10.5+(dress?0:edge.mid),roof=!c.circuit?.site&&side===1&&b>0&&b<nBay-1
   if(!long&&Math.abs(x)<11)continue
   const portal=b===1||b===nBay-2
   const booth=portal&&side===3&&!dress&&stop.scene==='athens'
   // Athens and dressage keep their original reservations.
   const r=booth?rand(2361+b):publicRows,wardrobe=booth?rand(2186+b):clothes
   const cols=booth?12:15,tierRows=booth?10:rows
   if(portal&&!booth&&(dress||long)){
    broadcasts.push(mediaBox(sc,st,x,side,c.circuit?.site??0,dress,performanceMode))
    continue
   }
   const tour=bookings(stop.scene,side,b,nBay,tierRows)
   const bay:Bay={x:x*cos(ang)-(d+4.84)*sin(ang),z:z0-x*sin(ang)-(d+4.84)*cos(ang),people:[]}
   bays.push(bay)
   const audienceStart=seats.length
   const next=tour?.rng??r
   const shirt=tour?.shirt??(()=>wardrobe()<.294?0:wardrobe()<.625?1:2)
   let last=-1
   // Front apron, recessed undercroft, edge beam and stair landing.
   box(st,0x555d67,x,.683,-4.71,10.25,1.4,.49)
   box(st,0xc0b9ae,x,1.38,-3.55,10.5,.31,.56)
   for(let X of [x-4.9,x,x+4.9]){
    box(st,stone,X,.768,-3.908,.291,1.46,.73)
    box(st,metal,X,1.803,-3.263,.048,.56,.046)
   }
   if(long&&!dress){
    // Narrow vertical balusters between the advertising apron and front seats.
    for(const h of [1.735,2.515])box(st,0xc6c5b9,x,h,-3.224,10.5,.049,.049)
    for(let k=0;k<63;k++){
     const w=k%9?.021:.042
     box(st,0xa7a89e,x-5.25+k/6,2.125,-3.224,w,.779,w)
    }
   }else box(st,white,x,2.084,-3.263,10.5,.052,.052)
   // A continuous painted guard behind the top row separates the
   // audience from the dark bank. Keep the service portals open.
   if(evening){
    const top=1.59+rows*.386
    box(st,0x25465e,x,top+.17,-4-rows*.84,10.48,1.46,.146)
    box(st,0x668da2,x,top+.94,-4-rows*.84,10.5,.085,.149)
   }
   for(let j=0;j<tierRows;j++){
    let y=1.59+j*.386,z=-4-j*.84
    box(st,new T.Color(stone).multiplyScalar(shadeAt(side,x,j)).getHex(),x,y-.22,z,10.49,.416,.87)
    const sunlit=(side===3&&b>=5&&b<=7||side===0&&b<2)
    const density=tour?0:booth?.67+r()*.14:(c.night?.805:dress?.80:c.circuit?(sunlit?.78:.84):sunlit?.375:.582)+(roof?.07:0)+r()*.147
    let occupied=false,span=0,kind=tour?last:Math.floor(r()*8)
    for(let k=0;k<cols;k++){
     const X=tierSeat(x,k,booth)
     const at=(depth:number)=>[X*cos(ang)+(depth-d)*sin(ang),z0-X*sin(ang)+(depth-d)*cos(ang)]
     const [u,v]=at(z-.089)
     const wear=.855+.125*sin(j*18.42+k*13.17+x*1.7)
     const bounce=athensDay?1:!evening&&roof?.77-.35*j/rows:.99*shadeAt(side,X,j)
     const paint=new T.Color(roof&&!evening?0x3587ad:dress?0x477394:stop.seat).multiplyScalar(wear*bounce).getHex()
     seats.push([u,y+.211,v,.478,.422,.4,paint,ang])
     const [bx,bz]=at(z-.276)
     backs.push([bx,y+.637,bz,.445,.418,.071,paint,ang])
     if(tour){
      const slot=tour.places[bay.people.length]
      if(slot?.row!==j||slot.col!==k)continue
     }else{
      if(span--<=0){span=Math.floor(3*r());occupied=r()<density}
      if(!occupied)continue
     }
     // Limit repeats within a group, and reserve lenses for a few spectators.
     let id=tour?Math.floor(next()*8):(kind+1+Math.floor(next()*7))%8
     if((id===0||id===6)&&next()<.68)id=(id+1+Math.floor(next()*4))%8
     if(id===kind)id=(id+1+(tour?Math.floor(next()*7):0))%8
     last=kind=id
     const [px,pz]=at(z-.02)
     bay.people.push({x:px,y,z:pz,yaw:ang-.177*x/w+(next()-.5)*.32,size:.846+.213*next(),width:.798+.259*next(),
      kind,shirt:shirt(),phase:next()*Math.PI*2,lean:-.035+.323*next(),shade:.98*(.78+.32*next()),row:j})
    }
    if(evening){
     const gain=shadeAt(side,x+4.92,j)
     const paint=(c:number)=>new T.Color(c).multiplyScalar(gain).getHex()
     // Two treads per row with a dark strip at the leading edge.
     box(st,paint(0xb8bfc0),x+4.94,y+.09,z-.216,.62,.20,.42)
     for(const k of [0,1])
      box(st,paint(0x29313c),x+4.94,y-.013+k*.193,z+.414-k*.42,.62,.052,.048)
     box(st,paint(0x938e82),x-.31,y-.044,z+.41,9.5,.052,.056)
    }else{
     box(st,0x9b9688,x,y-.044,z+.41,10.12,.052,.056)
     box(st,white,x+4.92,y-.097,z+.18,.6,.21,.43)
    }
   }
   const places=tour?.places??reservation(tierRows,cols,bay.people.length,side*31+b)
   const visiting=!dress&&stop.scene==='athens'&&side===3&&b===7
   const brazilian=!dress&&stop.scene==='athens'&&side===3&&b===4
   const danish=!dress&&stop.scene==='athens'&&side===3&&b===6
   const swedish=!dress&&stop.scene==='athens'&&side===3&&b===8
   const pressSide=!dress&&!c.night&&stop.scene==='athens'&&side===3&&b>=2&&b<=8
   if(visiting||pressSide||danish||brazilian||swedish){
    const guests=rand(visiting?1437:4127+121*b)
    const extra=visiting?visitors(places):pressSide?lowerTier(places,b):[]
    // Keep the same parties and pairs of cloth corners after dusk.
    const reserved=places.concat(extra)
    const party=brazilian?[[11,6],[11,8]]:
     danish?[[10,6],[10,8],[11,3],[12,6],[11,11],[13,9],[13,4],[9,10]]:
     swedish?[[11,6],[11,9],[11,4],[11,11],[12,5],[12,8],[12,10],[13,6],[13,9]]:[]
    for(const [row,col] of party){
     if(!reserved.some(p=>p.row===row&&p.col===col))extra.push({row,col,score:0})
    }
    for(const slot of extra){
     places.push(slot)
     bay.people.push({x:0,y:0,z:0,yaw:ang-.177*x/w+.34*(guests()-.5),
      size:.86+.193*guests(),width:.823+.22*guests(),kind:Math.floor(guests()*8),
      shirt:Math.floor(guests()*3),phase:guests()*2*pi,lean:.25*guests(),shade:.79+.31*guests(),row:slot.row})
    }
   }
   bay.people.forEach((p,i)=>{
    const {row,col}=places[i],seat=seats[audienceStart+row*cols+col]
    // The local +Z axis points out of the seat. Move to the new row
    // before applying the shading so both character meshes agree.
    const shift=.025*sin(p.phase*7)
    p.x=seat[0]+.069*sin(ang)+shift*cos(ang)
    p.z=seat[2]+.069*cos(ang)-shift*sin(ang)
    p.y=seat[1]-.211;p.row=row
    if(!athensDay)p.shade*=shadeAt(side,tierSeat(x,col,booth),row)
    if(!evening&&c.night)p.shade*= (.76+.22*cos((p.x+p.z)*.215)**2)*(1-.47*row/Math.max(1,rows-1))
    if(!athensDay&&!evening&&roof){
     const margin=Math.min(b-1+col/15,nBay-2-b+1-col/15)
     const coverage=clip((margin+.2)*1.2)*clip((row+2.9+.35*sin(col*.7))/6)
     p.shade*=1-coverage*(c.night?.29:.47)
    }
    // Reserve one waving hand in every few occupied seats. Restrict
    // these to the upper tier, which has a fixed pose across all LODs.
    if(!dress&&long&&[2,5,7].includes(b)&&row>=5&&row<=12&&col>=3&&col<=11){
     const team=b===7?(tour?5:1):b===5?2:stop.scene==='cable'?1:0
     if((col+row*3+side)%9===0)p.team=team
    }
    if(brazilian&&row>=10&&col>=4&&col<=11){
     p.brazil=true
     if(row===11&&(col===6||col===8)){
      p.corner=col===6?-1:1
      p.rise=.407;p.lean=.058;p.yaw=ang
     }
    }
    if(danish&&row>=9&&col>=3&&col<=11){
     if(row===10&&(col===6||col===8)){
      p.corner=col===6?-1:1
      p.rise=.43;p.lean=.042;p.yaw=ang
     }else if((row===11&&(col===3||col===11))||(row===13&&(col===4||col===9))||
      (row===12&&col===6)||(row===9&&col===10)){
      p.team=4
      p.rise=.39+.057*sin(p.phase);p.lean=.063
     }
    }
    if(swedish&&row>=9&&col>=4&&col<=11){
     p.sweden=true;p.supporter=true
     if(row===11&&(col===6||col===9)){
      // The outside hands span four seats. Keep the banner in
      // the gap between this row and the backs of the seats in front.
      p.corner=col===6?-1:1
      p.rise=.433;p.lean=.046;p.yaw=ang
      p.size=.997+.014*cos(p.phase);p.width=.97+.018*sin(p.phase)
     }else if(row===11&&(col===7||col===8)){
      // Sit back behind the cloth with both hands free.
      p.kind=col===7?4:3;p.lean=-.02;p.width=.885;p.yaw=ang
     }else if((row>=12&&sin(p.phase*3)>.04)||(row===11&&(col===4||col===11))){
      p.rise=.411+.04*sin(p.phase);p.lean=.067
     }
    }
    // A visiting party occupies a block opposite the TV stand.
    // Reserve separated poles to allow room for the wider cloth.
    if(visiting&&row>=5&&col>0&&col<14){
     p.team=(col+2*row)%5===1?3:undefined
     const stand=row>=10&&sin(p.phase*4.25)>(p.team===3?-.82:.08)
     if(stand){p.rise=.419+.047*sin(p.phase*2);p.lean=.046+.086*cos(p.phase)}
    }
    if(visiting&&row>8&&col>=4&&col<=10&&cos(p.phase)>.05){
     p.supporter=true
    }
   })
   let y=1.59+tierRows*.386
   for(let X of [x-5.15,x+5.15]){
    rod(st,metal,V(X,2.53,-3.65),V(X,y+.96,-3.65-tierRows*.84),.033)
    for(let j=0;j<tierRows;j+=3)rod(st,metal,V(X,1.53+j*.386,-3.65-j*.84),V(X,2.53+j*.386,-3.65-j*.84),.032)
   }
   if(roof){
    box(st,0xeee9d9,x,y+3.68,-10,10.51,.28,13).rotation.x=-.066
    box(st,0xf7f4eb,x,y+4.07,-3.61,10.52,.48,.22)
    for(const offset of [-2.9,-5.1,-7.4,-9.7,-12,-14.4])
     box(st,0x868680,x,y+3.373+.066*(offset+10),offset,10.49,.117,.089)
    box(st,0x354758,x,y+3.67,-3.63,10.48,.113,.147)
    if(!dress)eaves(st,x,y,b===2,b===nBay-3)
    for(let X of [x-(dress?5:5.25),x]){
     box(st,metal,X,y+3.1,-14,.439,.194,.585)
     for(let j=0;j<6;j++){
      const t=j/6,z=-14+10.28*t
      rod(st,white,V(X,y+2.3+1.64*t,z),V(X,y+3.39+.608*(t+1/6),z+1.71),.049)
     }
     if(dress)rod(st,white,V(X,1,-14),V(X,y+3.43,-14),.18)
     rod(st,metal,V(X,y+2.3,-14),V(X,y+3.94,-3.72),.11)
     rod(st,metal,V(X,y+3.39,-14),V(X,y+3.998,-3.72),.11)
    }
   }
  }
 }
 const outdoor=!['hall','glass'].includes(stop.scene)
 const mastX=W+5,mastZ=L-3
 const weather=dress?courtFlags(sc,c,performanceMode,posts):boundary
 if(dress)judgesBoxes(structure,performanceMode)
 glazing(sc,structure,c.night,stop.scene==='hall'||stop.scene==='glass','Broadcast windows')
 if(!dress)glance(structure,performanceMode,4,ring)
 bake(structure,true,dress?32:performanceMode?0:64)
 switchOn(sc,c.night)
 let indirect:T.Data3DTexture|undefined
 yield
 structure.userData.gallerySeats=true
 {
  const roots=dress?[structure]:[structure,architecture(sc,c.circuit?.site??0,c.night,entryOf(c),performanceMode)]
  yield
  const {cover}=galleryShade(roots,sun,illumination(c).soft,c.night,performanceMode)
  // The vault of Paris has thrown its shadow. Its iron is drawn by arena/paris.ts.
  for(const r of roots)for(const o of [...r.children])if(o.userData.shadeOnly&&o instanceof T.Mesh){r.remove(o);o.geometry.dispose()}
  if(cinematic&&!c.night&&sun.y>0&&stop.scene!=='hall')sc.userData.airlight=airlight(illumination(c),cover,crowns??(dress?orchard():garden(c.circuit?.site??0)),c.circuit?.hour==='evening')
  if(cinematic&&c.night&&outdoor)sc.userData.airlight=floodAir(mastX,mastZ,z0)
  if(cinematic&&stop.scene==='hall')sc.userData.airlight=bridgeAir()
  yield
  indirect=galleryBounce(roots,{...illumination(c),site:c.circuit?.site??0,sand:dress||!!c.circuit?.sand,night:c.night,low:performanceMode,cover},
   cinematic?(dress?(x,z)=>1-.57*cover(x,0,z):arenaLight(c.circuit?.site??0,c.night)):undefined).indirect
  yield
  if(athensDay||dress){
   // The canopy shadow reaches the seats before it reaches eye level.
   // Sample on both sides of a spectator so that a slender support
   // casts a partial shadow. Use the same light for both crowd meshes.
   const tint=new T.Color()
   for(const seat of [seats,backs])for(const a of seat){
    const shade=cover(a[0],a[1]+a[4]*.37,a[2])
    tint.setHex(a[6]).multiplyScalar(1-.64*shade)
    tint.r*=1-.16*shade;tint.b*=1+.13*shade
    a[6]=tint.getHex()
   }
   for(const bay of bays)for(const p of bay.people){
    const y=p.y+(.88+(p.rise??0))*p.size
    const shade=.4*cover(p.x,y+.33,p.z)+.3*cover(p.x,y,p.z-.17)+.3*cover(p.x,y,p.z+.17)
    p.shade*=1.09-.68*shade
   }
  }
 }
 terraces(bays,guests)
 if(!dress)photographers(undefined,c.circuit?.site,ring)
 hoist(bays,c);const flags=handFlags(sc,bays,c)
 const seating=(s:Float32Array)=>{flags?.(s);for(const track of broadcasts)track(s)}
 // One moulded shell per place, standing on the tread.
 const shells=seats.map(([x,y,z,,,,paint,angle])=>[x,y-.211,z,1,1,1,paint,angle]).concat(chairs)
 if(performanceMode&&!dress&&shells.length){const m=instances(sc,chair(true),shells);m.computeBoundingSphere();m.userData.cell=true}
 else cells(sc,chair(performanceMode),shells,dress?34:68)
 const tower=group(sc)
 const optics=outdoor&&dress&&!c.night?{
  root:group(sc),dish:coldDish(performanceMode),
  silver:new T.MeshStandardMaterial({vertexColors:true,metalness:.68,roughness:.32})
 }:undefined
 // By day and at dusk each arena has masts of its own. Classes under full
 // floodlight and the dressage court keep the four banks that light them.
 if(outdoor&&!dress&&!c.night)for(const [x,z] of masts(c.circuit?.site??0))mast(sc,c.circuit?.site??0,x,z,{lit:!!sc.userData.dusk,low:performanceMode})
 if(outdoor&&(dress||c.night))for(let side of [-1,1])for(let end of [-1,1]){
  const x=side*mastX,z=z0+end*mastZ
  if(optics)daylightBank(tower,optics.root,optics.dish,optics.silver,x,z,z0,performanceMode)
  else{
   rod(tower,metal,V(x,0,z),V(x,19.31,z),.295,.154)
   // Late classes start with the lamps already warming up.
   lightBank(sc,tower,x,z,c.night?1:.34)
  }
 }
 if(optics){
  bake(optics.root)
  optics.root.name='Daylight reflectors'
  optics.root.children[0].castShadow=false
 }
 tower.userData.courtCaster=dress
 bake(tower,true)
 // The jumping surface and moving subjects share the precomputed
 // daylight footprint, including beyond the rider's shadow camera.
 if(!c.night)for(const o of tower.children)o.castShadow=false
 const spot=dress?undefined:stop.screen,high=typeof spot==='object'?spot:undefined
 const score=group(sc,relay?scoreOffset:high?.x??(spot as number|undefined)??0,high?.y??0,high?.z??z0-(dress?L:ring.north+1)-4)
 score.userData.courtCaster=dress
 if(relay)housing(score)
 // Each place carries the screen in its own way, see web/arena/board-house.ts.
 const housed=!relay&&!dress&&boardHouse(sc,score,c.circuit?.site??0,performanceMode)
 if(!relay&&!housed){
  cabinet(score,0x1c292d,0,6,.315,16.9,6.1,.63,.257);box(score,navy,0,9,0,17,.28,1.78)
  if(!high)for(let side of [-1,1])box(score,metal,side*6.29,2,0,.45,5,.45)
 }
 if(!housed)bake(score,!relay)
 // By day the stands throw their shade from the map of the whole arena alone.
 if(!dress&&!c.night&&photographed(c))outside(sc,ring)
 else if(!dress&&!performanceMode)for(const o of sc.children)if(o===structure||o.name==='Grandstand frame')o.traverse(m=>{if(m instanceof T.Mesh&&m.castShadow&&!(m instanceof T.InstancedMesh))strips(m)})
 if(relay)return {indirect,seating,weather,step:undefined,board:results(score,c),relay}
 const {mat:board,draw:drawBoard,tune}=ledWall(c)
 tune(plane(score,board,16.45,5.61,0,6,.325))
 const displays=sc.getObjectByName('Ringside rooms')?.userData.displays
 if(displays)monitors(sc,displays,c,performanceMode,board)
 return {indirect,seating,weather,step:undefined,board:drawBoard,relay}
}
