const was:any[]=[]
export function off(_root:any,{scene}:any,...names:string[]){for(const [o,v] of was)o.visible=v;was.length=0;scene.traverse((o:any)=>{if(names.includes(o.name)&&o.visible){was.push([o,true]);o.visible=false}})}
