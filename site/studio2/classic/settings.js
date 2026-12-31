import * as T from '../three.module.js'
import {outline} from '../cuts.js'
import {crystal} from './materials.js'
import {V,child,rod,grid} from '../geometry.js'
const {sin,cos,PI,max,min,abs}=Math
const TAU=2*PI
function contour(edge,w,d){
  // Sample the perimeter by angle. This keeps compass claws on-axis on elongated cuts.
  return (a,k,y)=>{
    const x=cos(a),z=sin(a)
    for(let i=0;i<edge.length;i++){
      const [u,v]=edge[i], [r,s]=edge[(i+1)%edge.length]
      const cross=x*(s-v)-z*(r-u)
      if(abs(cross)<1e-7)continue
      const t=(u*(s-v)-v*(r-u))/cross
      const p=(u*z-v*x)/cross
      if(t>0&&p>=-1e-5&&p<=1.00001)return V(w*t*x*k,y,d*t*z*k)
    }
    return V(x*w*k,y,z*d*k)
  }
}
export function seat(group,mat,cut,w,d,gap,style){
  const edge=outline(cut),at=contour(edge,w,d)
  const pt=(a,r,y)=>at(a,r,y*gap)
  const loop=(scale,y,r)=>{
    const pts=[]
    for(let j=0;j<edge.length;j++){
      const p=i=>V(edge[i][0]*w*scale,y,edge[i][1]*d*scale)
      pts.push(p(j),p(j).lerp(p((j+1)%edge.length),.5))
    }
    rod(group,mat,pts,r,true)
  }
  const gem=(radius)=>crystal(1,radius,radius,0,true)
  const span=min(w,d), wire=min(.31,.081*span+.039)
  function rim(offset,halfArc){
    const full=halfArc===PI
    const geo=grid(full?152:72,24,(t,v)=>{
      const a=offset+(t*2-1)*halfArc,b=v*TAU
      const taper=full?1:Math.sqrt(min(1,t*28,(1-t)*28))
      const q=n=>Math.sign(n)*abs(n)**.46
      return at(a,1.016+.29*q(cos(b))*taper/span,-.18+.63*q(sin(b))*taper).toArray()
    },full)
    group.add(new T.Mesh(geo,mat))
  }
  if(style===10){
    for(const s of [-1,1]){
      const arm=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
        V(s*(w+.55),-gap-1.6,0),V(s*(w+.36),-gap*.65,0),V(s*(w+.39),-.38,0)
      ]),24,.56,24),mat)
      arm.scale.z=d*.93
      group.add(arm)
      child(group,new T.Mesh(new T.SphereGeometry(.56,26,16),mat),s*(w+.39),-.38,0).scale.z=d*.93
    }
    return
  }
  loop(.50,-gap*.87,wire)
  if(style===2||style===3){
    if(style===2)rim(0,PI)
    else {rim(0,.71);rim(PI,.71)}
    for(const a of [-.49,.49,PI-.49,PI+.49]){
      rod(group,mat,[pt(a,.35,-1),pt(a,.86,-.42),at(a,1,-.28)],wire)
    }
    return
  }
  if(style===4||style===5||style===8||style===11){
    const angular=style===11, lotus=style===5,crown=style===8
    const petals=angular?6:lotus?7:crown?8:5
    const leafStone=lotus?gem(min(.31,span*.077)):null
    const finial=new T.SphereGeometry(wire*1.29,12,10)
    for(let j=0;j<petals;j++){
      const a=j*TAU/petals-PI/2,b=PI/petals
      const top=at(a,.974,.38)
      const foot=pt(a,.31,-1)
      for(const s of [-1,1]){
        const mid=pt(a+s*b*.9,1,-.39)
        const pts=angular?[foot,mid,top]:
          [foot,pt(a+s*b*.8,.84,-.63),mid,at(a+s*b*.66,1.028,-.22),top]
        rod(group,mat,pts,wire*.65,false,angular)
        if(angular)rod(group,mat,[mid,pt(a+s*b*2,.47,-.91)],wire*.42,false,true)
        if(crown)rod(group,mat,[top,pt(a+s*b,.98,-.28),at(a+s*b*2,.974,.38)],wire*.39)
        if(lotus){
          rod(group,mat,[pt(a+b,.39,-1),pt(a+b+s*b*.69,.92,-.55),at(a+b,1.082,-.16)],wire*.61)
        }
      }
      if(crown)child(group,new T.Mesh(finial,mat),...top)
      if(lotus)child(group,leafStone.clone(),...pt(a+b,1.013,-.27)).quaternion.setFromUnitVectors(V(0,1,0),V(cos(a+b),.03,sin(a+b)))
    }
    return
  }
  loop(.92,-gap*.31,wire*.76)
  if(style===7){
    const count=Math.ceil(PI*(w+d)/.53),stone=gem(.243)
    loop(1,-.53,.207)
    for(let j=0;j<count;j++){
      const a=j*TAU/count
      child(group,stone.clone(),...at(a,1.044,-.52)).quaternion.setFromUnitVectors(V(0,1,0),V(cos(a),0,sin(a)))
    }
  }
  const count=style===1?6:4
  for(let i=0;i<count;i++){
    const a=TAU*i/count+(style===9||cut===3||count===6?0:PI/4)
    for(const delta of style===6?[-.078,.078]:[0]){
      const f=a+delta
      const path=[pt(a,.41,-1),pt(f,.88,-.43),at(f,1.035,-.09),at(f,1.012,.21),at(f,.868,.18*span)]
      rod(group,mat,path,wire*(style===6?.59:style===1?.79:1.16))
    }
  }
}
