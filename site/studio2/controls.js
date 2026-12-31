// A short click gives one step. A held pointer continues smoothly until release.
export function bindTurn(button, direction, turn){
  const step = direction*Math.PI/12
  let pointer, frame, last
  function advance(time){
    if(time>last){
      turn(direction*Math.min(50,time-last)*Math.PI/2000)
      last=time
    }
    frame=requestAnimationFrame(advance)
  }
  function stop(){
    if(pointer==null)return
    cancelAnimationFrame(frame)
    pointer=null
    window.removeEventListener('blur',stop)
    document.removeEventListener('visibilitychange',stop)
  }
  button.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||pointer!=null)return
    pointer=e.pointerId
    button.setPointerCapture(pointer)
    window.addEventListener('blur',stop)
    document.addEventListener('visibilitychange',stop)
    turn(step)
    last=performance.now()+220
    frame=requestAnimationFrame(advance)
  }
  button.onpointercancel=button.onlostpointercapture=button.onpointerup=e=>{
    if(e.pointerId===pointer)stop()
  }
  button.onclick=e=>{if(e.detail===0)turn(step)}
  return stop
}
