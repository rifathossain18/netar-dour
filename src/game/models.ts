import * as THREE from 'three';
import type {ChorTypeId, RunnerCharacterId, RunnerCustomizationState} from '../types/game';
import type {KhulnaMaterialLibrary} from './materials';

export interface RunnerRig {
  root: THREE.Group;
  body: THREE.Group;
  torso: THREE.Mesh;
  chestStripe: THREE.Mesh;
  vest: THREE.Mesh;
  pack: THREE.Mesh;
  headband: THREE.Mesh;
  sunglasses: THREE.Group;
  watch: THREE.Mesh;
  rangerHat: THREE.Group;
  gamchaScarf: THREE.Mesh;
  leftSleeve: THREE.Mesh;
  rightSleeve: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  lathiProp: THREE.Group;
  shieldRing: THREE.Mesh;
}

export interface PoliceChaserRig {
  root: THREE.Group;
  body: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  lathiMesh: THREE.Group;
}

export function createRunnerModel(mats: KhulnaMaterialLibrary): RunnerRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.92;
  root.add(body);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.34), mats.panjabiWhite);
  torso.position.y = 0.25;
  torso.castShadow = true;
  body.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.36), mats.jerseyRed);
  chestStripe.position.y = 0.3;
  chestStripe.visible = false;
  body.add(chestStripe);

  // Neta Black Waistcoat / Mujib Coat
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.56, 0.37), mats.vestBlack);
  vest.position.y = 0.3;
  vest.castShadow = true;
  body.add(vest);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.16), mats.brass);
  pack.position.set(0, 0.24, 0.23);
  pack.castShadow = true;
  pack.visible = false;
  body.add(pack);

  // Red-Green Scarf (Uttaroyo)
  const gamchaScarf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.058, 8, 16), mats.jerseyRed);
  gamchaScarf.rotation.x = Math.PI / 2.3;
  gamchaScarf.position.set(0, 0.57, 0.02);
  body.add(gamchaScarf);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), mats.skin);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mats.darkHair,
  );
  hair.position.y = 0.03;
  headGroup.add(hair);

  // Classic Neta Black Sunglasses (pointing toward -Z forward direction)
  const sunglasses = new THREE.Group();
  sunglasses.position.set(0, 0.02, -0.19);
  const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.04), mats.sunglassLens);
  leftLens.position.x = -0.075;
  const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.04), mats.sunglassLens);
  rightLens.position.x = 0.075;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.04), mats.vestBlack);
  sunglasses.add(leftLens, rightLens, bridge);
  headGroup.add(sunglasses);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.03, 8, 20), mats.jerseyRed);
  headband.rotation.x = Math.PI / 2;
  headband.position.y = 0.06;
  headband.visible = false;
  headGroup.add(headband);

  const rangerHat = new THREE.Group();
  rangerHat.position.y = 0.16;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 16), mats.bark);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 14), mats.bark);
  crown.position.y = 0.09;
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 16), mats.bioPlant);
  hatBand.rotation.x = Math.PI / 2;
  hatBand.position.y = 0.03;
  rangerHat.add(brim, crown, hatBand);
  rangerHat.visible = false;
  headGroup.add(rangerHat);

  body.add(headGroup);

  const makeArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.37, 0.5, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 4, 8), mats.panjabiWhite);
    upper.position.y = -0.16;
    upper.castShadow = true;
    pivot.add(upper);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 4, 8), mats.skin);
    forearm.position.set(0, -0.42, -0.06);
    forearm.rotation.x = -0.35;
    pivot.add(forearm);
    return {pivot, upper};
  };
  const left = makeArm(-1);
  const right = makeArm(1);
  const leftArm = left.pivot;
  const rightArm = right.pivot;

  // Gold watch on left wrist
  const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.055, 10), mats.coinGold);
  watch.position.set(0, -0.48, -0.08);
  leftArm.add(watch);

  // Wooden Bamboo Lathi held in right hand (visible when Lathi boost active)
  const lathiProp = new THREE.Group();
  lathiProp.position.set(0, -0.52, -0.14);
  lathiProp.rotation.x = -Math.PI / 2.4;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.35, 10), mats.lathiWood);
  stick.position.y = 0.45;
  stick.castShadow = true;
  const tipBrass = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.14, 10), mats.coinGold);
  tipBrass.position.y = 1.08;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.22, 10), mats.jerseyRed);
  grip.position.y = -0.12;
  lathiProp.add(stick, tipBrass, grip);
  lathiProp.visible = false;
  rightArm.add(lathiProp);

  body.add(leftArm, rightArm);

  const makeLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, -0.12, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 4, 8), mats.panjabiWhite);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    pivot.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.32, 4, 8), mats.skin);
    shin.position.y = -0.54;
    pivot.add(shin);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.34), mats.vestBlack);
    shoe.position.set(0, -0.74, -0.05);
    shoe.castShadow = true;
    pivot.add(shoe);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  body.add(leftLeg, rightLeg);

  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.055, 10, 28),
    mats.sundariAura,
  );
  shieldRing.rotation.x = Math.PI / 2;
  shieldRing.position.y = 1.0;
  shieldRing.visible = false;
  root.add(shieldRing);

  return {
    root,
    body,
    torso,
    chestStripe,
    vest,
    pack,
    headband,
    sunglasses,
    watch,
    rangerHat,
    gamchaScarf,
    leftSleeve: left.upper,
    rightSleeve: right.upper,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    lathiProp,
    shieldRing,
  };
}

export function applyRunnerCharacter(
  rig: RunnerRig,
  characterId: RunnerCharacterId,
  mats: KhulnaMaterialLibrary,
  customization?: RunnerCustomizationState,
) {
  rig.rangerHat.visible = false;
  rig.gamchaScarf.visible = false;
  rig.headband.visible = true;
  rig.pack.visible = true;
  rig.vest.visible = false;
  rig.sunglasses.visible = false;
  rig.watch.visible = false;
  rig.chestStripe.visible = true;

  if (characterId === 'rickshaw_puller') {
    rig.torso.material = mats.magnetCyan;
    rig.chestStripe.material = mats.hazardYellow;
    rig.leftSleeve.material = mats.skin;
    rig.rightSleeve.material = mats.skin;
    rig.headband.material = mats.jerseyRed;
    rig.gamchaScarf.visible = true;
    rig.pack.visible = false;
  } else if (characterId === 'sundarbans_ranger') {
    rig.torso.material = mats.foliage;
    rig.chestStripe.material = mats.brass;
    rig.leftSleeve.material = mats.foliage;
    rig.rightSleeve.material = mats.foliage;
    rig.pack.material = mats.bioPlant;
    rig.rangerHat.visible = true;
    rig.headband.visible = false;
  } else if (characterId === 'local_student') {
    rig.torso.material = mats.concrete;
    rig.chestStripe.material = mats.steel;
    rig.leftSleeve.material = mats.concrete;
    rig.rightSleeve.material = mats.concrete;
    rig.pack.material = mats.jerseyRed;
    rig.headband.material = mats.magnetCyan;
  } else {
    rig.torso.material = mats.panjabiWhite;
    rig.leftSleeve.material = mats.panjabiWhite;
    rig.rightSleeve.material = mats.panjabiWhite;
    rig.vest.material = mats.vestBlack;
    rig.vest.visible = true;
    rig.chestStripe.visible = false;
    rig.gamchaScarf.visible = true;
    rig.sunglasses.visible = true;
    rig.watch.visible = true;
    rig.headband.visible = false;
    rig.pack.visible = false;
  }

  if (customization) {
    if (customization.outfitId !== 'classic') {
      const torsoMat = mats.outfitTorsoMats[customization.outfitId];
      const vestMat = mats.outfitVestMats[customization.outfitId];
      rig.torso.material = torsoMat;
      rig.leftSleeve.material = characterId === 'rickshaw_puller' ? mats.skin : torsoMat;
      rig.rightSleeve.material = characterId === 'rickshaw_puller' ? mats.skin : torsoMat;
      rig.vest.material = vestMat;
      rig.chestStripe.material = vestMat;
    }

    const enabled = new Set(customization.enabledAccessories);
    rig.sunglasses.visible = enabled.has('sunglasses');
    rig.gamchaScarf.visible = enabled.has('gamcha_scarf');
    rig.watch.visible = enabled.has('golden_watch');
    rig.headband.visible = enabled.has('victory_headband');
    rig.rangerHat.visible = enabled.has('ranger_hat') || characterId === 'sundarbans_ranger';
    if (characterId === 'sundarbans_ranger' && !enabled.has('ranger_hat')) {
      rig.rangerHat.visible = false;
    }
  }
}

export function createPoliceChaserModel(mats: KhulnaMaterialLibrary): PoliceChaserRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.92;
  root.add(body);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.34), mats.policeKhaki);
  torso.position.y = 0.25;
  torso.castShadow = true;
  body.add(torso);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.12, 0.37), mats.policeNavy);
  belt.position.y = -0.02;
  body.add(belt);

  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mats.coinGold);
  badge.position.set(-0.15, 0.42, -0.18);
  body.add(badge);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), mats.skin);
  head.castShadow = true;
  headGroup.add(head);

  // Police Peaked Cap
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.2, 0.14, 14), mats.policeNavy);
  capCrown.position.y = 0.15;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.208, 0.208, 0.045, 14), mats.jerseyRed);
  capBand.position.y = 0.09;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.16), mats.vestBlack);
  visor.position.set(0, 0.08, -0.22);
  headGroup.add(capCrown, capBand, visor);
  body.add(headGroup);

  const makeArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.37, 0.5, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 4, 8), mats.policeKhaki);
    upper.position.y = -0.16;
    upper.castShadow = true;
    pivot.add(upper);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 4, 8), mats.skin);
    forearm.position.set(0, -0.42, -0.06);
    forearm.rotation.x = -0.42;
    pivot.add(forearm);
    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const lathiMesh = new THREE.Group();
  lathiMesh.position.set(0, -0.5, -0.14);
  lathiMesh.rotation.x = -Math.PI / 2.2;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, 1.15, 8), mats.lathiWood);
  stick.position.y = 0.42;
  stick.castShadow = true;
  const capTip = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.12, 8), mats.policeNavy);
  capTip.position.y = -0.1;
  lathiMesh.add(stick, capTip);
  rightArm.add(lathiMesh);

  body.add(leftArm, rightArm);

  const makeLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, -0.12, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 4, 8), mats.policeNavy);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    pivot.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.32, 4, 8), mats.policeNavy);
    shin.position.y = -0.54;
    pivot.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.34), mats.vestBlack);
    boot.position.set(0, -0.74, -0.05);
    pivot.add(boot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  body.add(leftLeg, rightLeg);

  return {root, body, leftArm, rightArm, leftLeg, rightLeg, lathiMesh};
}

