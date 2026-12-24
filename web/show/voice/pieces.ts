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
 // Not inside a name or a list: St. Gallen, and 3A, 3B and 5.
 for(const p of text.split(/(?<=[.,?;:]\u0002?)\s+(?![^\u0001]*\u0002)/)){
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
// What a name or a number is made of, when nobody has recorded it in one. Only the
// numbers to 99 are on the list, so 107.54 is "a hundred and", 7 and "point 54", and
// 1.60 m is one sixty.
export function crumbs(p:string):string[]|undefined{
 const end=p.at(-1)!,v=p.slice(0,-1);if(!isValue(p)||end!=='.'&&end!==',')return
 const whole=(n:number,e:string)=>n>100&&n%100?[n-n%100+' and …',n%100+e]:[n+e],m=/^(\d+)(?:(\.\d\d?)( seconds| m)?)?$/.exec(v)
 if(m){
  const n=+m[1],rest=+(m[2]??'').slice(1)
  if(m[3]===' m')return !n?[rest+',','… centimetres'+end]:!rest?[n+',','… metres'+end]:[n+',',...(rest<10?['0 …']:[]),rest+end]
  if(m[2])return [...whole(n,','),m[2]+(m[3]??'')+end]
  return n>100?whole(n,end):undefined
 }
 const row=/^(\d+[A-C]?(?:, \d+[A-C]?)*) and (\d+[A-C]?)$/.exec(v);if(row)return [...row[1].split(', ').map(x=>x+','),'And …',row[2]+end]
 const small=/^(.+) of a second$/.exec(v);if(small)return [small[1]+',','… of a second'+end]
 const w=v.split(' ');return w.length>1&&w.length<5&&!/\d/.test(v)?w.map((x,i)=>capital(x)+(i<w.length-1?',':end)):undefined
}
