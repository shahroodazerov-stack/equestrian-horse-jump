// What a place has asked for and must have before its shaders are named to the driver: whoever comes later builds his
// own in the middle of the ride, and there one of them can hold the picture for a second. The view waits for it behind the
// loading screen (scene.ts), but never for long.
let list:Promise<unknown>[]=[]
export function awaited(what:Promise<unknown>){list.push(what.catch(()=>undefined))}
export function allThere():Promise<unknown>{const all=list;list=[];return Promise.all(all)}
