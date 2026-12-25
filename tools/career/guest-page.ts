// The part of guest.mjs that runs in the page: the guest who gets off in your ring, without its pages.
import {Raycaster,Vector2,type PerspectiveCamera} from 'three'
import {gameView} from '../../web/scene'
import {nearSettled} from '../../web/near-trees'
import {travel} from '../../web/travel'
import {openCores} from '../../web/riding-core'
import {presets} from '../../web/view/presets'
import {duelRide} from '../../content/home-duel'
import {lookOut,yard} from '../../web/home/light'
import {stock} from '../../content/wardrobe'
import {fetching} from '../../web/show/honour/company'
import {Dismount} from '../../web/career/home/dismount'
import {at,feels,type Mien,type Stays} from '../../web/career/home/feels'
import {blank,type Ring} from '../../web/career/facts'
import '../../web/horse/feature'
import '../../web/show/ground'
const added=import.meta.glob(['../../web/*/feature.ts','!../../web/speed/feature.ts','!../../web/show/feature.ts','!../../web/interface/feature.ts','!../../web/yard/feature.ts','!../../web/music/feature.ts'])
const cast={luana:{name:'Luana Prates',team:'BRA',horse:'Farofa'},valentin:{name:'Valentin Thorau',team:'GER',horse:'Ilmenau'}}
const won:Record<Mien,0|1|2>={hurt:1,joy:0,warm:2,worry:0}
export type Ask={who:keyof typeof cast,look:Mien,met:number,close?:boolean,line:string,plan?:number,hour:number,wet?:number,week:number,how?:keyof typeof presets,seconds:number[],see?:[number,number][]}
export async function open(canvas:HTMLCanvasElement){
 for(const load of Object.values(added))try{await load()}catch(e){console.error((e as Error).message)}
 await openCores();const view=await gameView(canvas);let key='',on:Dismount|undefined
 return async(q:Ask)=>{
  const c=duelRide(q.plan??0,false,115),preset=presets[q.how??'cinematic'],id=[q.plan,q.hour,q.wet,q.week,q.how].join(),w=cast[q.who]
  yard.read=()=>({at:q.hour,wet:q.wet??0,week:q.week,seed:4,horses:stock.horses.slice(0,5).map((look,i)=>({look,name:'H'+i})),out:0});lookOut()
  on?.end();on=undefined
  if(id!==key){await travel(c);view.prepare(c,0,preset.low,preset.rich,false,preset);key=id}
  view.optics.still=true;while(fetching({place:1,...w}))await new Promise(r=>setTimeout(r,50))
  // So many times before, and always with the same end.
  const mine:[number,number]=q.look==='worry'?[99,0]:[0,31.5],theirs:[number,number]=[0,q.look==='hurt'?q.close?31.9:33.4:q.look==='joy'?q.close?31.1:29.2:31.5],m=blank()
  for(let i=0;i<=q.met;i++)m.facts.push({k:'ring',what:'guest',at:i,who:312,won:won[q.look],mine,theirs} as Ring)
  const f=feels(m,{who:{id:312,n:w.name}} as Stays['d'],{won:won[q.look],mine,theirs,out:q.look==='worry',sum:0,again:false},q.line)!
  const t0=performance.now();on=new Dismount(view,c,{f,who:{place:1,...w},taken:['bright','#1d3f86']},27);const built=performance.now()-t0,out:string[]=[],times=[]
  const look={depth:1,aspect:innerWidth/innerHeight}
  for(const t of q.seconds){
   on.at=Math.max(0,Math.min(t,on.seconds)-.4);view.resize(.2);on.draw(1/60,look);on.at=Math.min(t,on.seconds);on.draw(1/60,look);await nearSettled();on.draw(1/60,look);view.resize(1);await new Promise(requestAnimationFrame)
   on.draw(1/60,look);const g=at(f,on.at);times.push([t,g.cut.lens,+g.loop.toFixed(1),on.speaks])
   if(q.see){const eye=(on as unknown as {eye:PerspectiveCamera}).eye,ray=new Raycaster();for(const [x,y] of q.see){ray.setFromCamera(new Vector2(x*2-1,1-2*y),eye);const hit=ray.intersectObjects(view.scene.children.filter(o=>o.visible),true)[0];times.push([x,y,hit?.object.name,hit?.object.parent?.name,hit?.distance.toFixed(1)])}}
   out.push(canvas.toDataURL('image/jpeg',.92).split(',')[1])
  }
  return {out,says:{built:Math.round(built),seconds:+on.seconds.toFixed(1),spot:on.spot,first:f.first,light:f.light,times}}
 }
}
