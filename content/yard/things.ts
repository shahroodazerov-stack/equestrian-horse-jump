// What a horse can love or fear, by key. A save holds the keys, so a key never
// changes its meaning. `where` says when it meets the thing: out of the hand,
// under the brush, in the field, on the way there, at home, or at a show.
// `ride` names what stands for it on a course, for the memory of a ride.
export type Where='hand'|'brush'|'field'|'way'|'home'|'show'
export type Thing={key:string,name:string,where:Where[],ride?:'water'|'crowd'|'wall'|'ditch'|'plants',shape?:boolean}
export const loves:readonly Thing[]=[
 {key:'peppermint',name:'peppermints',where:['hand']},
 {key:'apple',name:'apples',where:['hand']},
 {key:'carrot',name:'carrots',where:['hand']},
 {key:'scratch',name:'a scratch in the right place',where:['brush']},
 {key:'rain',name:'standing in the rain',where:['field']},
 {key:'company',name:'company',where:['field','home']},
 {key:'roll',name:'a good roll',where:['field']}
]
// `shape` means that the way to the field can show it.
export const dreads:readonly Thing[]=[
 {key:'bag',name:'an empty feed sack',where:['way'],shape:true},
 {key:'umbrella',name:'umbrellas',where:['way','show'],ride:'crowd',shape:true},
 {key:'water',name:'water on the ground',where:['way','show'],ride:'water',shape:true},
 {key:'farrier',name:'the farrier',where:['home']},
 {key:'clippers',name:'the clippers',where:['home']},
 {key:'lorry',name:'the lorry',where:['home','show']}
]
export const treats=loves.filter(t=>t.where.includes('hand')).map(t=>t.key)
export const thingOf=(key:string)=>loves.find(t=>t.key===key)??dreads.find(t=>t.key===key)
