import {at,ground,cypresses} from '../../web/arena/rome-ground'
for(const [s,t,h,w] of cypresses){const [x,z]=at(s,t);console.log(s,t,'->',x.toFixed(1),z.toFixed(1),h,w)}
for(const z of [-100,-105,-110,-115,-120,-125,-130,-135]){console.log(z,[-6,0,6].map(x=>{try{return (ground as any)(x,z)?.toFixed?.(2)}catch(e){return 'x'}}).join(' '))}