export function createRickshawObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.35), mats.rickshawBody);
  chassis.position.set(0, 0.56, 0.3);
  chassis.castShadow = true;
  group.add(chassis);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.65), mats.jerseyRed);
  seat.position.set(0, 0.78, 0.45);
  group.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.55, 0.16), mats.jerseyRed);
  backrest.position.set(0, 1.08, 0.72);
  group.add(backrest);

  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(-0.55, 0);
  hoodShape.quadraticCurveTo(-0.55, 0.95, 0.05, 1.02);
  hoodShape.quadraticCurveTo(0.5, 1.02, 0.52, 0.55);
  hoodShape.lineTo(0.4, 0.55);
  hoodShape.quadraticCurveTo(0.38, 0.88, 0.04, 0.88);
  hoodShape.quadraticCurveTo(-0.42, 0.84, -0.42, 0);
  hoodShape.closePath();

  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 1.18,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  hoodGeo.center();
  const hood = new THREE.Mesh(hoodGeo, mats.rickshawHood);
  hood.rotation.y = Math.PI / 2;
  hood.position.set(0, 1.42, 0.42);
  hood.castShadow = true;
  group.add(hood);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 8, 18, Math.PI), mats.brass);
  trim.position.set(0, 1.38, -0.05);
  group.add(trim);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.85, 8), mats.steel);
  stem.position.set(0, 0.78, -0.78);
  stem.rotation.x = 0.18;
  group.add(stem);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 8), mats.brass);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.18, -0.84);
  group.add(handlebar);

  const frameBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), mats.rickshawBody);
  frameBar.rotation.x = Math.PI / 2;
  frameBar.position.set(0, 0.58, -0.45);
  group.add(frameBar);

  const wheels: THREE.Object3D[] = [];
  const makeWheel = (radius: number) => {
    const w = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.055, 8, 20), mats.rubber);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    w.add(tire);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.06, 0.022, 6, 16), mats.brass);
    rim.rotation.y = Math.PI / 2;
    w.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8), mats.steel);
    hub.rotation.z = Math.PI / 2;
    w.add(hub);
    wheels.push(w);
    return w;
  };

  const rearL = makeWheel(0.44);
  rearL.position.set(-0.68, 0.44, 0.35);
  const rearR = makeWheel(0.44);
  rearR.position.set(0.68, 0.44, 0.35);
  const frontW = makeWheel(0.38);
  frontW.position.set(0, 0.38, -0.88);
  group.add(rearL, rearR, frontW);

  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mats.headlight);
  lamp.position.set(0, 1.02, -0.92);
  group.add(lamp);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.05), mats.taillight);
  tail.position.set(0, 0.56, 0.98);
  group.add(tail);

  group.userData.wheels = wheels;
  return group;
}

export function createEasyBikeObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.72, 2.35), mats.easyBikeGreen);
  hull.position.set(0, 0.62, 0);
  hull.castShadow = true;
  group.add(hull);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.22, 0.24), mats.easyBikeYellow);
  bumper.position.set(0, 0.38, -1.16);
  group.add(bumper);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.56, 0.08), mats.glass);
  windshield.position.set(0, 1.24, -0.98);
  windshield.rotation.x = 0.2;
  group.add(windshield);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 2.3), mats.easyBikeYellow);
  roof.position.set(0, 1.62, 0.04);
  roof.castShadow = true;
  group.add(roof);

  [
    [-0.66, -0.92],
    [0.66, -0.92],
    [-0.66, 0.96],
    [0.66, 0.96],
  ].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 6), mats.steel);
    pillar.position.set(px, 1.24, pz);
    group.add(pillar);
  });

  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14);
  const rimGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10);
  [
    [-0.72, -0.82],
    [0.72, -0.82],
    [-0.72, 0.82],
    [0.72, 0.82],
  ].forEach(([wx, wz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.28, wz);
    const w = new THREE.Mesh(wheelGeo, mats.rubber);
    w.rotation.z = Math.PI / 2;
    w.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, mats.steel);
    rim.rotation.z = Math.PI / 2;
    pivot.add(w, rim);
    group.add(pivot);
    wheels.push(pivot);
  });

  [-0.48, 0.48].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mats.headlight);
    hl.position.set(hx, 0.72, -1.18);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.06), mats.taillight);
    tl.position.set(hx, 0.68, 1.18);
    group.add(tl);
  });

  group.userData.wheels = wheels;
  return group;
}

export function createAutoRickshawObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Bangladeshi green CNG auto-rickshaw hull (-Z front nose, +Z passenger cabin & rear engine)
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.86), mats.easyBikeGreen);
  nose.position.set(0, 0.62, -0.66);
  nose.castShadow = true;
  group.add(nose);

  const frontCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.72, 10), mats.easyBikeGreen);
  frontCowl.position.set(0, 0.64, -1.04);
  frontCowl.rotation.x = 0.25;
  group.add(frontCowl);

  const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.56, 1.28), mats.easyBikeGreen);
  cabinBase.position.set(0, 0.56, 0.34);
  cabinBase.castShadow = true;
  group.add(cabinBase);

  const yellowBand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.32), mats.easyBikeYellow);
  yellowBand.position.set(0, 0.78, 0.34);
  group.add(yellowBand);

  // Rear engine bay & metallic grille
  const engineBay = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.52, 0.28), mats.steel);
  engineBay.position.set(0, 0.54, 1.04);
  group.add(engineBay);

  // Protective side grille bars (signature Dhaka/Khulna CNG safety cages)
  [-0.66, 0.66].forEach((sx) => {
    for (const py of [1.06, 1.24]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.18, 6), mats.steel);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(sx, py, 0.34);
      group.add(bar);
    }
    const rearPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.82, 8), mats.steel);
    rearPost.position.set(sx, 1.22, 0.9);
    group.add(rearPost);
    const midPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 8), mats.steel);
    midPost.position.set(sx, 1.22, -0.2);
    group.add(midPost);
  });

  // Curved sloped windshield & black canopy roof
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.54, 0.06), mats.glass);
  windshield.position.set(0, 1.22, -0.78);
  windshield.rotation.x = 0.32;
  group.add(windshield);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.18, 1.76), mats.rubber);
  canopy.position.set(0, 1.62, 0.1);
  canopy.castShadow = true;
  group.add(canopy);

  const roofSign = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.22), mats.easyBikeYellow);
  roofSign.position.set(0, 1.76, -0.58);
  group.add(roofSign);

  // Mudguard + 3 wheels (1 front, 2 rear)
  const mudguard = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 10, 1, false, 0, Math.PI), mats.easyBikeYellow);
  mudguard.rotation.z = Math.PI / 2;
  mudguard.position.set(0, 0.34, -1.04);
  group.add(mudguard);

  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.16, 14);
  const rimGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.18, 10);
  [
    [0, -1.04],
    [-0.68, 0.62],
    [0.68, 0.62],
  ].forEach(([wx, wz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.25, wz);
    const tire = new THREE.Mesh(wheelGeo, mats.rubber);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, mats.brass);
    rim.rotation.z = Math.PI / 2;
    pivot.add(tire, rim);
    group.add(pivot);
    wheels.push(pivot);
  });

  // Front headlamp + dual rear taillights
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.headlight);
  lamp.position.set(0, 0.72, -1.2);
  group.add(lamp);

  [-0.45, 0.45].forEach((tx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.06), mats.taillight);
    tl.position.set(tx, 0.62, 1.18);
    group.add(tl);
  });

  group.userData.wheels = wheels;
  return group;
}

