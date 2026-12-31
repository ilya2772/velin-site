import {dimensions,roundCarats,roundRadius,sideCuts} from '../lumiere/src/catalog.js'
import {height} from './bands.js'

// Equivalent round area gives an estimate only, not a measured weight.
function aspect(c){
  const [a,b]=dimensions[sideCuts[c.side]]
  return Math.min(a,b)/Math.max(a,b)
}
export const sideLength=(c,ct)=>2*roundRadius(ct)/Math.sqrt(aspect(c))
export const sideCarats=(c,mm)=>+roundCarats(mm*Math.sqrt(aspect(c))/2).toFixed(4)
export function sideRadii(c,ct){
  const [a,b]=dimensions[sideCuts[c.side]]
  const scale=sideLength(c,ct)/(2*Math.max(a,b))
  return [a*scale,b*scale]
}
function space(c,limit){
  const outer=c.size/2+2*height(c.band,c.width)
  const w=dimensions[c.cut][c.east?1:0]*Math.cbrt(c.ct/2)
  const start=Math.asin(Math.min(.89,w/(outer+1.18)))
  const [a,b]=dimensions[sideCuts[c.side]]
  return ((limit-start)*outer-.2)*Math.max(a,b)/a
}
export const sideLimit=c=>Math.floor(Math.min(9,space(c,2.4))*100)/100

// Visual defaults, not GIA/IGI standards. Compare the relevant face-up
// dimension, with the same aspect ratio as the stone shown in the viewer.
export function sizeSides(c){
  if(!c.side||c.sideMode===3)return
  const axes=dimensions[c.cut].map(r=>2*r*Math.cbrt(c.ct/2))
  const width=Math.min(...axes),length=Math.max(...axes)
  const facing=axes[c.east?0:1]
  let target
  switch(c.side){
    case 1: // round diameter
      target=width*[.50,.60,.70][c.sideMode]
      break
    case 5: case 6: // baguettes: constrain both length and broad end
      target=Math.min(length*.60,width*.40/aspect(c))*[.8,1,1.2][c.sideMode]
      break
    case 7: // half moon: flat edge facing the centre
      target=facing*[.60,.70,.80][c.sideMode]
      break
    case 8: case 11: // trapezoid, shield
      target=facing*[.45,.55,.65][c.sideMode]
      break
    case 4: case 9: // trillion, cadillac: depth across the band
      target=facing*[.40,.50,.60][c.sideMode]/aspect(c)
      break
    default: // pear, marquise and kite, long axis down the shoulder
      target=Math.min(length,width*1.25)*[.45,.55,.65][c.sideMode]
  }
  // Restrict the full set together so large centres on small fingers
  // still have three distinct options, with room left on the shoulder.
  const ceiling=Math.min(9,space(c,1.60),width*.84/aspect(c))
  const maxFraction=[.72,.86,1][c.sideMode]
  c.sideCt=sideCarats(c,Math.max(1,Math.min(target,ceiling*maxFraction)))
}
