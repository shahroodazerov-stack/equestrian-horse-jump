// Scanned people in the stands and at the ring.
const at=id=>'https://sketchfab.com/3d-models/'+id
const from={Renderpeople:['a46bc9f67aaa415bb4f3241eef900e7f','acf520f450d14dd799f98a6fede3edf5','c659bd0accab47c6bbe390cf822a2b92','dc448c3be0e74f96a55fb475a13433cf','143a2b1ea5eb4385ae90a73657aca3bc','e65e0fef4e0743868c8d5bff36d61116'],
 ddd:['993eaa99578640e98dce99e40c8b5b5c'],in3D:['73e467dfc8a04914bb314a9410077858']}
export default id=>/^crowd\/scans[.-]/.test(id)?{author:'Renderpeople, ddd (endonoriko), in3D',source:Object.values(from).flat().map(at).join(' ')+' via tools/assets/people/scans.py and scans.mjs',
 rights:'CC BY 4.0: "Eric Rigged 001", "Carla Rigged 001", "Claudia Rigged 002", "Sophia Animated 003", "Nathan Animated 003" and "Manuel Animated 001" by Renderpeople, "Free 018 Kana Sitting" by ddd, "Human 3D model scanned with iPhone X" by in3D, modified',
 modification:'Three levels of 9,000, 2,800 and 760 triangles, put on the skeleton of the spectators, pictures cut to 2,048 pixels, masks of shirt, trousers and hair for other colours'}:undefined
// Scanned people in the stands and at the ring, and the people of the Rocketbox library.
export default id=>/^crowd\/public(-worn)?\./.test(id)?{author:'Microsoft',source:'https://github.com/microsoft/Microsoft-Rocketbox via tools/assets/people/public.mjs, public.py and scans.mjs --public',rights:'MIT, Copyright (c) 2020 Microsoft',
 modification:'Levels of 5,200, 1,900 and 620 triangles on the skeleton of the spectators, one picture of 1,024 pixels each, prints and badges taken off, masks of shirt, trousers and hair for other colours'}:/^crowd\/scans[.-]/.test(id)?{author:'Renderpeople, ddd (endonoriko), in3D',source:Object.values(from).flat().map(at).join(' ')+' via tools/assets/people/scans.py and scans.mjs',