export function createBusObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Lower chassis skirt + painted coach body
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.42, 5.1), mats.steel);
  skirt.position.set(0, 0.46, 0);
  skirt.castShadow = true;
  group.add(skirt);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.72, 5.15), mats.busRed);
  body.position.set(0, 1.52, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Express livery stripe + destination board
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.99, 0.26, 5.17), mats.hazardYellow);
  stripe.position.set(0, 1.16, 0);
  group.add(stripe);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 5.05), mats.concrete);
  roof.position.set(0, 2.42, 0);
  group.add(roof);

  // Rooftop AC pods + luggage rack rails
  [-0.9, 1.1].forEach((pz) => {
    const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, 0.95), mats.concrete);
    acPod.position.set(0, 2.56, pz);
    group.add(acPod);
  });

  // Panoramic front windshield + rear glass + side passenger window row
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.88, 0.08), mats.glass);
  frontGlass.position.set(0, 1.76, -2.56);
  frontGlass.rotation.x = 0.08;
  group.add(frontGlass);

  const destBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.08), mats.signNeon);
  destBoard.position.set(0, 2.26, -2.56);
  group.add(destBoard);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.72, 0.08), mats.glass);
  rearGlass.position.set(0, 1.8, 2.56);
  group.add(rearGlass);

  [-0.99, 0.99].forEach((sx) => {
    for (let wz = -1.8; wz <= 1.8; wz += 0.9) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 0.68), mats.glass);
      win.position.set(sx, 1.78, wz);
      group.add(win);
    }
  });

  // Side mirrors on arms
  [-1.06, 1.06].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.14), mats.steel);
    mirror.position.set(mx, 1.72, -2.42);
    group.add(mirror);
  });

  // Heavy front/rear bumpers, headlights & taillights
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.22, 0.2), mats.steel);
  frontBumper.position.set(0, 0.42, -2.6);
  group.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.22, 0.2), mats.steel);
  rearBumper.position.set(0, 0.42, 2.6);
  group.add(rearBumper);

  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.15, 0.08), mats.headlight);
    hl.position.set(lx, 0.72, -2.59);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), mats.taillight);
    tl.position.set(lx, 0.76, 2.59);
    group.add(tl);
  });

  // 4 Heavy bus wheels
  const wheels: THREE.Object3D[] = [];
  const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.24, 16);
  const hubGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.26, 10);
  [
    [-0.92, -1.65],
    [0.92, -1.65],
    [-0.92, 1.65],
    [0.92, 1.65],
  ].forEach(([wx, wz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.42, wz);
    const tire = new THREE.Mesh(tireGeo, mats.rubber);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(hubGeo, mats.steel);
    hub.rotation.z = Math.PI / 2;
    pivot.add(tire, hub);
    group.add(pivot);
    wheels.push(pivot);
  });

  group.userData.wheels = wheels;
  return group;
}

export function createTruckObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Chassis frame rails
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.26, 4.55), mats.steel);
  chassis.position.set(0, 0.46, 0);
  group.add(chassis);

  // Iconic Bangladeshi saffron-orange forward cab & engine nose (-Z)
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.78, 0.85), mats.truckOrange);
  nose.position.set(0, 0.94, -1.86);
  nose.castShadow = true;
  group.add(nose);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 0.08), mats.steel);
  grille.position.set(0, 0.92, -2.3);
  group.add(grille);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.48, 1.25), mats.truckOrange);
  cab.position.set(0, 1.32, -1.05);
  cab.castShadow = true;
  group.add(cab);

  const cabWindshield = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.58, 0.08), mats.glass);
  cabWindshield.position.set(0, 1.66, -1.68);
  cabWindshield.rotation.x = 0.14;
  group.add(cabWindshield);

  const cabCrown = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.2, 0.45), mats.hazardYellow);
  cabCrown.position.set(0, 2.12, -1.45);
  group.add(cabCrown);

  // Side cab mirrors
  [-1.0, 1.0].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.12), mats.steel);
    mirror.position.set(mx, 1.62, -1.52);
    group.add(mirror);
  });

  // Rear elevated painted timber/steel cargo bed (+Z)
  const cargoBed = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.38, 2.82), mats.carBlue);
  cargoBed.position.set(0, 1.32, 0.95);
  cargoBed.castShadow = true;
  cargoBed.receiveShadow = true;
  group.add(cargoBed);

  const cargoTrim = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.18, 2.86), mats.hazardYellow);
  cargoTrim.position.set(0, 1.15, 0.95);
  group.add(cargoTrim);

  // Curved cargo tarp canopy over bed
  const tarp = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.78, 12, 1, false, 0, Math.PI), mats.teaWood);
  tarp.rotation.z = Math.PI / 2;
  tarp.rotation.y = Math.PI / 2;
  tarp.scale.set(1, 0.45, 1);
  tarp.position.set(0, 2.0, 0.95);
  group.add(tarp);

  // Front/Rear bumpers + lights
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 0.18), mats.steel);
  frontBumper.position.set(0, 0.44, -2.35);
  group.add(frontBumper);

  [-0.66, 0.66].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.headlight);
    hl.position.set(lx, 0.78, -2.31);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), mats.taillight);
    tl.position.set(lx, 0.58, 2.35);
    group.add(tl);
  });

  // 4 Heavy truck wheels
  const wheels: THREE.Object3D[] = [];
  const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.26, 16);
  const hubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.28, 10);
  [
    [-0.9, -1.65],
    [0.9, -1.65],
    [-0.9, 1.45],
    [0.9, 1.45],
  ].forEach(([wx, wz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.42, wz);
    const tire = new THREE.Mesh(tireGeo, mats.rubber);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(hubGeo, mats.brass);
    hub.rotation.z = Math.PI / 2;
    pivot.add(tire, hub);
    group.add(pivot);
    wheels.push(pivot);
  });

  group.userData.wheels = wheels;
  return group;
}

export function createCarObstacle(mats: KhulnaMaterialLibrary, variant = 0): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = variant % 2 === 0 ? mats.carSilver : mats.carBlue;

  // Sculpted 3-box sedan profile extruded along width (X)
  const profile = new THREE.Shape();
  profile.moveTo(-1.85, 0.26);
  profile.lineTo(1.85, 0.26);
  profile.lineTo(1.88, 0.74);
  profile.lineTo(1.22, 0.82); // trunk deck (+Z)
  profile.lineTo(0.72, 1.32); // rear window slope
  profile.lineTo(-0.48, 1.32); // cabin roof
  profile.lineTo(-1.05, 0.82); // windshield slope
  profile.lineTo(-1.86, 0.68); // hood (-Z)
  profile.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const chassisMesh = new THREE.Mesh(bodyGeo, bodyMat);
  chassisMesh.rotation.y = Math.PI / 2;
  chassisMesh.position.set(0, 0.8, 0);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  group.add(chassisMesh);

  // Front grille + bumpers
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.08), mats.steel);
  grille.position.set(0, 0.56, -1.94);
  group.add(grille);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.16, 0.14), mats.steel);
  frontBumper.position.set(0, 0.34, -1.92);
  group.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.16, 0.14), mats.steel);
  rearBumper.position.set(0, 0.34, 1.9);
  group.add(rearBumper);

  // Sloped front & rear glass + side cabin glass band
  const frontWin = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 0.06), mats.glass);
  frontWin.position.set(0, 1.09, -0.78);
  frontWin.rotation.x = 0.82;
  group.add(frontWin);

  const rearWin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.46, 0.06), mats.glass);
  rearWin.position.set(0, 1.09, 0.96);
  rearWin.rotation.x = -0.85;
  group.add(rearWin);

  [-0.84, 0.84].forEach((sx) => {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.38, 1.38), mats.glass);
    sideGlass.position.set(sx, 1.08, 0.08);
    group.add(sideGlass);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.14), bodyMat);
    mirror.position.set(sx * 1.08, 0.92, -0.62);
    group.add(mirror);
  });

  // Headlights & Taillights
  [-0.6, 0.6].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), mats.headlight);
    hl.position.set(lx, 0.62, -1.92);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), mats.taillight);
    tl.position.set(lx, 0.72, 1.91);
    group.add(tl);
  });

  // 4 Alloy wheels
  const wheels: THREE.Object3D[] = [];
  const tireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
  const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.22, 12);
  [
    [-0.82, -1.16],
    [0.82, -1.16],
    [-0.82, 1.16],
    [0.82, 1.16],
  ].forEach(([wx, wz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.32, wz);
    const tire = new THREE.Mesh(tireGeo, mats.rubber);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, mats.steel);
    rim.rotation.z = Math.PI / 2;
    pivot.add(tire, rim);
    group.add(pivot);
    wheels.push(pivot);
  });

  group.userData.wheels = wheels;
  return group;
}

export function createTideSurgeObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Crashing river tide surge crest across Rupsha Bridge lane (requires JUMP)
  const waveShape = new THREE.Shape();
  waveShape.moveTo(-0.75, 0);
  waveShape.quadraticCurveTo(-0.35, 0.85, 0.28, 0.86);
  waveShape.quadraticCurveTo(0.68, 0.84, 0.45, 0.46);
  waveShape.quadraticCurveTo(0.65, 0.24, 0.78, 0);
  waveShape.closePath();

  const waveGeo = new THREE.ExtrudeGeometry(waveShape, {
    depth: 2.35,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  waveGeo.center();
  const waveBody = new THREE.Mesh(waveGeo, mats.water);
  waveBody.rotation.y = Math.PI / 2;
  waveBody.position.set(0, 0.42, 0);
  group.add(waveBody);

  // White tumbling foam rollers along top & leading edge
  for (let i = -3; i <= 3; i++) {
    const foam = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (Math.abs(i) % 2) * 0.05, 0), mats.waveFoam);
    foam.position.set(i * 0.34, 0.78 + (i % 2) * 0.06, 0.22);
    group.add(foam);
  }

  // Floating river hyacinth (Kochuripana) carried by the Rupsha tide
  [-0.75, 0.65].forEach((hx) => {
    const hyacinth = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), mats.bioPlant);
    hyacinth.position.set(hx, 0.22, 0.55);
    group.add(hyacinth);
  });

  return group;
}

