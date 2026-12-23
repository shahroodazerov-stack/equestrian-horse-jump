// Every word that the player reads goes through here. English stands in the
// code, where the sentence is used, and is at the same time its name in the
// table of another language. See docs/text.md.
//   tr`Round ${n} of ${all}`   a sentence, in the table as 'Round {0} of {1}'
//   counted(n,'round')         1 round, 2 rounds
//   say(coat.label)            a text that comes from data
// The language is chosen once, when the page loads.
export type Table=Record<string,string>
// A new language: write content/text/<code>.ts and name it here.
const tables:Record<string,{name:string,load:()=>Promise<{default:Table}>}>={
 en:{name:'English',load:async()=>({default:{}})}
}
export const languages=Object.entries(tables).map(([code,{name}])=>({code,name}))
const asked=()=>{
 if(typeof location==='undefined')return 'en'
 const now=new URLSearchParams(location.search).get('language')
 if(now)return now
 try{return localStorage.getItem('last-stride-language')??'en'}catch{return 'en'}
}
const wish=asked()
// xx is no language. It puts ⟦ ⟧ around everything that came through here, so
// that a forgotten text shows. tests/text.mjs looks for them.
export const proof=wish==='xx'
export const language=proof?'xx':tables[wish]?wish:'en'
const table:Table=proof?{}:(await tables[language].load()).default
const show=proof?(s:string)=>/\p{L}{2}/u.test(s)&&!s.startsWith('⟦')?'⟦'+s+'⟧':s:(s:string)=>s
export const say=(text:string)=>show(table[text]??text)
export function tr(parts:TemplateStringsArray,...values:unknown[]){
 if(!values.length)return say(parts[0])
 const own=parts.reduce((s,p,i)=>s+'{'+(i-1)+'}'+p)
 return show((table[own]??own).replace(/\{(\d+)\}/g,(_,i)=>String(values[i])))
}
// A number of things. The table holds '{0} round' and '{0} rounds'. `shown`
// stands in the sentence in place of the number, for one written as a word.
export function counted(n:number,one:string,more=one+'s',shown:string|number=n){
 const own='{0} '+(n===1?one:more)
 return show((table[own]??own).replace('{0}',String(shown)))
}
// Remembers the choice. The page has to load again to show it.
export function choose(code:string){try{localStorage.setItem('last-stride-language',code)}catch{}}
