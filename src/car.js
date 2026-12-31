import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function createCar(scene) {
  const root = new THREE.Group();
  scene.add(root);
  const dark = new THREE.MeshStandardMaterial({color:0x090d12,roughness:.72,metalness:.18});
  const leather = new THREE.MeshStandardMaterial({color:0x111419,roughness:.88});
  const trim = new THREE.MeshStandardMaterial({color:0x292d32,roughness:.32,metalness:.72});
  const glass = new THREE.MeshStandardMaterial({color:0x101b24,roughness:.12,metalness:.25});
  const glow = new THREE.MeshStandardMaterial({color:0xd5a85e,emissive:0x8b5b20,emissiveIntensity:1.5});
  function box(parent, size, pos, material, radius=0) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);
    mesh.position.set(...pos); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
  }
  // Simplified dark leather dashboard, windshield frame and center console.
  box(root,[2.05,.16,.66],[0,.91,-.76],leather);
  box(root,[2.05,.11,.13],[0,1.02,-1.05],dark);
  box(root,[.12,.95,.16],[-1.02,1.35,-.84],dark);
  box(root,[.12,.95,.16],[1.02,1.35,-.84],dark);
  box(root,[2.0,.10,.12],[0,1.82,-.84],dark);
  box(root,[.42,.18,.48],[0,.58,-.48],dark);
  box(root,[.28,.42,.38],[0,.68,-.48],trim);
  // Instrument binnacle.
  box(root,[.68,.24,.16],[-.42,1.04,-.63],dark);
  const dialMat=new THREE.MeshBasicMaterial({color:0xe3bd79});
  for(let i=0;i<2;i++){
    const dial=new THREE.Mesh(new THREE.CircleGeometry(.105,40),new THREE.MeshBasicMaterial({color:0x090e14}));
    dial.position.set(-.58+i*.31,1.08,-.535); dial.rotation.x=-.2; root.add(dial);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.105,.116,40),dialMat);
    ring.position.copy(dial.position); ring.rotation.copy(dial.rotation); root.add(ring);
    const needle=new THREE.Mesh(new THREE.BoxGeometry(.008,.075,.008),new THREE.MeshBasicMaterial({color:0xe9e2d1}));
    needle.position.set(-.58+i*.31,1.08,-.525); needle.rotation.z=-.55; root.add(needle);
  }
  // Steering wheel in front of driver.
  const wheelPivot=new THREE.Group(); wheelPivot.position.set(-.42,1.02,-.43); root.add(wheelPivot);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.235,.027,10,48),dark);
  wheel.rotation.x=.12; wheelPivot.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.045,24),trim);
  hub.rotation.x=Math.PI/2; wheelPivot.add(hub);
  for(let i=0;i<3;i++){
    const spoke=new THREE.Mesh(new THREE.BoxGeometry(.025,.22,.035),trim);
    spoke.position.y=i===0?.12:-.09; spoke.rotation.z=i===0?0:(i===1?.85:-.85); wheelPivot.add(spoke);
  }
  // Door tops, side mirrors and windshield reflections.
  box(root,[.13,.48,1.05],[-.99,.86,.0],leather);
  box(root,[.13,.48,1.05],[.99,.86,.0],leather);
  box(root,[.22,.08,.34],[-1.08,1.2,-.35],dark);
  box(root,[.22,.08,.34],[1.08,1.2,-.35],dark);
  const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.05,1300);
  camera.position.set(-.12,1.43,.12);
  root.add(camera);
  const headlightL=new THREE.SpotLight(0xffe5b5,150,115,Math.PI/7,.45,1.3);
  const headlightR=new THREE.SpotLight(0xffe5b5,150,115,Math.PI/7,.45,1.3);
  headlightL.position.set(-.65,.72,-1.05); headlightR.position.set(.65,.72,-1.05);
  headlightL.target.position.set(-.65,.1,-48); headlightR.target.position.set(.65,.1,-48);
  root.add(headlightL,headlightL.target,headlightR,headlightR.target);
  let speed=0, yaw=0;
  return {
    root,camera,wheelPivot,
    get speed(){return speed;},
    update(input,dt){
      const throttle=input.gas?1:0, brake=input.brake?1:0;
      const maxSpeed=42;
      speed += throttle*15*dt;
      speed -= brake*30*dt;
      speed -= (input.handbrake?17:2.1)*dt*Math.sign(speed||1);
      speed=THREE.MathUtils.clamp(speed,-9,maxSpeed);
      const steer=(input.left?1:0)-(input.right?1:0);
      yaw += steer*THREE.MathUtils.clamp(Math.abs(speed)/15,0,1)*1.05*dt*Math.sign(speed||1);
      root.rotation.y=yaw;
      root.position.x += -Math.sin(yaw)*speed*dt;
      root.position.z += -Math.cos(yaw)*speed*dt;
      wheelPivot.rotation.z=THREE.MathUtils.damp(wheelPivot.rotation.z,-steer*.48,9,dt);
      return speed;
    }
  };
}