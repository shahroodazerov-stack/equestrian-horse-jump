// Stands in for content/text/index.ts until the language tables are merged.
// The same three functions with the same signatures, English only.
export const say=(text:string)=>text
export const tr=(parts:TemplateStringsArray,...of:(string|number)[])=>parts.reduce((all,p,i)=>all+p+(i<of.length?of[i]:''),'')
export const counted=(n:number,one:string,many=one+'s')=>n+' '+(n===1?one:many)
