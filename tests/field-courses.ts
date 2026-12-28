// The oldest simulations know one ring, 90 by 120 metres. Where a place stands in its real size by now,
// a check that rides with them takes the courses that were set there for a field.
import {coursesAt} from '../content/circuit'
import {drawnForField} from '../content/drawn'
export const fieldCourses=(site:number)=>drawnForField(site)??coursesAt(site)
