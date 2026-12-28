// The part of yard-hall.mjs that runs in the page: the hall in Paris on the evening
// before the Grand Prix, without the rest of the game.
import {loadEngine} from '../../web/engine/engine'
import {gameView} from '../../web/scene'
import {calendar,places} from '../../content/season-plan'
import {classes,courseOf} from '../../web/contest'
import {visit} from '../../content/circuit'
import {horseOf} from '../../content/wardrobe'
import {wardrobe} from '../../web/wardrobe'
import {hall,lamplight} from '../../web/yard/hall/hall'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings} from '../../web/yard/barn/things'
import {presets} from '../../web/view/presets'
import {builds} from '../../web/horse/build'
import {walking} from '../../web/yard/hall/walk'
import {looksOf,patience,saw} from '../../web/yard/hall/rules'
import {lifeFor} from '../../web/yard/origin'
import {moment} from '../../web/yard/life'
const added=import.meta.glob(['../../web/*/feature.ts','!../../web/speed/feature.ts'])
export async function open(level=5,preset:keyof typeof presets='cinematic',look=3,coat='',full=false){
 await Promise.all([600,700].map(w=>document.fonts.load(w+' 20px "Barlow Condensed"').catch(()=>[])))
 for(const [file,load] of Object.entries(added))try{await load()}catch(e){console.error(file.slice(6)+' is missing here: '+(e as Error).message)}
 const canvas=document.querySelector('canvas')!,view=await gameView(canvas)
 // Without a graphics card the place is drawn plainer than most players see it. full takes it as it is on one.
 if(full)Object.assign(view,{software:false})
 const show=calendar(1).find(q=>q.place==='paris'&&q.level===level)!,list=classes(show),k=list.findLast(q=>q.kind==='grandprix'||q.kind==='final')!
 const course=visit(courseOf(show,1,k),places.paris.site!,look%6,places.paris.sand)
 await Promise.all([loadEngine(),loadThings(),loadOwnHands()])
 const horse=horseOf(wardrobe(),look),h=await hall(view as never,course,{look:{...horse,mane:'long',bonnet:'none',...(coat?{coat:coat as never}:{})},who:{seed:41,lively:.45},body:builds[look%builds.length]},{preset:presets[preset]})
 Object.assign(window,{view,h,lamplight,course,picture,lead:begin,go})
 return {fences:course.g.map(g=>[g.num,g.part,g.k,...g.p.map(v=>Math.round(v*10)/10),...g.d.map(v=>Math.round(v*100)/100),g.w,Math.round(g.h*100)/100,Math.round(g.l*100)/100].join(' ')),start:(course as any).start,names:[...new Set(view.scene.children.map(o=>o.name||o.type))]}
}
// One picture: where the lens is, what it looks at, how wide, and where the horse stands
// (metres across and along the hall, and which way it faces in degrees, 0 is the right side).
export async function picture(from:number[],to:number[],fov:number,at:number[]=[-14,33.2,90],wish:Record<string,unknown>={},frames=3,open=.02,t=6){
 const T=await import('three'),{V}=await import('../../web/mesh'),w=window as any,h=w.h,canvas=w.view.r.domElement as HTMLCanvasElement
 w.view.resize(1);h.stand(V(at[0],0,at[1]),at[2]*Math.PI/180,t,{look:V(...from),heed:.5,...wish})
 for(let i=0;i<frames;i++)h.draw({from:V(...from),to:V(...to),fov,open},innerWidth,innerHeight,i===0)
 void T;return canvas.toDataURL('image/png').split(',')[1]
}
// The walk by a script. `begin` makes it anew, with the kinds of fence that he fears, and
// `go` lets so many seconds pass with the hand there, then takes a picture if asked for one.
const said:unknown[]=[]
export function begin(fears:string[]=['water'],trust=60){
 const w=window as any,at=moment(1,12),l=lifeFor({id:3,look:3,age:9,scope:160,grade:140,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']} as never,7,at)
 l.fears=[...fears,'bag','lorry','farrier'].slice(0,3) as never;l.trust=trust;w.w?.dispose();said.length=0;w.life=l
 w.w=walking(w.h,{looks:looksOf(w.course,l,at),patience:q=>patience(l,q),lively:.45,say:(k,p,q,n)=>{if(k!=='step')said.push([+w.w.state.t.toFixed(1),k,q?.num,n&&+n.toFixed(1)]);if(k==='seen')w.life=saw(w.life,q!,n!,at)}})
 return looksOf(w.course,l,at)
}
export function go(seconds:number,hand:{x?:number,y?:number,down?:boolean}={},shot=false,frames=2){
 const w=window as any,q={x:0,y:0,on:true,down:false,...hand};for(let i=0;i<Math.round(seconds*30);i++)w.w.step(1/30,q)
 if(shot){w.view.resize(1);for(let i=0;i<frames;i++)w.w.draw(innerWidth,innerHeight,i===0);return (w.view.r.domElement as HTMLCanvasElement).toDataURL('image/png').split(',')[1]}
 const s=w.w.state,p=w.w.way.at(s.horse);return {t:+s.t.toFixed(1),phase:s.phase,at:[p.x,p.z].map((v:number)=>+v.toFixed(2)),pace:+s.pace.toFixed(2),seen:+s.seen.toFixed(1),said:[...said]}
}
