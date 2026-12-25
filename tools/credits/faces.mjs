// The heads: scans of the Light model of ICT-FaceKit, mixed into nine people
// who do not exist and laid over our own figures. The licence asks for its
// notice beside every copy, so the notice ships in public/rider as well.
const kit='https://github.com/ICT-VGL/ICT-FaceKit',notice='MIT, copyright 2020 USC Institute for Creative Technologies (notice in rider/ICT-FaceKit.txt)'
const figures='MakeHuman team and community: toigo, Elvaerwyn, Joel Palmius, Namuhekam, cortu, jujube, AEthelraed Unraed, Mika Suominen'
export default id=>{
 if(id==='rider/ICT-FaceKit.txt')return {author:'USC Institute for Creative Technologies',source:kit+'/blob/master/LICENSE',rights:notice,modification:'Unchanged'}
 if(id.startsWith('rider/'))return {author:`USC Institute for Creative Technologies (heads and expressions); ${figures}; Showjumper (tailoring, pose, rig, skin, brows and hair)`,
  source:`${kit} and http://www.makehumancommunity.org via tools/assets/people`,rights:`Heads ${notice}; figures and clothes CC0 1.0`,
  modification:'Six invented riders with simulated cloth and painted skin, tools/assets/people/scan.py, dress.py, skin.py and face.py'}
 if(id.startsWith('crowd/cast'))return {author:`USC Institute for Creative Technologies (heads and expressions); ${figures}, Mindfront, punkduck; Showjumper (tailoring, bearing, skin and hair)`,
  source:`${kit} and http://www.makehumancommunity.org via tools/assets/people/crowd_cast.py`,rights:`Heads ${notice}; figures and clothes CC0 1.0 and CC BY 4.0: clothes by Elvaerwyn, Mindfront (Sweden) and punkduck, modified. "Tightjeans" by punkduck CC BY 3.0, modified`,
  modification:'Hanneke, Tomek and Philippa: three invented people, dressed, with six moods each'}
}