export function createSundarbansMonkeyObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Roadside mangrove posts + overhead swinging vine spanning y = 2.28 (requires SLIDE)
  [-1.12, 1.12].forEach((px) => {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 2.55, 8), mats.bark);
    limb.position.set(px, 1.27, 0);
    limb.castShadow = true;
    group.add(limb);

    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mats.foliage);
    canopy.position.set(px, 2.52, 0);
    group.add(canopy);
  });

  const vineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12, 2.38, 0),
    new THREE.Vector3(0, 2.02, 0),
    new THREE.Vector3(1.12, 2.38, 0),
  ]);
  const vine = new THREE.Mesh(new THREE.TubeGeometry(vineCurve, 14, 0.055, 7, false), mats.bark);
  vine.castShadow = true;
  group.add(vine);

  // Animated Sundarbans Rhesus Macaque Monkey swinging at chest/head height (y = 1.15..1.98)
  const monkey = new THREE.Group();
  monkey.position.set(0, 2.02, 0);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.34, 4, 8), mats.monkeyFur);
  torso.position.y = -0.46;
  torso.castShadow = true;
  monkey.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mats.sandstone);
  belly.position.set(0, -0.48, 0.08);
  monkey.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), mats.monkeyFur);
  head.position.set(0, -0.22, 0.06);
  monkey.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.sandstone);
  muzzle.position.set(0, -0.24, 0.16);
  monkey.add(muzzle);

  [-0.17, 0.17].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mats.sandstone);
    ear.position.set(ex, -0.2, 0.06);
    monkey.add(ear);
  });

  // Outstretched arms holding the vine + tucked legs
  [-0.16, 0.16].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 4, 6), mats.monkeyFur);
    arm.position.set(ax, -0.14, 0);
    arm.rotation.z = ax < 0 ? -0.25 : 0.25;
    monkey.add(arm);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 4, 6), mats.monkeyFur);
    leg.position.set(ax * 0.7, -0.74, 0.05);
    leg.rotation.x = 0.45;
    monkey.add(leg);
  });

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.62, -0.12),
    new THREE.Vector3(0.14, -0.52, -0.34),
    new THREE.Vector3(0.28, -0.24, -0.36),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.03, 6, false), mats.monkeyFur);
  monkey.add(tail);

  group.add(monkey);
  group.userData.monkeyActor = monkey;
  return group;
}

export function createBambooBarricadeObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  [-0.85, 0.85].forEach((px) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, 0.34), mats.concrete);
    block.position.set(px, 0.225, 0);
    block.castShadow = true;
    group.add(block);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.92, 8), mats.bamboo);
    post.position.set(px, 0.46, 0);
    group.add(post);
  });

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.18, 0.12), mats.hazardYellow);
  topRail.position.set(0, 0.78, 0);
  topRail.castShadow = true;
  group.add(topRail);

  const midRail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.95, 8), mats.bamboo);
  midRail.rotation.z = Math.PI / 2;
  midRail.position.set(0, 0.45, 0);
  group.add(midRail);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mats.headlight);
  beacon.position.set(0, 0.96, 0);
  group.add(beacon);

  return group;
}

export function createBazaarGateObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  [-1.08, 1.08].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.7, 8), mats.terracotta);
    post.position.set(px, 1.35, 0);
    post.castShadow = true;
    group.add(post);
  });

  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.15, 0.36), mats.rickshawBody);
  beam.position.set(0, 1.92, 0);
  beam.castShadow = true;
  group.add(beam);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.22, 0.4), mats.hazardYellow);
  stripe.position.set(0, 1.45, 0);
  group.add(stripe);

  const festoon = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.42), mats.jerseyRed);
  festoon.position.set(0, 2.28, 0);
  group.add(festoon);

  return group;
}

export function createFallenBranchObstacle(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Main gnarled tree limb lying across the lane
  const mainTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.3, 2.15, 8),
    mats.bark,
  );
  mainTrunk.rotation.z = Math.PI / 2 + 0.06;
  mainTrunk.rotation.y = 0.08;
  mainTrunk.position.set(0, 0.27, 0);
  mainTrunk.castShadow = true;
  group.add(mainTrunk);

  // Snapped pale wood core on left end
  const splinter = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.32, 6),
    mats.sandstone,
  );
  splinter.rotation.z = Math.PI / 2;
  splinter.position.set(-1.14, 0.22, -0.05);
  group.add(splinter);

  // Angled forked offshoot limb
  const fork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.17, 1.05, 7),
    mats.bark,
  );
  fork.rotation.z = -0.78;
  fork.rotation.x = 0.25;
  fork.position.set(0.32, 0.46, 0.14);
  fork.castShadow = true;
  group.add(fork);

  // Clinging foliage & storm-tossed Krishnachura leaves
  const leafPositions: Array<[number, number, number, number, boolean]> = [
    [0.86, 0.42, 0.08, 0.38, false],
    [0.62, 0.66, 0.24, 0.32, true],
    [-0.35, 0.44, -0.18, 0.28, false],
    [0.18, 0.56, 0.26, 0.26, true],
  ];
  for (const [lx, ly, lz, r, isRed] of leafPositions) {
    const cluster = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 0),
      isRed ? mats.krishnachura : mats.foliage,
    );
    cluster.position.set(lx, ly, lz);
    cluster.castShadow = true;
    group.add(cluster);
  }

  return group;
}

export function createLathiPickup(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.38, 12), mats.lathiWood);
  staff.position.y = 0.96;
  staff.rotation.z = 0.28;
  staff.castShadow = true;
  group.add(staff);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.28, 12), mats.jerseyRed);
  grip.position.set(0.11, 0.56, 0);
  grip.rotation.z = 0.28;
  group.add(grip);

  const brassTip = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.16, 12), mats.coinGold);
  brassTip.position.set(-0.14, 1.45, 0);
  brassTip.rotation.z = 0.28;
  group.add(brassTip);

  const auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 8, 24), mats.sundariAura);
  auraRing.position.y = 0.98;
  auraRing.rotation.x = Math.PI / 3;
  group.add(auraRing);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.025, 8, 24), mats.coinGold);
  outerRing.position.y = 0.98;
  outerRing.rotation.y = Math.PI / 3;
  group.add(outerRing);

  return group;
}

export function createMagnetPickup(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 20, Math.PI), mats.magnetCyan);
  arc.position.y = 0.95;
  group.add(arc);

  [-0.32, 0.32].forEach((tx) => {
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10), mats.coinGold);
    tip.position.set(tx, 0.82, 0);
    group.add(tip);
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 8, 20), mats.sundariAura);
  ring.position.y = 0.95;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  return group;
}

export function createSlowMoPickup(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Hourglass cones
  const upperCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.34, 12), mats.glass);
  upperCone.rotation.x = Math.PI;
  upperCone.position.y = 1.15;
  group.add(upperCone);

  const lowerCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.34, 12), mats.coinGold);
  lowerCone.position.y = 0.81;
  group.add(lowerCone);

  // Brass end caps
  [0.64, 1.32].forEach((cy) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 14), mats.brass);
    cap.position.y = cy;
    group.add(cap);
  });

  // Glowing cyan time-halo ring
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.04, 8, 24), mats.magnetCyan);
  halo.position.y = 0.98;
  halo.rotation.x = Math.PI / 3;
  group.add(halo);

  return group;
}

// চোর (Thief) 3D Target Character — ৪ ধরনের আলাদা চোর চরিত্র
export function createChorTargetModel(
  mats: KhulnaMaterialLibrary,
  chorType: ChorTypeId = 'pocketmar',
): THREE.Group {
  const group = new THREE.Group();

  const torsoMat =
    chorType === 'chintakari'
      ? mats.jerseyRed
      : chorType === 'bazaar_chor'
        ? mats.hazardYellow
        : chorType === 'ghatkhor'
          ? mats.vestBlack
          : mats.chorStripe;

  const maskMat =
    chorType === 'chintakari'
      ? mats.coinGold
      : chorType === 'bazaar_chor'
        ? mats.easyBikeGreen
        : chorType === 'ghatkhor'
          ? mats.magnetCyan
          : mats.jerseyRed;

  const ringMat =
    chorType === 'ghatkhor'
      ? mats.magnetCyan
      : chorType === 'chintakari'
        ? mats.taillight
        : mats.coinGold;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), torsoMat);
  torso.position.set(0, 0.86, 0);
  torso.rotation.x = 0.22; // Sneaky hunched stance
  torso.castShadow = true;
  group.add(torso);

  // Loot sack / stolen bag on back
  const sackSize = chorType === 'bazaar_chor' || chorType === 'ghatkhor' ? 0.28 : 0.22;
  const sack = new THREE.Mesh(
    new THREE.DodecahedronGeometry(sackSize, 0),
    chorType === 'ghatkhor' ? mats.steel : mats.coinGold,
  );
  sack.position.set(0, 0.96, 0.23);
  group.add(sack);

  // Thief head with beanie / cap & colored eye bandana
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mats.skin);
  head.position.set(0, 1.28, -0.05);
  group.add(head);

  const beanie = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    chorType === 'bazaar_chor' ? mats.teaWood : mats.vestBlack,
  );
  beanie.position.set(0, 1.32, -0.05);
  group.add(beanie);

  const eyeMask = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.035, 6, 16), maskMat);
  eyeMask.rotation.x = Math.PI / 2;
  eyeMask.position.set(0, 1.28, -0.05);
  group.add(eyeMask);

  // Arms & legs
  [-0.28, 0.28].forEach((ax, idx) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 4, 6), torsoMat);
    arm.position.set(ax, 0.84, idx === 0 ? -0.1 : 0.08);
    arm.rotation.x = idx === 0 ? -0.6 : 0.5;
    group.add(arm);
  });

  [-0.12, 0.12].forEach((lx, idx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 4, 6), mats.vestBlack);
    leg.position.set(lx, 0.36, idx === 0 ? -0.06 : 0.06);
    leg.rotation.x = idx === 0 ? 0.25 : -0.25;
    group.add(leg);
  });

  // Subtle floor marker ring for visibility in night/fog
  const marker = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 6, 18), ringMat);
  marker.rotation.x = Math.PI / 2;
  marker.position.y = 0.08;
  group.add(marker);

  return group;
}

// --- Iconic Khulna Street & Landmark Scenery ---

