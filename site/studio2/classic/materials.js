import * as T from '../three.module.js'
import { ConvexGeometry } from '../ConvexGeometry.js'

const vertexShader = `
varying vec3 N, P, L, eye;
varying mat3 frame;
void main(){
  frame = mat3(modelMatrix);
  frame[0] = normalize(frame[0]);
  frame[1] = normalize(frame[1]);
  frame[2] = normalize(frame[2]);
  L = position;
  P = (modelMatrix*vec4(position,1.)).xyz;
  eye = cameraPosition - P;
  N = (vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
}`

// A dark studio with strip lights, an overhead silk, and bounce cards.
const lights = `
varying vec3 N, P, L, eye;
varying mat3 frame;
float ramp(float a,float b,float x){return smoothstep(a,b,x);}
float strip(float x,float width,float feather){
  return 1.-smoothstep(width,width+feather,abs(x));
}
float room(vec3 d){
  float y=d.y+.14*d.x;
  float t=d.x*.83+d.z*.55;
  float u=d.x*.55-d.z*.83;
  float h=.055+.32*ramp(-.6,.6,y)+.13*u;
  h+=.65*strip(y-.435,.25,.18);
  h+=1.9*strip(y-.66,.045,.02);
  h+=1.3*strip(y-.04,.022,.02)*ramp(-.55,.2,u);
  h+=1.1*strip(y+.38,.145,.16);
  h+=1.6*strip(y+.62,.018,.02);
  h+=.44*ramp(.68,1.,-y);
  h*=.28+.72*ramp(-.6,-.46,t);
  h+=1.6*strip(t+.78,.105,.035);
  h+=2.6*strip(t-.53,.055,.014)*ramp(-.58,.2,y);
  h+=.96*strip(u+.25,.13,.025)*ramp(-.4,.15,y);
  h*=1.-.84*strip(y+.09,.072,.036);
  h+=.78*strip(y+.14,.012,.008);
  h+=4.5*pow(max(0.,dot(d,normalize(vec3(-.84,.5,.75)))),55.);
  h+=5.*pow(max(0.,dot(d,normalize(vec3(.4,.8,-.25)))),95.);
  return max(.06,h);
}
`
export function metal(i) {
  const tones = [[1,.751,.477],[.978,.953,.932],[1,.652,.531],[1,.797,.498],[.941,.92,.89],[1,.731,.644],[.872,.91,.962]]
  return new T.ShaderMaterial({
    uniforms:{tone:{value:new T.Vector3(...tones[i])}},vertexShader,
    fragmentShader:lights+`
    uniform vec3 tone;
    void main(){
      vec3 n=normalize(N), v=normalize(eye);
      vec3 r=reflect(-v,n);
      float rim=pow(1.-abs(dot(n,v)),4.);
      float l=room(r)*.74+room(normalize(r+.09*n))*.26;
      float gleam=pow(max(0.,dot(r,normalize(vec3(.37,.28,.8)))),90.);
      l+=1.3*gleam;
      float inner=max(0.,-dot(normalize(P),n));
      l=mix(l,.29*room(normalize(r-.046*n))+.71*l,.78);
      float silk=.20*pow(max(0.,dot(r,normalize(vec3(-.2,.7,.5)))),4.);
      l+=silk;
      l*=.71-.28*inner;
      l+=.10*(1.+dot(n,normalize(vec3(.4,.8,.2))));
      l+=.11*sin(r.x*6.+r.y*8.)*cos(r.z*3.);
      l= min(l,1.) + .48*max(l-1.,0.);
      vec3 col=mix(pow(tone,vec3(1.55)),tone,smoothstep(.15,.98,l));
      col=col*(.073+.85*l)+vec3(.034,.012,.007);
      col+=.23*rim+.17*strip(r.y+.04,.005,.01);
      gl_FragColor=vec4(clamp(col,0.,1.),1.);
    }`
  })
}

