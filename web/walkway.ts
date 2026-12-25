import {entryOf} from './arena/entry'
import {mastShade} from './mast'
import * as T from 'three'
import {canvasTexture,rand} from './mesh'
import {stops} from '../content/circuit'
import {floorOf,sideOf} from '../content/small'
import {arenaLight} from './arena-light'
import type {Course} from '../content/courses'
import {floorUnder,laneFloor} from './arena/lane-floor'

type Run={start:number,finish:number,posts:number,pitch:number,count:number}
type Layout=(side:number,entry:number)=>Run[]

const drained=['slab','asphalt','pavers']

// One strip per side of the ring. The gate breaks the mesh and paint,
// so no length of paved surface crosses the horse passage.
export function walkway(sc:T.Scene,c:Course,sun:T.Vector3,low:boolean,layout:Layout){
 const site=c.circuit?.site??0,room=stops[site].scene,floor=floorOf(c)
 const indoor=room==='glass'||room==='hall'
 const daylight=!c.night&&!indoor&&sun.y>0
 const step=low?16:28,width=step*122,height=step*20
 const positions:number[]=[],uv:number[]=[],indices:number[]=[]
 const gravel=rand(5374)
 const light=arenaLight(site,c.night)
 const mast=mastShade(site,c.night)
 const map=canvasTexture(width,height,ctx=>{
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,{d,from,to}=sideOf(floor,i),s=Math.sin(a),b=Math.cos(a)
   const across=daylight?-(b*sun.x-s*sun.z)/sun.y:0
   const inside=daylight?-(s*sun.x+b*sun.z)/sun.y:0
   const offset=i*5+.6
   const point=(x:number,t:number)=>{
    positions.push(b*x-s*(d+t),-.005,s*-x-b*(d+t))
    uv.push((x+61)/122,1-(offset+t)/20)
   }
   ctx.save()
   ctx.scale(step,step);ctx.translate(61,offset)
   for(const {start,finish,posts,pitch,count} of layout(i,entryOf(c))){
    const span=finish-start,idx=positions.length/3
    point(start,0);point(finish,0);point(start,3.74);point(finish,3.74)
    indices.push(idx,idx+1,idx+2,idx+2,idx+1,idx+3)
    ctx.save();ctx.beginPath();ctx.rect(start-.18,-.23,span+.36,4.2);ctx.clip()
    laneFloor(ctx,site,i,start,span,low)
    // The shade of the stands lies on it in steps of half a metre.
    if(daylight&&site>1)for(let u=0;u<span;u+=.5){
     const x=start+u,dark=.56*(1-light(b*x-s*(d-.7),-s*x-b*(d-.7)))
     if(dark>.01){ctx.fillStyle='rgba(14,16,22,'+dark.toFixed(3)+')';ctx.fillRect(x,-.2,Math.min(.5,span-u),4.1)}
    }
    const wash=ctx.createLinearGradient(0,0,0,3.74)
    for(const [at,alpha] of [[0,.34],[.13,.025],[.42,.104],[.59,.07],[.792,.23],[1,.66]]){
     wash.addColorStop(at,'rgba(28,24,21,'+alpha+')')
    }
    ctx.fillStyle=wash;ctx.fillRect(start,0,span,3.74)
    // The narrow gravel drain under the Athens fence sits flush
    // with the paving. Keep its noise independent of the tile seed.
    if(site===0){
     ctx.fillStyle='#52493f';ctx.fillRect(start,-.08,span,.472)
     for(let j=0;j<span*step*9;j++){
      ctx.fillStyle=['#211d1cab','#968778ae','#c7ad8888','#786559de'][j%4]
      ctx.fillRect(start+gravel()*span,gravel()*.377,.029+gravel()*.077,.018+gravel()*.044)
     }
     ctx.fillStyle='#292828';ctx.fillRect(start,.39,span,.055)
     ctx.fillStyle='#c9bba8';ctx.fillRect(start,.444,span,.023)
     for(let j=0;j<=posts;j++){
      const u=start+span*j/posts
      const contact=ctx.createRadialGradient(u,.173,.072,u,.173,.332)
      contact.addColorStop(0,'rgba(16,14,13,.92)')
      contact.addColorStop(.49,'rgba(25,21,18,.39)')
      contact.addColorStop(1,'rgba(25,21,18,0)')
      ctx.fillStyle=contact;ctx.fillRect(u-.34,-.18,.68,.7)
     }
    }
    // The canvas measures depth outwards, opposite to local Z.
    if(daylight){
     const strength=room==='iron'?.18:.37
     ctx.fillStyle='rgba(25,30,38,'+strength+')'
     for(const y of [.312,.696,1.08]){
      const band=.088+.094*Math.abs(inside)
      ctx.fillRect(start+across*y,.1-inside*y-band/2,span,band)
     }
     ctx.lineWidth=.15;ctx.strokeStyle=ctx.fillStyle;ctx.beginPath()
     for(let j=0;j<=posts;j++){
      const u=start+span*j/posts
      ctx.moveTo(u,.173);ctx.lineTo(u+1.25*across,.173-1.25*inside)
     }
     ctx.stroke()
     // The lower edge of the printed apron hangs above the paving.
     if(inside>0)for(let j=0;j<count;j++){
      const x=start+j*pitch+.036
      ctx.beginPath()
      for(const [u,v] of [[0,.221],[pitch-.072,.221],[pitch-.072,1.681],[0,1.681]]){
       ctx.lineTo(x+u+across*v,2.96-v*inside)
      }
      ctx.closePath();ctx.fill()
     }
    }
    // Continue the field penumbra across the paving independently
    // of tile joints. In Athens it cuts across the positive X side.
    if(daylight&&site===0&&i===3){
     ctx.fillStyle='#213752'
     for(let k=0;k<span*step;k++){
      const z=start+(k+.5)/step
      const loss=1-light(d,z)
      if(loss<=0)continue
      ctx.globalAlpha=.91*loss
      ctx.fillRect(start+k/step,-.18,1/step,4.1)
     }
     ctx.globalAlpha=1
    }
    // Sample the same tapered pole where its shadow crosses the paved lane.
    // No canvas readback or extra layer on the field.
    if(daylight&&(inside>0||site===1&&i===0)){
     ctx.fillStyle='#151f28'
     const pitch=1/step
     for(let j=0;j<3.74*step;j++){
      const t=(j+.5)*pitch
      for(let k=0;k<span*step;k++){
       const x=start+(k+.5)*pitch
       const u=b*x-s*(d+t),v=-s*x-b*(d+t)
       const shade=mast(u,v)
       if(site===1){
        if(u>-33)continue
        const amount=Math.max(shade,1-light(u,v))
        if(amount<=0)continue
        ctx.globalAlpha=1.02*amount
       }else{
        if(shade<=0)continue
        ctx.globalAlpha=.72*Math.max(0,shade+light(u,v)-1)
       }
       ctx.fillRect(x-pitch/2,t-pitch/2,pitch,pitch)
      }
     }
     ctx.globalAlpha=1
    }
    if(drained.includes(floorUnder(site))){ctx.fillStyle='#282c2f';for(let x=start+.2;x<finish-.12;x+=.155)ctx.fillRect(x,2.59,.083,.074)}
    ctx.restore()
   }
   // Under each diagonal cloth return the neighbouring strips leave
   // a triangular opening. Mirror the paving UVs about the end joint.
   if(i%2)for(const sign of [-1,1]){
    const begin=positions.length/3
    const end=sign>0?to:from
    point(end,0);point(end,3.74);point(end+sign*3.74,0)
    uv[uv.length-2]=(61+end-sign*3.74)/122
    if(sign===1)indices.push(begin,begin+2,begin+1)
    else indices.push(begin,begin+1,begin+2)
   }
   ctx.restore()
  }
 })
 map.anisotropy=low?2:8
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 // Half a hand to the pixel is not enough at arm's length: the grain is reckoned. What is bare
 // has been walked smooth, what is sand is dull.
 const m=new T.MeshStandardMaterial({map,roughness:.92,envMapIntensity:indoor?.45:.8,color:new T.Color().setScalar(indoor?.46:.74)})
 m.onBeforeCompile=q=>{
  q.vertexShader='varying vec2 vLane;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLane=position.xz;')
  q.fragmentShader=`varying vec2 vLane;float laneRough;
   float lh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+1.),f.x),f.y);}
  `+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {
    float px=length(fwidth(vLane)),fine=1./(1.+px*140.),sandy=smoothstep(.020,.075,diffuseColor.r-diffuseColor.b),worn=ln(vLane*1.7)*.6+ln(vLane*6.3)*.4;
    diffuseColor.rgb*=1.+fine*(.46*(ln(vLane*140.)-.5)+.34*(ln(vLane*61.)-.5))+.16*(worn-.5);
    laneRough=mix(${indoor?'.55':'.72'}+.30*worn,.97,sandy);
   }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=laneRough;')
 }
 m.customProgramCacheKey=()=>'lane'+Number(indoor)
 const deck=new T.Mesh(g,m)
 deck.name='Press walkway'
 sc.add(deck)
}
