// Skies that came with the real rings, by plate number and by the name of their sharp lowest third in public/sky/fine.
const haven=name=>'https://polyhaven.com/a/'+name,rights='CC0 1.0',greg='Greg Zaal and Jarod Guest',grzegorz='Grzegorz Wronkowski',savva='Dimitrios Savva and Jarod Guest',scholten='Alexander Scholten'
const open='Upper hemisphere, the land under the sky filled up, solar disc removed, encoded by tools/assets/places/open_skies.py',pure='Upper hemisphere of a pure sky panorama, solar disc removed, encoded by tools/assets/skies.py'
const plates={44:['kloppenheim_05_puresky',greg,pure],47:['pansy_shell_bank','Jenelle van Heerden and Greg Zaal',open],49:['hay_bales',grzegorz,open],50:['rosendal_plains_2','Dimitrios Savva and Jarod Guest',open],51:['horn-koppe_spring',grzegorz,open],
 61:['quarry_04_puresky','Sergej Majboroda and Jarod Guest',pure],62:['belfast_sunset_puresky','Dimitrios Savva, Greg Zaal and Jarod Guest',pure+', its blue drawn toward lilac'],
 63:['ingwe_beach_sunny','Dario Barresi and Jenelle van Heerden',open],66:['fouriesburg_mountain_midday',savva,open],67:['quarry_02','Sergej Majboroda',open],69:['golden_gate_hills',savva,open],70:['derelict_airfield_01',scholten,open],71:['fransmanshoek_hill','Jenelle van Heerden',open+', its sun and high cloud brought down to 30 degrees'],72:['rosendal_plains_1','Dimitrios Savva and Jarod Guest',open+', a quarter of the horizon from rosendal_plains_2 by the same two; rosendal.py'],
 52:['autumn_field_puresky','Sergej Majboroda and Jarod Guest; clouds from rocky_ridge_puresky by '+greg,'Thin cloud of one panorama laid over the clear sky of the other by tools/assets/places/high_cloud.py']}
const fine={farm_field:'Dimitrios Savva and Jarod Guest',sunflowers:'Sergej Majboroda and Jarod Guest',kloofendal_38d_partly_cloudy:greg,kloofendal_48d_partly_cloudy:greg,kloppenheim_03:greg,kloppenheim_05:greg}
export default id=>{
 const m=/^sky\/(fine\/)?([\w-]+)\./.exec(id);if(!m)return
 if(!m[1]){const p=plates[m[2]];return p&&{author:p[1],source:haven(p[0]),rights,modification:p[2]}}
 const same=m[2]==='autumn_field_high_cloud'?plates[52]:Object.values(plates).slice(1).find(p=>p[0]===m[2])
 if(same)return {author:same[1],source:haven(same[0]),rights,modification:same[2]}
 return fine[m[2]]&&{author:fine[m[2]],source:haven(m[2]+'_puresky'),rights,modification:'Lowest third of a pure sky panorama, solar disc removed, encoded by tools/assets/places/fine.py'}
}
