import {buildPose} from './voxels.mjs?v=9';
self.onmessage=({data:{key,id,args}})=>{
 const pose=buildPose(...args);
 self.postMessage({id,key,pose},[pose.pixels.buffer,pose.zbuf.buffer])
};
