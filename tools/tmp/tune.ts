// live lab: change light, leaves and grade of a scene that is already built
import {canopy,sap,gaps} from '/web/near-trees.ts'
import * as nooks from '/web/light/nooks.ts'
import {bed} from '/web/arena/planters-leaves.ts'
const first=new WeakMap()
export function tune(_root,{scene},p={}){
 let f=first.get(scene)
 if(!f){f={mood:structuredClone(scene.userData.mood),exposure:scene.userData.exposure,sun:[],probe:[]};
  scene.traverse(o=>{if(o.isDirectionalLight)f.sun.push([o,o.intensity]);else if(o.isLightProbe||o.isHemisphereLight)f.probe.push([o,o.intensity])});first.set(scene,f)
  console.log('lights',f.sun.map(x=>x[0].name+x[1].toFixed(2)).join(),f.probe.map(x=>x[0].name+x[1].toFixed(2)).join(),JSON.stringify(f.mood),f.exposure,scene.fog?.density)}
 canopy.value.fromArray(p.canopy??[1,1,1,0]);sap.value.fromArray(p.sap??[1,1,1]);gaps.value.fromArray(p.gaps??[1,1]);if(nooks.eased)nooks.eased.value=p.nook??f.mood?.nook??1;bed.value.fromArray(p.bed??[2.4,2.2,1.8])
 scene.userData.mood={...structuredClone(f.mood),...p.mood}
 const dome=scene.getObjectByName('Cloud layer')?.material
 if(dome?.uniforms){f.dome??={gain:dome.uniforms.gain.value,most:dome.uniforms.most.value,polar:dome.uniforms.polar.value,relief:dome.uniforms.relief.value,azimuth:dome.uniforms.azimuth.value,bias:dome.uniforms.bias.value}
  const d=p.dome??{};dome.uniforms.gain.value=f.dome.gain*(d.gain??1);dome.uniforms.most.value=f.dome.most*(d.most??1);dome.uniforms.polar.value=d.polar??f.dome.polar;dome.uniforms.relief.value=d.relief??f.dome.relief;dome.uniforms.azimuth.value=f.dome.azimuth+(d.turn??0)*Math.PI/180
  dome.uniforms.bias.value=d.bias??f.dome.bias;if(dome.uniforms.clear&&d.clear!==undefined)dome.uniforms.clear.value=d.clear
  for(const k of ['air','whiter'])if(dome.uniforms[k]&&d[k]!==undefined){const v=dome.uniforms[k].value;typeof v==='number'?dome.uniforms[k].value=d[k]:v.fromArray(d[k])}
  if(!f.said){f.said=1;console.log('dome',JSON.stringify(f.dome),dome.uniforms.fineOn?.value)}}
 scene.userData.exposure=f.exposure*(p.exposure??1)
 for(const [o,i] of f.sun)o.intensity=i*(p.sun??1)
 for(const [o,i] of f.probe)o.intensity=i*(p.sky??1)
}
