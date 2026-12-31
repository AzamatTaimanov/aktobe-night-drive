import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { createVehiclePhysics } from "./vehicle-physics.js";

// Mercedes-AMG-inspired first-person cockpit. Public API intentionally unchanged.
export function createCar(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const mat = {
    leather: new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.88, metalness: 0.02 }),
    soft: new THREE.MeshStandardMaterial({ color: 0x25272b, roughness: 0.94 }),
    black: new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.48, metalness: 0.12 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x101923, roughness: 0.16, metalness: 0.38, emissive: 0x07111a }),
    carbon: new THREE.MeshStandardMaterial({ color: 0x171b20, roughness: 0.36, metalness: 0.42 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9ba4ad, roughness: 0.28, metalness: 0.86 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x343b43, roughness: 0.32, metalness: 0.8 }),
    redGlow: new THREE.MeshBasicMaterial({ color: 0xff263e }),
    redEmissive: new THREE.MeshStandardMaterial({ color: 0x6d101b, emissive: 0xff142f, emissiveIntensity: 1.25, roughness: 0.38 }),
    glove: new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.78 }),
    screen: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
  };

  const addMesh = (parent, geometry, material, position = [0,0,0], rotation = [0,0,0]) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(...position);
    m.rotation.set(...rotation);
    m.castShadow = false;
    m.receiveShadow = false;
    parent.add(m);
    return m;
  };
  const box = (parent, size, pos, material, rotation = [0,0,0]) =>
    addMesh(parent, new THREE.BoxGeometry(...size), material, pos, rotation);
  const tube = (parent, points, radius, material, tubularSegments = 28) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return addMesh(parent, new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false), material);
  };
  const flatRing = (parent, radius, thickness, pos, material) =>
    addMesh(parent, new THREE.RingGeometry(radius-thickness, radius, 64), material, pos);

  // Cabin structure and soft-touch roof header.
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.82 });
  tube(root, [[-1.05,0.78,-1.15],[-1.04,1.18,-1.12],[-.91,1.58,-1.02],[-.70,1.82,-.91]], .055, pillarMat);
  tube(root, [[1.05,0.78,-1.15],[1.04,1.18,-1.12],[.91,1.58,-1.02],[.70,1.82,-.91]], .055, pillarMat);
  tube(root, [[-.72,1.82,-.91],[0,1.85,-.91],[.72,1.82,-.91]], .075, mat.soft);
  // Subtle roof liner and sun-visor forms.
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(1.55,.9), mat.leather);
  roof.rotation.x = Math.PI/2; roof.position.set(0,1.83,-.28); root.add(roof);
  box(root,[.32,.035,.18],[-.48,1.77,-.62],mat.soft);
  box(root,[.32,.035,.18],[.48,1.77,-.62],mat.soft);

  // Sculpted dashboard shell: a smooth extruded cross-section, not a stack of cubes.
  const dashShape = new THREE.Shape();
  dashShape.moveTo(-1.02,.82);
  dashShape.quadraticCurveTo(-.92,1.04,-.58,1.045);
  dashShape.quadraticCurveTo(-.18,1.015,.18,1.02);
  dashShape.quadraticCurveTo(.72,1.055,1.02,.84);
  dashShape.quadraticCurveTo(.80,.73,.35,.755);
  dashShape.quadraticCurveTo(-.35,.735,-.78,.755);
  dashShape.quadraticCurveTo(-.96,.76,-1.02,.82);
  const dashGeo = new THREE.ExtrudeGeometry(dashShape,{
    depth:.48, bevelEnabled:true, bevelSegments:5, steps:1,
    bevelSize:.045, bevelThickness:.035, curveSegments:24
  });
  const dash = addMesh(root,dashGeo,mat.leather,[0,0,-1.18]);
  dash.scale.z = 1;
  // Upper leather brow and lower sculpted fascia.
  tube(root,[[-.98,1.045,-.66],[-.55,1.09,-.66],[0,1.075,-.66],[.58,1.09,-.66],[.98,1.035,-.66]],.025,mat.soft);
  tube(root,[[-.92,.79,-.91],[-.45,.77,-.91],[0,.78,-.91],[.52,.78,-.91],[.94,.81,-.91]],.012,mat.darkMetal);

  // Carbon-fibre centre fascia and rising centre tunnel.
  const fasciaShape = new THREE.Shape();
  fasciaShape.moveTo(.02,.94); fasciaShape.quadraticCurveTo(.48,.98,.82,.90);
  fasciaShape.lineTo(.73,.77); fasciaShape.quadraticCurveTo(.40,.80,.12,.78); fasciaShape.closePath();
  const fascia = addMesh(root,new THREE.ExtrudeGeometry(fasciaShape,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,steps:1}),mat.carbon,[0,0,-.69]);
  fascia.rotation.x = -.08;
  const tunnelShape = new THREE.Shape();
  tunnelShape.moveTo(.10,.77); tunnelShape.lineTo(.70,.77); tunnelShape.quadraticCurveTo(.58,.58,.48,.48);
  tunnelShape.lineTo(.27,.48); tunnelShape.quadraticCurveTo(.18,.60,.10,.77);
  const tunnel = addMesh(root,new THREE.ExtrudeGeometry(tunnelShape,{depth:.82,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,steps:1}),mat.soft,[0,0,-.35]);
  tunnel.rotation.x = -.05;
  // Carbon weave micro-pattern via a tiny procedural canvas texture.
  const carbonCanvas = document.createElement("canvas");
  carbonCanvas.width = carbonCanvas.height = 128;
  const cx = carbonCanvas.getContext("2d");
  cx.fillStyle="#171b20"; cx.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=8) for(let x=0;x<128;x+=8) {
    cx.fillStyle=((x+y)/8)%2 ? "#252b32" : "#101419";
    cx.fillRect(x,y,7,3); cx.fillStyle="#303943"; cx.fillRect(x,y+3,7,2);
  }
  const carbonTex = new THREE.CanvasTexture(carbonCanvas);
  carbonTex.wrapS=carbonTex.wrapT=THREE.RepeatWrapping; carbonTex.repeat.set(2,1);
  const carbonSurface = new THREE.MeshStandardMaterial({map:carbonTex,color:0xffffff,roughness:.4,metalness:.32});
  box(root,[.70,.19,.018],[.46,.875,-.645],carbonSurface,[0,0,-.08]);

  // Widescreen Cockpit: one continuous black glass lens, two live CanvasTexture zones.
  const displayFrame = new THREE.Shape();
  displayFrame.moveTo(-.88,1.30); displayFrame.quadraticCurveTo(-.88,1.34,-.83,1.34);
  displayFrame.lineTo(.83,1.34); displayFrame.quadraticCurveTo(.88,1.34,.88,1.30);
  displayFrame.lineTo(.88,1.095); displayFrame.quadraticCurveTo(.88,1.06,.83,1.06);
  displayFrame.lineTo(-.83,1.06); displayFrame.quadraticCurveTo(-.88,1.06,-.88,1.095);
  displayFrame.closePath();
  addMesh(root,new THREE.ExtrudeGeometry(displayFrame,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.012,steps:1}),mat.black,[0,0,-.91]);
  const screenCanvas=document.createElement("canvas");
  screenCanvas.width=1536; screenCanvas.height=256;
  const sctx=screenCanvas.getContext("2d");
  const screenTexture=new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace=THREE.SRGBColorSpace;
  screenTexture.minFilter=THREE.LinearFilter;
  const screenMat=new THREE.MeshBasicMaterial({map:screenTexture,toneMapped:false});
  const screenPlane=addMesh(root,new THREE.PlaneGeometry(1.66,.235),screenMat,[0,1.20,-.842]);
  function drawCockpit(speedKmh,rpm,gear,mode) {
    const c=sctx, w=screenCanvas.width, h=screenCanvas.height;
    c.clearRect(0,0,w,h);
    const bg=c.createLinearGradient(0,0,0,h); bg.addColorStop(0,"#08121d"); bg.addColorStop(1,"#03080e");
    c.fillStyle=bg; c.fillRect(0,0,w,h);
    c.fillStyle="#07111b"; c.fillRect(0,0,770,h);
    c.strokeStyle="#1a3444"; c.lineWidth=2; c.beginPath(); c.moveTo(780,18); c.lineTo(780,238); c.stroke();
    const drawGauge=(x,label,value,max,color,suffix)=>{
      const y=130,r=82;
      c.lineWidth=12; c.strokeStyle="#23303b"; c.beginPath(); c.arc(x,y,r,Math.PI*.78,Math.PI*2.22); c.stroke();
      c.strokeStyle=color; c.lineWidth=5; c.beginPath(); c.arc(x,y,r,Math.PI*.78,Math.PI*.78+(Math.PI*1.44)*Math.min(value/max,1)); c.stroke();
      for(let i=0;i<=10;i++){const a=Math.PI*.78+i/10*Math.PI*1.44;c.strokeStyle="#91a9b9";c.lineWidth=2;c.beginPath();c.moveTo(x+Math.cos(a)*69,y+Math.sin(a)*69);c.lineTo(x+Math.cos(a)*76,y+Math.sin(a)*76);c.stroke();}
      c.fillStyle="#9bb0bf";c.font="17px Arial";c.textAlign="center";c.fillText(label,x,34);
      c.fillStyle="#f2f7fb";c.font="bold 45px Arial";c.fillText(String(Math.round(value)),x,y+17);
      c.fillStyle="#8fa5b5";c.font="15px Arial";c.fillText(suffix,x,y+42);
    };
    drawGauge(155,"AMG SPEED",speedKmh,320,"#42d9ed","km/h");
    drawGauge(610,"RPM x1000",rpm/1000,8,"#f04458","r/min");
    c.textAlign="center"; c.fillStyle="#eaf5fb"; c.font="bold 31px Arial"; c.fillText(gear,382,121);
    c.fillStyle="#91a7b6"; c.font="13px Arial"; c.fillText("TRANSMISSION",382,145);
    c.fillStyle="#ff4358"; c.font="bold 14px Arial"; c.fillText(mode,382,177);
    c.fillStyle="#42d9ed"; c.font="12px Arial"; c.fillText("AMG",382,69);
    // Right MBUX-style media/navigation zone.
    c.textAlign="left"; c.fillStyle="#dceaf2"; c.font="bold 21px Arial"; c.fillText("AKTOBE NIGHT DRIVE",820,58);
    c.fillStyle="#8da4b4"; c.font="14px Arial"; c.fillText("NIGHT ROUTE  •  AKTOBE, KZ",820,83);
    c.strokeStyle="#244657"; c.lineWidth=2; c.strokeRect(820,105,300,105);
    c.strokeStyle="#38c5df"; c.lineWidth=3; c.beginPath(); c.moveTo(840,187); c.lineTo(890,166); c.lineTo(935,176); c.lineTo(985,132); c.lineTo(1050,150); c.lineTo(1095,119); c.stroke();
    c.fillStyle="#42d9ed"; c.beginPath(); c.arc(985,132,6,0,Math.PI*2); c.fill();
    c.fillStyle="#e9f1f5"; c.font="bold 17px Arial"; c.fillText("NIGHT DRIVE",1160,132);
    c.fillStyle="#93a9b7"; c.font="14px Arial"; c.fillText("MEDIA  •  CONNECTED",1160,158);
    c.fillStyle="#ff4055"; c.fillRect(1160,178,190,3);
    screenTexture.needsUpdate=true;
  }
  drawCockpit(0,850,"P","COMFORT");

  // Turbine vents: metallic rings, inner barrels and swept vanes.
  function turbine(parent,x,y,z,r=.073) {
    flatRing(parent,r,.009,[x,y,z],mat.metal);
    flatRing(parent,r-.014,.004,[x,y,z+.002],mat.darkMetal);
    addMesh(parent,new THREE.CircleGeometry(r-.018,40),mat.black,[x,y,z-.001]);
    const vaneMat=mat.darkMetal;
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9;
      const blade=box(parent,[r*.72,.008,.009],[x+Math.cos(a)*r*.38,y+Math.sin(a)*r*.38,z+.006],vaneMat,[0,0,a+.35]);
    }
    flatRing(parent,.018,.006,[x,y,z+.012],mat.metal);
    addMesh(parent,new THREE.CircleGeometry(.012,24),mat.black,[x,y,z+.014]);
    flatRing(parent,r+.012,.003,[x,y,z+.003],mat.redGlow);
  }
  turbine(root,-.91,.925,-.635,.072);
  turbine(root,.20,.985,-.625,.066);
  turbine(root,.43,.985,-.625,.066);
  turbine(root,.66,.985,-.625,.066);

  // AMG red ambient strips, deliberately emissive instead of shadow-heavy point lights.
  tube(root,[[-.98,1.065,-.655],[-.52,1.085,-.655],[0,1.075,-.655],[.55,1.085,-.655],[.98,1.055,-.655]],.006,mat.redEmissive,36);
  tube(root,[[.12,.80,-.60],[.22,.73,-.25],[.35,.67,.08]],.005,mat.redEmissive,24);
  tube(root,[[-1.03,.91,.12],[-1.03,.91,-.25],[-.98,.93,-.60]],.005,mat.redEmissive,20);

  // Driver door card with layered leather, armrest and brushed trim.
  const doorShape=new THREE.Shape();
  doorShape.moveTo(-1.12,.54); doorShape.quadraticCurveTo(-1.18,.88,-1.10,1.28);
  doorShape.lineTo(-.96,1.30); doorShape.lineTo(-.94,.58); doorShape.closePath();
  addMesh(root,new THREE.ExtrudeGeometry(doorShape,{depth:.13,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,steps:1}),mat.leather,[0,0,.10]);
  tube(root,[[-1.12,.78,.23],[-1.07,.81,-.03],[-1.02,.83,-.28]],.035,mat.soft);
  tube(root,[[-1.10,.99,.22],[-1.05,1.02,-.02],[-1.00,1.04,-.28]],.009,mat.metal);
  tube(root,[[-1.08,.96,.24],[-1.08,.96,-.15]],.004,mat.redEmissive,16);
  box(root,[.12,.035,.22],[-1.04,.91,-.12],mat.darkMetal,[0,0,-.08]);

  // AMG Performance steering wheel: thick rim, flat-bottom hint, metal double spokes.
  const wheelPivot=new THREE.Group();
  wheelPivot.position.set(-.48,1.105,-.015);
  root.add(wheelPivot);
  const wheelMat=new THREE.MeshStandardMaterial({color:0x080a0d,roughness:.42,metalness:.06});
  addMesh(wheelPivot,new THREE.TorusGeometry(.205,.025,16,80),wheelMat);
  // Flattened lower rim insert.
  box(wheelPivot,[.19,.045,.048],[0,-.187,0],wheelMat,[0,0,0]);
  addMesh(wheelPivot,new THREE.TorusGeometry(.174,.004,8,64),mat.metal);
  // Twin lower spokes and upper side spokes.
  box(wheelPivot,[.045,.19,.035],[0,-.055,-.012],mat.metal,[0,0,0]);
  box(wheelPivot,[.15,.035,.035],[-.085,-.045,-.012],mat.metal,[0,0,-.35]);
  box(wheelPivot,[.15,.035,.035],[.085,-.045,-.012],mat.metal,[0,0,.35]);
  box(wheelPivot,[.12,.028,.03],[-.105,.035,-.012],mat.darkMetal,[0,0,.28]);
  box(wheelPivot,[.12,.028,.03],[.105,.035,-.012],mat.darkMetal,[0,0,-.28]);
  const hub=addMesh(wheelPivot,new THREE.CylinderGeometry(.061,.061,.035,40),mat.black,[0,0,.018],[Math.PI/2,0,0]);
  flatRing(wheelPivot,.057,.004,[0,0,.039],mat.metal);
  addMesh(wheelPivot,new THREE.CircleGeometry(.035,32),mat.black,[0,0,.04]);
  // Three-point star emblem, simplified but recognizable.
  const starShape=new THREE.Shape();
  starShape.moveTo(0,.026); starShape.lineTo(-.008,-.005); starShape.lineTo(-.027,-.020);
  starShape.lineTo(-.021,-.026); starShape.lineTo(0,-.012); starShape.lineTo(.021,-.026);
  starShape.lineTo(.027,-.020); starShape.lineTo(.008,-.005); starShape.closePath();
  addMesh(wheelPivot,new THREE.ShapeGeometry(starShape),mat.metal,[0,0,.043]);
  // Red 12 o'clock marker.
  box(wheelPivot,[.028,.012,.012],[0,.224,.006],mat.redGlow);
  // AMG drive-unit selector pucks beneath the wheel.
  for(const x of [-.105,.105]){
    addMesh(wheelPivot,new THREE.CylinderGeometry(.034,.034,.018,32),mat.darkMetal,[x,-.105,.018],[Math.PI/2,0,0]);
    flatRing(wheelPivot,.029,.003,[x,-.105,.03],mat.redGlow);
  }
  // Compact spoke button pads.
  for(const x of [-.105,.105]){
    box(wheelPivot,[.055,.045,.012],[x,-.035,.018],mat.black);
    for(let i=0;i<3;i++) box(wheelPivot,[.008,.008,.006],[x-.014+i*.014,-.035,.027],mat.metal);
  }

  // Gloved hands at 9 and 3 o'clock; sleeves and hands rotate with the wheel.
  const arms=[];
  for(const side of [-1,1]){
    const arm=new THREE.Group(); wheelPivot.add(arm); arms.push(arm);
    tube(arm,[[side*.48,-.40,.20],[side*.39,-.29,.15],[side*.30,-.16,.10],[side*.205,-.025,.035]],.052,mat.leather,22);
    const palm=addMesh(arm,new THREE.SphereGeometry(.047,18,14),mat.glove,[side*.194,.012,.045]);
    palm.scale.set(.82,1.18,.72);
    for(let f=0;f<4;f++){
      const fx=side*(.19+f*.009);
      tube(arm,[[fx,.028,.045],[fx+side*.012,.060,.025],[fx+side*.012,.078,-.005]],.009,mat.glove,10);
    }
    tube(arm,[[side*.16,.005,.06],[side*.13,-.025,.045],[side*.15,-.055,.018]],.012,mat.glove,10);
  }

  // Rear-view mirrors with subdued stylized reflections for mobile performance.
  box(root,[.42,.075,.075],[-.05,1.69,-.43],mat.black,[.08,0,0]);
  box(root,[.38,.047,.009],[-.05,1.69,-.386],mat.glass,[.08,0,0]);
  tube(root,[[-.05,1.73,-.46],[-.05,1.78,-.57]],.012,mat.darkMetal,12);
  box(root,[.20,.105,.12],[-1.12,1.18,-.02],mat.black,[0,-.18,0]);
  box(root,[.17,.078,.008],[-1.12,1.18,.045],mat.glass,[0,-.18,0]);
  // Mirror highlight streaks.
  tube(root,[[-1.19,1.20,.051],[-1.08,1.20,.051]],.003,mat.redGlow,8);

  // Passenger-side dashboard edge and lower knee bolster.
  tube(root,[[.80,.78,-.69],[.95,.80,-.82],[1.02,.85,-.98]],.035,mat.soft,18);
  tube(root,[[-.88,.77,-.69],[-.98,.79,-.82],[-1.02,.84,-.98]],.035,mat.soft,18);

  const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.05,1300);
  camera.position.set(-.48,1.43,.58);\n  camera.rotation.x=-.12;
  root.add(camera);

  // Headlights retain the existing root-child SpotLight contract used by main.js.
  const headlightL=new THREE.SpotLight(0xffe5c2,150,115,Math.PI/7,.45,1.3);
  const headlightR=new THREE.SpotLight(0xffe5c2,150,115,Math.PI/7,.45,1.3);
  headlightL.position.set(-.65,.72,-1.05); headlightR.position.set(.65,.72,-1.05);
  headlightL.target.position.set(-.65,.1,-48); headlightR.target.position.set(.65,.1,-48);
  root.add(headlightL,headlightL.target,headlightR,headlightR.target);

  const physics=createVehiclePhysics();
  let previousSpeed=0, displayClock=0, rpm=850, gear="P";
  let cameraBob=0, cameraLean=0;
  drawCockpit(0,rpm,gear,"COMFORT");

  return {
    root,camera,wheelPivot,
    get speed(){return physics.state.speed;},
    get slipAngle(){return physics.state.slipAngle;},
    update(input,dt){
      const state=physics.update(input,dt);
      root.rotation.y=state.yaw;
      const forward=state.speed, sideways=state.lateralSpeed;
      root.position.x+=(-Math.sin(state.yaw)*forward+Math.cos(state.yaw)*sideways)*dt;
      root.position.z+=(-Math.cos(state.yaw)*forward-Math.sin(state.yaw)*sideways)*dt;

      wheelPivot.rotation.z=THREE.MathUtils.damp(wheelPivot.rotation.z,-state.steering,8,dt);
      const acceleration=(state.speed-previousSpeed)/Math.max(dt,.001);
      previousSpeed=state.speed;
      const speedKmh=Math.abs(state.speed)*3.6;
      gear=speedKmh<1?"P":speedKmh<35?"1":speedKmh<70?"2":speedKmh<115?"3":speedKmh<165?"4":"5";
      rpm=THREE.MathUtils.clamp(850+speedKmh*31+Math.max(0,acceleration)*95,850,7200);
      displayClock+=dt;
      if(displayClock>=1/30){
        drawCockpit(speedKmh,rpm,gear,input.handbrake?"SPORT+":"COMFORT");
        displayClock=0;
      }
      // Restrained first-person body response, no change to vehicle dynamics.
      cameraBob=THREE.MathUtils.damp(cameraBob,THREE.MathUtils.clamp(-acceleration*.0018,-.045,.045),4,dt);
      cameraLean=THREE.MathUtils.damp(cameraLean,THREE.MathUtils.clamp(-state.yawRate*.018,-.035,.035),5,dt);
      camera.position.y=1.43+cameraBob;
      camera.position.x=-.48+cameraLean;
      return state.speed;
    }
  };
}