export function createShibbariMonument(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 0.9, 16), mats.terracotta);
  base.position.y = 0.45;
  group.add(base);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.3, 1.1, 16), mats.concrete);
  plinth.position.y = 1.4;
  group.add(plinth);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8.5, 1.4), mats.concrete);
    rib.position.set(Math.cos(ang) * 1.4, 5.6, Math.sin(ang) * 1.4);
    rib.rotation.y = -ang;
    rib.castShadow = true;
    group.add(rib);
  }

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.9, 10.5, 8), mats.terracotta);
  spire.position.y = 6.8;
  group.add(spire);

  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), mats.coinGold);
  crown.position.y = 12.6;
  group.add(crown);

  return group;
}

export function createKhulnaShopfront(mats: KhulnaMaterialLibrary, variant: number): THREE.Group {
  const group = new THREE.Group();
  const h = 4.8 + (variant % 3) * 1.5;
  const mat = variant % 3 === 0 ? mats.terracotta : variant % 3 === 1 ? mats.sandstone : mats.concrete;

  const body = new THREE.Mesh(new THREE.BoxGeometry(4.0, h, 4.8), mat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Rooftop cornice parapet
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 5.0), mats.terracotta);
  parapet.position.y = h + 0.17;
  group.add(parapet);

  // Corrugated tin awning
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.22, 1.45),
    variant % 2 === 0 ? mats.tinRoof : mats.jerseyRed,
  );
  awning.position.set(0, 2.55, 2.55);
  awning.rotation.x = 0.25;
  group.add(awning);

  // Glowing shop signboard fascia
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.65, 0.16),
    variant % 2 === 0 ? mats.signNeon : mats.hazardYellow,
  );
  sign.position.set(0, 3.35, 2.46);
  group.add(sign);

  // Ground floor shop window & upper windows
  const windowGlow = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.25, 0.12), mats.lampGlow);
  windowGlow.position.set(0, 1.25, 2.42);
  group.add(windowGlow);

  [-0.95, 0.95].forEach((wx) => {
    const upWin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.12), mats.lampGlow);
    upWin.position.set(wx, h - 1.2, 2.42);
    group.add(upWin);
  });

  return group;
}

// Traditional Khulna Roadside Chaa (Tea) Stall
export function createChaaStall(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.1), mats.teaWood);
  counter.position.set(0, 0.48, 0);
  group.add(counter);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.8), mats.tinRoof);
  roof.position.set(0, 2.25, 0.15);
  roof.rotation.x = 0.12;
  group.add(roof);

  [
    [-1.05, -0.45],
    [1.05, -0.45],
    [-1.05, 0.55],
    [1.05, 0.55],
  ].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 6), mats.bamboo);
    pole.position.set(px, 1.12, pz);
    group.add(pole);
  });

  // Brass tea kettle & hanging bulb
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.36, 10), mats.brass);
  kettle.position.set(-0.4, 1.13, 0.1);
  group.add(kettle);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.lampGlow);
  bulb.position.set(0, 1.95, 0.45);
  group.add(bulb);

  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.36, 0.42), mats.teaWood);
  bench.position.set(0, 0.24, 0.95);
  group.add(bench);

  return group;
}

// Dakbangla Bazaar Festive Over-Street Archway
export function createDakbanglaArch(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  [-5.3, 5.3].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.4, 0.65), mats.terracotta);
    col.position.set(px, 3.2, 0);
    group.add(col);
  });

  const banner = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.95, 0.42), mats.jerseyRed);
  banner.position.set(0, 6.1, 0);
  group.add(banner);

  const neonTrim = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.25, 0.48), mats.signNeon);
  neonTrim.position.set(0, 5.7, 0);
  group.add(neonTrim);

  for (let x = -4.2; x <= 4.2; x += 1.4) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mats.lampGlow);
    lantern.position.set(x, 5.25, 0);
    group.add(lantern);
  }
  return group;
}

export function createRupshaBridgePylon(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  [-5.6, 5.6].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.5, 2.2), mats.concrete);
    pier.position.set(px, 0.5, 0);
    group.add(pier);

    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.0, 14.5, 1.4), mats.concrete);
    tower.position.set(px, 9.2, 0);
    tower.castShadow = true;
    group.add(tower);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mats.jerseyRed);
    beacon.position.set(px, 16.8, 0);
    group.add(beacon);

    [-9, -5, 5, 9].forEach((cz) => {
      const len = Math.hypot(11.5, cz);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, len, 6), mats.steel);
      cable.position.set(px, 9.5, cz * 0.5);
      cable.rotation.x = Math.atan2(cz, 11.5);
      group.add(cable);
    });
  });

  const cross = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.1, 1.1), mats.steel);
  cross.position.set(0, 13.8, 0);
  group.add(cross);

  return group;
}

// Khalishpur Jute Mill & Shipyard Crane
export function createShipyardMill(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const millHall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 8.2), mats.terracotta);
  millHall.position.set(0, 2.6, 0);
  millHall.castShadow = true;
  group.add(millHall);

  const sawRoof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.9, 8.2), mats.tinRoof);
  sawRoof.position.set(0, 5.4, 0);
  sawRoof.rotation.z = 0.14;
  group.add(sawRoof);

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 11.5, 10), mats.terracotta);
  chimney.position.set(-1.6, 5.75, -2.6);
  group.add(chimney);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 6, 12), mats.hazardYellow);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(-1.6, 10.6, -2.6);
  group.add(ring);

  // Shipyard yellow gantry jib
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.55, 9.5, 0.55), mats.hazardYellow);
  mast.position.set(2.8, 4.75, 2.4);
  group.add(mast);

  const boom = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.42, 0.42), mats.hazardYellow);
  boom.position.set(1.2, 8.9, 2.4);
  boom.rotation.z = 0.28;
  group.add(boom);

  return group;
}

// KUET & Daulatpur Red-Brick University Gatehouse
export function createKuetGate(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  [-5.7, 5.7].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 6.8, 1.5), mats.terracotta);
    pillar.position.set(px, 3.4, 0);
    pillar.castShadow = true;
    group.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 1.8), mats.concrete);
    cap.position.set(px, 6.9, 0);
    group.add(cap);
  });

  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.25, 1.1), mats.terracotta);
  archBeam.position.set(0, 6.4, 0);
  group.add(archBeam);

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.75, 1.2), mats.concrete);
  plaque.position.set(0, 6.45, 0);
  group.add(plaque);

  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), mats.coinGold);
  emblem.position.set(0, 7.75, 0);
  group.add(emblem);

  return group;
}

// Shat Gombuj Heritage Multi-Domed Terracotta Pavilion
export function createShatGombujPavilion(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 9.4), mats.terracotta);
  hall.position.set(0, 2.2, 0);
  hall.castShadow = true;
  group.add(hall);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.38, 9.7), mats.sandstone);
  cornice.position.set(0, 4.45, 0);
  group.add(cornice);

  // Corner turrets + terracotta domes
  [
    [-2.5, -4.5],
    [2.5, -4.5],
    [-2.5, 4.5],
    [2.5, 4.5],
  ].forEach(([tx, tz]) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 5.4, 10), mats.terracotta);
    turret.position.set(tx, 2.7, tz);
    group.add(turret);
  });

  [-2.8, 0, 2.8].forEach((dz) => {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      mats.terracotta,
    );
    dome.position.set(0, 4.55, dz);
    group.add(dome);

    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 8), mats.brass);
    finial.position.set(0, 5.85, dz);
    group.add(finial);
  });

  return group;
}

// Krishnachura Flame Tree & Coconut Palm for Khulna Streets
export function createKrishnachuraTree(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 3.6, 7), mats.bark);
  trunk.position.y = 1.8;
  trunk.castShadow = true;
  group.add(trunk);

  const baseLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), mats.foliage);
  baseLeaf.position.set(0, 3.9, 0);
  group.add(baseLeaf);

  const bloom1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), mats.krishnachura);
  bloom1.position.set(-0.6, 4.5, 0.3);
  group.add(bloom1);

  const bloom2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), mats.krishnachura);
  bloom2.position.set(0.65, 4.4, -0.35);
  group.add(bloom2);

  return group;
}

export function createCoconutPalm(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 6.2, 8), mats.bark);
  trunk.position.y = 3.1;
  trunk.rotation.z = 0.08;
  group.add(trunk);

  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI * 2) / 6;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 2.2), mats.foliage);
    frond.position.set(Math.cos(ang) * 0.9 - 0.2, 6.0, Math.sin(ang) * 0.9);
    frond.rotation.y = -ang;
    frond.rotation.x = 0.28;
    group.add(frond);
  }
  return group;
}

export function createUtilityPole(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.8, 6), mats.concrete);
  pole.position.y = 2.9;
  group.add(pole);

  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.1), mats.steel);
  crossArm.position.set(0, 5.3, 0);
  group.add(crossArm);

  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), mats.steel);
  lampArm.position.set(-0.35, 4.7, 0);
  group.add(lampArm);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), mats.lampGlow);
  bulb.position.set(-0.75, 4.6, 0);
  group.add(bulb);

  return group;
}

export function createSundariTree(mats: KhulnaMaterialLibrary, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 4.2, 8), mats.bark);
  trunk.position.y = 2.1;
  trunk.castShadow = true;
  group.add(trunk);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.4, 6), mats.bark);
    root.position.set(Math.cos(a) * 0.45, 0.55, Math.sin(a) * 0.45);
    root.rotation.z = Math.cos(a) * 0.48;
    root.rotation.x = -Math.sin(a) * 0.48;
    group.add(root);
  }

  const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), mats.foliage);
  canopy1.position.set(0, 4.5, 0);
  canopy1.castShadow = true;
  group.add(canopy1);

  const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), mats.foliage);
  canopy2.position.set(0.65, 5.4, 0.3);
  group.add(canopy2);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mats.bioPlant);
    bulb.position.set(Math.cos(a) * 1.1, 3.6 + i * 0.3, Math.sin(a) * 1.1);
    group.add(bulb);
  }

  group.scale.setScalar(scale);
  return group;
}

