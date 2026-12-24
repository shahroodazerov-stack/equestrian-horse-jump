// The last page of the programme: who gave what. No page and no picture here,
// so a test can hold it against docs/assets.md. Whoever asks for a credit has
// his name, his work, his licence and what we changed on this page.
import {tr} from '../../content/text'
const to=(url:string,name:string)=>`<a href="${url}" target="_blank" rel="noopener">${name}</a>`
const by=(v='4.0')=>to(`https://creativecommons.org/licenses/by/${v}/`,`CC BY ${v}`),haven=to('https://polyhaven.com','Poly Haven'),acg=to('https://ambientcg.com','ambientCG'),wear=to('http://www.makehumancommunity.org/clothes.html','MakeHuman')
export function creditsPage(){
 const parts:[string,string,string][]=[
  [tr`The horse`,tr`He began as a sculpture by artylobster.`,
   tr`Adapted from ${to('https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2','“1801005 - Ping Pong”')} by artylobster, ${by()}, with new proportions, a new coat, rig, mane, tail and tack.`],
  [tr`The barn`,tr`The hay barn behind the stable is a real one, photographed by Adrian Kubasa.`,
   tr`The boards of the boxes by Rob Tuytel, the field behind the door by Andreas Mischok. All from ${haven} (CC0).`],
  [tr`The light`,tr`Every sky over an arena is a photograph of a real one.`,
   tr`By Greg Zaal, Jarod Guest, Andreas Mischok, Sergej Majboroda and Dimitrios Savva, from ${haven} (CC0).`],
  [tr`The ground`,tr`Bark, stone, leaves and turf were scanned from the real thing.`,
   tr`By Rob Tuytel, Rico Cilliers, James Ray Cock, Jenelle van Heerden, Kless Gyzen, Charlotte Baglioni, Amal Kumar, Dario Barresi, Dimitrios Savva, Michael Jenkins and colormass, from ${haven} (CC0). Cloth, leather, leaves, turf and sand by ${acg} (CC0).`],
  [tr`The places`,tr`The hills on the horizon are drawn from real surveys.`,
   tr`Mountains from Terrain Tiles by Mapzen and its public sources, with ${to('https://cloudless.eox.at','EOxCloudless')} by EOX IT Services GmbH, contains modified Copernicus Sentinel data 2016, ${by()}, drawn as a panorama. Buildings, water and trees around the surveyed venues © ${to('https://www.openstreetmap.org/copyright','OpenStreetMap contributors')} (${to('https://opendatacommons.org/licenses/odbl/1-0/','ODbL')}), simplified and redrawn.`],
  [tr`The people`,tr`The riders do not exist. The public wears what a whole community has sewn.`,
   tr`${wear} figures, clothes and hair by toigo, Elvaerwyn, Joel Palmius, Namuhekam, cortu, jujube, AEthelraed Unraed and Mika Suominen (CC0).`+' '+
   tr`In the stands also clothes and hats by Elvaerwyn, punkduck, Mindfront (Sweden) and culturalibre, ${by()}, and “Tightjeans” by punkduck, ${by('3.0')}. All recoloured, refitted and pictured from several sides.`],
  [tr`The sound`,tr`One horse galloped past a microphone in 2007. You still hear it on the turf.`,
   tr`Hooves from ${to('https://freesound.org/s/41180/','“20070918.galloping.horse.wav”')} by dobroide, ${by()}, cut and layered with others.`+' '+
   tr`Snorts, nickers, harness and murmur from ${to('https://freesound.org/s/32043/','“horse snort 2.wav”')} by ERH, ${to('https://freesound.org/s/322449/','“Horse Nicker 2.wav”')} by GoodListener, ${to('https://freesound.org/s/322454/','“Horse Snort 2.wav”')} by GoodListener, ${to('https://freesound.org/s/642555/','“Horse In Harness”')} by Thimblerig and ${to('https://freesound.org/s/746444/','“Mumbling crowd - people talking background sound”')} by imagefilm.berlin, all ${by()}, cut, filtered and layered.`+' '+
   tr`Jump poles, hooves, breath and spectators from CC0 recordings on ${to('https://freesound.org','Freesound')} by ${'RutgerMuller, mhtaylor67, rombart, reg7783, Adielees9, EpicWizard, kyles, craigsmith, pblzr, Sheyvan, leo153, 200221-WeanBekker, Profispiesser, Nox_Sound, zeteny_zpx, KrystianPawlowski, deadrobotmusic, WhiteFire43, obbus, Elements-Library, 5ro4, Vrymaa, RealSquink, DrFahrts, unfa, Oscar de Ávila, swiftoid, jonccox, Luisa_Sanchez, ChristopherJngs, CHallSmith, CaptainVideo890, IENBA, mrrap4food, ShangusBurger, itmightgetloud, gbnelso, Garuda1982, Awesoman, benfree, semccab, Bansemer, anagar, Kubuzz, Wakerone, Breviceps, michael_grinnell, trezz77, JORDI77RS, felix.blume, pluralz, mihnelis, serøutōnin--deprivəd, SoundsForHim, Joao_Janz, leonelmail, nicoproson, fabiopx, Nightflame, swordofkings128, SpaceJoe, KikeVilaplana, rsellick, YourDarlingFluff, fthrll'}.`+' '+
   tr`The music was written for this game and is played with recorded notes from ${to('https://github.com/sgossner/VSCO-2-CE','VSCO 2 Community Edition')} by Versilian Studios: Sam Gossner, Simon Dalzell and Elan Hickler (CC0). The hillside was made with Suno.`],
  [tr`The letters`,tr`Names are set in Besley, numbers in Archivo.`,
   tr`Besley, Archivo and Barlow Condensed under the SIL Open Font License 1.1. The picture is drawn with Three.js and meshoptimizer (MIT).`]
 ]
 return `<div class="credits"><p class="thanks">${tr`Much of what you see and hear was given away by the people who made it. Thank you.`}</p>${parts.map(([head,line,rest])=>`<section><h4>${head}</h4><p class="line">${line}</p><p>${rest}</p></section>`).join('')}<p class="own">${tr`Original courses and fictional competitors. Grand Prix arenas are artistic interpretations of real venues. This independent game has no official affiliation.`}</p></div>`
}
