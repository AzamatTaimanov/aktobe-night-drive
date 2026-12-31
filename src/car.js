import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function createCar(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const leather = new THREE.MeshStandardMaterial({color:0x24272b,roughness:.82});
  const softLeather = new THREE.MeshStandardMaterial({color:0x11151a,roughness:.9});
  const black = new THREE.MeshStandardMaterial({color:0x080b10,roughness:.55});
  const trim = new THREE.MeshStandardMaterial({color:0x555b61,roughness:.28,metalness:.82});
  const brushed = new THREE.MeshStandardMaterial({color:0x777b80,roughness:.35,metalness:.72});
  const screen = new THREE.MeshBasicMaterial({color:0x101d27});
  const amber = new THREE.MeshBasicMaterial({color:0xe7bd78});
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

  // Wide, layered dashboard and upper leather brow.
  box(root,[2.18,.18,.72],[0,.91,-.79],leather);
  box(root,[2.12,.075,.16],[0,1.035,-1.08],softLeather);
  box(root,[2.0,.055,.08],[0,.82,-.48],black);
  box(root,[.14,.94,.17],[-1.04,1.34,-.82],softLeather);
  box(root,[.14,.94,.17],[1.04,1.34,-.82],softLeather);
  box(root,[2.08,.09,.12],[0,1.83,-.82],black);

  // Driver instrument hood and illuminated analog-style dials.
  box(root,[.78,.30,.22],[-.48,1.105,-.61],black);
  for(let i=0;i<2;i++){
    const x=-.66+i*.34;
    const face=new THREE.Mesh(new THREE.CircleGeometry(.125,48),new THREE.MeshBasicMaterial({color:0x071018}));
    face.position.set(x,1.12,-.485); root.add(face);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.126,.139,48),amber);
    ring.position.set(x,1.12,-.478); root.add(ring);
    const tickMat=new THREE.MeshBasicMaterial({color:0xb5c1c9});
    for(let n=0;n<9;n++){
      const a=(-Math.PI*.78)+(n/8)*Math.PI*1.56;
      const tick=new THREE.Mesh(new THREE.BoxGeometry(.008,.022,.006),tickMat);
      tick.position.set(x+Math.sin(a)*.105,1.12+Math.cos(a)*.105,-.468);
      tick.rotation.z=-a; root.add(tick);
    }
    const needle=new THREE.Mesh(new THREE.BoxGeometry(.009,.085,.008),white);
    needle.position.set(x,1.12,-.46); needle.rotation.z=-.58+i*.18; root.add(needle);
    const center=new THREE.Mesh(new THREE.CircleGeometry(.012,16),amber);
    center.position.set(x,1.12,-.452); root.add(center);
  }

  // Center multimedia display, vents and climate controls.
  box(root,[.48,.28,.055],[.34,1.105,-.57],trim);
  box(root,[.405,.205,.025],[.34,1.11,-.535],screen);
  box(root,[.48,.045,.045],[.34,1.285,-.57],black);
  for(let i=0;i<5;i++) box(root,[.055,.018,.025],[.16+i*.09,1.285,-.535],brushed);
  box(root,[.45,.11,.06],[.34,.89,-.54],black);
  for(let i=0;i<3;i++){
    cylinder(root,.025,.025,.018,[.19+i*.15,.89,-.50],brushed);
  }

  // Center tunnel and gear selector.
  box(root,[.48,.17,.82],[.34,.64,-.05],softLeather);
  box(root,[.28,.045,.34],[.34,.755,-.25],trim);
  box(root,[.11,.20,.11],[.34,.86,-.22],black);
  box(root,[.13,.055,.13],[.34,.97,-.22],brushed);
  box(root,[.36,.045,.24],[.34,.765,.20],leather);

  // Three-spoke steering wheel, clearly visible from the driver's seat.
  const wheelPivot=new THREE.Group();
  wheelPivot.position.set(-.43,1.015,-.30);
  root.add(wheelPivot);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.255,.034,14,64),black);
  wheelPivot.add(wheel);
  const innerRing=new THREE.Mesh(new THREE.TorusGeometry(.218,.006,8,48),brushed);
  wheelPivot.add(innerRing);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.078,.078,.045,32),trim);
  hub.rotation.x=Math.PI/2; wheelPivot.add(hub);
  box(wheelPivot,[.035,.34,.045],[0,0,-.012],brushed);
  const spokeL=box(wheelPivot,[.20,.035,.045],[-.105,-.045,-.012],brushed);
  spokeL.rotation.z=-.48;
  const spokeR=box(wheelPivot,[.20,.035,.045],[.105,-.045,-.012],brushed);
  spokeR.rotation.z=.48;
  const emblem=new THREE.Mesh(new THREE.CircleGeometry(.035,32),amber);
  emblem.position.set(0,0,.028); wheelPivot.add(emblem);

  // Door panels, armrests and side mirrors.
  box(root,[.16,.48,1.12],[-1.04,.83,.02],leather);
  box(root,[.16,.48,1.12],[1.04,.83,.02],leather);
  box(root,[.20,.075,.45],[-1.0,.73,.05],softLeather);
  box(root,[.20,.075,.45],[1.0,.73,.05],softLeather);
  box(root,[.22,.09,.30],[-1.12,1.20,-.32],black);
  box(root,[.22,.09,.30],[1.12,1.20,-.32],black);

  const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.05,1300);
  camera.position.set(-.12,1.48,.15);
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
