// One horse at every age, in the same skin. The body is built once, the measures
// move, and the coat, the mane and the tail get their colour and their length from a
// few numbers. Nothing here builds a mesh while a finger is on the line.
import * as T from 'three'
import {crest} from '../../hair'
import {furOf} from '../../hide'
import type {Horse} from '../../../content/wardrobe'
import {coat,type Coat} from '../../../content/coats'
import {clip,mix} from '../../mesh'
import type {Loose} from '../loose'
import {brushAt,figureAt,furAt,maneAt,moultAt,painter,wetAt,behindAt} from '../years'
import {wrap} from './seasons'

type Uniforms=Record<string,{value:unknown}>
type Paint=Omit<Coat,'label'|'group'>
const tone=(v:readonly number[])=>new T.Vector3(...v as [number,number,number])
const mean=(list:readonly number[])=>{const t=new T.Color(0),c=new T.Color();for(const h of list)t.add(c.set(h));return t.multiplyScalar(1/list.length)}
const pale=(h:number)=>new T.Color(h).getHSL({h:0,s:0,l:0}).l>.2
export function aged(h:Loose,look:Horse,genes:string,all:number){
 const paint=painter(genes,all),skins:Uniforms[]=[],manes:Uniforms[]=[],long={value:1},brush={value:1},tailTint={value:new T.Vector3(1,1,1)},tailTip={value:new T.Vector3(1,1,1)},built=mean(coat(look.coat).hair.tail)
 const old={coatOld:{value:tone([0,0,0])},paleOld:{value:tone([0,0,0])},darkOld:{value:tone([0,0,0])},moulted:{value:0}}
 // The first coat goes in patches: round the eyes and down the legs first, the back last.
 const shedding=(s:{uniforms:Uniforms,fragmentShader:string})=>{
  Object.assign(s.uniforms,old);skins.push(s.uniforms)
  s.fragmentShader=s.fragmentShader.replace('uniform vec3 hideMotion,coatTone,paleTone,darkTone,bed;','uniform vec3 hideMotion,coatNew,paleNew,darkNew,bed,coatOld,paleOld,darkOld;uniform float moulted;vec3 coatTone,paleTone,darkTone;')
   .replace(/void main\s*\(\s*\)\s*\{/,`void main(){
    {float late=.34+.34*smoothstep(.75,1.45,restAt.y)-.55*smoothstep(1.02,1.22,restAt.x)*step(1.4,restAt.y)-.22*smoothstep(.55,.95,restAt.x);
     late+=.40*(cloud3(restAt*7.)-.5)+.26*(cloud3(restAt*19.+3.)-.5)+.10*(h1(floor(restAt*420.))-.5);
     float gone=smoothstep(late-.07,late+.07,moulted*1.5-.25);coatTone=mix(coatOld,coatNew,gone);paleTone=mix(paleOld,paleNew,gone);darkTone=mix(darkOld,darkNew,gone);}`)
  s.uniforms.coatNew={value:tone([0,0,0])};s.uniforms.paleNew={value:tone([0,0,0])};s.uniforms.darkNew={value:tone([0,0,0])}
 }
 wrap(h.material,'-years',shedding);const fur=furOf(h.material)?.material;if(fur)wrap(fur,'-years',shedding)
 // The mane is cut where it has not grown yet, hair by hair, and before it falls there
 // is the brush that stands up.
 const cut=(m:T.Material,to:{value:number},key:string)=>wrap(m,key,s=>{manes.push(s.uniforms);s.uniforms.grownTo=to;s.fragmentShader='uniform float grownTo;\n'+s.fragmentShader.replace('float along=lockOf.g;','float along=lockOf.g;if(lockOf.g>grownTo*(.72+.56*st.r)-.004)discard;along=clamp(along/max(grownTo,.55),0.,1.);')})
 const done=new Set<T.Material>();h.mane.traverse(o=>{if(o instanceof T.SkinnedMesh&&['long','lock','mane','forelock'].includes(o.name)&&!done.has(o.material as T.Material)){done.add(o.material as T.Material);cut(o.material as T.Material,long,'-long')}})
 const other=new T.Group(),{mane:short}=crest(other,h.horse,{...look,mane:'hogged'},false,false),bristles:T.SkinnedMesh[]=[]
 short.traverse(o=>{if(o instanceof T.SkinnedMesh&&o.name==='hogged')bristles.push(o)})
 for(const b of bristles){b.geometry=h.limber(b.geometry);b.bind(h.skeleton,b.bindMatrix);cut(b.material as T.Material,brush,'-brush');h.mane.add(b)}
 h.root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!/tail/i.test(o.name+(o.parent?.name??'')))return
  const m=o.material as T.Material;if(done.has(m)||!(m instanceof T.MeshStandardMaterial))return;done.add(m)
  wrap(m,'-years',s=>{s.uniforms.tailBy=tailTint;s.uniforms.tailEnd=tailTip;s.fragmentShader='uniform vec3 tailBy,tailEnd;\n'+s.fragmentShader.replace('dye=max(vColor.rgb,vec3(0.));','dye=max(vColor.rgb*mix(tailBy,tailEnd,smoothstep(.45,1.,lockOf.g)),vec3(0.));')})
 })
 const put=(u:Uniforms,k:string,v:readonly number[])=>{const q=u[k]?.value as T.Vector4|T.Vector3|T.Vector2|undefined;if(q)q.fromArray(v as number[])}
 const first=paint(0),root=new T.Color(),tip=new T.Color()
 function colours(w:number,at:number){
  const p:Paint=paint(Math.max(w,23.5)),t=moultAt(w),m=(a:number,b:number)=>mix(a,b,t),shaggy=clip((furAt(w,at)-1)/2)
  old.moulted.value=t;put(old,'coatOld',first.coat);put(old,'paleOld',first.pale);put(old,'darkOld',first.dark)
  for(const u of skins){
   // In winter the coat is dull and a shade paler, because it is longer.
   const dull=1+.10*shaggy;put(u,'coatNew',p.coat.map(v=>v*dull));put(u,'paleNew',p.pale.map(v=>v*dull));put(u,'darkNew',p.dark)
   put(u,'reachOf',[m(first.points,p.points),m(first.mealy,p.mealy),m(first.gloss,p.gloss)*(1-.42*shaggy),p.dapple?.[0]??0]);put(u,'dapples',[(p.dapple?.[1]??0)*t*(1-.35*shaggy),(p.dapple?.[2]??0)*t])
   put(u,'mixOf',[(p.roan??0)*t,(p.fleck??0)*t,p.line??0,p.pied??0]);put(u,'shadeOf',[m(first.top??1,p.top??1),m(first.sheen,p.sheen)])
  }
  const a=mean(first.hair.tail).lerp(mean(p.hair.tail),t),b=new T.Color(first.hair.tip).lerp(new T.Color(p.hair.tip),t)
  for(const u of skins)put(u,'tailTone',[a.r,a.g,a.b,p.pied?0:1])
  tailTint.value.set(a.r/built.r,a.g/built.g,a.b/built.b);tailTip.value.copy(tailTint.value)
  root.set(first.hair.mane).lerp(tip.set(p.hair.mane),t);b.lerp(root,pale(p.hair.mane)?.35:.6)
  for(const u of manes){(u.rootTone.value as T.Color).copy(root);(u.tipTone.value as T.Color).copy(b)}
  h.film.hair.setRGB(...p.coat)
 }
 return {
  // Weeks from its birth, and the week of the calendar.
  set(w:number,at:number,colour=true){
   h.grow({...figureAt(w),behind:behindAt(w)});long.value=maneAt(w)*1.06;brush.value=brushAt(w)*1.35
   for(const b of bristles)b.visible=brush.value>.02;h.film.long.value=furAt(w,at)*(1-.8*wetAt(w));h.film.water.set(.72*wetAt(w),0)
   if(colour)colours(w,at)
  },
  skins,
  dispose(){for(const b of bristles){(b.material as T.Material).dispose()}}
 }
}
