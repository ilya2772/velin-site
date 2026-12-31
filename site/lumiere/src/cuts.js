const {PI,abs,cos,sin,pow}=Math
const round=(n,f)=>Array.from({length:n},(_,i)=>f(i*2*PI/n))
const oct=(a,b=a,t=1)=>[[-a,-1],[a,-t],[1,-t*b],[1,t*b],[a,t],[-a,1],[-1,b],[-1,-b]]
const norm=(x,p)=>Math.sign(x)*pow(abs(x),p)
const shapes=[
  oct(.78,.68),
  round(24,t=>[cos(t),sin(t)]),
  round(24,t=>[cos(t),sin(t)]),
  round(24,t=>[cos(t),sin(t)*(.885-.32*cos(t))*(1-.45*Math.max(0,cos(t))**3)]),
  round(24,t=>[norm(cos(t),.56),norm(sin(t),.56)]),
  round(24,t=>[cos(t),sin(t)**2*Math.sign(sin(t))]),
  oct(.975),oct(.84,.8),oct(.62),round(24,t=>[sin(t),-cos(t)]),oct(.98,.96),
  [[1,0],[.34,.4],[-.28,.732],[-.88,1],[-.97,.91],[-1,.5],[-1,0],[-1,-.5],[-.97,-.91],[-.88,-1],[-.28,-.732],[.34,-.4]],
  oct(.89,.84,.52),
  [...round(16,t=>[2*cos(t/2-PI/2)-1,sin(t/2-PI/2)]),[-1,1]],
  oct(.88,.9,.57),
  [[1,0],[.04,1],[-.92,1],[-1,.92],[-1,-.92],[-.92,-1],[.04,-1]],
  [[1,0],[-.42,1],[-1,0],[-.42,-1]],
  [[-.69,-1],[.69,-1],[1,-.68],[1,.05],[0,1],[-1,.05],[-1,-.68]]
]
// Put a small table and two faceted belts around a concave heart silhouette.
const heart=round(24,t=>[sin(t)**3,-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2.5)/14.5])
export const outline=cut=>cut===9?heart:shapes[cut]
export const hull=cut=>shapes[cut]
export function heartGeometry(T,w,d,h){
  const vertices=[]
  const point=(i,r,y)=>[heart[i%24][0]*w*r,y*h,heart[i%24][1]*d*r]
  function face(a,b,c){
    vertices.push(...a,...b,...c)
  }
  for(let i=0;i<24;i++){
    const a=point(i,1,0),b=point(i+1,1,0)
    const v=j=>point(j,.63,j%2?.28:.32)
    face(a,v(i),b);face(v(i),v(i+1),b)
    face(v(i),[0,h*.36,0],v(i+1))
    face(a,b,[0,-h*.85,0])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals()
  return geo
}
