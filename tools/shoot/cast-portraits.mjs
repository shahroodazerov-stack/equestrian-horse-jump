// Who is photographed how. Each has a place, a light and a side of their own, and each face
// its own moment: caught between two sentences, never posing. `lens` is bearing from the
// nose in degrees, height over the eyes, metres and field of view; `aim` where the middle of
// the picture lies beside the eyes, as a share of its height.
export const looks=['rest','warm','cold','worry','hurt','joy']
export const portraits={
 tomek:{all:{sky:'left',back:'yard'},
  rest:{lens:[24,.02,1.9,17],aim:[.06,-.16],turn:-6,face:{warm:.12}},warm:{lens:[-20,.0,1.9,16.5],aim:[-.05,-.16],turn:4,face:{warm:.95}},cold:{lens:[38,.03,1.95,16.5],aim:[.07,-.15],turn:-14,gaze:[6,-.1,-1.6],face:{cold:.95}},
  worry:{lens:[12,.06,1.85,16.5],aim:[.04,-.16],turn:12,gaze:[5,-.5,.9],face:{worry:.95}},hurt:{lens:[-30,.05,1.85,16],aim:[-.05,-.16],turn:-4,gaze:[3,-.55,-.3],face:{hurt:.9,worry:.25}},joy:{lens:[16,-.03,1.9,17],aim:[.05,-.15],turn:4,face:{joy:.95}}},
 hanneke:{all:{sky:'side',back:'ring'},
  rest:{lens:[-34,.02,1.9,16.5],aim:[-.07,-.15],turn:8,face:{}},warm:{lens:[-22,.02,1.85,16],aim:[-.05,-.15],turn:4,face:{warm:1}},cold:{lens:[26,.0,1.95,16.5],aim:[.06,-.15],turn:-10,gaze:[7,.1,-1.9],face:{cold:1}},
  worry:{lens:[-46,.04,1.9,16],aim:[-.08,-.15],turn:18,gaze:[5,-.4,1.4],face:{worry:.9}},hurt:{lens:[14,.05,1.85,16],aim:[.04,-.16],turn:-2,gaze:[3,-.5,.3],face:{hurt:.85}},joy:{lens:[-14,.0,1.9,16.5],aim:[-.04,-.15],turn:3,face:{joy:.8}}},
 philippa:{all:{sky:'sun',back:'tent'},
  rest:{lens:[18,.01,1.95,17],aim:[.05,-.15],turn:-4,face:{}},warm:{lens:[30,.02,1.9,16.5],aim:[.06,-.15],turn:-6,face:{warm:.9}},cold:{lens:[-26,.0,1.95,17],aim:[-.06,-.15],turn:12,gaze:[7,.0,2.0],face:{cold:1}},
  worry:{lens:[-14,.03,1.9,16.5],aim:[-.04,-.15],turn:6,face:{worry:.85}},hurt:{lens:[34,.06,1.9,16.5],aim:[.06,-.17],turn:-6,nod:-10,gaze:[1.2,-.8,-.1],face:{hurt:.85}},joy:{lens:[-20,.0,1.9,17],aim:[-.05,-.15],turn:4,face:{joy:.85}}}
}
