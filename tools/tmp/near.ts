export function near(_root,{scene},[x,y,z,R]=[]){
 const V=[];scene.updateMatrixWorld(true)
 scene.traverse(o=>{const g=o.geometry;if(!g?.attributes?.position||!o.visible)return
  const p=g.attributes.position,m=o.matrixWorld.elements;let n=0;const n0=o.isInstancedMesh?o.count:1
  if(o.isInstancedMesh){let c=0;const a=o.instanceMatrix.array;for(let i=0;i<n0;i++){const X=a[16*i+12],Y=a[16*i+13],Z=a[16*i+14];if(Math.abs(X-x)<R&&Math.abs(Z-z)<R&&Y>y-8)c++}if(c)V.push(o.name+' inst '+c);return}
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),X=m[0]*a+m[4]*b+m[8]*c+m[12],Y=m[1]*a+m[5]*b+m[9]*c+m[13],Z=m[2]*a+m[6]*b+m[10]*c+m[14];if(Math.abs(X-x)<R&&Math.abs(Z-z)<R&&Math.abs(Y-y)<6)n++}
  if(n)V.push((o.name||o.parent?.name||o.type)+' '+n+' mat '+(o.material?.name??''))})
 throw new Error('NEAR '+V.join(' | '))
}
