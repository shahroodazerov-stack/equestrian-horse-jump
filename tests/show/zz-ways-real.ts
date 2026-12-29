// SITE… : every course of today, six riders each
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {coursesAt,stops,visit} from '../../content/circuit'
import {traitsOf} from '../../content/horses'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {floorOf,inside} from '../../content/small'
import {Run} from '../../web/run'
import {free} from '../../web/show/ground'
import {RideOut,seconds} from '../../web/show/way-out'
import {plant} from './planted'
const log=console.log;console.error=console.warn=()=>{};const V=34,wasm=new WebAssembly.Module(readFileSync(new URL(`../../public/ride${V}.wasm`,import.meta.url)))
for(const site of process.argv.slice(2).map(Number))for(const c0 of coursesAt(site).filter(c=>!process.env.ONLY||process.env.ONLY.split(',').includes(c.id))){
 const c=visit(c0,site,0,stops[site].sand),row:string[]=[];let low=9
 for(const [help,skill,horse] of [['club','good',0],['expert','near',3],['guided','beginner',0],['club','near',3]] as const){
  const run=new Run(wasm,c,horse,packAssists(presets[help],V),0,0,undefined,{version:V,mount:{...neutral,...traitsOf(horse)}}),man=new Rider(c,skills[skill],String(horse+2));if(help==='guided'){run.follow=true;run.gives=true}
  while(!run.finished&&run.s[0]<120*c.limit*1.8)run.step(man.ride(run.s));run.finish(run.finished?0:6);if(run.s[29]!==1){row.push('-');continue}
  plant(c);free(c,0,0);const t0=performance.now(),out=new RideOut(run,c),ms=performance.now()-t0;let t=9,b=9,off=0,at=''
  const trace:string[]=[];while(out.at<seconds){out.tick(()=>{});if(run.s[0]%60===0)trace.push(run.s[6]+':'+run.s[4].toFixed(1)+':'+run.s[5]);const f=free(c,run.s[1],run.s[2]);if(f<t){t=f;at=`${run.s[1].toFixed(0)},${(-run.s[2]).toFixed(0)}`}b=Math.min(b,inside(floorOf(c),run.s[1],-run.s[2]));off=Math.max(off,Math.min(...out.path.map(p=>Math.hypot(p[0]-run.s[1],p[1]-run.s[2]))))}
  if(process.env.TRACE)log('ALL t',row.length,trace.join(' '));low=Math.min(low,t);row.push(`${t.toFixed(1)}${t<.9?'('+at+')':''}/${b.toFixed(1)}${(out as any).hands?'*':''} off${off.toFixed(1)} v${run.s[4].toFixed(1)} ${ms.toFixed(0)}ms`)}
 log('ALL',site,c.id,low<.8?'!!':'ok',row.join(' | '))}
