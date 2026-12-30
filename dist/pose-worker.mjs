import {setBadge,buildPose} from './voxels.mjs?v=10.1';
self.onmessage=({data:{key,id,args,texture}})=>{
 if(texture){setBadge(texture);return}
 const pose=buildPose(...args);
 self.postMessage({id,key,pose},[pose.pixels.buffer,pose.zbuf.buffer])
};
