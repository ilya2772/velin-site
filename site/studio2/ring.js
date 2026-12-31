import * as T from '../lumiere/src/three.module.js'
import {metal,crystal} from '../lumiere/src/materials.js'
import {outline} from '../lumiere/src/cuts.js'
import {sideCuts,dimensions,roundRadius,paveWeight} from '../lumiere/src/catalog.js'
import {V,child,rod} from './geometry.js'
import {sideRadii} from './side-size.js'
import {seat} from './settings.js'
import {makeBand,height} from './bands.js'
export {release} from './geometry.js'
const {cos,sin,PI,min,max,abs}=Math
// Tally the actual mounted copies once, before the assembly animation.
export function stoneWeights(parts){
  const groups=Array.from({length:5},()=>({count:0,ct:0}))
  for(const {node,step} of parts)node.traverse(mesh=>{
    if(mesh.userData.ct==null)return
    groups[step].count++
    groups[step].ct+=mesh.userData.ct
  })
  for(const group of groups)group.ct=+group.ct.toFixed(4)
  const total=+groups.reduce((sum,g)=>sum+g.ct,0).toFixed(4)
  return {groups,total,estimated:!!(groups[0].count||groups[1].count)}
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
  if(c.solo)return {root,parts,mat,R,w:0,d:0,y:0}
  if(upto>=1){
    const holder=part(1,0,y)
    const head=child(holder,new T.Group())
    if(c.east)head.rotation.y=PI/2
    seat(head,mat,c.cut,u,v,gap,c.mount)
    for(const s of [-1,1]){
      const foot=c.band===2?[1,-1]:[0]
      for(const f of foot){
        const A=V(s*R*.41,R*.914-y,f*(c.width*.205+1.03)+(c.band===6?s*c.width*.32:0))
        if(c.mount===10){
          rod(holder,mat,[A,V(s*(u+.55),-gap-1.6,0).applyAxisAngle(V(0,1,0),c.east?PI/2:0),V(s*1.1,-gap,0)],.49)
        }else {
          const join=V(s*w*.395,-gap*.935,f*d*.20)
          rod(holder,mat,[A,V(s*R*.29,-gap-.36-headLift*.55,A.z*.87),join],.32)
        }
      }
    }
  }
  if(upto>=2){
    const center=crystal(c.cut,u,v,c.gem,false,c.ct)
    if(c.east)center.rotation.y=PI/2
    part(2,0,y).add(center)
  }

  let cursor=Math.asin(min(.89,w/(R+H+1.18)))
  if(upto>=3&&c.side){
    const sc=sideCuts[c.side]
    const [sw,sd]=sideRadii(c,c.sideCt)
    const seatY=R+H+min(sw,sd)*.78+(c.band===8||c.band===9?.75:c.band===5?.73:c.band===10?.26:0)
    const step=(sw+.094)/seatY
    const stone=crystal(sc,sw,sd,c.accent,true,c.sideCt)
    for(const s of [-1,1]){
      const a=s*(cursor+step)
      const shoulder=part(3,sin(a)*seatY,cos(a)*seatY,0)
      // Follow the shank first. Reflect the complete seat in its own
      // tangent plane so both tables face out and shields stay upright.
      shoulder.rotation.z=-a
      const node=child(shoulder,new T.Group())
      node.scale.x=s
      node.add(stone.clone())
      const anchor=R-seatY
      const baseZ=s*(c.band===6?c.width*.39*cos(a)**2:c.band===10?c.width*1.04*(abs(a)/PI-1)/2:0)
      const rise=V(0,-min(.45,sd*.5),0)
      for(const z of c.band===2?[-1,1]:[0]){
        const offset=baseZ+z*(c.width*.205+1.35*max(0,cos(a))**3)
        rod(node,mat,[V(0,anchor,offset),V(0,anchor*.59,offset*.76),rise],min(.34,sd*.36))
      }
      const rails=outline(sc)
      rod(node,mat,rails.map(([x,z])=>V(x*sw*.93,-.26,z*sd*.93)),.12,true)
      for(let j=0;j<4;j++){
        const [x,z]=rails[Math.floor(j*rails.length/4)]
        rod(node,mat,[rise,V(x*sw*.63,-min(.42,sd*.48),z*sd*.65),V(x*sw,-.23,z*sd),V(x*sw*.92,.17,z*sd*.92)],.122)
      }
    }
    cursor+=step*2
  }
  if(upto>=4&&c.pave){
    const split=c.band===2,duo=c.pave===5,edge=c.pave===6,channel=c.pave===7
    const coverage=c.pave<5?c.pave-1:c.coverage
    const rail=c.band>=7||c.band===4
    const off=c.width/2+(c.band===8||c.band===9?.63:0)
    const rowCount=duo||split?2:1
    const ct=paveWeight(c),radius=roundRadius(ct)
    const begin=max(c.band===5?.49:.19,cursor-(c.side?.008:.085))
    const finish=max(begin+.14,[min(begin+.59,1.48),PI*.5,PI*.75,PI][coverage])
    const r=R+(edge?.04:rail?.14:H+.064)
    // On a graduated row the selected weight is the largest stone.
    // Allocate each stone a stretch of arc proportional to its diameter.
    const graduated=c.pave===8
    const count=max(1,Math.floor((finish-begin)*r/(2.05*radius*(graduated?.77:1))))
    const grades=Array.from({length:count},(_,i)=>graduated?1-.46*i/max(count-1,1):1)
    const delta=(finish-begin)/grades.reduce((sum,g)=>sum+g,0)
    const stone=crystal(1,radius,radius,0,true,ct),bead=new T.SphereGeometry(radius*.235,14,10)
    const helix=a=>c.band===10?c.width*1.04*(a/PI-Math.sign(a))/2:0
    function lane(a,l){
      if(rail)return helix(a)+off+(duo?l*radius*1.04:0)
      const top=max(0,cos(a)),half=c.width*.5
      if(split)return l*(c.width*.205+top**3*1.35)+(edge?half*.56:0)
      if(c.band===6){
        const t=(abs(a)+.32)/(2*PI+.64)
        return half*.9*Math.sign(a)*(1-2*t)*top**2+(edge?half*.83:l*radius*1.06)
      }
      if(edge)return half*(c.band===1?1.24-.66*top**3:1)
      return l*radius*1.06
    }
    for(const s of [-1,1])for(const l of rowCount===2?[-1,1]:[0]){
      if(rail){
        // Tie the side rail into the underlying twist or articulated shank.
        const links=max(2,Math.ceil((finish-begin)*r/2.1))
        const support=part(4)
        support.userData.stationary=true
        for(let i=0;i<=links;i++){
          const a=s*(begin+(finish-begin)*i/links)
          const joint=z=>V(sin(a)*(r-radius*.46),cos(a)*(r-radius*.46),z)
          const z=helix(a)
          rod(support,mat,[joint(z),joint(lane(a,l))],min(.3,radius*.54))
        }
      }
      if(channel||rail||(c.band===3&&!edge)){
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
      let start=begin
      for(let i=0;i<count;i++){
        const grade=grades[i]
        const a=s*(start+delta*grade/2)
        start+=delta*grade
        const node=part(4,sin(a)*r,cos(a)*r,lane(a,l),i/count)
        node.rotation.order='ZXY';node.rotation.z=-a
        if(edge&&!rail)node.rotation.x=PI/2
        if(rail&&edge)node.rotation.x=PI/3
        const base=child(node,new T.Group())
        base.scale.setScalar(grade)
        const diamond=stone.clone()
        diamond.userData.ct=ct*grade**3
        base.add(diamond)
        if(!channel)for(const j of [-1,1]){
          child(base,new T.Mesh(bead,mat),s*radius*.92,.012,j*radius*.56)
          if(!i)child(base,new T.Mesh(bead,mat),-s*radius*.92,.012,j*radius*.56)
        }
      }
    }
  }
  return {root,parts,mat,R,w,d,y}
}
