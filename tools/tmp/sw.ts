import {coursesAt} from '../../content/circuit'
import {sunday} from '../../content/sunday'
import {build,groups,shortWays} from '../../content/jumpoff'
const q=sunday(coursesAt(4)[0]),all=groups(q)
for(const k of [[0,2,4,5,7],[0,2,4,6,7],[0,1,2,4,5],[0,1,3,4,5],[0,1,2,5,7],[0,1,2,3,5,7],[0,1,4,5,7],[0,1,2,3,6,7],[0,2,3,6,7],[0,1,3,6,7],[0,1,2,3,5,6],[0,2,3,5,7],[0,1,3,5,7],[0,3,5,6,7],[0,1,3,5,6],[0,2,3,7,8],[0,1,4,7,8],[0,3,4,7,8],[0,2,5,7,8],[0,3,6,7,8],[0,1,2,6,8],[0,1,3,6,8],[0,2,3,6,8],[0,3,5,8],[0,1,3,5,8]]){const j=build(q,k,all);if(j)console.log(k.join(),Math.round(j.len),shortWays(q,j).map(w=>w.metres.toFixed(1)).join(' '))}
