import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function createNightCity(scene) {
  const group=new THREE.Group(); scene.add(group);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(2600,2600),new THREE.MeshStandardMaterial({color:0x080d13,roughness:1}));
  ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; group.add(ground);
  const roadMat=new THREE.MeshStandardMaterial({color:0x171c22,roughness:.94});
  const sidewalkMat=new THREE.MeshStandardMaterial({color:0x252a30,roughness:1});
  const lineMat=new THREE.MeshBasicMaterial({color:0x8d8064});
  // A navigable street grid; real Aktobe street geometry will replace this prototype grid.
  for(let i=-7;i<=7;i++){
    const roadA=new THREE.Mesh(new THREE.PlaneGeometry(15,2400),roadMat);
    roadA.rotation.x=-Math.PI/2; roadA.position.set(i*150,-.08,0); group.add(roadA);
    const roadB=new THREE.Mesh(new THREE.PlaneGeometry(2400,15),roadMat);
    roadB.rotation.x=-Math.PI/2; roadB.position.set(0,-.075,i*150); group.add(roadB);
  }
  // Dashed road markings along the main forward street.
  for(let z=-1180;z<1180;z+=18){
    const dash=new THREE.Mesh(new THREE.PlaneGeometry(.13,7),lineMat);
    dash.rotation.x=-Math.PI/2; dash.position.set(0,-.045,z); group.add(dash);
  }
  const buildingMats=[0x171e28,0x20232b,0x18232a,0x28252a,0x1a2027].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
  const windowMat=new THREE.MeshBasicMaterial({color:0xffc978});
  const coolWindow=new THREE.MeshBasicMaterial({color:0x7899b8});
  for(let x=-6;x<=6;x++) for(let z=-6;z<=6;z++){
    if(Math.abs(x)<1 && Math.abs(z)<1) continue;
    const bx=x*150+(x<0?-1:1)*38, bz=z*150+(z<0?-1:1)*38;
    const w=32+(Math.abs(x*13+z*7)%25), d=32+(Math.abs(x*9-z*11)%24), h=18+(Math.abs(x*17+z*19)%70);
    const building=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.abs(x*3+z*5)%buildingMats.length]);
    building.position.set(bx,h/2-.1,bz); building.castShadow=true; group.add(building);
    // Sparse lit windows, intentionally restrained for the night mood.
    for(let floor=1;floor<h/5;floor+=2) for(let col=0;col<Math.max(1,w/5);col+=2){
      if((floor*7+col*3+x+z)%4!==0) continue;
      const win=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.5),(floor+col)%3===0?coolWindow:windowMat);
      win.position.set(bx-w/2+col*5+3,floor*5,bz-d/2-.03);
      group.add(win);
    }
  }
  const poleMat=new THREE.MeshStandardMaterial({color:0x343b43,metalness:.7,roughness:.4});
  for(let z=-1150;z<=1150;z+=75){
    for(const side of [-1,1]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,7,8),poleMat);
      pole.position.set(side*8,3.5,z); group.add(pole);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(.9,.08,.08),poleMat);
      arm.position.set(side*7.6,6.8,z); group.add(arm);
      const lamp=new THREE.PointLight(0xffd49a,34,32,2);
      lamp.position.set(side*7.2,6.65,z); group.add(lamp);
      const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,8,8),new THREE.MeshBasicMaterial({color:0xffe2b2}));
      bulb.position.copy(lamp.position); group.add(bulb);
    }
  }
  return group;
}