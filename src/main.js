import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { createCar } from "./car.js?v=20261231-3";
import { createNightCity } from "./city.js";
import { createControls } from "./controls.js";

const loading=document.querySelector("#loading");
const errorBox=document.querySelector("#error");
try {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x03070d);
  scene.fog=new THREE.FogExp2(0x080d15,.0045);
  const cameraAspect=innerWidth/innerHeight;
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  renderer.setSize(innerWidth,innerHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  document.querySelector("#game").prepend(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0x8798b5,0x10151c,.55));
  const moon=new THREE.DirectionalLight(0x8295b4,.45);
  moon.position.set(-80,150,30); scene.add(moon);
  createNightCity(scene);
  const car=createCar(scene);
  const controls=createControls();

  const speedEl=document.querySelector("#speed");
  const lightsButton=document.querySelector("#lights");
  let headlightsOn=true;
  lightsButton?.addEventListener("click",()=>{
    headlightsOn=!headlightsOn;
    // The prototype's headlights are controlled as a pair.
    car.root.children.filter(o=>o.isSpotLight).forEach(o=>o.visible=headlightsOn);
    lightsButton.textContent=headlightsOn?"ФАРЫ: ВКЛ":"ФАРЫ: ВЫКЛ";
    lightsButton.classList.toggle("active",!headlightsOn);
  });
  document.querySelector("#fullscreen")?.addEventListener("click",async()=>{
    try { if(!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen(); } catch {}
  });

  const clock=new THREE.Clock();
  function frame(){
    const dt=Math.min(clock.getDelta(),.04);
    const speed=car.update(controls.state,dt);
    speedEl.textContent=String(Math.round(Math.abs(speed)*3.6));
    renderer.render(scene,car.camera);
    requestAnimationFrame(frame);
  }
  frame();
  window.addEventListener("resize",()=>{
    car.camera.aspect=innerWidth/innerHeight;
    car.camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
    renderer.setSize(innerWidth,innerHeight);
  });
  loading?.remove();
  // Keep a reference so future UI can dispose input handlers cleanly.
  window.addEventListener("pagehide",()=>controls.dispose(),{once:true});
} catch (error) {
  console.error(error);
  loading?.remove();
  errorBox.hidden=false;
  errorBox.textContent="Не удалось запустить игру. Обновите страницу или откройте её в современном браузере.\n"+(error?.message||error);
}
