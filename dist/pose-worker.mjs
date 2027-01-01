import {setBadge,buildPose,dress} from './voxels.mjs?v=17.1';
self.onmessage=({data:{key,id,args,texture,team}})=>{
 if(team!==undefined){dress(team);return}
 if(texture){setBadge(texture);return}
 const pose=buildPose(...args);
 self.postMessage({id,key,pose},[pose.pixels.buffer,pose.zbuf.buffer])
};
