import * as THREE from 'three';

export interface WeatherParticleUpdateParams {
  rainMix: number;
  fogMix: number;
  stormMix: number;
  dustMix?: number;
  heatMix?: number;
  windForceX?: number;
  lightningFlash: number;
  currentSpeed: number;
  speedNorm?: number;
  isPlaying: boolean;
  lowEndMode: boolean;
}

export class WeatherParticleController {
  private scene: THREE.Scene;
  private rainLines: THREE.LineSegments;
  private rainCount = 420;

  private fogWisps: THREE.Points;
  private fogCount = 72;
  private fogTexture: THREE.CanvasTexture;

  private dustPoints: THREE.Points;
  private dustCount = 140;
  private dustTexture: THREE.CanvasTexture;

  private heatPoints: THREE.Points;
  private heatCount = 64;
  private heatTexture: THREE.CanvasTexture;

  private lightningBolt: THREE.LineSegments;
  private boltSegmentCount = 14;
  private clock = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // 1. Dynamic Rain & Storm Streaks
    const rainPos = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      const rx = (Math.random() - 0.5) * 30;
      const ry = Math.random() * 15;
      const rz = 8 - Math.random() * 62;
      rainPos[i * 6] = rx;
      rainPos[i * 6 + 1] = ry;
      rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.14;
      rainPos[i * 6 + 4] = ry - 0.9;
      rainPos[i * 6 + 5] = rz + 0.18;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xcbeafe,
      transparent: true,
      opacity: 0,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);

    // 2. Volumetric Drifting Fog Wisps (scales up in thickness with landmark + speed)
    const fogCanvas = document.createElement('canvas');
    fogCanvas.width = 64;
    fogCanvas.height = 64;
    const fctx = fogCanvas.getContext('2d');
    if (fctx) {
      const g = fctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      g.addColorStop(0, 'rgba(226, 232, 240, 0.78)');
      g.addColorStop(0.45, 'rgba(203, 213, 225, 0.38)');
      g.addColorStop(1, 'rgba(203, 213, 225, 0)');
      fctx.fillStyle = g;
      fctx.fillRect(0, 0, 64, 64);
    }
    this.fogTexture = new THREE.CanvasTexture(fogCanvas);
    const fogPos = new Float32Array(this.fogCount * 3);
    for (let i = 0; i < this.fogCount; i++) {
      fogPos[i * 3] = (Math.random() - 0.5) * 26;
      fogPos[i * 3 + 1] = 0.7 + Math.random() * 4.1;
      fogPos[i * 3 + 2] = 6 - Math.random() * 78;
    }
    const fogGeo = new THREE.BufferGeometry();
    fogGeo.setAttribute('position', new THREE.BufferAttribute(fogPos, 3));
    const fogMat = new THREE.PointsMaterial({
      map: this.fogTexture,
      color: 0xdbeafe,
      size: 6.5,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.fogWisps = new THREE.Points(fogGeo, fogMat);
    this.fogWisps.visible = false;
    this.fogWisps.frustumCulled = false;
    this.scene.add(this.fogWisps);

    // 3. Landmark Floating Urban Dust Motes (Shibbari, Moylapota, Sonadanga, Shipyard)
    const dustCanvas = document.createElement('canvas');
    dustCanvas.width = 32;
    dustCanvas.height = 32;
    const dctx = dustCanvas.getContext('2d');
    if (dctx) {
      const g = dctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      g.addColorStop(0, 'rgba(253, 230, 178, 0.95)');
      g.addColorStop(0.5, 'rgba(217, 179, 130, 0.45)');
      g.addColorStop(1, 'rgba(217, 179, 130, 0)');
      dctx.fillStyle = g;
      dctx.fillRect(0, 0, 32, 32);
    }
    this.dustTexture = new THREE.CanvasTexture(dustCanvas);
    const dustPos = new Float32Array(this.dustCount * 3);
    for (let i = 0; i < this.dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 18;
      dustPos[i * 3 + 1] = 0.2 + Math.random() * 4.5;
      dustPos[i * 3 + 2] = 6 - Math.random() * 72;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: this.dustTexture,
      color: 0xfde68a,
      size: 0.34,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.dustPoints.visible = false;
    this.dustPoints.frustumCulled = false;
    this.scene.add(this.dustPoints);

    // 4. Rising Tropical Heat-Distortion Shimmer Wisps (Sundarbans)
    const heatCanvas = document.createElement('canvas');
    heatCanvas.width = 64;
    heatCanvas.height = 64;
    const hctx = heatCanvas.getContext('2d');
    if (hctx) {
      const g = hctx.createRadialGradient(32, 32, 2, 32, 32, 28);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      g.addColorStop(0.45, 'rgba(251, 146, 60, 0.2)');
      g.addColorStop(1, 'rgba(251, 146, 60, 0)');
      hctx.fillStyle = g;
      hctx.fillRect(0, 0, 64, 64);
    }
    this.heatTexture = new THREE.CanvasTexture(heatCanvas);
    const heatPos = new Float32Array(this.heatCount * 3);
    for (let i = 0; i < this.heatCount; i++) {
      heatPos[i * 3] = (Math.random() - 0.5) * 20;
      heatPos[i * 3 + 1] = Math.random() * 4.2;
      heatPos[i * 3 + 2] = 4 - Math.random() * 68;
    }
    const heatGeo = new THREE.BufferGeometry();
    heatGeo.setAttribute('position', new THREE.BufferAttribute(heatPos, 3));
    const heatMat = new THREE.PointsMaterial({
      map: this.heatTexture,
      color: 0xfef08a,
      size: 2.35,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.heatPoints = new THREE.Points(heatGeo, heatMat);
    this.heatPoints.visible = false;
    this.heatPoints.frustumCulled = false;
    this.scene.add(this.heatPoints);

    // 5. 3D Jagged Storm Lightning Bolt
    const boltPos = new Float32Array(this.boltSegmentCount * 6);
    const boltGeo = new THREE.BufferGeometry();
    boltGeo.setAttribute('position', new THREE.BufferAttribute(boltPos, 3));
    const boltMat = new THREE.LineBasicMaterial({
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0,
    });
    this.lightningBolt = new THREE.LineSegments(boltGeo, boltMat);
    this.lightningBolt.visible = false;
    this.lightningBolt.frustumCulled = false;
    this.scene.add(this.lightningBolt);
    this.regenerateBolt();
  }

  public triggerLightningStrike() {
    this.regenerateBolt();
  }

  private regenerateBolt() {
    const pos = this.lightningBolt.geometry.attributes.position as THREE.BufferAttribute;
    let x = (Math.random() - 0.5) * 24;
    let y = 26;
    const z = -38 - Math.random() * 44;

    // 10 main trunk segments + 4 jagged side forks
    for (let i = 0; i < 10; i++) {
      const nextX = x + (Math.random() - 0.5) * 3.8;
      const nextY = y - 2.35;
      pos.setXYZ(i * 2, x, y, z);
      pos.setXYZ(i * 2 + 1, nextX, nextY, z);
      x = nextX;
      y = nextY;
    }
    for (let b = 10; b < this.boltSegmentCount; b++) {
      const srcIdx = (2 + (b - 10) * 2) * 2 + 1;
      const sx = pos.getX(srcIdx);
      const sy = pos.getY(srcIdx);
      const sz = pos.getZ(srcIdx);
      pos.setXYZ(b * 2, sx, sy, sz);
      pos.setXYZ(
        b * 2 + 1,
        sx + (b % 2 === 0 ? 1 : -1) * (1.8 + Math.random() * 2.2),
        sy - 1.9 - Math.random() * 1.4,
        sz,
      );
    }
    pos.needsUpdate = true;
  }

  public update(dt: number, params: WeatherParticleUpdateParams) {
    this.clock += dt;
    const {
      rainMix,
      fogMix,
      stormMix,
      dustMix = 0,
      heatMix = 0,
      windForceX = 0,
      lightningFlash,
      currentSpeed,
      speedNorm = 0,
      isPlaying,
      lowEndMode,
    } = params;

    // Rain & Storm Streaks — density, streak length, and opacity intensify with speed + global wind
    const rainMat = this.rainLines.material as THREE.LineBasicMaterial;
    if (rainMix > 0.03) {
      this.rainLines.visible = true;
      const densityRatio = THREE.MathUtils.clamp(
        0.42 + rainMix * 0.34 + speedNorm * 0.28,
        0.35,
        1,
      );
      const maxCount = lowEndMode ? Math.floor(this.rainCount * 0.5) : this.rainCount;
      const activeCount = Math.max(40, Math.floor(maxCount * densityRatio));
      this.rainLines.geometry.setDrawRange(0, activeCount * 2);

      rainMat.opacity = Math.min(
        0.92,
        rainMix * (0.46 + stormMix * 0.22) + speedNorm * 0.14,
      );
      const pos = this.rainLines.geometry.attributes.position as THREE.BufferAttribute;
      const dropSpeed = 24 + stormMix * 12 + speedNorm * 8;
      const windVx = windForceX !== 0 ? windForceX * 5.2 : -(2.2 + stormMix * 5.6 + speedNorm * 2.4);
      const slantX = windForceX !== 0 ? windForceX * 0.28 : -(0.14 + stormMix * 0.26 + speedNorm * 0.12);
      const streakY = 0.88 + speedNorm * 0.55 + stormMix * 0.28;
      const streakZ = 0.18 + speedNorm * 0.22;
      const zSpeed = isPlaying ? currentSpeed * (0.88 + speedNorm * 0.14) : 4;

      for (let i = 0; i < activeCount; i++) {
        let x = pos.getX(i * 2) + windVx * dt;
        let y = pos.getY(i * 2) - dropSpeed * dt;
        let z = pos.getZ(i * 2) + zSpeed * dt;
        if (y < 0 || z > 11 || x < -17 || x > 17) {
          x = (Math.random() - 0.5) * 30;
          y = 12 + Math.random() * 5;
          z = 8 - Math.random() * 62;
        }
        pos.setXYZ(i * 2, x, y, z);
        pos.setXYZ(i * 2 + 1, x + slantX, y - streakY, z + streakZ);
      }
      pos.needsUpdate = true;
    } else {
      this.rainLines.visible = false;
    }

    // Thick Volumetric Fog Wisps — size, count, and opacity scale up with speed
    const fogMat = this.fogWisps.material as THREE.PointsMaterial;
    if (fogMix > 0.04) {
      this.fogWisps.visible = true;
      const fogRatio = THREE.MathUtils.clamp(0.5 + fogMix * 0.26 + speedNorm * 0.26, 0.45, 1);
      const maxFog = lowEndMode ? Math.floor(this.fogCount * 0.55) : this.fogCount;
      const activeFog = Math.max(18, Math.floor(maxFog * fogRatio));
      this.fogWisps.geometry.setDrawRange(0, activeFog);

      fogMat.size = 6.2 + Math.min(3.8, fogMix * 1.9 + speedNorm * 1.6);
      fogMat.opacity = Math.min(
        0.66,
        fogMix * (lowEndMode ? 0.26 : 0.36) + speedNorm * 0.1,
      );
      const fPos = this.fogWisps.geometry.attributes.position as THREE.BufferAttribute;
      const driftZ = isPlaying ? currentSpeed * (0.72 + speedNorm * 0.15) : 3.5;

      for (let i = 0; i < activeFog; i++) {
        let x = fPos.getX(i) + Math.sin(i * 1.7 + fogMix * 4) * 0.65 * dt;
        let z = fPos.getZ(i) + driftZ * dt;
        if (z > 10) {
          x = (Math.random() - 0.5) * 26;
          z = -70 - Math.random() * 16;
        }
        fPos.setX(i, x);
        fPos.setZ(i, z);
      }
      fPos.needsUpdate = true;
    } else {
      this.fogWisps.visible = false;
    }

    // Storm Lightning Fork Visibility
    const boltMat = this.lightningBolt.material as THREE.LineBasicMaterial;
    if (lightningFlash > 0.14) {
      this.lightningBolt.visible = true;
      boltMat.opacity = Math.min(1, lightningFlash * 1.15);
    } else {
      this.lightningBolt.visible = false;
    }

    // Floating Urban Dust Particles (Shibbari, Moylapota, Sonadanga, Shipyard)
    const dustMat = this.dustPoints.material as THREE.PointsMaterial;
    if (dustMix > 0.04) {
      this.dustPoints.visible = true;
      const maxDust = lowEndMode ? Math.floor(this.dustCount * 0.5) : this.dustCount;
      const activeDust = Math.max(20, Math.floor(maxDust * Math.min(1, 0.35 + dustMix * 0.65)));
      this.dustPoints.geometry.setDrawRange(0, activeDust);
      dustMat.opacity = Math.min(0.62, dustMix * (0.34 + speedNorm * 0.18));
      const dPos = this.dustPoints.geometry.attributes.position as THREE.BufferAttribute;
      const driftZ = isPlaying ? currentSpeed * 0.78 : 3.2;
      for (let i = 0; i < activeDust; i++) {
        let x = dPos.getX(i) + Math.sin(this.clock * 2.2 + i * 1.3) * 0.85 * dt;
        let y = dPos.getY(i) + Math.cos(this.clock * 1.9 + i) * 0.35 * dt;
        let z = dPos.getZ(i) + driftZ * dt;
        if (z > 10 || y < 0.1 || y > 5.4) {
          x = (Math.random() - 0.5) * 18;
          y = 0.25 + Math.random() * 4.2;
          z = -66 - Math.random() * 14;
        }
        dPos.setXYZ(i, x, y, z);
      }
      dPos.needsUpdate = true;
    } else {
      this.dustPoints.visible = false;
    }

    // Rising Heat-Distortion Thermal Wisps (Sundarbans)
    const heatMat = this.heatPoints.material as THREE.PointsMaterial;
    if (heatMix > 0.08) {
      this.heatPoints.visible = true;
      const maxHeat = lowEndMode ? Math.floor(this.heatCount * 0.55) : this.heatCount;
      const activeHeat = Math.max(16, Math.floor(maxHeat * Math.min(1, 0.4 + heatMix * 0.6)));
      this.heatPoints.geometry.setDrawRange(0, activeHeat);
      heatMat.opacity = Math.min(0.36, heatMix * (lowEndMode ? 0.22 : 0.3));
      const hPos = this.heatPoints.geometry.attributes.position as THREE.BufferAttribute;
      const driftZ = isPlaying ? currentSpeed * 0.72 : 2.6;
      for (let i = 0; i < activeHeat; i++) {
        let x = hPos.getX(i) + Math.sin(this.clock * 4.5 + i * 0.9) * 1.05 * dt;
        let y = hPos.getY(i) + (1.45 + heatMix * 1.1) * dt;
        let z = hPos.getZ(i) + driftZ * dt;
        if (y > 4.6 || z > 10) {
          x = (Math.random() - 0.5) * 20;
          y = 0.08 + Math.random() * 0.4;
          z = -62 - Math.random() * 16;
        }
        hPos.setXYZ(i, x, y, z);
      }
      hPos.needsUpdate = true;
    } else {
      this.heatPoints.visible = false;
    }
  }

  public dispose() {
    this.rainLines.geometry.dispose();
    (this.rainLines.material as THREE.Material).dispose();
    this.fogWisps.geometry.dispose();
    (this.fogWisps.material as THREE.Material).dispose();
    this.fogTexture.dispose();
    this.dustPoints.geometry.dispose();
    (this.dustPoints.material as THREE.Material).dispose();
    this.dustTexture.dispose();
    this.heatPoints.geometry.dispose();
    (this.heatPoints.material as THREE.Material).dispose();
    this.heatTexture.dispose();
    this.lightningBolt.geometry.dispose();
    (this.lightningBolt.material as THREE.Material).dispose();
  }
}
