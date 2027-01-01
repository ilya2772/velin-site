import {Box3, Vector3} from './three.module.js'

// Keep the studio's scale reference independent of which parts are mounted.
const scaleCentreY=2.35

// Measure the assembled ring once, before attaching it to the rotating mount.
// Keep the pivot on the shank axis even for asymmetric cuts such as Pear.
export function framing(root, size) {
  const {min,max}=new Box3().setFromObject(root,true)
  const mid=(min.y+max.y)/2
  const point=new Vector3()
  let radius2=0
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const points=mesh.geometry.attributes.position
    for(let i=0;i<points.count;i++){
      point.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld)
      point.y-=scaleCentreY
      radius2=Math.max(radius2,point.lengthSq())
    }
  })
  return {mid,halfHeight:mid-min.y,diameter:Math.max(size+10,2*Math.sqrt(radius2))}
}
