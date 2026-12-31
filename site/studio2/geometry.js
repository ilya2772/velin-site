import * as T from '../lumiere/src/three.module.js'
export const V=(...v)=>new T.Vector3(...v)
export function child(parent,obj,x=0,y=0,z=0){
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
export function around(parent,a,r,z=0){
  const node=child(parent,new T.Group(),r*Math.sin(a),r*Math.cos(a),z)
  node.rotation.z=-a
  return node
}
export function rod(parent,mat,points,r,loop=false,hard=false){
  const curve=new T.CatmullRomCurve3(points,loop)
  const tube=new T.TubeGeometry(curve,Math.max(10,points.length*(hard?1:4)),r,20,loop)
  child(parent,new T.Mesh(tube,mat))
  if(!loop){
    const cap=new T.SphereGeometry(r,20,12)
    for(const p of [points[0],points.at(-1)]) child(parent,new T.Mesh(cap,mat),...p)
  }
}
export function grid(n,m,fn,wrap=true){
  const arr=[],idx=[]
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    arr.push(...fn(i/(wrap?n:n-1),j/m))
    if(i===n-1&&!wrap)continue
    const k=i*m+j,l=i*m+(j+1)%m,o=(k+m)%(n*m),p=(l+m)%(n*m)
    idx.push(k,l,o,o,l,p)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(arr,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  return geo
}
export function release(obj){
  const all=new Set()
  obj.traverse(o=>{if(o.isMesh){all.add(o.geometry);all.add(o.material)}})
  for(const x of all)x.dispose()
}

// Sweep a tapered claw along a bent centreline, rounding its free end.
export function claw(parent,mat,path,r){
  const curve=new T.CatmullRomCurve3(path),n=40
  const frames=curve.computeFrenetFrames(n,false)
  const geo=grid(n+1,24,(t,v)=>{
    const i=Math.round(t*n),a=v*2*Math.PI
    const cap=Math.max(0,(t-.91)/.09)
    const radius=r*(.78+.35*Math.sin(t*2.9)-.23*t**5)*Math.sqrt(Math.max(0,1-cap*cap))
    return curve.getPointAt(t)
      .addScaledVector(frames.normals[i],radius*Math.cos(a))
      .addScaledVector(frames.binormals[i],radius*Math.sin(a)).toArray()
  },false)
  child(parent,new T.Mesh(geo,mat))
}
