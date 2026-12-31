import * as T from '../three.module.js'
import {metal,crystal} from './materials.js'
import {outline} from '../cuts.js'
import {sideCuts,dimensions} from '../catalog.js'
import {V,child,rod} from '../geometry.js'
import {seat} from './settings.js'
import {makeBand,height} from './bands.js'
export {release} from '../geometry.js'
const {cos,sin,PI,min,max,abs}=Math
export function cluster(r,accent){
  const group=new T.Group(),gem=crystal(1,r*.547,r*.547,accent,true)
  for(const [x,z] of [[-.43,.56],[-.43,-.56],[.54,0]])child(group,gem.clone(),x*r,0,z*r)
  return group
}

export function assembly(c,upto=5){
  const root=new T.Group(),mat=metal(c.metal)
  const H=height(c.band,c.width),R=c.size*.5+H
  const headLift=c.band===5?1.36:c.band===9||c.band===8?.83:0
  const k=Math.cbrt(c.ct/2)
  const [u,v]=dimensions[c.cut].map(x=>x*k)
  const [w,d]=c.east?[v,u]:[u,v]
  const gap=min(w,d)*.89+.42
  const y=R+H-.2+gap+headLift
  const parts=[]
  function part(step,x=0,py=0,z=0,delay=0){
    const node=child(root,new T.Group(),x,py,z)
    parts.push({node,step,delay,home:node.position.clone()})
    return node
  }
  makeBand(part(0),c,R,mat)
  if(c.solo)return {root,parts,R,w:0,d:0,y:0}
  if(upto>=1){
    const holder=part(1,0,y)
    const head=child(holder,new T.Group())
    if(c.east)head.rotation.y=PI/2
    seat(head,mat,c.cut,u,v,gap,c.mount)
    for(const s of [-1,1]){
      const foot=c.band===2?[1,-1]:[0]
      for(const f of foot){
        const A=V(s*R*.46,R*.88-y,f*(c.width*.2+.78))
        if(c.mount===10){
          rod(holder,mat,[A,V(s*(u+.55),-gap-1.6,0).applyAxisAngle(V(0,1,0),c.east?PI/2:0),V(s*1.1,-gap,0)],.49)
        }else rod(holder,mat,[A,V(s*w*.68,-gap+.08,f*d*.34),V(s*w*.77,-gap*.35,f*d*.53)],.285)
      }
    }
  }
  if(upto>=2){
    const center=crystal(c.cut,u,v,c.gem)
    if(c.east)center.rotation.y=PI/2
    part(2,0,y).add(center)
  }

  let cursor=Math.atan2(w-.47,R+H+.6)
  if(upto>=3&&c.side){
    const sc=sideCuts[c.side], [a0,b0]=dimensions[sc]
    const count=c.side===12?1:c.pairs
    const base=(c.side===12?1.49:1.55)*[.72,.91,1.08][c.scale]*min(1.13,Math.sqrt(k))
    const span=Array.from({length:count},(_,i)=>base*Math.pow(.73,i))
    const factor=min(1,(1.39-cursor)*R/(2.27*span.reduce((s,n)=>s+n,0)))
    for(let i=0;i<count;i++){
      const radius=span[i]*factor,sw=radius*min(1,a0/b0),sd=radius*min(1.26,b0/a0)
      const reach=c.side===12?radius*1.08:sw
      const step=(reach+.11)/(R+H)
      const seatY=R+H+min(sw,sd)*.85+(c.band>=8?.63:0)
      const stone=c.side===12?cluster(radius,c.accent):crystal(sc,sw,sd,c.accent,true)
      for(const s of [-1,1]){
        const a=s*(cursor+step)
        const node=part(3,sin(a)*seatY,cos(a)*seatY,0,i*.11+(s===1?.06:0))
        node.rotation.z=-a
        if(s===-1)node.rotation.y=PI
        node.add(stone.clone())
        const rails=outline(sc)
        rod(node,mat,rails.map(([x,z])=>V(x*sw*.93,-.26,z*sd*.93)),.12,true)
        for(let j=0;j<4;j++){
          const [x,z]=rails[Math.floor(j*rails.length/4)]
          rod(node,mat,[V(x*sw*.4,R-seatY,z*sd*.42),V(x*sw,-.23,z*sd),V(x*sw*.92,.17,z*sd*.92)],.122)
        }
      }
      cursor+=step*2
    }
  }
  if(upto>=4&&c.pave){
    const split=c.band===2,duo=c.pave===5,edge=c.pave===6,channel=c.pave===7
    const coverage=c.pave<5?c.pave-1:c.coverage
    const rail=c.band>=7||c.band===4
    const off=rail?(c.band===10?1.07*c.width:c.band===8||c.band===9?c.width/2+.63:c.width/2):0
    const rowCount=duo||split?2:1
    const space=edge?.55:duo||split?c.width*.21:channel?c.width*.32:c.width*.416
    const radius=min(space,[.399,.715,.803][c.melee])*(duo||split?.89:1)
    const begin=max(.24,cursor)+.015
    const finish=max(begin+.14,[min(begin+.59,1.48),PI*.5,PI*.75,PI][coverage])
    const r=R+(edge?.04:rail?.14:H-.012)
    const count=max(1,Math.floor((finish-begin)*r/(2.05*radius)))
    const delta=(finish-begin)/count
    const stone=crystal(1,radius,radius,0,true),bead=new T.SphereGeometry(radius*.20,14,10)
    function lane(a,l){
      if(rail)return off+(duo?2*l*radius:0)
      if(edge)return c.width*.5
      if(split)return l*(c.width*.205+Math.pow(max(0,cos(a)),3)*1.12)
      if(c.band===6)return c.width*.41*Math.sign(a)*Math.pow(max(0,cos(a)),2)
      return l*radius*1.06
    }
    for(const s of [-1,1])for(const l of rowCount===2?[-1,1]:[0]){
      if(channel||rail||c.band===3){
        const support=part(4)
        support.userData.stationary=true
        for(const shift of channel?[-1,1]:[0]){
          const path=Array.from({length:52},(_,i)=>{
            const a=s*(begin+(finish-begin)*i/51)
            const rr=r-(channel?.06:radius*.43)
            return V(sin(a)*rr,cos(a)*rr,lane(a,l)+shift*radius*1.06)
          })
          rod(support,mat,path,channel?.164:radius*.82)
        }
      }
      for(let i=0;i<count;i++){
        const a=s*(begin+delta*(i+.5))
        const node=part(4,sin(a)*r,cos(a)*r,lane(a,l),i/count)
        node.rotation.order='ZXY';node.rotation.z=-a
        if(edge&&!rail)node.rotation.x=PI/2
        const base=child(node,new T.Group())
        const grade=c.pave===8?1.14-.62*(i/max(count-1,1)):1
        base.scale.setScalar(min(delta*r/(2.03*radius),grade))
        base.add(stone.clone())
        if(!channel)for(const j of [-1,1])child(base,new T.Mesh(bead,mat),radius*.90,.108,j*radius*.63)
      }
    }
  }
  return {root,parts,R,w,d,y}
}
