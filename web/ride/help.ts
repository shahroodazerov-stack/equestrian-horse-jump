// The three steps of help that the menu offers, for both kinds of ride: 0
// guided, 1 club, 2 expert. From version 22 on a ride keeps its help as a set
// of switches in one number, so the step has to be read from it.
import {packAssists,presets,unpackAssists} from '../../content/ride-events'
import {coreVersion} from './core'
const steps=[presets.guided,presets.club,presets.expert]
export const helpAt=(step:number,version:number)=>version<coreVersion?step:packAssists(steps[step],version)
export const stepOf=(ride:{version:number,help:number})=>ride.version<coreVersion?ride.help:2-unpackAssists(ride.help).eye
// Nobody asks for the take-off but the rider.
export const asksHimself=(ride:{version:number,help:number})=>ride.version<coreVersion?ride.help>0:!unpackAssists(ride.help).takeOff
