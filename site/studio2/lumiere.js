import {defaults} from '../lumiere/src/catalog.js'
import {imported} from '../lumiere/src/blender.js'

export const presets=[
  {key:'Classic',cut:1,metal:0},
  {key:'Oval',cut:2,metal:1},
  {key:'Pear',cut:3,metal:2}
]

export function design(cut,metal){
  const preset=presets.find(p=>p.cut===cut)||presets[0]
  return {...defaults,cut:preset.cut,metal:[0,1,2].includes(metal)?metal:preset.metal,
    mount:7,gem:0,side:0}
}

// Use the original Blender mesh while dimensions and setting are unchanged.
// Other combinations are rebuilt by the parametric assembly in ring.js.
export function lumiere(c,step){
  const preset=presets.find(p=>p.cut===c.cut)
  if(!preset||c.solo||c.band||c.size!==17||c.width!==2||c.mount!==7||c.ct!==2||
    c.east||c.side||c.pave!==2||c.paveCt!==.006)return null
  return imported({...c,key:preset.key},step)
}
