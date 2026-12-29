// THE FACE OF A SEA AS A LENS SEES IT FROM A BEACH. The eye is three and a half metres above the water, so it looks along it: a wave hides
// what lies behind, and what remains of all of them is a cloth of short flecks, darker where one looks into a front and paler on a back. On
// every photograph across the ring of Miami Beach they are some four times as wide as high and of nearly the same size in the picture from
// the bathers to the horizon, because the near ones are ripples and the far ones are seas. So each distance takes the waves of the size
// that it can still show, and depth is counted in heights of the eye over the water. They lie on the water, not on the glass: whoever
// rides along the rail sees them pass.
// Needs noise(vec2) before it. `p` metres on the water, out from the beach along \`out_\`, 0 in the middle of the ring. Between -1 and 1.
export const flecks=(out_:readonly [number,number],eye=3.5)=>`
 float flecks(vec2 p,float t){
  const vec2 d=vec2(${out_[0].toFixed(4)},${out_[1].toFixed(4)});float a=max(abs(dot(p,d)),18.),b=dot(p,vec2(-d.y,d.x)),deep_=${(4*eye).toFixed(1)}*log(a),w=min(length(dFdx(p)),length(dFdy(p)));
  float l=log2(clamp(w*13.,.16,60.)),k=floor(l),h=l-k,s=0.;
  // The grid of the noise must not show: every size is a little askew to the last.
  for(int i=0;i<2;i++){float c=exp2(-k-float(i)),g=i==0?1.-h:h,u=b*c,v=deep_*c,q=k+float(i);
   s+=g*(.50*noise(vec2(u+v*.21+q*7.3,v-u*.05+t*.31))+.30*noise(vec2(u*.43-v*.13+q*3.1+31.,v*.52+t*.17))+.20*noise(vec2(u*2.1-v*.37+q*5.7,v*1.9+t*.55)));}
  // Gusts lie on it in long patches, and between them the water is smooth.
  float gust=noise(vec2(b*.012+t*.01,deep_*.22-t*.012))*.6+noise(vec2(b*.041+9.,deep_*.63+t*.02))*.4;
  s=(s-.5)*(2.1+2.6*gust);return clamp(s-.55*max(0.,-s)*max(0.,gust-.3)-.62*(gust-.5),-1.,1.);
 }`
