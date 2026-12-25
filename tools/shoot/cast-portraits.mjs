// Who is photographed how. Each has a place, a light and a side of their own, and each face
// its own moment: caught between two sentences, never posing. `lens` is bearing from the
// nose in degrees, height over the eyes, metres and field of view; `aim` where the middle of
// the picture lies beside the eyes, as a share of its height. `plate` is a real stop of the game out of
// focus: Calgary behind Tomek, Dublin behind Hanneke, Rome behind Philippa. They were taken with
// quick.mjs, "a@2:60:0:world=-41,2.2,34,-38,1.2,0,60" (2 Calgary, 3 Dublin, 4 Rome), and blurred.
export const looks=['rest','warm','cold','worry','hurt','joy']
export const portraits={
 tomek:{all:{expose:.78,sky:'soft',back:'yard'},
  rest:{plate:{file:'tomek',x:0.62},lens:[24,.02,1.9,13.6],aim:[0.06,-0.125],turn:-6,face:{warm:.12,blink:.08}},warm:{plate:{file:'tomek',x:0.42},lens:[-20,.0,1.9,13.2],aim:[-0.05,-0.125],turn:4,face:{warm:.95}},cold:{plate:{file:'tomek',x:0.78},lens:[38,.03,1.95,13.2],aim:[0.07,-0.115],turn:-14,gaze:[6,-.1,-1.6],face:{cold:.95}},
  worry:{plate:{file:'tomek',x:0.3},lens:[12,.06,1.85,13.2],aim:[0.04,-0.125],turn:12,gaze:[5,-.5,.9],face:{worry:.95}},hurt:{plate:{file:'tomek',x:0.5},lens:[31,.05,1.85,12.8],aim:[.05,-.125],turn:6,gaze:[4,-.6,.5],face:{hurt:.34,worry:.7,blink:.14}},joy:{plate:{file:'tomek',x:0.7},lens:[16,-.03,1.9,13.6],aim:[0.05,-0.115],turn:4,face:{joy:.26,warm:.9}}},
 hanneke:{all:{expose:.70,sky:'soft',back:'ring'},
  rest:{plate:{file:'hanneke',x:0.58},lens:[-34,.02,1.9,13.2],aim:[-0.07,-0.115],turn:8,face:{}},warm:{plate:{file:'hanneke',x:0.72},lens:[-22,.02,1.85,12.8],aim:[-0.05,-0.115],turn:4,face:{warm:1}},cold:{plate:{file:'hanneke',x:0.4},lens:[26,.0,1.95,13.2],aim:[0.06,-0.115],turn:-10,gaze:[7,.1,-1.9],face:{cold:1}},
  worry:{plate:{file:'hanneke',x:0.66},lens:[-46,.04,1.9,12.8],aim:[-0.08,-0.115],turn:18,gaze:[5,-.4,1.4],face:{worry:.9}},hurt:{plate:{file:'hanneke',x:0.3},lens:[14,.05,1.85,12.8],aim:[0.04,-0.125],turn:-2,gaze:[3,-.5,.3],face:{hurt:.85}},joy:{plate:{file:'hanneke',x:0.5},lens:[-14,.0,1.9,13.2],aim:[-0.04,-0.115],turn:3,face:{joy:.8}}},
 philippa:{all:{expose:1.02,sky:'gold',back:'tent'},
  rest:{plate:{file:'philippa',x:0.7},lens:[18,.01,1.95,13.6],aim:[0.05,-0.115],turn:-4,face:{blink:.16}},warm:{plate:{file:'philippa',x:0.55},lens:[30,.02,1.9,13.2],aim:[0.06,-0.115],turn:-6,face:{warm:.9,blink:.12}},cold:{plate:{file:'philippa',x:0.22},lens:[-26,.0,1.95,13.6],aim:[-0.06,-0.115],turn:12,gaze:[7,.0,2.0],face:{cold:.8,blink:.22}},
  worry:{plate:{file:'philippa',x:0.82},lens:[-14,.03,1.9,13.2],aim:[-0.04,-0.115],turn:6,face:{worry:.8,blink:.12}},hurt:{plate:{file:'philippa',x:0.42},lens:[34,.06,1.9,13.2],aim:[0.06,-0.135],turn:-6,nod:-9,gaze:[4,-.8,-.4],face:{hurt:.8,blink:.36}},joy:{plate:{file:'philippa',x:0.62},lens:[-9,.0,1.9,13.6],aim:[-0.05,-0.115],turn:3,face:{joy:1,blink:.06}}}
}
// The light comes from the side the lens does not see: the near half of the face goes into shade and gets its form from it.
for(const of of Object.values(portraits))for(const [look,q] of Object.entries(of))if(look!=='all')q.key=[24,q.lens[0]-(q.lens[0]>0?60:-60)]
