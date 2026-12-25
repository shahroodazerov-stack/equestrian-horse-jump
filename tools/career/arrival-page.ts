// The part of arrival.mjs that runs in the page: the arrival of the game, without its pages.
import {gameView} from '../../web/scene'
import {nearSettled} from '../../web/near-trees'
import {travel} from '../../web/travel'
import {coreOf,openCores} from '../../web/riding-core'
import {presets} from '../../web/view/presets'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {Stage,type Scene} from '../../web/career/arrival/stage'
import {wayTo} from '../../web/career/arrival/shots'
import {calendar,places} from '../../content/season-plan'
import {found} from '../../web/career'
import {slats} from '../../web/career/walls'
import {wear} from '../../web/career/armband'
import '../../web/horse/feature'
import '../../web/show/ground'
const added=import.meta.glob(['../../web/*/feature.ts','!../../web/speed/feature.ts','!../../web/show/feature.ts','!../../web/interface/feature.ts','!../../web/yard/feature.ts','!../../web/music/feature.ts'])
const sample=found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:7})
export async function open(canvas:HTMLCanvasElement){
 await Promise.all([600,700].map(w=>document.fonts.load(w+' 20px "Barlow Condensed"').catch(()=>[])))
 for(const load of Object.values(added))try{await load()}catch(e){console.error((e as Error).message)}
 await openCores()
 const view=await gameView(canvas);let key='',stage:Stage|undefined
 const window_=window as unknown as Record<string,unknown>;window_.view=view
 // `site` as in shoot.mjs, with 200 and up for the landscapes. `k` is the course of the place.
 // `wall` hangs the board of winners beside the gate, read on arrival or with your own name.
 window_.arrival=async({site,k=2,mount=0,version=21,scene,seconds,low,evening=false,wall,first=false}:{first?:boolean,wall?:'read'|'yours',site:number,k?:number,mount?:number,version?:number,scene:Scene,seconds:number[],low?:boolean,evening?:boolean})=>{
  const name=[site,k,mount,low,evening].join(),preset=presets[low?'performance':'cinematic']
  if(name!==key){
   const n=site>99&&site<200?site-90:site,c:Course=site>=200?trails[site-200]:visit(coursesAt(n)[k],n,mount,stops[n].sand,false,evening)
   await travel(c);view.prepare(c,mount%3,preset.low,preset.rich,false,preset);key=name;window_.course=c
  }
  view.resize(1);view.optics.still=true
  if(wall){const n=site>99?site-90:site,s=calendar(1).find(q=>places[q.place].site===n&&!q.legs.includes('championship')&&q.level>0)!,mine={s:1,w:s.week,p:s.place,l:s.level,k:'grandprix' as const,h:140,o:'Paperboat',n:1,of:30,f:0,t:41,e:0,q:0};if(wall==='yours')sample.state!.log=[mine];else sample.state!.log=[];scene={...scene,board:{rows:slats(sample,s),...(wall==='yours'?{yours:true}:{})}}}
  stage?.end();if(scene.does==='fence'&&scene.fence===undefined){const c=window_.course as Course,i=c.g.findIndex((g,i)=>g.k&&!g.alt&&wayTo(c,i));if(i>=0)scene={...scene,fence:i}}
  stage=new Stage(view,window_.course as Course,{wasm:coreOf(version),horse:mount%3,version},scene);wear(view.actor,first)
  const out:string[]=[]
  for(const t of seconds){
   while(stage.at<t-1e-6)stage.step(Math.min(1/60,t-stage.at),(e,s)=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   const go=()=>stage!.draw(1/60,{calm:false,depth:1,aspect:innerWidth/innerHeight})
   go();await nearSettled();await new Promise(requestAnimationFrame);for(let i=0;i<(low?1:3);i++)go()
   out.push(canvas.toDataURL('image/jpeg',.92).split(',')[1])
  }
  return out
 }
}
