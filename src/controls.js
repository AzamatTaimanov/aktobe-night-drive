export function createControls() {
  const state = { gas:false, brake:false, left:false, right:false, handbrake:false };
  const keyMap = {
    KeyW:"gas", ArrowUp:"gas", KeyS:"brake", ArrowDown:"brake",
    KeyA:"left", ArrowLeft:"left", KeyD:"right", ArrowRight:"right",
    Space:"handbrake"
  };
  const onDown = e => { const key=keyMap[e.code]; if(key){state[key]=true;e.preventDefault();} };
  const onUp = e => { const key=keyMap[e.code]; if(key){state[key]=false;e.preventDefault();} };
  window.addEventListener("keydown",onDown,{passive:false});
  window.addEventListener("keyup",onUp,{passive:false});
  window.addEventListener("blur",()=>Object.keys(state).forEach(k=>state[k]=false));
  document.querySelectorAll("[data-control]").forEach(button=>{
    const key=button.dataset.control;
    const press=e=>{e.preventDefault();state[key]=true;button.classList.add("active");button.setPointerCapture?.(e.pointerId);};
    const release=e=>{e.preventDefault();state[key]=false;button.classList.remove("active");};
    button.addEventListener("pointerdown",press);
    ["pointerup","pointercancel","lostpointercapture"].forEach(type=>button.addEventListener(type,release));
    button.addEventListener("contextmenu",e=>e.preventDefault());
  });
  return {
    state,
    dispose(){window.removeEventListener("keydown",onDown);window.removeEventListener("keyup",onUp);}
  };
}