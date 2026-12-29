import {coursesAt} from '../../content/circuit'
for(const c of coursesAt(+process.argv[2]))console.log(c.id,c.spawn,c.yaw)
