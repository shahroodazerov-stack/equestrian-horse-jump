// What each course in the country is known for, by the name of its land in content/country.ts.
// Read out of the running game by those who built it, and photographed from each `from`.
import type {Known} from './known'
export const country:Record<string,readonly Known[]>={
 // Flathead Valley
 alps:[
  {what:'the burnt valley, silver trunks over fireweed',at:[459.4,5,-504.5],tall:12,half:22,fov:48,from:[505.7,3.2,-478.9],move:'push'},
  {what:'the big mountain behind the hay derrick',at:[231.4,14,-1022.7],tall:15,half:9,fov:40,from:[229.3,6.9,-951.9],move:'slide'},
  {what:'the gate with the antlers',at:[-214.8,4.3,-552.4],tall:11,half:9,from:[-175,2.4,-495.1],move:'push'},
  {what:'the fire lookout',at:[581.2,12.9,-702],tall:23,half:8,from:[583.3,2,-776.9],move:'rise'}],
 // Atlantic forest
 jungle:[
  {what:'the waterfall beside the water jump',at:[646.2,7,-1652.9],tall:24,half:15,fov:38,from:[698.7,-.2,-1625.1],move:'rise'},
  {what:'the sugar mill and its chimney',at:[201.1,9.2,-1301.6],tall:19,half:13,from:[163.3,1.5,-1365.7],move:'slide'},
  {what:'the white chapel',at:[306.2,10.8,-1538.7],tall:19,half:11,from:[295.8,.6,-1662.8],move:'rise'}],
 // Norfolk shore
 shore:[
  {what:'the ribs of the ship in the surf',at:[1551.1,3,-1855.6],tall:6,half:9,fov:44,from:[1521.2,3.4,-1853.7],move:'slide'},
  {what:'the windmill',at:[2345.5,17.4,-1769.8],tall:20,half:9,from:[2282.2,5.3,-1801],move:'slide'},
  {what:'the coastguard cottages and the sailing boat',at:[1366.6,14.5,-1781.2],tall:18,half:18,from:[1420.6,2.7,-1710.1],move:'slide'},
  {what:'the church on the dune',at:[2365.5,21.5,-1531.8],tall:19,half:14,from:[2289.8,1.2,-1681.9],move:'rise'}],
 // Burghley park
 autumn:[
  {what:'the house behind its lawn, the sun over the roof',at:[208,17.5,-994],tall:32,half:40,from:[369.9,2.1,-1088.8],move:'rise'},
  {what:'the church on the bank of the lake',at:[340.7,12.4,-1560.4],tall:31,half:11,from:[299,.5,-1637.7],move:'slide'}],
 // Cherry valley
 blossom:[
  {what:'the red gates on the hill',at:[881.3,7,-597.3],tall:9,half:7,fov:42,from:[882.4,6.4,-629.1],move:'push'},
  {what:'the torii in the water',at:[1118.5,.6,-1047.8],tall:14,half:7,from:[1129.5,1.9,-1117.4],move:'push'},
  {what:'the pagoda',at:[966.9,14.7,-712.3],tall:31,half:11,from:[884.4,2.4,-740],move:'rise'},
  {what:'the tea house under the volcano',at:[862.2,5.2,-1114.1],tall:8,half:9,from:[921.5,4.7,-1075.6],move:'slide'}],
 // Alban hills
 lavender:[
  {what:'the white road through the lavender',at:[570.3,1.5,-514.3],tall:10,half:16,fov:44,from:[523.2,4.2,-547.5],move:'push'},
  {what:'the farm behind its lavender',at:[343.2,7.7,-609.4],tall:18,half:14,from:[338.5,1.6,-532.7],move:'rise'},
  {what:'the aqueduct',at:[389.3,8.9,-14.2],tall:19,half:32,from:[523.3,5.6,22.7],move:'slide'},
  {what:'the round tomb and its pines',at:[1206.9,7.8,-121.9],tall:15,half:14,from:[1201.2,2.2,-193.7],move:'push'}],
 // Highland estate
 heather:[
  {what:'the viaduct over the lochan',at:[681.1,-2,-534.7],tall:22,half:26,fov:54,from:[707.3,1.6,-570.4],move:'push'},
  {what:'the ring of stones',at:[1186.7,2,-1067.1],tall:7,half:13,fov:48,from:[1169,1.6,-1090.1],move:'slide'},
  {what:'the ruined tower under the mountains',at:[716.5,13.6,-752.2],tall:24,half:9,from:[791,3.2,-748.4],move:'slide'},
  {what:'the white castle',at:[852.4,17.3,-1203.5],tall:28,half:33,from:[726.9,1.6,-1109.7],move:'rise'}],
 // Bluegrass park
 bluegrass:[
  {what:'the black boards under the oaks, on the way to the red barn',at:[1367.3,1.2,-1393.7],tall:9,half:18,fov:38,from:[1428.9,2.7,-1357.1],move:'slide'},
  {what:'the house with the columns',at:[790.3,10.8,-1210.4],tall:19,half:22,from:[884.6,7.6,-1162.5],move:'rise'},
  {what:'the tobacco barn with its star',at:[1539.5,9,-1255.3],tall:14,half:14,from:[1578,2.9,-1313.4],move:'push'},
  {what:'the red bridge and the red barn',at:[1243.3,-1.1,-1411.5],tall:10,half:14,from:[1310.8,1.4,-1390.7],move:'slide'}]
}
