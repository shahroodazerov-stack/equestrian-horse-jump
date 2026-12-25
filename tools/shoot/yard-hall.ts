// The part of yard-hall.mjs that runs in the page: the hall in Paris on the evening
// before the Grand Prix, without the rest of the game.
import {gameView} from '../../web/scene'
import {calendar,places} from '../../content/season-plan'
import {classes,courseOf} from '../../web/contest'
import {visit} from '../../content/circuit'
import {horseOf} from '../../content/wardrobe'
import {wardrobe} from '../../web/wardrobe'
import {hall,lamplight} from '../../web/yard/hall/hall'
import {loadThings} from '../../web/yard/barn/things'
import {presets} from '../../web/view/presets'
import {builds} from '../../web/horse/build'
const added=import.meta.glob(['../../web/*/feature.ts','!../../web/speed/feature.ts'])
export async function open(level=5,preset:keyof typeof presets='cinematic',look=3,coat=''){
 await Promise.all([600,700].map(w=>document.fonts.load(w+' 20px "Barlow Condensed"').catch(()=>[])))
 for(const [file,load] of Object.entries(added))try{await load()}catch(e){console.error(file.slice(6)+' is missing here: '+(e as Error).message)}
 const canvas=document.querySelector('canvas')!,view=await gameView(canvas)
 const show=calendar(1).find(q=>q.place==='paris'&&q.level===level)!,list=classes(show),k=list.findLast(q=>q.kind==='grandprix'||q.kind==='final')!
 const course=visit(courseOf(show,1,k),places.paris.site!,look%6,places.paris.sand)
 await loadThings()
 const horse=horseOf(wardrobe(),look),h=await hall(view as never,course,{look:{...horse,mane:'long',bonnet:'none',...(coat?{coat:coat as never}:{})},who:{seed:41,lively:.45},body:builds[look%builds.length]},{preset:presets[preset]})
 Object.assign(window,{view,h,lamplight,course,picture})
 return {fences:course.g.map(g=>[g.num,g.part,g.k,...g.p.map(v=>Math.round(v*10)/10),...g.d.map(v=>Math.round(v*100)/100),g.w,Math.round(g.h*100)/100,Math.round(g.l*100)/100].join(' ')),start:(course as any).start,names:[...new Set(view.scene.children.map(o=>o.name||o.type))]}
}
// One picture: where the lens is, what it looks at, how wide, and where the horse stands
// (metres across and along the hall, and which way it faces in degrees, 0 is the right side).
export async function picture(from:number[],to:number[],fov:number,at:number[]=[-34,33.2,90],wish:Record<string,unknown>={},frames=3,open=.02,t=6){
 const T=await import('three'),{V}=await import('../../web/mesh'),w=window as any,h=w.h,canvas=w.view.r.domElement as HTMLCanvasElement
 w.view.resize(1);h.stand(V(at[0],0,at[1]),at[2]*Math.PI/180,t,{look:V(...from),heed:.5,...wish})
 for(let i=0;i<frames;i++)h.draw({from:V(...from),to:V(...to),fov,open},innerWidth,innerHeight,i===0)
 void T;return canvas.toDataURL('image/png').split(',')[1]
}
