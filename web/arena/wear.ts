// How long the paint of a place has been out in the weather. In an old country ground the
// same rails have stood for forty summers, in a hall the fences came on a lorry on
// Tuesday. Craft asks for each single piece, so that no two boards beside each other are
// alike: one has been knocked about, one was painted again last week from another tin.
// By the row of the arena, from new to old.
const ages=[.55,.34,.60,.95,.55,.12,.35,.10,.10,.50,1,.45,.60,.55,.95,.55,.65,.60,.95,.35,.50,.65,.70,.65,.30,.25,.60,.45,.60,.60,.95,.50,.03]
const now={age:.45}
export const comeTo=(site:number)=>{now.age=ages[site]??.45}
export const years=()=>now.age
export const ageOf=(site:number)=>ages[site]??.45
// What a piece has seen: how much is worn, and how its colour has gone. `q` is a number
// of its own between 0 and 1. The colour stays what it is, or a rider would misread it.
export function lived(used:number,light:boolean,enamel:boolean,q:()=>number):{used:number,tone:[number,number,number]}{
 const a=now.age,u=used*(.40+1.15*a)*(.60+.80*q()),p=q(),s=.965+.07*q()
 if(!enamel)return {used:Math.min(.97,u),tone:[s,s,s]}
 // From another tin, a shade cooler, and nothing has touched it yet.
 if(p<.05+.09*a)return {used:u*.12,tone:light?[1.03,1.055,1.085]:[1.10,1.09,1.13]}
 // Oil paint that has gone yellow.
 if(light&&p>1-.16*a)return {used:Math.min(.97,u*1.2),tone:[.97,.935,.835]}
 return {used:Math.min(.97,u),tone:light?[s,s*(1-.012*a),s*(1-.05*a*q())]:[s,s,s]}
}