export function createNoukaBoat(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 4.6), mats.bark);
  hull.position.y = 0.15;
  group.add(hull);

  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 1.8, 10, 1, false, 0, Math.PI),
    mats.bamboo,
  );
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 0.42, 0.2);
  group.add(canopy);

  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.headlight);
  lantern.position.set(0, 0.65, -2.1);
  group.add(lantern);
  return group;
}

// Roadside Fuchka / Green Coconut (Daab) Pushcart
export function createStreetVendorCart(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 2.2), mats.teaWood);
  body.position.set(0, 0.78, 0);
  body.castShadow = true;
  group.add(body);

  const glassCase = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 1.35), mats.glass);
  glassCase.position.set(0, 1.36, 0.15);
  group.add(glassCase);

  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.34, 8), mats.brass);
  jar.position.set(-0.28, 1.31, -0.65);
  group.add(jar);

  const coconutPile = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.foliage);
  coconutPile.position.set(0.25, 1.28, -0.65);
  group.add(coconutPile);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), mats.bamboo);
  pole.position.set(0, 1.85, 0);
  group.add(pole);

  const umbrella = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.55, 8), mats.jerseyRed);
  umbrella.position.set(0, 2.95, 0);
  umbrella.castShadow = true;
  group.add(umbrella);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.lampGlow);
  bulb.position.set(0.45, 2.45, 0.35);
  group.add(bulb);

  [-0.78, 0.78].forEach((wx) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 14), mats.rubber);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.36, 0);
    group.add(wheel);
  });

  return group;
}

// Roadside Hedge, Planters & Bamboo Fence Cluster
export function createRoadsideGardenCluster(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const planter = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.36, 4.6), mats.terracotta);
  planter.position.set(0, 0.18, 0);
  group.add(planter);

  for (let z = -1.7; z <= 1.7; z += 0.85) {
    const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mats.foliage);
    shrub.position.set(0, 0.54, z);
    group.add(shrub);
  }

  const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mats.krishnachura);
  bloom.position.set(0.08, 0.84, 0.4);
  group.add(bloom);

  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.8), mats.bamboo);
  rail.position.set(-0.55, 0.62, 0);
  group.add(rail);

  [-2.1, 0, 2.1].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 6), mats.bamboo);
    post.position.set(-0.55, 0.36, pz);
    group.add(post);
  });

  return group;
}

// Roadside Khulna Street Billboard with readable procedural Bengali sign faces
export function createKhulnaBillboard(mats: KhulnaMaterialLibrary, variant: number): THREE.Group {
  const group = new THREE.Group();

  [-1.35, 1.35].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.4, 6), mats.steel);
    post.position.set(px, 2.7, 0);
    group.add(post);
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.25, 0.2), mats.steel);
  frame.position.set(0, 4.4, 0);
  group.add(frame);

  const faceMat = mats.billboardFaces[Math.abs(variant) % mats.billboardFaces.length];
  const signGeo = new THREE.PlaneGeometry(3.86, 1.98);

  const frontSign = new THREE.Mesh(signGeo, faceMat);
  frontSign.position.set(0, 4.4, 0.115);
  group.add(frontSign);

  const backSign = new THREE.Mesh(signGeo, faceMat);
  backSign.position.set(0, 4.4, -0.115);
  backSign.rotation.y = Math.PI;
  group.add(backSign);

  // Overhead warm billboard lamp bar
  const lampBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.18), mats.lampGlow);
  lampBar.position.set(0, 5.62, 0.24);
  group.add(lampBar);

  group.userData.signMeshes = [frontSign, backSign];
  return group;
}

// Shipyard Cargo Crates & Jute Bales
export function createCargoStacks(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 2.2), mats.teaWood);
  crate1.position.set(0, 0.65, -0.6);
  crate1.castShadow = true;
  group.add(crate1);

  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.6), mats.sandstone);
  crate2.position.set(0.1, 1.85, -0.4);
  group.add(crate2);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.95, 10), mats.hazardYellow);
  drum.position.set(-0.2, 0.48, 1.1);
  group.add(drum);

  return group;
}

// Background Multi-Story Khulna City Building Silhouette
export function createDistantBuilding(mats: KhulnaMaterialLibrary, variant: number): THREE.Group {
  const group = new THREE.Group();
  const h = 8.5 + (variant % 4) * 2.6;
  const mat =
    variant % 3 === 0 ? mats.concrete : variant % 3 === 1 ? mats.sandstone : mats.terracotta;

  const tower = new THREE.Mesh(new THREE.BoxGeometry(6.2, h, 7.6), mat);
  tower.position.y = h / 2;
  group.add(tower);

  // Rooftop water tank (classic Bangladeshi roof feature)
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.35, 10), mats.rubber);
  tank.position.set(0.8, h + 0.68, -1.2);
  group.add(tank);

  // Lit window bands
  for (let wy = 2.5; wy < h - 1.2; wy += 2.4) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(6.32, 0.65, 5.4), mats.lampGlow);
    band.position.y = wy;
    group.add(band);
  }

  return group;
}

