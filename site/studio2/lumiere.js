import * as T from './three.module.js'
import {metal,crystal} from './materials.js'
import encoded from '../lumiere/src/meshes.js'
import {roundCarats} from './catalog.js'

export function lumiere(c,step){
 const key=['','Classic','Oval','Pear'][c.cut]
 if(!key||c.solo||c.band!==0||c.size!==17||c.width!==2||c.mount!==7||c.ct!==2||c.east||c.side||c.gem||c.pave!==2||c.paveCt!==.006)return null
 return imported({...c,key},step)
}

const raw=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
let library,lights
const maps={}
export async function prepare(){
 if(library)return
 const unpacked=new Blob([raw(encoded)]).stream().pipeThrough(new DecompressionStream('gzip'))
 library=await new Response(unpacked).json()
 for(const key of ['Pear','Oval','Classic']){
 lights=maps[key]=new T.DataTexture(raw(library[key+'Light']??library.PearLight),768,384,T.RedFormat)
 lights.magFilter=T.LinearFilter;lights.minFilter=T.LinearMipmapLinearFilter
 lights.wrapS=T.RepeatWrapping;lights.generateMipmaps=true;lights.needsUpdate=true
 }
}
function geometry(shape,flat){
 const g=new T.BufferGeometry()
 for(const [i,name] of ['position','normal'].entries()){
  const a=new Int16Array(raw(shape[i]).buffer)
  g.setAttribute(name,new T.BufferAttribute(Float32Array.from(a,x=>x/(i?32767:2000)),3))
 }
 g.setIndex(new T.BufferAttribute(new Uint16Array(raw(shape[2]).buffer),1))
 if(!flat)return g
 const f=g.toNonIndexed();g.dispose();f.computeVertexNormals();return f
}
// Re-use the exact packed studio lighting from the Blender scene. Angles
// follow the equirectangular convention of Cycles' environment texture.
const studio=`
 uniform sampler2D studioMap;
 float lookup(vec3 d,float level) {
   d=normalize(d);
   vec2 uv=vec2(0.5-(atan(d.y,d.x)-.436332313)/6.283185307,0.5+asin(clamp(d.z,-1.,1.))/3.141592654);
   float lum=textureLod(studioMap,uv,level).r;
   return 8.*lum*lum;
 }
 float room(vec3 d){return lookup(d,0.6);}
`
function setup(mat){
 mat.uniforms.studioMap={value:lights}
 mat.vertexShader=mat.vertexShader.replace('eye = cameraPosition - P;','eye = vec3(0.,0.,1.);')
 const s=mat.fragmentShader
 mat.fragmentShader=s.slice(0,s.indexOf('float room('))+studio+s.slice(s.indexOf('}',s.indexOf('float room('))+1)
 mat.name='Classic • Blender studio'
 return mat
}
function alloy(index){
 const m=setup(metal(index))
 m.uniforms.tone.value.set(...[[.986,.68,.306],[.768,.797,.835],[.987,.534,.43],[1,.64,.31],[.82,.79,.74],[.99,.52,.37],[.83,.87,.94]][index])
 m.fragmentShader=m.fragmentShader.split('void main()')[0]+`
 void main(){
   vec3 n=normalize(N),v=normalize(eye),r=reflect(-v,n);
   vec3 p=P-origin;
   vec3 radial=normalize(p-axis*dot(axis,p));
   float rim=pow(1.-clamp(dot(n,v),0.,1.),5.);
   float inner=smoothstep(.22,.96,-dot(n,radial));
   float light=.48*lookup(r,2.)+.38*lookup(r,3.)+.14*lookup(r,4.);
   vec3 color=mix(tone,vec3(1.),rim*.8);
   vec3 radiance=color*(${index!==0?'.38':'.43'}*light+.007);
   radiance=mix(radiance,radiance*(.31+.64*color),inner*.88);
   gl_FragColor=vec4(pow(clamp(radiance,0.,1.),vec3(.4545)),1.);
 }`
 return m
}
function faceted(g,gem,small){
 const proto=crystal(1,1,1,gem,small)
 const m=setup(proto.material);proto.geometry.dispose()
 const p=g.attributes.position,n=g.attributes.normal
 const planes=[]
 for(let i=0;i<p.count;i+=3){
  const u=new T.Vector3().fromBufferAttribute(n,i)
  if(planes.some(q=>u.dot(q)>.999988))continue
  planes.push(new T.Vector4(u.x,u.y,u.z,u.dot(new T.Vector3().fromBufferAttribute(p,i))))
 }
 m.defines.SIDES=planes.length
 m.defines.BOUNCES=small?5:9
 m.uniforms.faces.value=planes;m.uniforms.count.value=planes.length
 m.uniforms.ior.value=gem?m.uniforms.ior.value:2.417
 m.fragmentShader=m.fragmentShader.replace('if(dis<best)','if(dis>0.00001 && dis<best)').replace('p+=ray*best;','if(best>1000.)break; p+=ray*best;')
 .replace('(.60+.69*brilliance)','(.82+.31*brilliance)').replace('weight*=.89;','weight*=.972;')
 .replace('vec3 result=tint*(.165+.52*power);','vec3 result=tint*(.085+.43*sqrt(power));')
 .replace('(.066+.44*fres)*sparkle','(.036+.28*fres)*sparkle')
 .replace('result+=.1*max(power-2.14,0.);','result+=.07*max(power-2.14,0.);')
 return m
}
export function imported(c,upto){
 const preset={key:c.key}
 lights=maps[c.key]
 if(!preset||!library)return null
 const {nodes,shapes}=library[preset.key],root=new T.Group(),parts=[],cache=new Map()
 const mat=alloy(c.metal)
 let y=0,stones=0
 const w=3.96*Math.cbrt(c.ct/2),R=c.size/2+.82
 const [qw,qx,qy,qz]=library[c.key].frames[1][0]
 const pose=new T.Quaternion(qx,qy,qz,qw).normalize()
 for(const [shape,group,name,transform,diamond] of nodes){
  const step=/halo/i.test(name)?1:group
  const matrix=new T.Matrix4().fromArray(transform).transpose()
  if(step===2)y=matrix.elements[13]
  if(step>upto)continue
  if(!cache.has(shape)){
   const g=geometry(library.blocks[shapes[shape]],diamond)
   cache.set(shape,[g,diamond?faceted(g,step===2?c.gem:0,group===4):mat])
  }
  const mesh=new T.Mesh(...cache.get(shape))
  mesh.name=name
  mesh.applyMatrix4(matrix)
  if(diamond){
   if(step===1){
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    mesh.userData.ct=roundCarats(g.boundingBox.getSize(new T.Vector3()).x/2)
   }else mesh.userData.ct=step===2?c.ct:c.paveCt
   if(step===4)stones++
  }
  const node=new T.Group()
  node.position.copy(mesh.position);mesh.position.set(0,0,0)
  node.add(mesh);root.add(node)
  const delay=step===4?Math.abs(Math.atan2(node.position.x,node.position.y))/(c.pave===4?Math.PI:Math.PI/2):0
  parts.push({node,step,delay,home:node.position.clone()})
 }
 return {frames:library[c.key].frames,root,parts,mat,R,w,d:c.key==='Pear'?5.59:c.key==='Oval'?5.08:w,y,pose,source:preset.key,stones}
}
