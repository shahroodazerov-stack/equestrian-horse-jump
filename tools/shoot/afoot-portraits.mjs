// Who of the three rivals is photographed how, see cast-portraits.mjs for the people of the cast. t is the moment
// of the loop in afoot.ts, head the bearing from the nose, height, metres, field of view and where the middle of the
// picture lies beside the eyes. Halvard stands in Aachen when the sun has just come through, Luana in Monaco with the sun low, Valentin in
// the light of the Grand Palais. The plates were taken with quick.mjs, "a@1:60:0:world=-41,2.2,34,-38,1.2,0,60" (site 6
// for Luana) and "b@5:60:0:world=36,2.4,40,6,1.4,-6,60", and blurred.
export const looks=['rest','warm','cold','worry','hurt','joy']
const at=(bearing,up=.02,far=1.9,x=.05,y=-.12)=>[bearing,up,far,13.4,bearing>0?x:-x,y]
export const portraits={
 halvard:{all:{who:3,light:'soft',expose:.60,alone:true,away:true,free:true},
  rest:{t:5,plate:{file:'halvard',x:.35},head:at(24)},warm:{t:4,plate:{file:'halvard',x:.62},head:at(-16)},cold:{t:9.5,plate:{file:'halvard',x:.24},head:at(40)},
  worry:{t:8.5,plate:{file:'halvard',x:.7},head:at(-34,.04)},hurt:{t:15.5,plate:{file:'halvard',x:.45},head:at(10,.05,1.85)},joy:{t:3,plate:{file:'halvard',x:.3},head:at(-25)}},
 luana:{all:{who:4,light:'gold',expose:.84,alone:true,away:true,free:true},
  rest:{t:5,plate:{file:'luana',x:.4},head:at(-28)},warm:{t:4,plate:{file:'luana',x:.65},head:at(20)},cold:{t:9.5,plate:{file:'luana',x:.28},head:at(-44)},
  worry:{t:8.5,plate:{file:'luana',x:.55},head:at(12,.04)},hurt:{t:15.5,plate:{file:'luana',x:.72},head:at(-12,.05,1.85)},joy:{t:3,plate:{file:'luana',x:.35},head:at(30)}},
 valentin:{all:{who:5,light:'roof',expose:.46,alone:true,away:true,free:true},
  rest:{t:5,plate:{file:'valentin',x:.6},head:at(16)},warm:{t:4,plate:{file:'valentin',x:.35},head:at(-22)},cold:{t:9.5,plate:{file:'valentin',x:.72},head:at(36)},
  worry:{t:8.5,plate:{file:'valentin',x:.45},head:at(-8,.04)},hurt:{t:15.5,plate:{file:'valentin',x:.28},head:at(44,.05,1.85)},joy:{t:3,plate:{file:'valentin',x:.65},head:at(-32)}}}
// The light comes from the side the lens does not see, low enough to get under the peak: the near half of the
// face goes into shade and gets its form from it.
for(const of of Object.values(portraits))for(const [look,q] of Object.entries(of))if(look!=='all')q.key=[21,q.head[0]-(q.head[0]>0?58:-58)]
