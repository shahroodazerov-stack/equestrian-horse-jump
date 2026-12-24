// The part of farewell.mjs that runs in the page: the farewell of the game, without its pages.
import {gameView} from '../../web/scene'
import {nearSettled} from '../../web/near-trees'
import {travel} from '../../web/travel'
import {coreOf,openCores} from '../../web/riding-core'
import {presets} from '../../web/view/presets'
import {coursesAt,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {Stage} from '../../web/career/last/stage'
import {loadCast} from '../../web/people/cast-body'
import {present} from '../../web/people/cast'
import '../../web/horse/feature'
import '../../web/show/ground'
const added=import.meta.glob(['../../web/*/feature.ts','!../../web/speed/feature.ts','!../../web/show/feature.ts','!../../web/interface/feature.ts','!../../web/yard/feature.ts','!../../web/music/feature.ts'])
export async function open(canvas:HTMLCanvasElement){
 await Promise.all([600,700].map(w=>document.fonts.load(w+' 20px "Barlow Condensed"').catch(()=>[])))
 for(const load of Object.values(added))try{await load()}catch(e){console.error((e as Error).message)}
 await openCores();await loadCast();present({tomek:'warm',hanneke:'warm'})
 const view=await gameView(canvas);let key='',stage:Stage|undefined
 const window_=window as unknown as Record<string,unknown>;window_.view=view
 window_.farewell=async({site,k=2,mount=0,version=21,seconds,low,evening=false,name='Paperboat',colour=0}:{site:number,k?:number,mount?:number,version?:number,seconds:number[],low?:boolean,evening?:boolean,name?:string,colour?:number})=>{
  const id=[site,k,mount,low,evening].join(),preset=presets[low?'performance':'cinematic']
  if(id!==key){
   const n=site>99?site-90:site,c:Course=visit(coursesAt(n)[k],n,mount,stops[n].sand,false,evening)
   stage?.end();stage=undefined;await travel(c);view.prepare(c,mount%3,preset.low,preset.rich,false,preset);key=id;window_.course=c
  }
  view.resize(1);view.optics.still=true;stage?.end()
  const c=window_.course as Course
  stage=new Stage(view,c,{wasm:coreOf(version),horse:mount%3,version},{name,place:stops[site>99?site-90:site].city,years:'2027 to 2036'},colour);window_.stage=stage
  const out:string[]=[]
  for(const t of seconds){
   // Each shot is drawn once at its beginning: what is made there rests on the one before.
   const go=()=>stage!.draw(1/60,{calm:false,depth:1,aspect:innerWidth/innerHeight})
   while(stage.at<t-1e-6){const was=stage.index;stage.step(Math.min(1/60,t-stage.at),(e,s)=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)});if(stage.index!==was||t-stage.at<.05)go()}
   go();await nearSettled();await new Promise(requestAnimationFrame);for(let i=0;i<(low?1:2);i++)go()
   out.push(canvas.toDataURL('image/jpeg',.92).split(',')[1])
  }
  return {out,rooms:stage.set.rooms,eyes:stage.set.eyes,side:stage.set.side,seconds:stage.seconds}
 }
}
