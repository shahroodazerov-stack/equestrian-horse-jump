// Every word that the player reads goes through here. English stands in the
// code, where the sentence is used, and is at the same time its name in the
// table of another language. See docs/text.md.
//   tr`Round ${n} of ${all}`   a sentence, in the table as 'Round {0} of {1}'
//   counted(n,'round')         1 round, 2 rounds
//   say(coat.label)            a text that comes from data
//   tr`Right|side`             one English word that is two in another language
// The language is chosen once, when the page loads.
export type Table=Record<string,string>
// A new language: write content/text/<code>.ts and name it here.
const tables:Record<string,{name:string,load:()=>Promise<{default:Table,mend?:(s:string)=>string}>}>={
 en:{name:'English',load:async()=>({default:{}})},
 de:{name:'Deutsch',load:()=>import('./de')}
}
export const languages=Object.entries(tables).map(([code,{name}])=>({code,name}))
const asked=()=>{
 if(typeof location==='undefined')return 'en'
 const now=new URLSearchParams(location.search).get('language')
 if(now)return now
 // Who has never chosen gets the first language of the computer that the game speaks.
 let kept:string|null=null
 try{kept=localStorage.getItem('last-stride-language')}catch{}
 return kept??navigator.languages?.map(l=>l.slice(0,2)).find(l=>tables[l])??'en'
}
const wish=asked()
// xx is no language. It puts ⟦ ⟧ around everything that came through here, so
// that a forgotten text shows. tests/text.mjs looks for them.
export const proof=wish==='xx'
export const language=proof?'xx':tables[wish]?wish:'en'
// `mend` is for what only shows once a sentence is whole: in German '4 Tage', but 'in 4 Tagen'.
let table:Table={}
let mend=(s:string)=>s
const show=(s:string)=>proof?/\p{L}{2}/u.test(s)&&!s.startsWith('⟦')?'⟦'+s+'⟧':s:mend(s)
// Default English and proof mode need no external table and never gate the ESM module graph with top-level await.
export const needsLanguage=!proof&&language!=='en'
let loading:Promise<void>|undefined
export function loadLanguage():Promise<void>{
 if(!needsLanguage)return Promise.resolve()
 return loading??=tables[language].load().then(mod=>{table=mod.default;if(mod.mend)mend=mod.mend})
}
// What stands behind the bar tells the table which of the two is meant. Nobody reads it.
const own_=(own:string)=>table[own]??own.replace(/\|[\w ]+$/,'')
// Two kinds of names in the data are put together from parts: a class that is called after its
// city, and a course with its city before it.
const parts=(text:string):string=>text.startsWith('Prize of ')?own_('Prize of {0}').replace('{0}',spelt(text.slice(9))):text.includes(' · ')?text.split(' · ').map(p=>spelt(own_(p))).join(' · '):own_(text)
export const say=(text:string)=>show(table[text]===undefined?parts(text):table[text])
// The name of a city, which some languages write in their own way. In a sentence tr`` does it.
export const spelt=(city:string)=>table[city+'|city']??city
export function tr(parts:TemplateStringsArray,...values:unknown[]){
 if(!values.length)return say(parts[0])
 const own=parts.reduce((s,p,i)=>s+'{'+(i-1)+'}'+p)
 return show(own_(own).replace(/\{(\d+)\}/g,(_,i)=>spelt(String(values[i]))))
}
// A number of things. The table holds '{0} round' and '{0} rounds'. `shown`
// stands in the sentence in place of the number, for one written as a word.
export function counted(n:number,one:string,more=one+'s',shown:string|number=n){
 const own='{0} '+(n===1?one:more)
 return show((table[own]??own).replace('{0}',String(shown)))
}
// A word inside an English sentence is small. A German noun keeps its capital everywhere.
export const small=(word:string)=>language==='en'?word.toLowerCase():word
// Remembers the choice. The page has to load again to show it.
export function choose(code:string){try{localStorage.setItem('last-stride-language',code)}catch{}}
// 1st, 2nd, 3rd. Most other languages write a full stop.
export const ordinal=(n:number)=>n+(language!=='en'?'.':n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
