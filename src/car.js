import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { createVehiclePhysics } from "./vehicle-physics.js";

export function createCar(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const leather = new THREE.MeshStandardMaterial({color:0x34363a,roughness:.82,emissive:0x090a0b});
  const softLeather = new THREE.MeshStandardMaterial({color:0x191c20,roughness:.9,emissive:0x050607});
  const black = new THREE.MeshStandardMaterial({color:0x0b0e12,roughness:.55});
  const trim = new THREE.MeshStandardMaterial({color:0x62676d,roughness:.28,metalness:.78});
  const brushed = new THREE.MeshStandardMaterial({color:0x92979c,roughness:.35,metalness:.68});
  const screen = new THREE.MeshBasicMaterial({color:0x183044});
  const amber = new THREE.MeshBasicMaterial({color:0xf0c982});
  const white = new THREE.MeshBasicMaterial({color:0xe9edf0});

  function box(parent,size,pos,material) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);
    mesh.position.set(...pos); mesh.castShadow=true; mesh.receiveShadow=true;
    parent.add(mesh); return mesh;
  }
  function cylinder(parent,r1,r2,height,pos,material,segments=24) {
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,height,segments),material);
    mesh.position.set(...pos); parent.add(mesh); return mesh;
  }

  // Cockpit ambient illumination makes the dark leather and trim readable at night.
  const cabinLight=new THREE.PointLight(0xffd9a0,2.2,4.2,2);
  cabinLight.position.set(0,1.58,.05);
  root.add(cabinLight);

  // Broad dashboard with a raised instrument cluster and center stack.
  box(root,[2.18,.18,.72],[0,.96,-.79],leather);
  box(root,[2.12,.075,.16],[0,1.085,-1.08],softLeather);
  box(root,[2.0,.055,.08],[0,.87,-.48],black);
  box(root,[.14,.94,.17],[-1.04,1.36,-.82],softLeather);
  box(root,[.14,.94,.17],[1.04,1.36,-.82],softLeather);
  box(root,[2.08,.09,.12],[0,1.83,-.82],black);

  // Driver instrument binnacle: two illuminated dials and a central information display.
  box(root,[.82,.32,.22],[-.48,1.18,-.61],black);
  for(let i=0;i<2;i++){
    const x=-.67+i*.35;
    const face=new THREE.Mesh(new THREE.CircleGeometry(.135,48),new THREE.MeshBasicMaterial({color:0x071018}));
    face.position.set(x,1.19,-.485); root.add(face);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.136,.15,48),amber);
    ring.position.set(x,1.19,-.478); root.add(ring);
    for(let n=0;n<11;n++){
      const a=(-Math.PI*.78)+(n/10)*Math.PI*1.56;
      const tick=new THREE.Mesh(new THREE.BoxGeometry(.008,.022,.006),white);
      tick.position.set(x+Math.sin(a)*.113,1.19+Math.cos(a)*.113,-.468);
      tick.rotation.z=-a; root.add(tick);
    }
    const needle=new THREE.Mesh(new THREE.BoxGeometry(.009,.09,.008),white);
    needle.position.set(x,1.19,-.46); needle.rotation.z=-.58+i*.18; root.add(needle);
    const center=new THREE.Mesh(new THREE.CircleGeometry(.013,16),amber);
    center.position.set(x,1.19,-.452); root.add(center);
  }
  box(root,[.12,.09,.018],[.01,1.19,-.475],screen);

  // Center display, air vents and climate controls.
  box(root,[.50,.30,.06],[.35,1.16,-.57],trim);
  box(root,[.42,.22,.025],[.35,1.165,-.535],screen);
  box(root,[.48,.045,.045],[.35,1.345,-.57],black);
  for(let i=0;i<5;i++) box(root,[.055,.018,.025],[.17+i*.09,1.345,-.535],brushed);
  box(root,[.48,.12,.06],[.35,.94,-.54],black);
  for(let i=0;i<3;i++) cylinder(root,.027,.027,.02,[.19+i*.16,.94,-.50],brushed);

  // Center tunnel, selector and hand-rest.
  box(root,[.50,.19,.82],[.34,.67,-.05],softLeather);
  box(root,[.30,.05,.34],[.34,.79,-.25],trim);
  box(root,[.11,.20,.11],[.34,.89,-.22],black);
  box(root,[.13,.06,.13],[.34,1.00,-.22],brushed);
  box(root,[.38,.05,.25],[.34,.80,.20],leather);

  // Larger, higher three-spoke steering wheel, moved into the driver's field of view.
  const wheelPivot=new THREE.Group();
  wheelPivot.position.set(-.43,1.20,-.10);
  root.add(wheelPivot);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.285,.038,14,64),black);
  wheelPivot.add(wheel);
  const innerRing=new THREE.Mesh(new THREE.TorusGeometry(.246,.007,8,48),brushed);
  wheelPivot.add(innerRing);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.083,.083,.05,32),trim);
  hub.rotation.x=Math.PI/2; wheelPivot.add(hub);
  box(wheelPivot,[.038,.37,.05],[0,0,-.012],brushed);
  const spokeL=box(wheelPivot,[.22,.04,.05],[-.115,-.05,-.012],brushed);
  spokeL.rotation.z=-.48;
  const spokeR=box(wheelPivot,[.22,.04,.05],[.115,-.05,-.012],brushed);
  spokeR.rotation.z=.48;
  const emblem=new THREE.Mesh(new THREE.CircleGeometry(.038,32),amber);
  emblem.position.set(0,0,.03); wheelPivot.add(emblem);

  // Door panels, armrests and mirrors.
  box(root,[.16,.48,1.12],[-1.04,.85,.02],leather);
  box(root,[.16,.48,1.12],[1.04,.85,.02],leather);
  box(root,[.20,.075,.45],[-1.0,.75,.05],softLeather);
  box(root,[.20,.075,.45],[1.0,.75,.05],softLeather);
  box(root,[.22,.09,.30],[-1.12,1.20,-.32],black);
  box(root,[.22,.09,.30],[1.12,1.20,-.32],black);

  const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.05,1300);
  camera.position.set(-.12,1.48,.20);
  root.add(camera);

  const headlightL=new THREE.SpotLight(0xffe5b5,150,115,Math.PI/7,.45,1.3);
  const headlightR=new THREE.SpotLight(0xffe5b5,150,115,Math.PI/7,.45,1.3);
  headlightL.position.set(-.65,.72,-1.05); headlightR.position.set(.65,.72,-1.05);
  headlightL.target.position.set(-.65,.1,-48); headlightR.target.position.set(.65,.1,-48);
  root.add(headlightL,headlightL.target,headlightR,headlightR.target);

  const physics = createVehiclePhysics();
  return {
    root,camera,wheelPivot,
    get speed(){ return physics.state.speed; },
    get slipAngle(){ return physics.state.slipAngle; },
    update(input,dt){
      const state = physics.update(input,dt);
      root.rotation.y = state.yaw;

      // Convert local forward/sideways velocity into world-space movement.
      const forward = state.speed;
      const sideways = state.lateralSpeed;
      root.position.x += (-Math.sin(state.yaw)*forward + Math.cos(state.yaw)*sideways)*dt;
      root.position.z += (-Math.cos(state.yaw)*forward - Math.sin(state.yaw)*sideways)*dt;

      // Steering wheel follows the simulated front-wheel angle.
      wheelPivot.rotation.z = THREE.MathUtils.damp(
        wheelPivot.rotation.z, -state.steering, 8, dt
      );
      return state.speed;
    }
  };
}
