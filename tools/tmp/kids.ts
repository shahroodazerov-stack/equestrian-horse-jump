export function kids(_root,{scene}){throw new Error('KIDS '+scene.children.map((o,i)=>i+':'+o.name+(o.visible?'':'-')+'/'+o.children.length).join(' '))}
