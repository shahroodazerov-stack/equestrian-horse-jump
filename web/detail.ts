// Whether shapes are being built plain, for Performance. It stands on its own because the makers of shapes (mesh.ts) need it, and
// so do those who build in parts (view/parts.ts), whom the makers need in turn.
export let compact=false
// Geometry choice is scoped to synchronous scene assembly. Physics has no graphics dependency.
export function withDetail<T>(low:boolean,build:()=>T){
 const prior=compact
 try{compact=low;return build()}finally{compact=prior}
}
