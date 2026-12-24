// One sentence out of a few recordings. "This is Thalia, twelve years old." is a
// phrase, a name, a number and a phrase, and each of them was recorded once. That
// works because every name and every number stands at the start or at the end of
// a phrase, where a speaker breathes. tests/show/pieces.test.ts watches over it.
//
// The name of a piece shows how it is said:
//   This is …      a phrase that waits for a name or a number
//   … years old.   one that goes on behind it
//   Thalia,        a name or a number with the voice up: more is coming
//   Thalia.        the same with the voice down
// fill() puts these two round everything that belongs on a list of its own.
export const from='\u0001',to='\u0002'
const marked=/\u0001([^\u0002]*)\u0002/
export const bare=(t:string)=>t.replace(/[\u0001\u0002]/g,'')
const waits=' …',goes='… '
const capital=(s:string)=>s[0].toUpperCase()+s.slice(1)
// `number` gives a number the one name it has on the list, however the caption
// writes it.
export function pieces(text:string,number?:(v:string)=>string|undefined):string[]{
 if(!text.includes(from))return [text]
 const out:string[]=[];let still=''
 const rest=()=>{if(still)out.push(still);still=''}
 for(const p of text.split(/(?<=[.,?;:]\u0002?)\s+/)){
  const m=marked.exec(p)
  // Phrases without a name stay together: one breath, one recording.
  if(!m){still+=(still?' ':'')+p;continue}
  rest()
  const left=p.slice(0,m.index).trim(),right=p.slice(m.index+m[0].length).trim(),end=/^[.,?;:]*$/.test(right)
  if(left)out.push(left+waits)
  out.push((number?.(m[1])??m[1])+(end&&!right.startsWith(',')?'.':','))
  if(!end)out.push(goes+right)
 }
 rest();return out.map(p=>p.startsWith(goes)?p:capital(p))
}
export const isValue=(p:string)=>!p.endsWith(waits)&&!p.startsWith(goes)
// No breath between these two.
export const close=(a:string,b:string)=>a.endsWith(waits)||b.startsWith(goes)
// What a name or a number is made of, when nobody has recorded it in one: first
// name and family name, or 68 and .42.
export function crumbs(p:string):string[]|undefined{
 const end=p.at(-1)!,v=p.slice(0,-1),n=/^(\d+)(\.\d\d)$/.exec(v)
 if(!isValue(p)||end!=='.'&&end!==',')return
 if(n)return [n[1]+',',n[2]+end]
 const w=v.split(' ');return w.length>1&&w.length<5&&!/\d/.test(v)?w.map((x,i)=>capital(x)+(i<w.length-1?',':end)):undefined
}
