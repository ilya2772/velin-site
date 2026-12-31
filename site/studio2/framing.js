// Take one snapshot in ring coordinates. The camera never fits the rotating
// silhouette. Only the vertical translation follows its lowest vertex.
export function framing(root, size) {
  root.updateMatrixWorld(true)
  const batches=[]
  const mid=2.35
  let radius2=0
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const points=mesh.geometry.attributes.position
    const m=mesh.matrixWorld.elements
    const xyz=new Float32Array(3*points.count)
    let xmin=Infinity,ymin=Infinity,zmin=Infinity,xmax=-Infinity,ymax=-Infinity,zmax=-Infinity
    for(let i=0,j=0;i<points.count;i++){
      const u=points.getX(i),v=points.getY(i),w=points.getZ(i)
      const x=m[0]*u+m[4]*v+m[8]*w+m[12]
      const y=m[1]*u+m[5]*v+m[9]*w+m[13]
      const z=m[2]*u+m[6]*v+m[10]*w+m[14]
      xyz[j++]=x;xyz[j++]=y;xyz[j++]=z
      xmin=Math.min(xmin,x);xmax=Math.max(xmax,x)
      ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)
      zmin=Math.min(zmin,z);zmax=Math.max(zmax,z)
      radius2=Math.max(radius2,x*x+(y-mid)**2+z*z)
    }
    batches.push({xyz,xmin,xmax,ymin,ymax,zmin,zmax})
  })
  // Test the shank first. A box can reject a whole cluster of stones,
  // but its corners must never determine the actual point of contact.
  batches.sort((a,b)=>a.ymin-b.ymin)
  const diameter=Math.max(size+10,2*Math.sqrt(radius2))
  function bottom(matrix) {
    const a=matrix[1],b=matrix[5],c=matrix[9]
    let low=Infinity
    for(const {xyz,xmin,xmax,ymin,ymax,zmin,zmax} of batches){
      if(a*(a<0?xmax:xmin)+b*(b<0?ymax:ymin)+c*(c<0?zmax:zmin)>=low)continue
      for(let i=0;i<xyz.length;i+=3){
        const y=a*xyz[i]+b*xyz[i+1]+c*xyz[i+2]
        if(y<low)low=y
      }
    }
    return low
  }
  return {diameter,bottom}
}
