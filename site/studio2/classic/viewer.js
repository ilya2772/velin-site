import * as T from '../three.module.js'
import {assembly,release} from './ring.js'

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const ease=x=>1-(1-clamp(x))**3
const pose=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'ZXY'))
const angles=[pose(.91,.27,.11),pose(.37,.54,-.04),pose(.49,.34,-.085),pose(.92,.12,.02),pose(.99,-.48,.06),pose(1.208,-.338,.12)]
const up=new T.Vector3(0,1,0)

export function viewer(box){
  const canvas=box.querySelector('canvas'),shade=box.querySelector('.ic-shadow')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(22,1,.1,300)
  camera.position.z=78
  const mount=new T.Group()
  scene.add(mount)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let ring,stage=0,zoom=1,raf=0,origin=0,duration=0,from=angles[0].clone(),target=from.clone()
  let prevScale=1,prevY=0,prevX=0,spin=false,intro=true,animating=false,hold=0
  let size=0, height=0
  const pointers=new Map()
  function sizeCanvas(){
    size=canvas.clientWidth; height=canvas.clientHeight
    if(!size||!height)return
    renderer.setPixelRatio(Math.min(Math.max(1.45,window.devicePixelRatio),1.85,2300/size))
    renderer.setSize(size,height,false)
    camera.aspect=size/height
    camera.updateProjectionMatrix()
    if(ring){
      goal=frame(target,stage===2);landed=frame(target)
      if(!animating){prevScale=landed.fov;prevX=landed.dx;prevY=landed.dy}
      draw()
    }
  }
  const obs=new ResizeObserver(sizeCanvas)
  obs.observe(canvas)
  sizeCanvas()

  function thumbnail(key,value,c) {
    const variant=key==='gem'?c.cut:key==='side'?c.accent:key==='cut'?0:c.metal
    return 'studio2/thumbs/'+key+'-'+value+'-'+variant+'.webp'
  }
  let goal,landed,buildBand
  function frame(q,floating=false){
    // Fit the tilted band and the top of the selected crown inside the viewer.
    let x0=1e3,x1=-1e3,y0=1e3,y1=-1e3
    function add(x,y,z){
      const p=new T.Vector3(x,y,z).applyQuaternion(q)
      const k=78/(78-p.z)
      x0=Math.min(x0,p.x*k);x1=Math.max(x1,p.x*k)
      y0=Math.min(y0,p.y*k);y1=Math.max(y1,p.y*k)
    }
    for(let i=0;i<80;i++){
      const a=i/80*Math.PI*2
      for(const s of [-1,1])add((ring.R+ring.margin)*Math.sin(a),(ring.R+ring.margin)*Math.cos(a),s*ring.back)
    }
    if(stage>0&&ring.y)for(const x of [-1,1])for(const z of [-1,1]){
      add(x*ring.w,ring.y+(stage===1?.4:1)+(floating?6.6:0),z*ring.d)
    }
    return {fov:Math.max((y1-y0)/(floating?.84:.805),(x1-x0)/camera.aspect/.79),
      dx:-(x0+x1)/2,dy:-(y0+y1)/2-(floating?.6:.31)}
  }
  function draw(){
    const dist=78
    camera.fov=Math.atan(prevScale/(2*dist*zoom))*360/Math.PI
    camera.updateProjectionMatrix()
    mount.position.set(prevX,prevY,0)
    renderer.render(scene,camera)
    const normal=new T.Vector3(0,0,1).applyQuaternion(mount.quaternion)
    const fall=clamp(.5+((ring.R*Math.sqrt(1-normal.y**2)+.9)*.95-prevY)/prevScale*zoom,.4,.99)
    shade.style.top=(Math.min(.94,fall)*100)+'%'
    shade.style.width=clamp((ring.R*2.7)/prevScale/camera.aspect*zoom*100,22,92)+'%'
    shade.style.opacity=clamp(1-Math.abs(fall-.88)*2,0,.98)
  }
  function animate(now){
    raf=0
    const t=duration?clamp((now-origin)/duration):1
    const k=smooth(t)
    const progress=ease((t-.05)/.93)
    mount.quaternion.slerpQuaternions(from,target,progress)
    if(spin)mount.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(up,Math.PI*2*k))
    prevScale=start.scale+(goal.fov-start.scale)*progress
    prevX=start.x+(goal.dx-start.x)*progress
    prevY=start.y+(goal.dy-start.y)*progress
    if(stage===2){
      const blend=smooth((t-.53)/.47)
      prevScale+=(landed.fov-goal.fov)*blend
      prevY+=(landed.dy-goal.dy)*blend
    }
    for(const {node,home,step,delay} of ring.parts){
      node.position.copy(home)
      if(step!==stage)continue
      if(step===0){
        if(buildBand){
          const n=Math.max(2,Math.round(96*ease(t/.94)))
          for(const mesh of node.children){
            if(mesh.userData.sweep){
              const count=mesh.geometry.index.count
              const offset=Math.floor(count*(96-n)/192/6)*6
              mesh.geometry.setDrawRange(offset,count-2*offset)
            }else if(mesh.userData.link!=null){
              mesh.visible=Math.abs(mesh.userData.link-.5)<=n/192
            }else mesh.visible=t>.48
          }
        }
        node.scale.setScalar(intro?.75+.25*ease(t):1)
        node.position.y=(1-ease(t))*-3
      }else if(step===1){
        node.position.y+=5*(1-smooth(t/.91))
      }else if(step===2){
        const drop=smooth((t-.36)/.6)
        node.position.y+=(1-drop)*(5.45+1.6*(1-ease(t/.32)))
        node.rotation.y=(1-drop)*(.36*(1-ease(t/.41)))
      }else if(step===3){
        const left=1-smooth((t-delay)/.71)
        node.position.x+=Math.sign(home.x)*3.3*left
        node.position.y+=3.8*left
        node.scale.setScalar(.14+.86*ease(t/.33))
      }else if(step===4){
        const a=smooth((t-delay*.73)/.26)
        if(node.userData.stationary){node.visible=t>.04;continue}
        node.position.multiplyScalar(1+.25*(1-a))
        node.scale.setScalar(Math.max(.0001,a));node.visible=a>0
      }
    }
    draw()
    if(t<1)raf=requestAnimationFrame(animate)
    else {animating=false;intro=false}
  }
  const start={}
  function set(c,step,repeat=false,instant=false){
    cancelAnimationFrame(raf)
    const previous=ring
    if(previous)mount.remove(previous.root)
    ring=assembly(c,step)
    ring.back=c.width*(c.band===10?1.55:.65)+(c.band>=8?.66:0)
    ring.margin=c.band>=8?1.63:1.04
    mount.add(ring.root)
    stage=step
    zoom=1
    target=angles[stage].clone()
    if(step===0||c.solo){
      if(c.band===5)target=pose(.52,.38,.07)
      if(c.band===7)target=pose(.51,.21,.23)
      if(c.band>=8)target=c.band===10?pose(.68,-.52,-.22):pose(.81,.15,.06)
    }
    if(step===1)target=c.mount===9?pose(1.09,0,0):pose(.3,.34,.02)
    from=mount.quaternion.clone()
    if(intro)from=pose(.1,.75,-.38)
    goal=frame(target,step===2)
    landed=frame(target)
    buildBand=step===0&&(intro||repeat)
    if(intro){prevScale=goal.fov*1.29;prevX=goal.dx;prevY=goal.dy}
    Object.assign(start,{scale:prevScale,x:prevX,y:prevY})
    origin=performance.now()
    duration=instant||(!repeat&&reduced.matches)?0:[1260,1210,2250,1310,1840,2880][stage]
    if((stage===3&&!c.side)||(stage===4&&!c.pave))duration=Math.min(duration,560)
    spin=stage===5&&duration>0
    animating=true
    animate(origin)
    if(previous)release(previous.root)
    return duration
  }
  function stop(){
    if(!animating)return
    cancelAnimationFrame(raf)
    animate(origin+duration+1)
  }
  function focus(){
    stop();mount.quaternion.copy(target);prevX=landed.dx;prevY=landed.dy;zoom=1;draw()
  }
  function inspect(){
    stop()
    zoom=1.55
    const top=new T.Vector3(0,ring.y-.9,0).applyQuaternion(mount.quaternion)
    prevX=-top.x;prevY=-top.y+1.3
    draw()
  }
  function magnify(ratio){
    stop();zoom=clamp(zoom*ratio,.68,2.4);draw()
  }
  function rotate(x,y){
    stop()
    mount.quaternion.premultiply(pose(y,x,0))
    draw()
  }
  const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size===2)hold=dist()
  }
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    const x=e.clientX-p.x,y=e.clientY-p.y
    p.x=e.clientX;p.y=e.clientY
    if(pointers.size===2){
      const d=dist()
      if(hold>0&&d>0)magnify(d/hold)
      hold=d
    }else rotate(x*.009,y*.009)
  }
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
  canvas.ondblclick=focus
  canvas.onkeydown=e=>{
    const v={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key]
    if(v){e.preventDefault();rotate(...v)}
  }
  canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0016))}
  return {set,thumbnail,focus,inspect,magnify,dispose(){
    cancelAnimationFrame(raf);obs.disconnect()
    if(ring)release(ring.root)
    renderer.dispose()
  }}
}
