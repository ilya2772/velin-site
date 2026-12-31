import * as T from './three.module.js'
import { ConvexGeometry } from './ConvexGeometry.js'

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
// Finite diffusers, black flags and a warm bounce below the horizon.
float room(vec3 d){
  float x=.91*d.x+.414*d.z;
  float y=d.y+.13*d.x;
  float z=.91*d.z-.414*d.x;
  float l=.06+.32*ramp(-.25,.84,y);
  l+=strip(y-.56,.21,.23)*(.55+1.23*ramp(.0,.79,-x));
  l+=strip(y-.34,.034,.045)*1.6;
  l+=strip(y+.43,.17,.22)*(.48+.84*ramp(-.85,.45,x));
  l+=strip(y+.56,.043,.045)*1.17;
  l+=.36*ramp(.68,1.,-y);
  l*=1.-.84*strip(x-.27,.105,.11);
  l+=strip(x+.77,.085,.075)*2.1*ramp(-.66,.08,y);
  l+=strip(x-.68,.073,.043)*2.65*ramp(-.54,.0,y);
  l+=strip(z+.28,.048,.045)*1.35*ramp(-.41,.2,y);
  l*=1.-.81*strip(y+.07,.056,.073);
  l+=.94*strip(y+.153,.009,.019);
  l+=4.3*pow(max(0.,dot(d,normalize(vec3(-.84,.5,.75)))),55.);
  l+=5.*pow(max(0.,dot(d,normalize(vec3(.4,.8,-.25)))),95.);
  return l;
}
`
export function metal(i) {
  const tones = [[1,.789,.495],[.99,.968,.948],[1,.68,.57],[1,.818,.58],[.936,.913,.88],[1,.755,.66],[.89,.919,.966]]
  return new T.ShaderMaterial({
    uniforms:{tone:{value:new T.Vector3(...tones[i])},origin:{value:new T.Vector3()},axis:{value:new T.Vector3(0,0,1)}},vertexShader,
    fragmentShader:lights+`
    uniform vec3 tone,origin,axis;
    void main(){
      vec3 n=normalize(N),v=normalize(eye),r=reflect(-v,n);
      vec3 p=P-origin;
      vec3 radial=normalize(p-axis*dot(axis,p));
      float inside=max(0.,-dot(radial,n));
      float rim=pow(1.-clamp(dot(n,v),0.,1.),4.);
      // Parallax on broad flat faces, including articulated links.
      vec3 d=normalize(r+.043*p);
      float l=.68*room(d)+.16*(room(normalize(d+.066*n))+room(normalize(d-.066*n)));
      l+=1.75*pow(max(0.,dot(d,normalize(vec3(.37,.28,.8)))),58.);
      l+=.09+.085*dot(n,normalize(vec3(.4,.8,.2)));
      l*=.78-.24*inside;
      vec3 base=mix(pow(tone,vec3(1.94)),tone,ramp(.07,1.08,l));
      vec3 col=base*(.066+.87*min(l,1.04)) + vec3(.036,.012,.006);
      col=mix(col,vec3(1.,.992,.957),1.-exp(-.86*max(l-1.04,0.)));
      col+=rim*(.12+.18*ramp(-.3,.7,r.y));
      gl_FragColor=vec4(clamp(col,0.,1.),1.);
    }`
  })
}

import {roundCarats} from './catalog.js'
import {hull,heartGeometry} from './cuts.js'
export function crystal(cut,w,d,gem=0,small=false,ct){
  const pts=[], step=[0,8,10,12,14,15,16,17].includes(cut), h=Math.min(w,d)
  const edge=hull(cut)
  function tier(scale,y,skip=1,offset=0){
    for(let i=offset;i<edge.length;i+=skip){
      const [x,z]=edge[i]
      pts.push(new T.Vector3(x*w*scale,h*y,z*d*scale))
    }
  }
  tier(1,.028); tier(.997,-.028)
  if(cut===1||cut===2){
    // Align each table corner with a pavilion main. The intermediate
    // star and lower half facets are offset by half a sector.
    const belt=(r,y,phase)=>{
      for(let j=0;j<8;j++){
        const a=(j+phase)*Math.PI/4
        pts.push(new T.Vector3(r*w*Math.cos(a),y*h,r*d*Math.sin(a)))
      }
    }
    belt(.56,.324,0)
    belt(.812,.188,.5)
    belt(.25,-.68,.5)
    pts.push(new T.Vector3(0,-.887*h,0))
  }else if(step){
    tier(.93,.135);tier(.826,.221);tier(.67,.295)
    tier(.88,-.25);tier(.67,-.50);tier(.38,-.72)
    pts.push(new T.Vector3(-w*.24,-h*.834,0),new T.Vector3(w*.24,-h*.834,0))
  } else {
    tier(.825,.195,3,1);tier(.57,.326,edge.length<20?1:3)
    tier(.74,-.30,3,2)
    pts.push(new T.Vector3(0,-.875*h,0))
  }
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
      vec3 power=vec3(0.);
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
          // Sample the strip edges on either side of the outgoing ray for
          // subtle colour separation near the critical angle.
          vec3 split=.022*cross(q,frame*hit)*float(b+1);
          vec3 fire=vec3(room(normalize(q-split)),lamp,room(normalize(q+split)));
          float brilliance=.5+.5*cos(q.x*24.+q.z*7.);
          power+=weight*(.11+mix(vec3(lamp),fire,.17))*(.60+.69*brilliance);
          weight*=.22;
        }
        ray=reflect(ray,hit);
        weight*=.89;
        if(weight<.018)break;
      }
      power+=weight*room(frame*ray);
      float fres=pow(1.-abs(dot(n,v)),3.);
      float sparkle=room(reflect(-v,n));
      vec3 result=tint*(.165+.52*power);
      result+=vec3(.03,.017,.007)+(.066+.44*fres)*sparkle;
      result+=.1*max(power-2.14,0.);
      result=clamp(result,0.,1.);
      result=pow(result,vec3(1.17));
      if(tint.r<.05 && tint.b<.5)result*=vec3(.8,.96,.78);
      gl_FragColor=vec4(result,1.);
    }`
  })
  mat.uniforms.count={value:planes.length}
  if(planes.length>128)throw Error('Facet budget exceeded')
  while(planes.length<128)planes.push(planes[0])
  const mesh=new T.Mesh(cut===9?heartGeometry(T,w,d,h):geo,mat)
  if(cut===9)geo.dispose()
  // Fixed round accents in bands and settings have a model radius only.
  if(ct!=null||cut===1)mesh.userData.ct=ct??roundCarats(w)
  return mesh
}
