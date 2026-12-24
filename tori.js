import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// 식빵 캐릭터 "토리". 3D 모델 파일 없이 도형만 쌓아서 만든다. 키는 약 1, 발바닥이 y=0.
export function makeTori() {
  const mat = (color, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });
  const add = (parent, geo, m, x, y, z) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  // 식빵 모양: 아래는 네모, 위는 둥근 봉우리 두 개
  const slice = (s, depth, bevel) => {
    const p = new THREE.Shape();
    p.moveTo(-0.3 * s, -0.3 * s);
    p.lineTo(0.3 * s, -0.3 * s);
    p.lineTo(0.3 * s, 0.1 * s);
    p.bezierCurveTo(0.46 * s, 0.16 * s, 0.42 * s, 0.42 * s, 0.17 * s, 0.4 * s);
    p.bezierCurveTo(0.08 * s, 0.44 * s, -0.08 * s, 0.44 * s, -0.17 * s, 0.4 * s);
    p.bezierCurveTo(-0.42 * s, 0.42 * s, -0.46 * s, 0.16 * s, -0.3 * s, 0.1 * s);
    p.closePath();
    const g = new THREE.ExtrudeGeometry(p, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 24,
    });
    g.translate(0, 0, -depth / 2);
    return g;
  };

  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.52;
  root.add(body);

  add(body, slice(1, 0.16, 0.05), mat("#B5652B"), 0, 0, 0);
  add(body, slice(0.88, 0.2, 0.03), mat("#FFE2AE"), 0, 0, 0.02);

  const dark = mat("#3B2314", 0.25);
  const eyes = [-0.12, 0.12].map((x) => {
    const eye = new THREE.Group();
    eye.position.set(x, 0.06, 0.155);
    add(eye, new THREE.SphereGeometry(0.043, 24, 24), dark, 0, 0, 0).scale.z = 0.5;
    add(eye, new THREE.SphereGeometry(0.013, 12, 12), mat("#FFFFFF", 0.2), 0.014, 0.016, 0.02);
    body.add(eye);
    return eye;
  });
  for (const x of [-0.21, 0.21])
    add(body, new THREE.SphereGeometry(0.045, 20, 20), mat("#FF9C86"), x, -0.03, 0.14).scale.set(1, 0.65, 0.25);
  const mouth = add(body, new THREE.TorusGeometry(0.045, 0.011, 10, 24, Math.PI), dark, 0, -0.01, 0.155);
  mouth.rotation.z = Math.PI;

  const limb = mat("#B5652B");
  const arms = [-1, 1].map((s) => {
    const arm = new THREE.Group();
    arm.position.set(0.35 * s, -0.04, 0);
    arm.rotation.z = 0.6 * s;
    add(arm, new THREE.CapsuleGeometry(0.035, 0.13, 6, 14), limb, 0, -0.08, 0);
    body.add(arm);
    return arm;
  });
  for (const x of [-0.13, 0.13]) {
    add(root, new THREE.CapsuleGeometry(0.04, 0.1, 6, 14), limb, x, 0.12, 0);
    add(root, new THREE.SphereGeometry(0.062, 20, 20), mat("#E5483B"), x, 0.045, 0.025).scale.set(1, 0.7, 1.35);
  }

  const butter = new THREE.Group();
  butter.position.set(0, 0.485, 0.01);
  add(butter, new RoundedBoxGeometry(0.2, 0.07, 0.16, 5, 0.022), mat("#FFD23F", 0.35), 0, 0, 0);
  body.add(butter);

  // 만화 장갑 손: 손바닥 하나에 손가락 다섯 개. 편 모양과 접은 모양을 켜고 끈다.
  const glove = mat("#FFFDF6", 0.6);
  const hand = new THREE.Group();
  hand.scale.setScalar(1.5);
  hand.position.set(0, -0.3, 0.06);
  add(hand, new RoundedBoxGeometry(0.2, 0.19, 0.1, 5, 0.045), glove, 0, 0, 0);
  add(hand, new THREE.TorusGeometry(0.062, 0.022, 10, 24), mat("#E5483B"), 0, -0.105, 0).rotation.x = Math.PI / 2;
  const fingers = [-0.074, -0.025, 0.025, 0.074].map((x, i) => {
    const open = add(hand, new THREE.CapsuleGeometry(0.026, 0.14, 6, 14), glove, x * 1.15, 0.165, 0);
    open.rotation.z = -x * 2.6;
    const folded = add(hand, new THREE.CapsuleGeometry(0.027, 0.05, 6, 14), glove, x, 0.035, 0.05);
    return { open, folded };
  });
  const thumbOpen = add(hand, new THREE.CapsuleGeometry(0.028, 0.09, 6, 14), glove, -0.14, 0.03, 0.01);
  thumbOpen.rotation.z = 0.9;
  const thumbFolded = add(hand, new THREE.CapsuleGeometry(0.027, 0.08, 6, 14), glove, -0.03, -0.035, 0.07);
  thumbFolded.rotation.z = 1.35;
  arms[1].add(hand);

  // 펴는 손가락: 엄지, 검지, 중지, 약지, 새끼
  const SHAPES = { rock: [0, 0, 0, 0, 0], scissors: [0, 1, 1, 0, 0], scissorsKo: [1, 1, 0, 0, 0], paper: [1, 1, 1, 1, 1] };
  const setHand = (kind) => {
    const [thumb, ...rest] = SHAPES[kind];
    thumbOpen.visible = !!thumb;
    thumbFolded.visible = !thumb;
    fingers.forEach((f, i) => { f.open.visible = !!rest[i]; f.folded.visible = !rest[i]; });
  };
  setHand("paper");

  let mood = "hello", since = 0;
  return {
    root,
    setHand,
    // hello 인사, ready 준비, shake 가위바위보 흔들기, show 내밀기, win 토리 승, lose 토리 패
    setMood(m, t) { if (m !== mood) { mood = m; since = t; } },
    update(t) {
      const dt = t - since;
      const hop = mood === "win" ? Math.abs(Math.sin(dt * 6)) * Math.max(0, 1 - dt / 1.6) : 0;
      const sad = mood === "lose" ? Math.min(1, dt * 4) : 0;
      root.position.y = hop * 0.22;
      body.scale.y = 1 + Math.sin(t * 3) * 0.015 + hop * 0.05 - sad * 0.07;
      body.rotation.z = sad ? -0.1 : hop ? 0 : Math.sin(t * 1.6) * 0.03;
      body.rotation.x = sad * 0.22;
      mouth.rotation.z = sad ? 0 : Math.PI; // 지면 입꼬리가 내려간다
      mouth.position.y = sad ? -0.05 : -0.01;
      butter.position.y = 0.485 + hop * 0.2;
      butter.position.x = sad * 0.11;
      butter.rotation.z = -sad * 0.35;
      arms[0].rotation.z = -0.6 - hop * 1.9;
      let up = 2.0;
      if (mood === "hello") up = 2.1 + Math.sin(t * 6) * 0.22;
      if (mood === "shake") up = 1.75 + Math.sin(t * 9) * 0.3;
      if (sad) up = 1.75;
      arms[1].rotation.z = up;
      hand.rotation.z = -up + (mood === "hello" ? -0.1 + Math.sin(t * 6) * 0.2 : -0.08); // 손끝은 늘 위로
      const blink = t % 3.4 < 0.12 || sad ? 0.25 : 1;
      eyes.forEach((e) => (e.scale.y = blink));
    },
  };
}

export function addLights(scene) {
  scene.add(new THREE.HemisphereLight("#ffffff", "#ffe9cf", 2.1));
  const sun = new THREE.DirectionalLight("#fff3dc", 2.2);
  sun.position.set(0.8, 0.5, 2.6); // 카메라 쪽에서 비춰야 얼굴이 어둡지 않다
  scene.add(sun);
}
