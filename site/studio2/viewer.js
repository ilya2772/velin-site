import {lumiere} from './lumiere.js'
import {imported} from './blender.js'
import {bindTurn} from './controls.js'
import * as T from './three.module.js'
import {assembly,release,stoneWeights} from './ring.js'

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const ease=x=>1-(1-clamp(x))**3
const pose=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'ZXY'))
const angles=[pose(.97,-.43,.24),pose(.37,.54,-.04),pose(.81,-.37,.19),pose(1.19,0,0),pose(1.07,-.49,.23),pose(1.18,-.735,.515)]


export function viewer(box){
  const canvas=box.querySelector('canvas'),shade=box.querySelector('.ic-shadow')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,300)
  camera.position.z=125
  const mount=new T.Group()
  scene.add(mount)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let ring,stage=0,raf=0,origin=0,duration=0,from=angles[0].clone(),target=from.clone()
  let prevScale=1,prevY=0,intro=true,animating=false
  let size=0, height=0
  // Keep the stage framing independent from touch input. Positive pitch
  // reaches a face-up stone, never the back of the ring.
  const base=target.clone(),orientation=new T.Euler(0,0,0,'ZXY')
  let turn=0,tilt=0,wantTurn=0,wantTilt=0,lastTime=0,elevation=0
  function resetOrbit(){
    turn=tilt=wantTurn=wantTilt=0
  }
  function orient(now){
    const blend=1-Math.exp(-clamp(now-lastTime,0,48)/54)
    lastTime=now
    turn+=(wantTurn-turn)*blend
    tilt+=(wantTilt-tilt)*blend
    if(Math.abs(wantTurn-turn)<.0006)turn=wantTurn
    if(Math.abs(wantTilt-tilt)<.0006)tilt=wantTilt
    const {x,y,z}=orientation.setFromQuaternion(base,'ZXY')
    // In ZXY order the Y rotation is local: the centre of the shank
    // and the centre of the stone stay on the same stationary axis.
    elevation=clamp(x+tilt,0,Math.PI/2)
    const upright=smooth(elevation/Math.max(.001,x))
    mount.quaternion.copy(pose(elevation,y+turn,z*upright))
    return turn!==wantTurn||tilt!==wantTilt
  }
  function orbitFrame(now){
    raf=0
    const moving=orient(now)
    draw()
    if(moving)raf=requestAnimationFrame(orbitFrame)
  }
  const pointers=new Map()
  const initialZoom=.9
  let zoom=initialZoom,pinch
  const plus=box.querySelector('[data-zoom="1"]'),minus=box.querySelector('[data-zoom="-1"]')
  const percent=box.querySelector('#percent')
  function scale(value,render=true){
    zoom=clamp(value,.56,2.1)
    if(plus)plus.disabled=zoom>=2.1
    if(minus)minus.disabled=zoom<=.56
    if(percent)percent.textContent=Math.round(zoom*100)+'%'
    if(render&&ring)draw()
  }
  if(plus)plus.onclick=()=>scale(zoom+.1)
  if(minus)minus.onclick=()=>scale(zoom-.1)
  const unbind=Array.from(box.querySelectorAll('[data-turn]'),button=>
    bindTurn(button,+button.dataset.turn,x=>rotate(x,0)))
  const distance=()=>{
    const [a,b]=pointers.values()
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  function beginPinch(){
    if(pointers.size===2)pinch={zoom,distance:distance()}
  }
  function measure(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||(size===w&&height===h))return false
    // Keep pixels per millimetre steady when the mobile tray changes height.
    if(height)prevScale*=h/height
    size=w;height=h
    renderer.setPixelRatio(Math.min(Math.max(1.7,window.devicePixelRatio),2,2300/size))
    renderer.setSize(size,height,false)
    return true
  }
  const obs=new ResizeObserver(()=>{
    if(measure()&&ring){
      goal=frame(target,stage===2);landed=frame(target)
      if(!animating){prevScale=landed.fov;prevY=landed.dy}
      draw()
    }
  })
  obs.observe(canvas)

  function thumbnail(key,value,c) {
    const variant=key==='gem'?c.cut:key==='side'?c.accent:key==='cut'?0:c.metal
    return 'studio2/thumbs/'+key+'-'+value+'-'+variant+'.webp'
  }
  let goal,landed,buildBand
  function frame(q,floating=false){
    // One envelope for a complete turn, including the setting. The
    // projection is fixed during dragging, even at the narrowest angle.
    if(ring.pose&&stage===5){
      const sizeRatio=(ring.R-.82)/8.5
      const fov=Math.max(22.945*sizeRatio**.71,26*sizeRatio*height/size)
      return {fov:fov*initialZoom,dy:-2.65}
    }
    const outer=ring.R+ring.margin
    const hasHead=stage>0&&ring.y>0
    const crown=hasHead?ring.y+(stage===1?.7:Math.max(1,.36*Math.min(ring.w,ring.d)))+(floating?7:0):outer
    // Centre a bounding sphere on the local Y axis. It encloses the
    // lower shank and the furthest corner of the setting at every yaw.
    const extra=hasHead?ring.w**2+ring.d**2-ring.back**2:0
    const centre=Math.max(0,(crown**2-outer**2+extra)/(2*(crown+outer)))
    const radius=Math.hypot(outer+centre,ring.back)
    let y0=Infinity,y1=-Infinity
    const p=new T.Vector3()
    function add(x,y,z){
      p.set(x,y,z).applyQuaternion(q)
      y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)
    }
    for(let i=0;i<80;i++){
      const a=i/80*Math.PI*2
      for(const s of [-1,1])add(outer*Math.sin(a),outer*Math.cos(a),s*ring.back)
    }
    if(hasHead)for(const x of [-1,1])for(const z of [-1,1]){
      add(x*ring.w,crown,z*ring.d)
    }
    const occupancy=size>800?.80:.91
    const framing=1.075/.75
    return {fov:Math.max(2*radius/.9,framing*(y1-y0)/(floating?.84:.805),
      framing*2*radius*height/(size*occupancy)),dy:-centre}
  }
  function draw(){
    let span=prevScale
    if(ring.pose&&stage===5){
      // Keep the shank and the setting in view as the ring turns upright.
      const up=new T.Vector3(0,1,0).applyQuaternion(mount.quaternion)
      const normal=new T.Vector3(0,0,1).applyQuaternion(mount.quaternion)
      const a=Math.abs(up.y),b=Math.abs(normal.y)
      const below=(ring.R+1.08)*Math.sqrt(Math.max(0,1-b*b))+1.05*b-prevY*Math.cos(elevation)
      const above=(ring.y+ring.w*.33)*a+(ring.w+.28)*Math.sqrt(Math.max(0,1-a*a))+prevY*Math.cos(elevation)
      const guard=Math.max(below,above)*2*initialZoom/.94
      span=(span+guard+Math.hypot(span-guard,.53))/2
    }
    const h=span/(2*zoom),w=h*size/height
    camera.left=-w;camera.right=w;camera.top=h;camera.bottom=-h
    camera.updateProjectionMatrix()
    mount.position.set(0,prevY*Math.cos(elevation),0)
    const uniforms=ring.mat.uniforms
    uniforms.origin.value.copy(mount.position)
    uniforms.axis.value.set(0,0,1).applyQuaternion(mount.quaternion)
    renderer.render(scene,camera)
    // Support line of the projected shank.
    const normal=uniforms.axis.value
    const angle=clamp(Math.atan2(normal.x*Math.sign(normal.y),Math.abs(normal.y)+.001),-.34,.34)*smooth(Math.abs(normal.y)/.4)
    const slope=Math.tan(angle),p=new T.Vector3()
    let floor=-Infinity
    for(let i=0;i<64;i++){
      const a=i*Math.PI/32
      p.set(Math.sin(a)*ring.R,Math.cos(a)*ring.R,0)
        .applyQuaternion(mount.quaternion).add(mount.position)
      floor=Math.max(floor,-p.y-p.x*slope)
    }
    const fall=.5+(floor+ring.contact)*zoom/span
    shade.style.transform='translate(-50%,-50%) rotate('+angle+'rad)'
    shade.style.top=(fall*100)+'%'
    shade.style.width=clamp((ring.R*2.83)*zoom/span*height/size*100,22,105)+'%'
    shade.style.opacity=clamp(1-Math.max(0,fall-.95)*5)

  }
  function animate(now){
    raf=0
    const t=duration?clamp((now-origin)/duration):1
    const progress=smooth(t)
    base.slerpQuaternions(from,target,progress)
    const moving=orient(now)
    prevScale=start.scale+(goal.fov-start.scale)*progress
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
        if(buildBand&&ring.pose){node.scale.setScalar(Math.max(.001,ease(t)))}else if(buildBand){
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
    else {
      animating=false;intro=false
      if(moving)raf=requestAnimationFrame(orbitFrame)
    }
  }
  const start={}
  function set(c,step,repeat=false,instant=false){
    cancelAnimationFrame(raf)
    // The title and tray have just been updated for this stage.
    measure()
    const previous=ring
    if(previous)mount.remove(previous.root)
    ring=lumiere(c,step)||imported(c,step)||assembly(c,step)
    box.dataset.mesh=ring.source||'Studio'
    ring.weights=stoneWeights(ring.parts)
    ring.back=c.width*(c.band===10?1.55:.65)+(c.band>=8?.66:0)
    ring.margin=c.band>=8?1.63:Math.max(1.04,ring.R-c.size/2)
    ring.contact=c.band===10?.54*c.width:c.band>=8?1.38:Math.max(.76,c.width*.39)
    mount.add(ring.root)
    if(step!==stage||repeat)scale(initialZoom,false)
    stage=step
    target=stage===5&&ring.pose?ring.pose.clone():angles[stage].clone()
    if(step===0||c.solo){
      target=angles[0].clone()
      if(c.band===5)target=pose(.52,.38,.07)
      if(c.band===7)target=pose(.51,.21,.23)
      if(c.band>=8)target=c.band===10?pose(.68,-.52,-.22):pose(.81,.15,.06)
    }
    if(step===1)target=c.mount===9?pose(1.09,0,0):pose(.3,.34,.02)
    from=mount.quaternion.clone()
    if(intro)from=target.clone()
    resetOrbit()
    goal=frame(target,step===2)
    landed=frame(target)
    buildBand=step===0&&(intro||repeat)
    if(intro){prevScale=goal.fov;prevY=goal.dy}
    Object.assign(start,{scale:prevScale,y:prevY})
    origin=performance.now()
    duration=instant||(!repeat&&reduced.matches)?0:[1260,1210,2250,1310,1840,1080][stage]
    if((stage===3&&!c.side)||(stage===4&&!c.pave))duration=Math.min(duration,560)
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
    stop()
    cancelAnimationFrame(raf);raf=0
    resetOrbit()
    base.copy(target);orient(performance.now())
    prevScale=landed.fov;prevY=landed.dy
    scale(initialZoom)
  }
  function rotate(x,y){
    stop()
    const pitch=orientation.setFromQuaternion(target,'ZXY').x
    wantTurn+=x
    wantTilt=clamp(wantTilt+y,-pitch,Math.PI/2-pitch)
    if(!raf){
      lastTime=performance.now()
      raf=requestAnimationFrame(orbitFrame)
    }
  }
  canvas.onpointerdown=e=>{
    stop()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    beginPinch()
  }
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    const x=e.clientX-p.x,y=e.clientY-p.y
    p.x=e.clientX;p.y=e.clientY
    if(pointers.size===2)scale(pinch.zoom*distance()/pinch.distance)
    if(pointers.size===1&&(x||y)){
      const travel=clamp(size*.9,512,840)
      rotate(x*2*Math.PI/travel,y*Math.PI/(1.55*Math.max(260,Math.min(size,height))))
    }
  }
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(pointers.delete(e.pointerId))beginPinch()}
  canvas.ondblclick=focus
  canvas.onwheel=e=>{
    if(!box.classList.contains('ic-expanded')&&!e.ctrlKey)return
    e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.002))
  }
  canvas.onkeydown=e=>{
    const v={ArrowLeft:[-Math.PI/12,0],ArrowRight:[Math.PI/12,0],ArrowUp:[0,-.105],ArrowDown:[0,.105]}[e.key]
    if(v){e.preventDefault();rotate(...v)}
  }
  return {set,thumbnail,focus,rotate,get weights(){return ring.weights},dispose(){
    cancelAnimationFrame(raf);obs.disconnect();unbind.forEach(stop=>stop())
    if(ring)release(ring.root)
    renderer.dispose()
  }}
}