import {hull,heartGeometry} from '../cuts.js'
export function crystal(cut,w,d,gem=0,small=false){
  const pts=[], step=[0,8,10,12,14,15,16,17].includes(cut), h=Math.min(w,d)
  const edge=hull(cut)
  function tier(scale,y,skip=1,offset=0){
    for(let i=offset;i<edge.length;i+=skip){
      const [x,z]=edge[i]
      pts.push(new T.Vector3(x*w*scale,h*y,z*d*scale))
    }
  }
  // The table, star tips and lower girdle points of an eightfold round brilliant.
  const belt=(count,phase,r,y)=>{
    for(let i=0;i<count;i++){
      const a=(i+phase)*Math.PI*2/count
      pts.push(new T.Vector3(r*w*Math.cos(a),y*h,r*d*Math.sin(a)))
    }
  }
  belt(24,0,1,.022)
  belt(24,0,1,-.022)
  belt(8,0,.563,.318)
  belt(8,.5,.808,.192)
  belt(8,.5,.246,-.684)
  pts.push(new T.Vector3(0,-.887*h,0))
  const geo=new ConvexGeometry(pts), pos=geo.attributes.position, normal=geo.attributes.normal
  const planes=[]
  for(let i=0;i<pos.count;i+=3){
    const n=new T.Vector3().fromBufferAttribute(normal,i)
    if(planes.some(p=>n.dot(p)>.999995))continue
    planes.push(new T.Vector4(n.x,n.y,n.z,n.dot(new T.Vector3().fromBufferAttribute(pos,i))))
  }
  const tones=[[.91,.956,1],[.012,.56,.272],[.052,.23,.80],[.81,.015,.118],[1,.68,.572],[.99,.76,.19],[1,.475,.633],[.25,.592,.918],[.35,.86,.956],[.018,.816,.853],[.081,.084,.093]]
  // Trace the refracted view ray through the half spaces of this convex cut.
  const mat=new T.ShaderMaterial({
    vertexShader, uniforms:{faces:{value:planes},tint:{value:new T.Vector3(...tones[gem])},ior:{value:[2.42,1.58,1.77,1.77,1.59,2.42,2.42,2.42,1.58,1.63,2.42][gem]}},
    defines:{SIDES:128,BOUNCES:small?3:6},
    fragmentShader:lights+`
    uniform vec4 faces[SIDES];
    uniform int count;
    uniform vec3 tint;
    uniform float ior;
    void main(){
      vec3 n=normalize(N), v=normalize(eye);
      vec3 ray=refract(-v,n,1./ior)*frame;
      vec3 p=L;
      float power=0.;
      float weight=1.;
      for(int b=0;b<BOUNCES;b++){
        float best=1.e5; vec3 hit=vec3(0.);
        for(int i=0;i<SIDES;i++){
          if(i>=count)break;
          vec4 f=faces[i];
          float den=dot(ray,f.xyz);
          if(den>.00001){
            float dis=(f.w-dot(f.xyz,p))/den;
            if(dis<best){best=dis;hit=f.xyz;}
          }
        }
        p+=ray*best;
        vec3 exitRay=refract(ray,-hit,ior);
        if(dot(exitRay,exitRay)>.05){
          vec3 q=normalize(frame*exitRay);
          float lamp=room(q);
          float brilliance=.5+.5*cos(q.x*24.+q.z*7.);
          power+=weight*(.075+.98*lamp)*(.56+.64*brilliance);
          weight*=.22;
        }
        ray=reflect(ray,hit);
        weight*=.89;
      }
      power+=weight*room(frame*ray);
      float fres=pow(1.-abs(dot(n,v)),3.);
      float sparkle=room(reflect(-v,n));
      vec3 result=tint*(.18+.491*power);
      result+=vec3(.03,.017,.007)+(.055+.38*fres)*sparkle;
      result+=.1*max(0.,power-2.14);
      result=clamp(result,0.,1.);
      result=pow(result,vec3(1.19));
      if(tint.r<.05 && tint.b<.5)result*=vec3(.8,.96,.78);
      gl_FragColor=vec4(result,1.);
    }`
  })
  mat.uniforms.count={value:planes.length}
  if(planes.length>128)throw Error('Facet budget exceeded')
  while(planes.length<128)planes.push(planes[0])
  if(cut===9){geo.dispose();return new T.Mesh(heartGeometry(T,w,d,h),mat)}
  return new T.Mesh(geo,mat)
}
