import {framing} from './framing.js?v=orbit-1'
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
  let intro=true,animating=false,buildBand
  let size=0, height=0
  // Keep the stage framing independent from touch input. Positive pitch
  // reaches a face-up stone, never the back of the ring.
  const base=target.clone(),orientation=new T.Euler(0,0,0,'ZXY')
  let turn=0,tilt=0,wantTurn=0,wantTilt=0,lastTime=0
  function resetOrbit(){
    turn=tilt=wantTurn=wantTilt=0
  }
  function orient(now){
    const blend=1-Math.exp(-clamp(now-lastTime,0,64)/45)
    lastTime=now
    turn+=(wantTurn-turn)*blend
    tilt+=(wantTilt-tilt)*blend
    if(Math.abs(wantTurn-turn)<.0006)turn=wantTurn
    if(Math.abs(wantTilt-tilt)<.0006)tilt=wantTilt
    if(!turn&&!tilt){
      mount.quaternion.copy(base)
      return !!(wantTurn||wantTilt)
    }
    const {x,y,z}=orientation.setFromQuaternion(base,'ZXY')
    // In ZXY order the Y rotation is local: the centre of the shank
    // and the centre of the stone stay on the same stationary axis.
    const elevation=clamp(x+tilt,0,Math.PI/2)
    const upright=smooth(elevation/Math.max(.001,x))
    mount.rotation.set(elevation,y+turn,z*upright,'ZXY')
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
    if(pointers.size!==2)return
    // A second finger takes over from the drag at the visible angle.
    wantTurn=turn
    wantTilt=tilt
    pinch={zoom,distance:distance()}
  }
  function measure(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||(size===w&&height===h))return false
    size=w;height=h
    renderer.setPixelRatio(Math.min(Math.max(1.7,window.devicePixelRatio),2,2300/size))
    renderer.setSize(size,height,false)
    return true
  }
  const obs=new ResizeObserver(()=>{
    if(measure()&&ring)draw()
  })
  obs.observe(canvas)

  function thumbnail(key,value,c) {
    const variant=key==='gem'?c.cut:key==='side'?c.accent:key==='cut'?0:c.metal
    return 'studio2/thumbs/'+key+'-'+value+'-'+variant+'.webp'
  }
  const homePose=new T.Quaternion()
  function draw(){
    if(!size||!height)return
    const {diameter,mid,halfHeight}=ring.frame
    // Centre the same square viewing area in portrait and landscape.
    // Keep the shadow under the ring, clear of the phone's bottom controls.
    const fraction=Math.min(size,height)/height
    const span=diameter/fraction
    const floor=.5+.44*fraction
    const h=span/(2*zoom),w=h*size/height
    camera.left=-w;camera.right=w;camera.top=h;camera.bottom=-h
    camera.updateProjectionMatrix()
    // Align the upright ring with the shadow at the default zoom. Rotate
    // about that fixed centre, letting the band lift away as it tilts.
    const centreY=floor-halfHeight*initialZoom/span
    mount.position.set(0,-mid,0).applyQuaternion(mount.quaternion)
    mount.position.y+=h*(1-2*centreY)
    const uniforms=ring.mat.uniforms
    uniforms.origin.value.copy(mount.position)
    uniforms.axis.value.set(0,0,1).applyQuaternion(mount.quaternion)
    renderer.render(scene,camera)
    shade.style.transform='translate(-50%,-50%)'
    shade.style.top=(floor*100)+'%'
    shade.style.height=fraction<1?13*fraction+'%':''
    shade.style.width=clamp(ring.R*2.83*zoom/span*height/size*100,22,105)+'%'
  }
  function animate(now){
    raf=0
    const t=duration?clamp((now-origin)/duration):1
    const progress=smooth(t)
    base.slerpQuaternions(from,target,progress)
    const moving=orient(now)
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
  function set(c,step,repeat=false,instant=false){
    cancelAnimationFrame(raf)
    // The title and tray have just been updated for this stage.
    measure()
    const previous=ring
    if(previous)mount.remove(previous.root)
    ring=lumiere(c,step)||imported(c,step)||assembly(c,step)
    box.dataset.mesh=ring.source||'Studio'
    ring.weights=stoneWeights(ring.parts)
    ring.frame=framing(ring.root,c.size)
    mount.add(ring.root)
    const keepPose=!intro&&step===stage&&!repeat
    stage=step
    target=stage===5&&ring.pose?ring.pose.clone():angles[stage].clone()
    if(step===0||c.solo){
      target=angles[0].clone()
      if(c.band===5)target=pose(.52,.38,.07)
      if(c.band===7)target=pose(.51,.21,.23)
      if(c.band>=8)target=c.band===10?pose(.68,-.52,-.22):pose(.81,.15,.06)
    }
    if(step===1)target=c.mount===9?pose(1.09,0,0):pose(.3,.34,.02)
    if(step===5){
      // Keep the stone directly above the band. Fold the presentation
      // roll into the turn so the top view retains its original bearing.
      const {x,y,z}=orientation.setFromQuaternion(target,'ZXY')
      target=pose(x,y+z,0)
    }
    homePose.copy(target)
    if(keepPose){
      // An inline parameter change must not undo the user's view.
      base.copy(mount.quaternion)
      from.copy(base)
      target.copy(base)
    }else{
      from.copy(intro?target:mount.quaternion)
    }
    resetOrbit()
    buildBand=step===0&&(intro||repeat)
    origin=performance.now()
    duration=keepPose||instant||(!repeat&&reduced.matches)?0:[1260,1210,2250,1310,1840,1080][stage]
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
    target.copy(homePose);base.copy(target);orient(performance.now())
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
    if(pointers.size===2){
      // Both fingers can report separate moves in the same display frame.
      scale(pinch.zoom*distance()/pinch.distance,false)
      if(!raf)raf=requestAnimationFrame(orbitFrame)
    }
    if(pointers.size===1&&(x||y)){
      const travel=e.pointerType==='touch'
        ?clamp(Math.min(size,height)*1.6,360,840)
        :clamp(size*.9,512,840)
      const radians=2*Math.PI/travel
      rotate(x*radians,y*radians)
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