// --- High-density lane-hazard red shader outline for vehicles ---
export function createDangerOutlineShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: {value: 0},
      uIntensity: {value: 0},
      uColor: {value: new THREE.Color(0xff2d44)},
    },
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      void main() {
        float pulse = 0.85 + 0.15 * sin(uTime * 11.0);
        float expand = (0.048 + uIntensity * 0.045) * pulse;
        vec3 extruded = position + normalize(normal) * expand;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uColor;
      void main() {
        float pulse = 0.72 + 0.28 * sin(uTime * 11.0);
        float alpha = clamp(uIntensity * 0.78 * pulse, 0.0, 0.88);
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(uColor * (1.1 + 0.35 * pulse), alpha);
      }
    `,
  });
}

export function attachVehicleOutlineGroup(
  vehicleGroup: THREE.Group,
  mats: KhulnaMaterialLibrary,
): {outlineGroup: THREE.Group; outlineMat: THREE.ShaderMaterial} {
  const outlineMat = createDangerOutlineShaderMaterial();
  const outlineGroup = new THREE.Group();
  outlineGroup.visible = false;

  vehicleGroup.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(vehicleGroup.matrixWorld).invert();
  const relMat = new THREE.Matrix4();

  vehicleGroup.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    // Skip transparent windows and tiny decorative lamp bulbs/wheels
    if (child.material === mats.glass || child.material === mats.sunglassLens) return;
    if (child.geometry instanceof THREE.TorusGeometry) return;

    const shell = new THREE.Mesh(child.geometry, outlineMat);
    relMat.multiplyMatrices(invRoot, child.matrixWorld);
    shell.applyMatrix4(relMat);
    shell.renderOrder = 2;
    outlineGroup.add(shell);
  });

  vehicleGroup.add(outlineGroup);
  vehicleGroup.userData.outlineGroup = outlineGroup;
  vehicleGroup.userData.outlineMat = outlineMat;
  return {outlineGroup, outlineMat};
}

// --- ঢাকা জেলার স্বতন্ত্র ৩ডি স্থাপত্য ও মডেল ---

// ১. সদরঘাট ও বুড়িগঙ্গার দোতলা যাত্রীবাহী লঞ্চ
export function createDhakaLaunchBoat(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 10.6), mats.concrete);
  hull.position.set(0, 0.45, 0);
  group.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.4, 4), mats.busRed);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.55, 6.2);
  group.add(bow);

  const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 7.8), mats.panjabiWhite);
  lowerDeck.position.set(0, 1.45, -0.3);
  group.add(lowerDeck);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.05, 6.4), mats.metroTeal);
  upperDeck.position.set(0, 2.55, -0.4);
  group.add(upperDeck);

  const wheelhouse = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 2.1), mats.glassTower);
  wheelhouse.position.set(0, 3.45, 1.4);
  group.add(wheelhouse);

  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.25, 8), mats.busRed);
  funnel.position.set(0, 3.55, -1.8);
  group.add(funnel);

  const cabinStrip = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.25, 6.8), mats.lampGlow);
  cabinStrip.position.set(0, 1.55, -0.3);
  group.add(cabinStrip);

  const upperStrip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 5.4), mats.lampGlow);
  upperStrip.position.set(0, 2.6, -0.4);
  group.add(upperStrip);

  return group;
}

// ২. মতিঝিল ও গুলিস্তানের কাঁচের গগনচুম্বী কর্পোরেট টাওয়ার
export function createDhakaGlassSkyscraper(
  mats: KhulnaMaterialLibrary,
  variant: number,
): THREE.Group {
  const group = new THREE.Group();
  const h = 15 + (variant % 3) * 4.5;
  const w = 5.4 + (variant % 2) * 1.1;

  const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6.2), mats.glassTower);
  core.position.y = h / 2;
  group.add(core);

  // Steel structural ribs
  for (const fx of [-w * 0.45, 0, w * 0.45]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, h + 0.6, 6.45), mats.steel);
    fin.position.set(fx, h / 2, 0);
    group.add(fin);
  }

  for (let wy = 3.2; wy < h - 1.5; wy += 3.0) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.35, 6.32), mats.signNeon);
    band.position.y = wy;
    group.add(band);
  }

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 3.2, 6), mats.steel);
  spire.position.y = h + 1.6;
  group.add(spire);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mats.taillight);
  beacon.position.y = h + 3.3;
  group.add(beacon);

  return group;
}

// ৩. মতিঝিল শাপলা চত্বর শ্বেতপদ্ম ভাস্কর্য
export function createShaplaChattarMonument(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.9, 0.85, 16), mats.metroConcrete);
  plinth.position.y = 0.42;
  group.add(plinth);

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.2, 16), mats.water);
  basin.position.y = 0.88;
  group.add(basin);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 2.1, 10), mats.panjabiWhite);
  stem.position.y = 1.9;
  group.add(stem);

  // 8 angled lotus petals radiating outward
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.1, 6), mats.panjabiWhite);
    petal.position.set(Math.cos(angle) * 0.95, 2.75, Math.sin(angle) * 0.95);
    petal.rotation.z = -Math.cos(angle) * 0.55;
    petal.rotation.x = Math.sin(angle) * 0.55;
    group.add(petal);
  }

  const bud = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.9, 8), mats.coinGold);
  bud.position.y = 3.55;
  group.add(bud);

  return group;
}

// ৪. ঢাবি কার্জন হল — লাল ইটের মুঘল-গথিক প্রাসাদ ও গম্বুজ
export function createCurzonHallFacade(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.4, 13.5), mats.dhakaCurzonBrick);
  hall.position.set(0, 2.7, 0);
  hall.castShadow = true;
  group.add(hall);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.42, 14.0), mats.sandstone);
  cornice.position.set(0, 5.4, 0);
  group.add(cornice);

  // Arched colonnade windows
  for (let z = -4.8; z <= 4.8; z += 2.4) {
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.25, 10), mats.panjabiWhite);
    arch.rotation.z = Math.PI / 2;
    arch.position.set(-2.85, 3.2, z);
    group.add(arch);

    const winGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 1.1), mats.lampGlow);
    winGlow.position.set(-2.82, 2.1, z);
    group.add(winGlow);
  }

  // Central octagonal clock dome + flanking chhatri domes
  const centralDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
    mats.sandstone,
  );
  centralDome.position.set(0, 5.6, 0);
  group.add(centralDome);

  for (const dz of [-4.6, 4.6]) {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.6, 8), mats.dhakaCurzonBrick);
    turret.position.set(-2.1, 6.2, dz);
    group.add(turret);

    const smallDome = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), mats.sandstone);
    smallDome.position.set(-2.1, 7.1, dz);
    group.add(smallDome);
  }

  return group;
}

// ৫. ফার্মগেট ও উত্তরার উড়াল মেট্রোরেল ভায়াডাক্ট (পথের ওপরে সেতু)
export function createDhakaMetroViaduct(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // Left and right concrete Y-piers outside the road
  [-9.2, 9.2].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 7.6, 10), mats.metroConcrete);
    pier.position.set(px, 3.8, 0);
    pier.castShadow = true;
    group.add(pier);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 2.2), mats.metroConcrete);
    cap.position.set(px, 7.6, 0);
    group.add(cap);
  });

  // Overhead concrete box-girder deck crossing X across the runner path
  const girder = new THREE.Mesh(new THREE.BoxGeometry(24, 1.25, 3.4), mats.metroConcrete);
  girder.position.set(0, 8.2, 0);
  girder.castShadow = true;
  group.add(girder);

  // Side parapet barriers + teal metro accent stripe
  [-1.55, 1.55].forEach((pz) => {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(24, 0.72, 0.26), mats.concrete);
    parapet.position.set(0, 9.1, pz);
    group.add(parapet);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 0.3), mats.metroTeal);
    stripe.position.set(0, 8.45, pz);
    group.add(stripe);
  });

  return group;
}

// মেট্রোরেল ট্রেন সেট (উড়ালপথে চলমান)
export function createDhakaMetroTrain(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.85, 2.15), mats.panjabiWhite);
  body.position.set(0, 0.95, 0);
  group.add(body);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.26, 2.0), mats.metroTeal);
  roof.position.set(0, 1.95, 0);
  group.add(roof);

  const tealStripe = new THREE.Mesh(new THREE.BoxGeometry(11.66, 0.42, 2.2), mats.metroTeal);
  tealStripe.position.set(0, 0.55, 0);
  group.add(tealStripe);

  const windowBand = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.58, 2.22), mats.lampGlow);
  windowBand.position.set(0, 1.22, 0);
  group.add(windowBand);

  const headNose = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), mats.metroTeal);
  headNose.scale.set(1.2, 0.95, 1.05);
  headNose.position.set(5.8, 0.95, 0);
  group.add(headNose);

  const headLamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), mats.headlight);
  headLamp.position.set(6.75, 0.85, 0.45);
  group.add(headLamp);

  return group;
}

// ৬. জাতীয় সংসদ ভবন — জ্যামিতিক কংক্রিট স্থাপত্য
export function createSangsadBhabanFacade(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.3, 14.0), mats.terracotta);
  base.position.y = 0.65;
  group.add(base);

  const centralBlock = new THREE.Mesh(new THREE.BoxGeometry(5.6, 8.2, 9.0), mats.sangsadConcrete);
  centralBlock.position.y = 5.4;
  centralBlock.castShadow = true;
  group.add(centralBlock);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 6.2), mats.sangsadConcrete);
  crown.position.y = 10.4;
  group.add(crown);

  for (const sz of [-5.8, 5.8]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 6.4, 3.2), mats.sangsadConcrete);
    wing.position.set(0.3, 4.4, sz);
    group.add(wing);

    const oculus = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.22, 8, 18), mats.lampGlow);
    oculus.rotation.y = Math.PI / 2;
    oculus.position.set(-2.15, 5.2, sz);
    group.add(oculus);
  }

  // Iconic giant geometric front circular/diamond portal
  const mainCircle = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.3, 8, 22), mats.lampGlow);
  mainCircle.rotation.y = Math.PI / 2;
  mainCircle.position.set(-2.82, 5.8, 0);
  group.add(mainCircle);

  return group;
}

// ৭. হাতিরঝিল আর্চ সেতু ও আলোকিত রিব
export function createHatirjheelArchBridge(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const spanArch = new THREE.Mesh(
    new THREE.TorusGeometry(6.6, 0.34, 8, 26, Math.PI),
    mats.signNeon,
  );
  spanArch.rotation.y = Math.PI / 2;
  spanArch.position.set(0, 0.4, 0);
  group.add(spanArch);

  const outerArch = new THREE.Mesh(
    new THREE.TorusGeometry(7.25, 0.22, 8, 26, Math.PI),
    mats.metroTeal,
  );
  outerArch.rotation.y = Math.PI / 2;
  outerArch.position.set(0, 0.4, 0);
  group.add(outerArch);

  for (let i = -3; i <= 3; i++) {
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 6), mats.steel);
    hanger.position.set(0, 3.1, i * 1.45);
    group.add(hanger);
  }

  return group;
}

// ৮. মিরপুর-১০ ও শেরেবাংলা স্টেডিয়াম ফ্লাডলাইট টাওয়ার
export function createStadiumFloodlightTower(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 13.5, 8), mats.steel);
  mast.position.y = 6.75;
  group.add(mast);

  const headFrame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 4.4), mats.steel);
  headFrame.position.set(-0.2, 13.6, 0);
  headFrame.rotation.z = 0.25;
  group.add(headFrame);

  for (let row = -0.8; row <= 0.8; row += 0.8) {
    for (let col = -1.5; col <= 1.5; col += 1.0) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mats.headlight);
      bulb.position.set(-0.5, 13.6 + row, col);
      group.add(bulb);
    }
  }

  return group;
}

// ৯. উত্তরা দিয়াবাড়ির শুভ্র কাশবন
export function createKashbonCluster(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  for (let i = 0; i < 6; i++) {
    const z = (i - 2.5) * 0.72;
    const x = ((i * 19) % 7 - 3) * 0.14;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.1, 5), mats.bioPlant);
    stalk.position.set(x, 1.05, z);
    stalk.rotation.z = ((i % 2) * 2 - 1) * 0.12;
    group.add(stalk);

    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.75, 6), mats.kashbonWhite);
    plume.position.set(x + ((i % 2) * 2 - 1) * 0.12, 2.2, z);
    plume.rotation.z = ((i % 2) * 2 - 1) * 0.18;
    group.add(plume);
  }

  return group;
}

// ১০. সাভার জাতীয় স্মৃতিসৌধ — ৭ স্তরের অমর স্মারক
export function createSavarMartyrsMemorial(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const plaza = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.7, 9.6), mats.terracotta);
  plaza.position.y = 0.35;
  group.add(plaza);

  const stairs = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 8.4), mats.sangsadConcrete);
  stairs.position.y = 0.92;
  group.add(stairs);

  // 7 soaring stepped triangular concrete planes
  for (let tier = 0; tier < 7; tier++) {
    const h = 4.6 + tier * 1.45;
    const spreadZ = 6.2 - tier * 0.72;
    const thicknessX = 0.42;
    const pairOffset = (tier - 3) * 0.52;

    const plane = new THREE.Mesh(new THREE.ConeGeometry(spreadZ * 0.45, h, 4), mats.sangsadConcrete);
    plane.scale.set(thicknessX / (spreadZ * 0.45), 1, 1);
    plane.rotation.y = Math.PI / 4;
    plane.position.set(pairOffset * 0.35, 1.1 + h / 2, 0);
    plane.castShadow = true;
    group.add(plane);
  }

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mats.lampGlow);
  beacon.position.set(0, 14.5, 0);
  group.add(beacon);

  return group;
}

// =====================================================================
// ৫ নতুন জেলার (সিলেট, রাজশাহী, যশোর, নাটোর, সাতক্ষীরা) স্বতন্ত্র ৩ডি স্থাপত্য
// =====================================================================

// সিলেট: ক্বীন ব্রিজের লোহার ধনুক-খিলান ও আলী আমজাদের ঘড়িঘর
export function createSylhetHeritageCluster(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // ক্বীন ব্রিজের লাল-লোহার ধনুক খিলান
  const arch = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.24, 8, 22, Math.PI), mats.keaneIronRed);
  arch.rotation.y = Math.PI / 2;
  arch.position.set(0, 0.2, 0);
  group.add(arch);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 9.4), mats.steel);
  deck.position.y = 0.2;
  group.add(deck);

  // আলী আমজাদের ঘড়িঘর স্তম্ভ ও লাল গম্বুজ
  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.4, 2.1), mats.panjabiWhite);
  towerBase.position.set(1.9, 2.2, -3.2);
  towerBase.castShadow = true;
  group.add(towerBase);

  const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.3, 6), mats.keaneIronRed);
  clockRoof.position.set(1.9, 5.55, -3.2);
  group.add(clockRoof);

  const clockDial = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 14), mats.lampGlow);
  clockDial.rotation.z = Math.PI / 2;
  clockDial.position.set(0.84, 3.6, -3.2);
  group.add(clockDial);

  return group;
}

// সিলেট: ধাপকাটা মালনীছড়া-লাক্কাতুরা সবুজ চা বাগান ও সাদা পাথর
export function createSylhetTeaAndStoneCluster(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // ২ ধাপের সবুজ চা-টিলা
  for (let tier = 0; tier < 2; tier++) {
    const terrace = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8 - tier * 0.75, 3.3 - tier * 0.75, 1.35, 10),
      mats.teaLeafGreen,
    );
    terrace.position.set(tier * 0.55, 0.65 + tier * 1.15, -1.6);
    group.add(terrace);
  }

  // ছায়াবৃক্ষ
  const shadeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 3.8, 7), mats.bark);
  shadeTrunk.position.set(0.5, 3.2, -1.6);
  group.add(shadeTrunk);
  const shadeCanopy = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 8), mats.foliage);
  shadeCanopy.scale.set(1.3, 0.55, 1.2);
  shadeCanopy.position.set(0.5, 5.2, -1.6);
  group.add(shadeCanopy);

  // ভোলাগঞ্জ সাদা পাথরের স্তূপ
  for (let i = 0; i < 4; i++) {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.55 + (i % 2) * 0.26, 0),
      mats.sadaPathorWhite,
    );
    rock.scale.set(1.25, 0.75, 1.0);
    rock.position.set(-0.6 + (i % 2) * 1.1, 0.4, 2.2 + i * 0.9);
    group.add(rock);
  }

  return group;
}

// রাজশাহী: বরেন্দ্র জাদুঘর / বাঘা মসজিদ পোড়ামাটি ও পুঠিয়া রাজবাড়ী
export function createRajshahiHeritageFacade(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.6, 8.2), mats.terracotta);
  body.position.y = 2.3;
  body.castShadow = true;
  group.add(body);

  const portico = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 3.2), mats.rajbariCream);
  portico.position.set(-1.3, 1.7, 0);
  group.add(portico);

  // তিন-গম্বুজ (বাঘা মসজিদ ও পুঠিয়া ঐতিহ্য)
  for (const dz of [-2.4, 0, 2.4]) {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(dz === 0 ? 1.15 : 0.85, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      mats.rajbariCream,
    );
    dome.position.set(0, 4.6, dz);
    group.add(dome);
  }

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 8), mats.coinGold);
  spire.position.set(0, 5.85, 0);
  group.add(spire);

  return group;
}

// রাজশাহী ও সাতক্ষীরা: সোনালী আমগাছ (চারঘাট / তালা হিমসাগর)
export function createMangoOrchardTree(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 3.0, 8), mats.bark);
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  group.add(trunk);

  const crown = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), mats.teaLeafGreen);
  crown.scale.set(1.2, 0.95, 1.15);
  crown.position.y = 3.8;
  crown.castShadow = true;
  group.add(crown);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const mango = new THREE.Mesh(new THREE.SphereGeometry(0.21, 7, 7), mats.mangoGold);
    mango.scale.set(0.85, 1.25, 0.85);
    mango.position.set(Math.cos(angle) * 1.45, 3.0 + (i % 2) * 0.4, Math.sin(angle) * 1.45);
    group.add(mango);
  }

  return group;
}

// যশোর: ঐতিহাসিক যশোর রোডের শতবর্ষী রেইনট্রি ও গদখালী ফুলের বাগান + খেজুর গাছ
export function createJashoreFlowerAndPalmCluster(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // খেজুর গাছ ও মাটির রসের ভাঁড়
  const palmTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 5.2, 8), mats.khejurBark);
  palmTrunk.position.set(0.6, 2.6, -2.5);
  palmTrunk.rotation.z = 0.08;
  group.add(palmTrunk);

  for (let f = 0; f < 5; f++) {
    const frond = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.32), mats.foliage);
    frond.position.set(0.4, 5.25, -2.5);
    frond.rotation.y = (f / 5) * Math.PI * 2;
    frond.rotation.z = -0.35;
    group.add(frond);
  }

  const clayPot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mats.terracotta);
  clayPot.position.set(0.28, 4.35, -2.5);
  group.add(clayPot);

  // গদখালীর গাঁদা ও গোলাপ ফুলের বেড
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 5.4), mats.foliage);
  bed.position.set(-0.2, 0.18, 2.1);
  group.add(bed);

  for (let i = 0; i < 6; i++) {
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 7, 7),
      i % 2 === 0 ? mats.marigoldOrange : mats.roseRed,
    );
    flower.position.set(-0.6 + (i % 2) * 0.85, 0.52, 0.6 + i * 0.65);
    group.add(flower);
  }

  return group;
}

// নাটোর: উত্তরা গণভবন / রানী ভবানী রাজবাড়ী তোরণ ও দিঘি
export function createNatorePalaceCluster(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const palace = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 7.6), mats.rajbariCream);
  palace.position.y = 2.2;
  palace.castShadow = true;
  group.add(palace);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.8, 8.2), mats.terracotta);
  plinth.position.y = 0.4;
  group.add(plinth);

  const centralDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.sandstone,
  );
  centralDome.position.y = 4.4;
  group.add(centralDome);

  const clockMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 12), mats.lampGlow);
  clockMedallion.rotation.z = Math.PI / 2;
  clockMedallion.position.set(-1.72, 3.3, 0);
  group.add(clockMedallion);

  return group;
}

// সাতক্ষীরা: চিংড়ি ঘেরের বাঁধ, স্লুইস গেট ও নকিপুর জমিদার বাড়ি খিলান
export function createSatkhiraGherAndHeritage(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // চিংড়ি ঘেরের জল ও আইল বাঁধ
  const gherPool = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 8.8), mats.beelWater);
  gherPool.rotation.x = -Math.PI / 2;
  gherPool.position.set(1.4, 0.08, 0);
  group.add(gherPool);

  const dike = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 9.2), mats.shrimpEmbankment);
  dike.position.set(-1.3, 0.27, 0);
  group.add(dike);

  // বাঁশের ঘের-মাচা ও টিনের ছাউনি
  const hutBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.8, 2.2), mats.bamboo);
  hutBase.position.set(0.6, 1.1, -2.1);
  group.add(hutBase);

  const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.1, 4), mats.tinRoof);
  hutRoof.rotation.y = Math.PI / 4;
  hutRoof.position.set(0.6, 2.45, -2.1);
  group.add(hutRoof);

  return group;
}

// বাগেরহাট: খান জাহান আলী (রহ.) একগম্বুজ মাজার ও ঠাকুর দিঘির পাড়
export function createBagerhatMosqueShrineCluster(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // ঠাকুর দিঘি / ঘোড়া দিঘির শান্ত জলরাশি ও সিঁড়ি ঘাট
  const dighi = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 9.2), mats.beelWater);
  dighi.rotation.x = -Math.PI / 2;
  dighi.position.set(1.5, 0.08, 0);
  group.add(dighi);

  const ghatSteps = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 4.4), mats.terracotta);
  ghatSteps.position.set(-1.35, 0.22, 0);
  group.add(ghatSteps);

  // সুলতানি পোড়ামাটির বর্গাকার মাজার / একগম্বুজ মসজিদ কাঠামো
  const shrineWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 3.8), mats.terracotta);
  shrineWall.position.set(0.3, 1.8, -2.2);
  shrineWall.castShadow = true;
  group.add(shrineWall);

  // বাঁকানো কার্নিশ ও চার কোণের অষ্টভুজ বুরুজ
  [-1.6, 1.6].forEach((ox) => {
    [-1.7, 1.7].forEach((oz) => {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.1, 8), mats.terracotta);
      turret.position.set(0.3 + ox, 2.05, -2.2 + oz);
      group.add(turret);
    });
  });

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.sandstone,
  );
  dome.position.set(0.3, 3.55, -2.2);
  group.add(dome);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 8), mats.coinGold);
  finial.position.set(0.3, 4.95, -2.2);
  group.add(finial);

  return group;
}

// বাগেরহাট: মোংলা সমুদ্র বন্দরের গ্যান্ট্রি ক্রেন ও কন্টেইনার ইয়ার্ড
export function createMonglaPortCrane(mats: KhulnaMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // লাল-সাদা বন্দরের গ্যান্ট্রি ক্রেন টাওয়ার
  [-1.4, 1.4].forEach((zOff) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.6, 0.45), mats.truckOrange);
    leg.position.set(0.5, 3.8, zOff);
    leg.castShadow = true;
    group.add(leg);
  });

  const boom = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.52, 0.68), mats.hazardYellow);
  boom.position.set(-1.6, 7.4, 0);
  group.add(boom);

  const containerA = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 4.4), mats.carBlue);
  containerA.position.set(1.2, 0.85, 2.6);
  containerA.castShadow = true;
  group.add(containerA);

  const containerB = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.65, 4.0), mats.busRed);
  containerB.position.set(1.2, 2.52, 2.6);
  group.add(containerB);

  return group;
}



