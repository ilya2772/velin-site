import * as T from './three.module.js'
import {assembly,release} from './ring.js'
import {crystal} from './materials.js'
import {dimensions,sideCuts,defaults,choices} from './catalog.js'
// Produce the tray previews once, separately from the interactive viewer.
export function makePreviews(){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  renderer.setSize(236,174,false)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.3,1.3,.96,-.96,.1,140)
  camera.position.z=60
  const files=[]
  for(const key of ['band','mount','gem','side','pave','cut']){
    for(let i=0;i<choices[key].length;i++){
      if(key==='side'&&!i)continue
      const metals=['band','mount','pave'].includes(key)
      const n=metals?7:key==='gem'?12:key==='side'?11:1
      for(let j=0;j<n;j++)files.push([key,i,j])
    }
  }
  function render(key,i,j){
    const model=new T.Group()
    scene.add(model)
    if(key==='gem'||key==='side'||key==='cut'){
      const cut=key==='gem'?j:key==='cut'?i:sideCuts[i]
      const [x,z]=dimensions[cut]
      const scale=Math.min(1.09/x,.85/z)
      model.add(crystal(cut,x*scale,z*scale,key==='gem'?i:key==='side'?j:0))
      model.rotation.set(1.48,-.01,-.015)
    }else{
      const data={...defaults,metal:j,side:0,gem:0,cut:1,width:key==='band'&&i>=9?3.6:2.4,pave:0,[key]:i}
      const {root,parts}=assembly(data,key==='pave'?4:key==='mount'?1:0)
      model.add(root)
      model.rotation.set(.99,.06,.05,'ZXY')
      model.scale.setScalar(.112)
      if(key==='band'){
        if(i===2||i===6)model.rotation.set(1.13,.14,.08,'ZXY')
        if(i===5){model.rotation.set(.31,.28,0,'ZXY');model.scale.setScalar(.084)}
        if(i===1||i===2||i===6)root.rotation.y=Math.PI
        if(i===7)model.scale.setScalar(.088)
        if(i===7)model.rotation.set(.51,.43,.23,'ZXY')
        if(i>=8){model.rotation.set(.91,.24,.14,'ZXY');model.scale.setScalar(.094)}
      }else if(key==='mount'){
        model.rotation.set(i===9?1.13:.34,i===9?0:.16,0,'ZXY')
        model.scale.setScalar(.201)
        root.position.y=-10.89
      }else if(key==='pave'){
        for(const part of parts)if([1,2].includes(part.step))part.node.visible=false
        model.rotation.set(.46,0,.03,'ZXY')
        root.rotation.z=1.05
        model.scale.setScalar(.166)
        model.position.y=-1.01
      }
    }
    renderer.render(scene,camera)
    const url=renderer.domElement.toDataURL('image/webp',.94)
    release(model);scene.remove(model)
    return url
  }
  return {files,render}
}
