// Halvard, Luana and Valentin in the saddle. The career knows them by name, the ring by a
// number: 0 to 2 are the riders of the player, 3 to 5 these three. Each has a body of its own
// and one set of clothes that nobody else wears and nobody can change. Their models are
// loaded when somebody asks for them (loadRider in web/rider.ts) and never for a round
// of the player.
import type {Rider} from '../../content/wardrobe'

export type Rival={who:number,kit:Rider}
const worn=(name:string,team:string,number:number,o:Partial<Rider>):Rider=>({name,team,number,skin:'1',hair:'brown',jacket:'#101f3d',collar:'#101f3d',piping:'none',pipe:'#8b9097',buttons:'dark',breeches:'#e2e0da',legwear:'plain',boot:'#151313',gloves:'#151313',helmet:'suede',shell:'#101013',panel:'#08080a',vest:'#1a1a1d',silk:'#101f3d',...o})
const rivals:Readonly<Record<string,Rival>>={
 // The oldest jacket on the ground, perfectly brushed. A velvet cap as nobody buys any more, brown gloves.
 halvard:{who:3,kit:worn('Halvard Nesset','NOR',148,{skin:'0',hair:'fallow',jacket:'#0e1729',collar:'#0e1729',breeches:'#ddd8cb',gloves:'#2c1c13',helmet:'velvet',shell:'#0c1322',panel:'#0c1322',vest:'#141c2c',silk:'#0e1729'})},
 // Bought second-hand, and too wide, and the helmet has its scratches. The yellow is the band round her plait.
 luana:{who:4,kit:worn('Luana Prates','BRA',222,{skin:'3.55',hair:'black',jacket:'#767b83',collar:'#565b63',breeches:'#e2e0da',helmet:'gloss',shell:'#24262a',panel:'#0d0e10',vest:'#3f434a',silk:'#c39a3d'})},
 // Everything new and nothing loud.
 valentin:{who:5,kit:worn('Valentin Thorau','GER',301,{skin:'0',hair:'brown',jacket:'#0c0c0e',collar:'#0c0c0e',piping:'piped',pipe:'#a4a9b0',buttons:'silver',breeches:'#f4f3ee',legwear:'patent',gloves:'#f4f3ee',helmet:'gloss',shell:'#08080a',panel:'#4a4e55',vest:'#101013',silk:'#101013'})}
}
// By the id of the career ('luana') or the name on the start list ('Luana Prates').
// Undefined for everybody else: they stay who they were.
export function riderOf(name:string|undefined):Rival|undefined{
 if(!name)return
 const own=Object.hasOwn(rivals,name)?rivals[name]:Object.values(rivals).find(r=>r.kit.name===name)
 return own&&{who:own.who,kit:{...own.kit}}
}
// What rider number 3 to 5 wears, whatever the yard of the player says about them.
export const kitOf=(who:number):Rider|undefined=>Object.values(rivals).find(r=>r.who===who)?.kit
// Who sits there while the model is not here yet: a man for a man, a woman for a woman.
export const standIn=(who:number)=>who<3?who:who===4?0:1
