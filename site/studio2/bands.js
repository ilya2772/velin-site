import * as T from '../lumiere/src/three.module.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {crystal} from '../lumiere/src/materials.js'
import {V,child,around,rod,grid} from './geometry.js'
const {cos,sin,PI,pow,abs,min,max}=Math
const TAU=2*PI
const profile=(q,e)=>Math.sign(q)*pow(abs(q),e)
export function height(shape,width){
  if(shape===7)return Math.max(.83,width*.45)
  if(shape===4)return width*.49
  return .84
}
export function makeBand(group,c,R,mat) {
  const shape=c.band,W=c.width/2,H=height(shape,c.width)
  if(shape>=8)return articulated(group,shape,R,W,mat)
  const twist=shape===4,split=shape===2,open=shape===6
  for(const sign of split||twist?[-1,1]:[0]){
    const geo=grid(twist?384:256,64,(t,v)=>{
      const a=open?t*(TAU+.64)-.32:t*TAU
      const top=pow(max(0,cos(a)),3),b=v*TAU
      let radial=profile(cos(b),.79)*H
      let z=W*profile(sin(b),.79)
      if(shape===0){
        // Domed shoulders with a softer, flatter comfort fit inside.
        radial=cos(b)>0?H*cos(b):H*profile(cos(b),.59)
        z*=1-.14*top
      }
      if(shape===1)z*=1.24-.66*top
      if(split)z=z*.56+sign*(W*.41+top*1.35)
      if(shape===3&&cos(b)>0)radial=H*(1.12-.98*abs(z/W))
      if(twist){
        radial=H*(.52*cos(b)+sign*.48*cos(10*a))
        z=W*(.52*sin(b)+sign*.48*sin(10*a))
      }
      if(open){
        const edge=min(1,min(t,1-t)*9)
        const taper=.025+.975*Math.sqrt(1-(1-edge)**2)
        radial*=taper
        z=z*taper*.83+W*.9*(1-2*t)*pow(max(0,cos(a)),2)
      }
      if(shape===7){
        const u=profile(cos(b),.32),p=profile(sin(b),.32)
        radial=H*(u*cos(a)-p*sin(a))
        z=W*(u*sin(a)+p*cos(a))
      }
      const r=R+radial
      return [r*sin(a),r*cos(a),z]
    },!open)
    const ring=child(group,new T.Mesh(geo,mat))
    ring.userData.sweep=true
  }
  if(shape===5){
    for(const s of [-1,1]){
      const arch=[V(s*.78*R,R*.62,0),V(s*R*.55,R*.89,0),V(s*R*.32,R+2.01,0),V(s*R*.22,R+2.08,0)]
      const beam=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arch),48,.51,24),mat)
      beam.scale.z=W*1.44
      group.add(beam)
    }
    rod(group,mat,[V(-.22*R,R+2.08,0),V(0,R+1.88,0),V(.22*R,R+2.08,0)],.43)
  }
  if(shape===7){
    const size=min(.32,.23*W)
    const tiny=crystal(1,size,size,0,true)
    const count=Math.floor(PI*R/(size*1.037))
    for(const dir of [0,PI]){
      for(let j=0;j<count;j++){
        const a=j/count*TAU
        const base=around(group,a,R+H*cos(a+dir),W*sin(a+dir))
        base.rotation.order='ZXY'
        base.rotation.x=Math.atan2(H*sin(a+dir),W*cos(a+dir))
        base.add(tiny.clone())
      }
    }
  }
}
function articulated(group,shape,R,W,mat){
  const double=shape===9,scales=shape===10
  const rows=double?2:1, span=W*2/rows
  const n=Math.round(R*TAU/(scales?3.04:2.22))
  const pitch=R*TAU/n
  const link=new RoundedBoxGeometry(pitch*(scales?1.014:.977),1.35,span*.97,2,.19)
  const studs=new T.ConeGeometry(1,1,4,1,false,Math.PI/4)
  const studsSide=new T.ConeGeometry(.69,.85,20)
  const peak=new T.SphereGeometry(.094,10,8)
  const inset=new RoundedBoxGeometry(pitch*.43,.21,.04,1,.04)
  const recess=new T.MeshBasicMaterial({color:0x241914})
  const gemRadius=Math.min(W*.595,.689)
  const pin=new RoundedBoxGeometry(pitch*1.12,.54,span*.58,1,.11)
  const panel=new RoundedBoxGeometry(pitch*.81,.095,Math.min(span*.74,1.65),1,.046)
  if(scales){
    const pos=link.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i)
      pos.setZ(i,z*(.95+.132*x/pitch))
      pos.setY(i,pos.getY(i)-x*x*.048)
    }
    link.computeVertexNormals()
  }
  const tiny=scales?crystal(1,gemRadius,gemRadius,0,true):null
  const total=scales?Math.round(n*1.34):n
  for(let j=0;j<total;j++){
    const t=j/total
    const a=TAU*(j-(scales?(total-1-n)/2:0))/n
    const z=scales?W*2.08*(j/n-(total-1)/(2*n)):0
    const base=around(group,a,R,z)
    base.userData.link=j/total
    for(let row=0;row<rows;row++){
      const dz=(row-(rows-1)/2)*span
      const piece=child(base,new T.Mesh(link,mat),0,0,dz)
      if(scales){
        piece.rotation.z=.021
        piece.rotation.y=-Math.atan2(2.08*W,TAU*R)
        child(piece,new T.Mesh(pin,mat))
        child(piece,new T.Mesh(panel,mat),0,.626,0)
        const tip=1-.29*Math.pow(abs(2*t-1),4)
        piece.scale.z=tip
        for(const s of [-1,1]){
          child(piece,tiny.clone(),s*gemRadius*1.018,.739,0)
          child(piece,new T.Mesh(inset,recess),0,-.045,s*span*.485)
        }
      }else{
        const spike=child(base,new T.Mesh(studs,mat),0,1.03,dz)
        spike.scale.set(pitch*.67,1.01,span*.66)
        child(base,new T.Mesh(peak,mat),0,1.47,dz)
      }
    }
    if(!scales)for(const s of [-1,1]){
      const cap=child(base,new T.Mesh(studsSide,mat),0,.1,s*(W+.32))
      cap.rotation.x=s*PI/2
      child(base,new T.Mesh(peak,mat),0,.1,s*(W+.68))
    }
  }
}
