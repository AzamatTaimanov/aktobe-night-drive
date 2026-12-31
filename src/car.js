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

  // Curved A-pillars and windshield header replace the box-like cabin outline.
  const cabinFrameMaterial = new THREE.MeshStandardMaterial({
    color: 0x171a1e, roughness: 0.72, metalness: 0.18
  });
  function curvedFrame(points, radius) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const frame = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, radius, 10, false),
      cabinFrameMaterial
    );
    frame.castShadow = true;
    root.add(frame);
  }
  curvedFrame([[-1.08,1.02,-1.08],[-1.06,1.42,-1.02],[-.88,1.76,-.91],[0,1.82,-.86]], .045);
  curvedFrame([[1.08,1.02,-1.08],[1.06,1.42,-1.02],[.88,1.76,-.91],[0,1.82,-.86]], .045);

  // Sculpted, low dashboard: a tapered profile instead of a rectangular box.
  const dashShape = new THREE.Shape();
  dashShape.moveTo(-1.02,0.78);
  dashShape.quadraticCurveTo(-0.72,0.90,-0.35,0.91);
  dashShape.lineTo(0.28,0.88);
  dashShape.quadraticCurveTo(0.72,0.87,1.02,0.77);
  dashShape.lineTo(0.98,0.68);
  dashShape.quadraticCurveTo(0.45,0.73,0,0.72);
  dashShape.quadraticCurveTo(-0.55,0.73,-0.98,0.68);
  dashShape.closePath();
  const dashGeometry = new THREE.ExtrudeGeometry(dashShape,{
    depth:0.48, bevelEnabled:true, bevelSegments:3,
    steps:1, bevelSize:0.035, bevelThickness:0.025, curveSegments:12
  });
  const dashboard = new THREE.Mesh(dashGeometry,leather);
  dashboard.position.z = -1.10;
  dashboard.castShadow = true;
  dashboard.receiveShadow = true;
  root.add(dashboard);
  // Soft upper pad and thin metallic accent following the dashboard width.
  const dashAccent = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-.94,.82,-1.115),
        new THREE.Vector3(0,.94,-1.115),
        new THREE.Vector3(.94,.81,-1.115)
      ),32,.009,8,false
    ),brushed
  );
  root.add(dashAccent);
  // Lower centre console tapers towards the gear selector.
  const consoleShape = new THREE.Shape();
  consoleShape.moveTo(.08,.78);
  consoleShape.lineTo(.62,.78);
  consoleShape.lineTo(.49,.57);
  consoleShape.lineTo(.22,.57);
  consoleShape.closePath();
  const consoleMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(consoleShape,{depth:.70,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,steps:1}),
    softLeather
  );
  consoleMesh.position.set(0,0,-.68);
  root.add(consoleMesh);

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
  wheelPivot.position.set(-.48,1.10,-.02);
  root.add(wheelPivot);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.205,.023,14,64),black);
  wheelPivot.add(wheel);
  const innerRing=new THREE.Mesh(new THREE.TorusGeometry(.176,.004,8,48),brushed);
  wheelPivot.add(innerRing);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.058,.058,.035,32),trim);
  hub.rotation.x=Math.PI/2; wheelPivot.add(hub);
  box(wheelPivot,[.022,.26,.035],[0,0,-.012],brushed);
  const spokeL=box(wheelPivot,[.17,.03,.04],[-.09,-.04,-.012],brushed);
  spokeL.rotation.z=-.48;
  const spokeR=box(wheelPivot,[.17,.03,.04],[.09,-.04,-.012],brushed);
  spokeR.rotation.z=.48;
  const emblem=new THREE.Mesh(new THREE.CircleGeometry(.029,32),amber);
  emblem.position.set(0,0,.03); wheelPivot.add(emblem);

  // Driver's hands and sleeves: visible first-person silhouette around the wheel.
  const skin = new THREE.MeshStandardMaterial({
    color: 0xb8794e, roughness: 0.82, metalness: 0
  });
  const sleeve = new THREE.MeshStandardMaterial({
    color: 0x17191d, roughness: 0.94
  });
  function tube(parent, points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(p => new THREE.Vector3(...p))
    );
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, radius, 8, false), material
    );
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    wheelPivot.add(arm);
    tube(arm, [
      [side*.49,-.43,.28],
      [side*.39,-.31,.20],
      [side*.27,-.17,.12],
      [side*.16,.055,.045]
    ], .075, sleeve);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(.075,18,14),skin);
    palm.position.set(side*.145,.105,.035);
    palm.scale.set(.82,1.12,.72);
    arm.add(palm);
    // Four curved fingers wrap around the steering-wheel rim.
    for(let finger=0;finger<4;finger++){
      const x=side*(.105+finger*.027);
      const y=.16-finger*.018;
      tube(arm,[
        [x,y,.025],
        [x+side*.012,y+.035,.012],
        [x+side*.018,y+.055,-.012]
      ],.014,skin);
    }
    tube(arm,[
      [side*.095,.095,.055],
      [side*.055,.055,.015],
      [side*.075,.005,-.005]
    ],.019,skin);
  }

  // Rear-view mirror, mounted high on the windscreen header.
  const mirrorHousing = new THREE.Mesh(
    new THREE.BoxGeometry(.48,.115,.055), black
  );
  mirrorHousing.position.set(-.05,1.69,-.39);
  mirrorHousing.rotation.x=-.10;
  root.add(mirrorHousing);
  const mirrorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(.435,.078,.008),
    new THREE.MeshStandardMaterial({
      color:0x4d555d, metalness:.62, roughness:.22,
      emissive:0x101820
    })
  );
  mirrorGlass.position.set(-.05,1.69,-.355);
  mirrorGlass.rotation.x=-.10;
  root.add(mirrorGlass);

  // Driver-side exterior mirror, kept at the far left edge of the view.
  const sideMirror = new THREE.Mesh(
    new THREE.BoxGeometry(.22,.13,.10), black
  );
  sideMirror.position.set(-1.12,1.17,-.02);
  sideMirror.rotation.y=-.18;
  root.add(sideMirror);
  const sideMirrorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(.19,.095,.008),
    new THREE.MeshStandardMaterial({
      color:0x59636b, metalness:.55, roughness:.24
    })
  );
  sideMirrorGlass.position.set(-1.12,1.17,.035);
  sideMirrorGlass.rotation.y=-.18;
  root.add(sideMirrorGlass);

  // Door panels, armrests and mirrors.
  box(root,[.16,.48,1.12],[-1.04,.85,.02],leather);
  box(root,[.16,.48,1.12],[1.04,.85,.02],leather);
  box(root,[.20,.075,.45],[-1.0,.75,.05],softLeather);
  box(root,[.20,.075,.45],[1.0,.75,.05],softLeather);
  box(root,[.22,.09,.30],[-1.12,1.20,-.32],black);
  box(root,[.22,.09,.30],[1.12,1.20,-.32],black);

  const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.05,1300);
  camera.position.set(-.48,1.48,.52);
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
