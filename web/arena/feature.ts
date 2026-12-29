// What the arenas need before the first ring: the finishes of the stands, the
// craft of the fences and the plants in their vessels.
import {forRing} from '../view/ring-files'
import {loadCraft} from './fences-craft'
import {loadGreens} from './planters-leaves'
import {loadRooms} from './real/lit-room'
import {loadSurfaces} from './surfaces'
import './ring-join'
import './palais-prize'
forRing(loadSurfaces);forRing(loadCraft,true);forRing(loadGreens);forRing(loadRooms)
