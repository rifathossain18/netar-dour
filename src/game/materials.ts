import * as THREE from 'three';
import type {DistrictId, RunnerOutfitId} from '../types/game';

export interface KhulnaMaterialLibrary {
  asphalt: THREE.MeshStandardMaterial;
  bridgeDeck: THREE.MeshStandardMaterial;
  sundarbanDeck: THREE.MeshStandardMaterial;
  curbBrick: THREE.MeshStandardMaterial;
  sidewalkTile: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  waterUniforms: {uTime: {value: number}; uNight: {value: number}};
  terracotta: THREE.MeshStandardMaterial;
  sandstone: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  rickshawHood: THREE.MeshStandardMaterial;
  rickshawBody: THREE.MeshStandardMaterial;
  easyBikeGreen: THREE.MeshStandardMaterial;
  easyBikeYellow: THREE.MeshStandardMaterial;
  bamboo: THREE.MeshStandardMaterial;
  teaWood: THREE.MeshStandardMaterial;
  tinRoof: THREE.MeshStandardMaterial;
  hazardYellow: THREE.MeshStandardMaterial;
  jerseyGreen: THREE.MeshStandardMaterial;
  jerseyRed: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  darkHair: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  krishnachura: THREE.MeshStandardMaterial;
  bioPlant: THREE.MeshStandardMaterial;
  headlight: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  signNeon: THREE.MeshStandardMaterial;
  coinGold: THREE.MeshStandardMaterial;
  sundariAura: THREE.MeshStandardMaterial;
  magnetCyan: THREE.MeshStandardMaterial;
  busRed: THREE.MeshStandardMaterial;
  carSilver: THREE.MeshStandardMaterial;
  carBlue: THREE.MeshStandardMaterial;
  truckOrange: THREE.MeshStandardMaterial;
  taillight: THREE.MeshStandardMaterial;
  waveFoam: THREE.MeshStandardMaterial;
  monkeyFur: THREE.MeshStandardMaterial;
  panjabiWhite: THREE.MeshStandardMaterial;
  vestBlack: THREE.MeshStandardMaterial;
  policeKhaki: THREE.MeshStandardMaterial;
  policeNavy: THREE.MeshStandardMaterial;
  lathiWood: THREE.MeshStandardMaterial;
  chorStripe: THREE.MeshStandardMaterial;
  sunglassLens: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  icySlick: THREE.MeshStandardMaterial;
  dhakaCurzonBrick: THREE.MeshStandardMaterial;
  glassTower: THREE.MeshStandardMaterial;
  metroConcrete: THREE.MeshStandardMaterial;
  metroTeal: THREE.MeshStandardMaterial;
  sangsadConcrete: THREE.MeshStandardMaterial;
  kashbonWhite: THREE.MeshStandardMaterial;
  teaLeafGreen: THREE.MeshStandardMaterial;
  sadaPathorWhite: THREE.MeshStandardMaterial;
  keaneIronRed: THREE.MeshStandardMaterial;
  rajbariCream: THREE.MeshStandardMaterial;
  mangoGold: THREE.MeshStandardMaterial;
  marigoldOrange: THREE.MeshStandardMaterial;
  roseRed: THREE.MeshStandardMaterial;
  khejurBark: THREE.MeshStandardMaterial;
  beelWater: THREE.MeshStandardMaterial;
  shrimpEmbankment: THREE.MeshStandardMaterial;
  outfitTorsoMats: Record<RunnerOutfitId, THREE.MeshStandardMaterial>;
  outfitVestMats: Record<RunnerOutfitId, THREE.MeshStandardMaterial>;
  billboardFaces: THREE.MeshStandardMaterial[];
  dhakaBillboardFaces: THREE.MeshStandardMaterial[];
  districtBillboardFaces: Record<DistrictId, THREE.MeshStandardMaterial[]>;
  dispose: () => void;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

export function createKhulnaMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): KhulnaMaterialLibrary {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures: THREE.Texture[] = [];

  // 1. Realistic Khulna Asphalt Road Texture (3 lanes, tire wear & crosswalk marks)
  const asphaltTex = makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#242931';
      ctx.fillRect(0, 0, w, h);
      // Subtle tire wear bands down each of the 3 lanes
      [w * 0.21, w * 0.5, w * 0.79].forEach((lx) => {
        const g = ctx.createLinearGradient(lx - 38, 0, lx + 38, 0);
        g.addColorStop(0, 'rgba(15,18,22,0)');
        g.addColorStop(0.5, 'rgba(12,15,20,0.34)');
        g.addColorStop(1, 'rgba(15,18,22,0)');
        ctx.fillStyle = g;
        ctx.fillRect(lx - 38, 0, 76, h);
      });
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const v = 30 + Math.floor(Math.random() * 28);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(x, y, 2, 2);
      }
      // Yellow outer shoulder lines + red-white Khulna edge curbs
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(22, 0, 10, h);
      ctx.fillRect(w - 32, 0, 10, h);
      // Dashed lane dividers (3 lanes -> dividers at 1/3 and 2/3)
      ctx.fillStyle = '#e2e8f0';
      for (let y = 16; y < h; y += 96) {
        ctx.fillRect(Math.floor(w / 3) - 4, y, 8, 52);
        ctx.fillRect(Math.floor((2 * w) / 3) - 4, y, 8, 52);
      }
      // Subtle zebra crosswalk near bottom edge
      ctx.fillStyle = 'rgba(241, 245, 249, 0.45)';
      for (let x = 52; x < w - 52; x += 48) {
        ctx.fillRect(x, h - 46, 24, 34);
      }
    },
    maxAniso,
    1,
    2,
  );
  textures.push(asphaltTex);

  // 2. Rupsha Bridge Concrete Deck Texture
  const bridgeTex = makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#3b4252';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
        ctx.fillRect(0, y, w, 5);
      }
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(20, 0, 12, h);
      ctx.fillRect(w - 32, 0, 12, h);
      ctx.fillStyle = '#f8fafc';
      for (let y = 12; y < h; y += 84) {
        ctx.fillRect(Math.floor(w / 3) - 4, y, 8, 44);
        ctx.fillRect(Math.floor((2 * w) / 3) - 4, y, 8, 44);
      }
    },
    maxAniso,
    1,
    2,
  );
  textures.push(bridgeTex);

  // 3. Sundarbans Mangrove Trail Texture
  const sundarbanTex = makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#2d241c';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        ctx.fillStyle = y % 64 === 0 ? '#3f2e21' : '#35261b';
        ctx.fillRect(28, y + 2, w - 56, 28);
      }
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, 28, h);
      ctx.fillRect(w - 28, 0, 28, h);
      ctx.fillStyle = 'rgba(45, 212, 191, 0.45)';
      ctx.fillRect(24, 0, 6, h);
      ctx.fillRect(w - 30, 0, 6, h);
    },
    maxAniso,
    1,
    2,
  );
  textures.push(sundarbanTex);

  // 4. Bangladeshi Rickshaw Folk Art Canopy Texture
  const hoodTex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#059669';
      ctx.fillRect(0, 28, w, 46);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 74, w, 16);
      ctx.fillRect(0, 166, w, 16);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 182, w, 42);
      for (let x = 24; x < w; x += 48) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(x, 108);
        ctx.lineTo(x + 14, 128);
        ctx.lineTo(x, 148);
        ctx.lineTo(x - 14, 128);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(x, 128, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    maxAniso,
    1,
    1,
  );
  textures.push(hoodTex);

  // 5. Terracotta Brick Texture for Khulna Buildings, KUET, Mills & Shat Gombuj Heritage
  const brickTex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(0, 0, w, h);
      const rowH = 24;
      const brickW = 48;
      for (let y = 0; y < h; y += rowH) {
        const offset = (y / rowH) % 2 === 0 ? 0 : brickW / 2;
        for (let x = -brickW; x < w + brickW; x += brickW) {
          const shade = 140 + Math.floor(Math.random() * 34);
          ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.36)}, ${Math.floor(shade * 0.2)})`;
          ctx.fillRect(x + offset + 2, y + 2, brickW - 4, rowH - 4);
        }
      }
    },
    maxAniso,
    2,
    2,
  );
  textures.push(brickTex);

  // 6. Khulna Red-White Curb & Sidewalk Paver Texture
  const sidewalkTex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        for (let x = 0; x < w; x += 32) {
          const v = 135 + ((x + y) % 64 === 0 ? 18 : -8);
          ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 8})`;
          ctx.fillRect(x + 1, y + 1, 30, 30);
        }
      }
    },
    maxAniso,
    2,
    4,
  );
  textures.push(sidewalkTex);

  // 7. Corrugated Tin Awning Texture (for Dakbangla Bazaar & Tea Stalls)
  const tinTex = makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = (x / 16) % 2 === 0 ? '#0f766e' : '#115e59';
        ctx.fillRect(x, 0, 16, h);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, 0, w, 12);
    },
    maxAniso,
    2,
    1,
  );
  textures.push(tinTex);

  // Materials
  const asphalt = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.86,
    metalness: 0.05,
  });

  const bridgeDeck = new THREE.MeshStandardMaterial({
    map: bridgeTex,
    roughness: 0.78,
    metalness: 0.12,
  });

  const sundarbanDeck = new THREE.MeshStandardMaterial({
    map: sundarbanTex,
    roughness: 0.84,
    metalness: 0.04,
  });

  const curbBrick = new THREE.MeshStandardMaterial({
    map: brickTex,
    roughness: 0.88,
    metalness: 0.04,
  });

  const sidewalkTile = new THREE.MeshStandardMaterial({
    map: sidewalkTex,
    roughness: 0.85,
    metalness: 0.05,
  });

  const waterUniforms = {
    uTime: {value: 0},
    uNight: {value: 0},
  };

  const water = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.18,
    metalness: 0.65,
    flatShading: false,
  });
  water.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.uniforms.uNight = waterUniforms.uNight;
    shader.vertexShader =
      `uniform float uTime;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float wave = sin(position.x * 0.35 + uTime * 2.1) * 0.22 + cos(position.y * 0.28 + uTime * 1.6) * 0.18;
        transformed.z += wave;
        `,
      );
  };

  const terracotta = new THREE.MeshStandardMaterial({
    map: brickTex,
    roughness: 0.85,
    metalness: 0.05,
  });

  const sandstone = new THREE.MeshStandardMaterial({
    color: 0xd6b48a,
    roughness: 0.82,
    metalness: 0.04,
  });

  const concrete = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    roughness: 0.82,
    metalness: 0.06,
  });

  const steel = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.28,
    metalness: 0.86,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.22,
    metalness: 0.92,
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.92,
    metalness: 0.04,
  });

  const rickshawHood = new THREE.MeshStandardMaterial({
    map: hoodTex,
    roughness: 0.48,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  const rickshawBody = new THREE.MeshStandardMaterial({
    color: 0x047857,
    roughness: 0.38,
    metalness: 0.45,
  });

  const easyBikeGreen = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.32,
    metalness: 0.55,
  });

  const easyBikeYellow = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.36,
    metalness: 0.45,
  });

  const bamboo = new THREE.MeshStandardMaterial({
    color: 0xca8a04,
    roughness: 0.72,
    metalness: 0.04,
  });

  const teaWood = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.86,
    metalness: 0.04,
  });

  const tinRoof = new THREE.MeshStandardMaterial({
    map: tinTex,
    roughness: 0.48,
    metalness: 0.52,
  });

  const hazardYellow = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.42,
    metalness: 0.2,
  });

  const jerseyGreen = new THREE.MeshStandardMaterial({
    color: 0x047857,
    roughness: 0.68,
    metalness: 0.05,
  });

  const jerseyRed = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.62,
    metalness: 0.08,
  });

  const skin = new THREE.MeshStandardMaterial({
    color: 0xb47b56,
    roughness: 0.72,
    metalness: 0.02,
  });

  const darkHair = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.85,
    metalness: 0.05,
  });

  const bark = new THREE.MeshStandardMaterial({
    color: 0x573b26,
    roughness: 0.92,
    metalness: 0.02,
  });

  const foliage = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.76,
    metalness: 0.02,
  });

  const krishnachura = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: new THREE.Color(0x9a3412),
    emissiveIntensity: 0.12,
    roughness: 0.68,
    metalness: 0.02,
  });

  const bioPlant = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: new THREE.Color(0x00ffaa),
    emissiveIntensity: 0.25,
    roughness: 0.35,
    metalness: 0.15,
  });

  const headlight = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(0xfde047),
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.1,
  });

  const lampGlow = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: new THREE.Color(0xfbbf24),
    emissiveIntensity: 0.4,
    roughness: 0.25,
    metalness: 0.1,
  });

  const signNeon = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x0284c7),
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.2,
  });

  const coinGold = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: new THREE.Color(0x92400e),
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.94,
  });

  const sundariAura = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: new THREE.Color(0x10b981),
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.2,
    transparent: true,
    opacity: 0.85,
  });

  const magnetCyan = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x06b6d4),
    emissiveIntensity: 1.1,
    roughness: 0.22,
    metalness: 0.75,
  });

  const busRed = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.3,
    metalness: 0.48,
  });

  const carSilver = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.2,
    metalness: 0.78,
  });

  const carBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.24,
    metalness: 0.65,
  });

  const truckOrange = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.36,
    metalness: 0.4,
  });

  const taillight = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xdc2626),
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.1,
  });

  const waveFoam = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: new THREE.Color(0x0284c7),
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.1,
  });

  const monkeyFur = new THREE.MeshStandardMaterial({
    color: 0x854d0e,
    roughness: 0.88,
    metalness: 0.02,
  });

  const panjabiWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
    metalness: 0.03,
  });

  const vestBlack = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.65,
    metalness: 0.1,
  });

  const policeKhaki = new THREE.MeshStandardMaterial({
    color: 0xa1845b,
    roughness: 0.76,
    metalness: 0.04,
  });

  const policeNavy = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.55,
    metalness: 0.14,
  });

  const lathiWood = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    roughness: 0.62,
    metalness: 0.06,
  });

  const chorStripeTex = makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = (y / 16) % 2 === 0 ? '#18181b' : '#e2e8f0';
        ctx.fillRect(0, y, w, 16);
      }
    },
    maxAniso,
    1,
    1,
  );
  textures.push(chorStripeTex);

  const chorStripe = new THREE.MeshStandardMaterial({
    map: chorStripeTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  const sunglassLens = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.12,
    metalness: 0.85,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.1,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.42 : 0.95,
    ior: 1.5,
    thickness: 0.4,
    clearcoat: 1.0,
  });

  const icySlickTex = makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#bae6fd');
      grad.addColorStop(0.5, '#e0f2fe');
      grad.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 3;
      for (let i = -32; i < w + 32; i += 28) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 36, h);
        ctx.stroke();
      }
    },
    maxAniso,
    1,
    2,
  );
  textures.push(icySlickTex);

  const icySlick = new THREE.MeshStandardMaterial({
    map: icySlickTex,
    color: 0xe0f2fe,
    emissive: 0x0284c7,
    emissiveIntensity: 0.24,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.86,
  });

  // 8. Procedural Bengali Roadside Billboards (Funny + Encouraging Khulna Messages)
  const billboardSpecs: Array<{
    tag: string;
    lines: string[];
    bgTop: string;
    bgBot: string;
    border: string;
    textCol: string;
    tagBg: string;
    tagCol: string;
  }> = [
    {
      tag: 'খুলনা পথ-বার্তা',
      lines: ['আরে নেতা! সামনে ট্রাফিক,', 'পাশে চোর — গিয়ার পাল্টান!'],
      bgTop: '#064e3b',
      bgBot: '#022c22',
      border: '#34d399',
      textCol: '#ffffff',
      tagBg: '#fbbf24',
      tagCol: '#09090b',
    },
    {
      tag: 'নেতার টিপস',
      lines: ['হাতে লাঠি নিলেই চোরের', 'দল দ্বিগুণ গতিতে পালায়!'],
      bgTop: '#7c2d12',
      bgBot: '#451a03',
      border: '#fbbf24',
      textCol: '#fef3c7',
      tagBg: '#34d399',
      tagCol: '#022c22',
    },
    {
      tag: 'খুলনা ট্রাফিক আপডেট',
      lines: ['রিকশার জ্যামে আটকায় না', 'খুলনার আসল বাঘ!'],
      bgTop: '#1e3a8a',
      bgBot: '#0f172a',
      border: '#38bdf8',
      textCol: '#f8fafc',
      tagBg: '#f59e0b',
      tagCol: '#09090b',
    },
    {
      tag: 'চা-বিরতি নিষেধ',
      lines: ['চায়ের কাপে চুমুক পরে,', 'আগে চোরগুলো ধরে নেন নেতা!'],
      bgTop: '#4c1d95',
      bgBot: '#1e1b4b',
      border: '#c084fc',
      textCol: '#ffffff',
      tagBg: '#fde047',
      tagCol: '#18181b',
    },
    {
      tag: 'সুন্দরবন এক্সপ্রেস',
      lines: ['ডান-বাম দেখে লাফ দিন —', 'সুন্দরবন আর বেশিদূর না!'],
      bgTop: '#065f46',
      bgBot: '#052e16',
      border: '#4ade80',
      textCol: '#ecfdf5',
      tagBg: '#f97316',
      tagCol: '#ffffff',
    },
    {
      tag: 'সতর্কবার্তা',
      lines: ['খুলনার রাস্তা চেনা থাকলে', 'কোনো জ্যামই আটকাতে পারবে না!'],
      bgTop: '#881337',
      bgBot: '#4c0519',
      border: '#fb7185',
      textCol: '#fff1f2',
      tagBg: '#facc15',
      tagCol: '#09090b',
    },
    {
      tag: 'জনস্বার্থে প্রচার',
      lines: ['পকেটমার দেখলেই সোজা', 'দৌড়ে দুই ঘা বসিয়ে দিন!'],
      bgTop: '#0f172a',
      bgBot: '#020617',
      border: '#f59e0b',
      textCol: '#fef08a',
      tagBg: '#10b981',
      tagCol: '#022c22',
    },
    {
      tag: 'রাতের খুলনা',
      lines: ['গোধূলি নামলে জোনাকি জ্বলে,', 'আপনার গতি যেন না থামে!'],
      bgTop: '#164e63',
      bgBot: '#082f49',
      border: '#22d3ee',
      textCol: '#f0f9ff',
      tagBg: '#fbbf24',
      tagCol: '#09090b',
    },
    {
      tag: 'আবহাওয়া বুলেটিন',
      lines: ['কুয়াশা বা কালবৈশাখী —', 'আসল নেতার দৌড় থামে না!'],
      bgTop: '#334155',
      bgBot: '#0f172a',
      border: '#94a3b8',
      textCol: '#f8fafc',
      tagBg: '#38bdf8',
      tagCol: '#082f49',
    },
    {
      tag: 'রূপসা সতর্কতা',
      lines: ['জোয়াদের ঢেউ আসছে সামনে!', 'সময়মতো লাফ দিয়ে পার হন!'],
      bgTop: '#0c4a6e',
      bgBot: '#082f49',
      border: '#38bdf8',
      textCol: '#e0f2fe',
      tagBg: '#fde047',
      tagCol: '#09090b',
    },
    {
      tag: 'ক্যাম্পাস রুট',
      lines: ['কুয়েট থেকে রূপসা ব্রিজ —', 'দৌড়াও নেতা, জয় নিশ্চিত!'],
      bgTop: '#14532d',
      bgBot: '#052e16',
      border: '#86efac',
      textCol: '#ffffff',
      tagBg: '#f59e0b',
      tagCol: '#09090b',
    },
    {
      tag: 'অরণ্য ঘোষণা',
      lines: ['বাঁদরের উৎপাত ও ভাঙা ডাল —', 'চোখ কান খোলা রেখে এগোন!'],
      bgTop: '#713f12',
      bgBot: '#422006',
      border: '#facc15',
      textCol: '#fef9c3',
      tagBg: '#ef4444',
      tagCol: '#ffffff',
    },
  ];

  const billboardFaces: THREE.MeshStandardMaterial[] = billboardSpecs.map((spec) => {
    const tex = makeCanvasTexture(
      512,
      256,
      (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, spec.bgTop);
        grad.addColorStop(1, spec.bgBot);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Crisp double border
        ctx.strokeStyle = spec.border;
        ctx.lineWidth = 10;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        // Top badge
        ctx.fillStyle = spec.tagBg;
        ctx.fillRect(28, 24, 220, 36);
        ctx.fillStyle = spec.tagCol;
        ctx.font = 'bold 20px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spec.tag, 138, 43);

        // Main Bengali message
        ctx.fillStyle = spec.textCol;
        ctx.font = 'bold 31px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(spec.lines[0] ?? '', w / 2, 122);
        if (spec.lines[1]) {
          ctx.fillText(spec.lines[1], w / 2, 174);
        }

        // Bottom accent rule
        ctx.fillStyle = spec.border;
        ctx.fillRect(42, h - 32, w - 84, 5);
      },
      maxAniso,
      1,
      1,
    );
    textures.push(tex);
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.22,
      roughness: 0.45,
      metalness: 0.08,
    });
  });

  // ঢাকা-নির্দিষ্ট স্থাপত্যিক ম্যাটেরিয়ালসমূহ
  const dhakaCurzonBrick = new THREE.MeshStandardMaterial({
    color: 0xa82820,
    roughness: 0.72,
    metalness: 0.06,
  });

  const glassTower = new THREE.MeshStandardMaterial({
    color: 0x0c4a6e,
    roughness: 0.14,
    metalness: 0.85,
    emissive: new THREE.Color(0x0369a1),
    emissiveIntensity: 0.24,
  });

  const metroConcrete = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.82,
    metalness: 0.08,
  });

  const metroTeal = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    roughness: 0.25,
    metalness: 0.55,
    emissive: new THREE.Color(0x14b8a6),
    emissiveIntensity: 0.22,
  });

  const sangsadConcrete = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    roughness: 0.86,
    metalness: 0.04,
  });

  const kashbonWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.78,
    metalness: 0.02,
    emissive: new THREE.Color(0xe2e8f0),
    emissiveIntensity: 0.12,
  });

  // ঢাকা জেলার পথের পাশে ১০টি আলাদা ও মজার বাংলা বিলবোর্ড
  const dhakaBillboardSpecs = [
    {
      tag: 'সদরঘাট ঘাট',
      lines: ['লঞ্চ ছাড়বে ঠিক সময়ে,', 'দৌড়ে এগিয়ে যান নেতা!'],
      bgTop: '#0c4a6e',
      bgBot: '#082f49',
      border: '#38bdf8',
      textCol: '#f0f9ff',
      tagBg: '#fbbf24',
      tagCol: '#09090b',
    },
    {
      tag: 'গুলিস্তান মোড়',
      lines: ['জ্যাম যতই ঘন হোক,', 'চতুর দৌড়ে পথ বানান!'],
      bgTop: '#7c2d12',
      bgBot: '#431407',
      border: '#fb923c',
      textCol: '#fff7ed',
      tagBg: '#facc15',
      tagCol: '#09090b',
    },
    {
      tag: 'মতিঝিল অফিসপাড়া',
      lines: ['শাপলা চত্বর পেরোলেই,', 'লক্ষ্য আর দূরে নয়!'],
      bgTop: '#1e3a8a',
      bgBot: '#0f172a',
      border: '#60a5fa',
      textCol: '#eff6ff',
      tagBg: '#22d3ee',
      tagCol: '#082f49',
    },
    {
      tag: 'কার্জন হল · ঢাবি',
      lines: ['লাল ইটের প্রাঙ্গণে,', 'লাঠি পেলে চোর পালাবে!'],
      bgTop: '#7f1d1d',
      bgBot: '#450a0a',
      border: '#fca5a5',
      textCol: '#fef2f2',
      tagBg: '#fbbf24',
      tagCol: '#09090b',
    },
    {
      tag: 'মেট্রোরেল এক্সপ্রেস',
      lines: ['মাথার ওপর মেট্রো ছোটে,', 'নিচে ছুটছে নেতার পা!'],
      bgTop: '#134e4a',
      bgBot: '#042f2e',
      border: '#2dd4bf',
      textCol: '#f0fdfa',
      tagBg: '#a7f3d0',
      tagCol: '#064e3b',
    },
    {
      tag: 'সংসদ এভিনিউ',
      lines: ['প্রশস্ত রাজপথে সতর্ক দৃষ্টি,', 'গর্ত ও জল এড়িয়ে চলুন!'],
      bgTop: '#1e293b',
      bgBot: '#020617',
      border: '#e2e8f0',
      textCol: '#f8fafc',
      tagBg: '#fbbf24',
      tagCol: '#09090b',
    },
    {
      tag: 'হাতিরঝিল লেক',
      lines: ['আর্চ সেতুর রঙিন আলো,', 'ভেজা বাঁকে সাবধান থাকুন!'],
      bgTop: '#312e81',
      bgBot: '#1e1b4b',
      border: '#a78bfa',
      textCol: '#eef2ff',
      tagBg: '#38bdf8',
      tagCol: '#082f49',
    },
    {
      tag: 'মিরপুর স্টেডিয়াম',
      lines: ['ছক্কা হাঁকান রানের মাঠে,', 'সব চোরকে ধরুন আগে!'],
      bgTop: '#065f46',
      bgBot: '#022c22',
      border: '#34d399',
      textCol: '#ecfdf5',
      tagBg: '#fde047',
      tagCol: '#09090b',
    },
    {
      tag: 'উত্তরা দিয়াবাড়ি',
      lines: ['কাশবনের মিষ্টি হাওয়ায়,', 'বিজয় আর মাত্র এক ধাপ!'],
      bgTop: '#0f766e',
      bgBot: '#042f2e',
      border: '#99f6e4',
      textCol: '#ffffff',
      tagBg: '#facc15',
      tagCol: '#09090b',
    },
    {
      tag: 'সাভার স্মৃতিসৌধ',
      lines: ['সাত স্তরের স্মৃতিসৌধ —', 'বিজয়ের মশাল আপনার হাতে!'],
      bgTop: '#991b1b',
      bgBot: '#14532d',
      border: '#fbbf24',
      textCol: '#ffffff',
      tagBg: '#22c55e',
      tagCol: '#052e16',
    },
  ];

  const dhakaBillboardFaces: THREE.MeshStandardMaterial[] = dhakaBillboardSpecs.map((spec) => {
    const tex = makeCanvasTexture(
      512,
      256,
      (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, spec.bgTop);
        grad.addColorStop(1, spec.bgBot);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = spec.border;
        ctx.lineWidth = 10;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        ctx.fillStyle = spec.tagBg;
        ctx.fillRect(28, 24, 232, 36);
        ctx.fillStyle = spec.tagCol;
        ctx.font = 'bold 20px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spec.tag, 144, 43);

        ctx.fillStyle = spec.textCol;
        ctx.font = 'bold 31px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(spec.lines[0] ?? '', w / 2, 122);
        if (spec.lines[1]) {
          ctx.fillText(spec.lines[1], w / 2, 174);
        }

        ctx.fillStyle = spec.border;
        ctx.fillRect(42, h - 32, w - 84, 5);
      },
      maxAniso,
      1,
      1,
    );
    textures.push(tex);
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.24,
      roughness: 0.42,
      metalness: 0.1,
    });
  });

  // ৫ নতুন জেলার নির্দিষ্ট স্থাপত্যিক ও প্রাকৃতিক ম্যাটেরিয়ালসমূহ
  const teaLeafGreen = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.78,
    metalness: 0.02,
  });
  const sadaPathorWhite = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.56,
    metalness: 0.06,
  });
  const keaneIronRed = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.44,
    metalness: 0.62,
  });
  const rajbariCream = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.68,
    metalness: 0.04,
  });
  const mangoGold = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.36,
    metalness: 0.08,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.14,
  });
  const marigoldOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.55,
    metalness: 0.04,
    emissive: new THREE.Color(0xea580c),
    emissiveIntensity: 0.16,
  });
  const roseRed = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.52,
    metalness: 0.05,
    emissive: new THREE.Color(0xbe123c),
    emissiveIntensity: 0.14,
  });
  const khejurBark = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.92,
    metalness: 0.02,
  });
  const beelWater = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.18,
    metalness: 0.42,
    emissive: new THREE.Color(0x0369a1),
    emissiveIntensity: 0.14,
  });
  const shrimpEmbankment = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    roughness: 0.88,
    metalness: 0.03,
  });

  // পোশাকের রঙ পরিবর্তনের ম্যাটেরিয়ালসমূহ
  const outfitTorsoMats: Record<RunnerOutfitId, THREE.MeshStandardMaterial> = {
    classic: panjabiWhite,
    emerald_desh: new THREE.MeshStandardMaterial({color: 0x047857, roughness: 0.68, metalness: 0.04}),
    gold_jubilee: new THREE.MeshStandardMaterial({color: 0xf59e0b, roughness: 0.58, metalness: 0.08}),
    crimson_march: new THREE.MeshStandardMaterial({color: 0xdc2626, roughness: 0.66, metalness: 0.05}),
    royal_indigo: new THREE.MeshStandardMaterial({color: 0x0284c7, roughness: 0.64, metalness: 0.06}),
  };

  const outfitVestMats: Record<RunnerOutfitId, THREE.MeshStandardMaterial> = {
    classic: vestBlack,
    emerald_desh: new THREE.MeshStandardMaterial({color: 0x064e3b, roughness: 0.65, metalness: 0.1}),
    gold_jubilee: new THREE.MeshStandardMaterial({color: 0x451a03, roughness: 0.62, metalness: 0.12}),
    crimson_march: new THREE.MeshStandardMaterial({color: 0x1f2937, roughness: 0.65, metalness: 0.1}),
    royal_indigo: new THREE.MeshStandardMaterial({color: 0x0f172a, roughness: 0.6, metalness: 0.12}),
  };

  type BillboardSpec = {
    tag: string;
    lines: string[];
    bgTop: string;
    bgBot: string;
    border: string;
    textCol: string;
    tagBg: string;
    tagCol: string;
  };

  const buildBillboardBatch = (specs: BillboardSpec[]): THREE.MeshStandardMaterial[] =>
    specs.map((spec) => {
      const tex = makeCanvasTexture(
        512,
        256,
        (ctx, w, h) => {
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, spec.bgTop);
          grad.addColorStop(1, spec.bgBot);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = spec.border;
          ctx.lineWidth = 10;
          ctx.strokeRect(10, 10, w - 20, h - 20);

          ctx.fillStyle = spec.tagBg;
          ctx.fillRect(28, 24, 240, 36);
          ctx.fillStyle = spec.tagCol;
          ctx.font = 'bold 20px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(spec.tag, 148, 43);

          ctx.fillStyle = spec.textCol;
          ctx.font = 'bold 31px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(spec.lines[0] ?? '', w / 2, 122);
          if (spec.lines[1]) {
            ctx.fillText(spec.lines[1], w / 2, 174);
          }

          ctx.fillStyle = spec.border;
          ctx.fillRect(42, h - 32, w - 84, 5);
        },
        maxAniso,
        1,
        1,
      );
      textures.push(tex);
      return new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.24,
        roughness: 0.42,
        metalness: 0.1,
      });
    });

  const sylhetBillboardFaces = buildBillboardBatch([
    {tag: 'সুরমা ও ক্বীন ব্রিজ', lines: ['ক্বীন ব্রিজ পেরিয়ে ছুটে চলুন,', 'চৌহাট্টায় সাতরঙা চা অপেক্ষায়!'], bgTop: '#064e3b', bgBot: '#022c22', border: '#34d399', textCol: '#ffffff', tagBg: '#fbbf24', tagCol: '#09090b'},
    {tag: 'সিলেট চা বাগান', lines: ['মালনীছড়ার সবুজ টিলায় বৃষ্টি,', 'চোর ধরে এগিয়ে যান নেতা!'], bgTop: '#14532d', bgBot: '#052e16', border: '#86efac', textCol: '#ecfdf5', tagBg: '#f59e0b', tagCol: '#09090b'},
    {tag: 'রাতারগুল ও সাদা পাথর', lines: ['স্বচ্ছ জলের পাথুরে পথ —', 'ভেজা রাস্তায় লাফ দিন ঠিক সময়ে!'], bgTop: '#0c4a6e', bgBot: '#082f49', border: '#38bdf8', textCol: '#f0f9ff', tagBg: '#a7f3d0', tagCol: '#064e3b'},
    {tag: 'জাফলং এক্সপ্রেস', lines: ['মেঘালয় পাহাড় আর পিয়াইন নদী —', 'সিলেট বিজয় আর এক পা দূরে!'], bgTop: '#312e81', bgBot: '#1e1b4b', border: '#a78bfa', textCol: '#ffffff', tagBg: '#fbbf24', tagCol: '#09090b'},
  ]);

  const rajshahiBillboardFaces = buildBillboardBatch([
    {tag: 'সাহেব বাজার ও রুয়েট', lines: ['গ্রিন সিটি রাজশাহীর প্রশস্ত পথ,', 'রেশমের শহরে থামবে না দৌড়!'], bgTop: '#7c2d12', bgBot: '#451a03', border: '#fbbf24', textCol: '#fef3c7', tagBg: '#34d399', tagCol: '#022c22'},
    {tag: 'প্যারিস রোড · রাবি', lines: ['গগনশিরীষের ছায়ায় তীব্র স্প্রিন্ট,', 'বরেন্দ্র জাদুঘর পেরিয়ে পদ্মা পাড়!'], bgTop: '#065f46', bgBot: '#022c22', border: '#4ade80', textCol: '#ffffff', tagBg: '#facc15', tagCol: '#09090b'},
    {tag: 'পদ্মার টি-বাঁধ', lines: ['পদ্মার উত্তাল ঢেউ আর মিষ্টি হাওয়া,', 'সামনের বাঁকে পকেটমার ধরুন!'], bgTop: '#0c4a6e', bgBot: '#082f49', border: '#38bdf8', textCol: '#e0f2fe', tagBg: '#fbbf24', tagCol: '#09090b'},
    {tag: 'চারঘাট আমবাগান', lines: ['ফজলি-হিমসাগর আমের রাজ্য —', 'মধুর বাগানে বিজয় ছিনিয়ে নিন!'], bgTop: '#713f12', bgBot: '#422006', border: '#f59e0b', textCol: '#fef9c3', tagBg: '#22c55e', tagCol: '#052e16'},
  ]);

  const jashoreBillboardFaces = buildBillboardBatch([
    {tag: 'দড়াটানা মোড়', lines: ['বাংলার প্রথম জেলা যশোরের রাজপথ,', 'জ্যাম কাটিয়ে সোজা এগিয়ে যান!'], bgTop: '#881337', bgBot: '#4c0519', border: '#fb7185', textCol: '#fff1f2', tagBg: '#facc15', tagCol: '#09090b'},
    {tag: 'যশোর রোড ও খাজুরা', lines: ['রেইনট্রির ছায়া ও খাঁটি খেজুর গুড় —', 'শীতের কুয়াশায় চোখ খোলা রাখুন!'], bgTop: '#14532d', bgBot: '#052e16', border: '#86efac', textCol: '#ffffff', tagBg: '#fb923c', tagCol: '#09090b'},
    {tag: 'গদখালী ফুলের বাজার', lines: ['গোলাপ আর গাঁদার সুবাসিত পথ,', 'সব চোর ধরে তবেই বিশ্রাম!'], bgTop: '#9d174d', bgBot: '#500724', border: '#f472b6', textCol: '#fdf2f8', tagBg: '#fde047', tagCol: '#09090b'},
    {tag: 'সাগরদাঁড়ি ও বেনাপোল', lines: ['কপোতাক্ষ পাড় হয়ে বেনাপোল বন্দর —', 'ভারী ট্রাক এড়িয়ে লক্ষ্য জয়!'], bgTop: '#1e3a8a', bgBot: '#0f172a', border: '#60a5fa', textCol: '#eff6ff', tagBg: '#fbbf24', tagCol: '#09090b'},
  ]);

  const natoreBillboardFaces = buildBillboardBatch([
    {tag: 'নাটোর কাঁচাগোল্লা', lines: ['মাদ্রাসা মোড়ে আসল কাঁচাগোল্লা,', 'চোরগুলো ধরলে তবেই মিষ্টিমুখ!'], bgTop: '#7c2d12', bgBot: '#431407', border: '#fbbf24', textCol: '#fef3c7', tagBg: '#38bdf8', tagCol: '#082f49'},
    {tag: 'রানী ভবানী ও গণভবন', lines: ['রাজকীয় প্রাসাদ ও দিঘির পাড় —', 'নাটোরের ইতিহাসে গতির ঝড়!'], bgTop: '#1e293b', bgBot: '#020617', border: '#fde68a', textCol: '#ffffff', tagBg: '#f59e0b', tagCol: '#09090b'},
    {tag: 'হালতি বিল · মিনি কক্সবাজার', lines: ['দুই পাশে অথৈ জলরাশি ও ঢেউ —', 'পাথুরে রাস্তায় ব্যালেন্স রাখুন!'], bgTop: '#0c4a6e', bgBot: '#082f49', border: '#38bdf8', textCol: '#e0f2fe', tagBg: '#a7f3d0', tagCol: '#064e3b'},
    {tag: 'চলনবিল দিগন্ত', lines: ['দেশের বৃহত্তম বিলের পাড়ে বাতাস —', 'বিজয় পতাকা এখন আপনার হাতে!'], bgTop: '#065f46', bgBot: '#022c22', border: '#2dd4bf', textCol: '#f0fdfa', tagBg: '#fde047', tagCol: '#09090b'},
  ]);

  const satkhiraBillboardFaces = buildBillboardBatch([
    {tag: 'পলাশপোল ও প্রাণসায়র', lines: ['সাতক্ষীরার প্রাণসায়র খালের পাড়ে,', 'সকালের দৌড়ে চোরদের আটকে দিন!'], bgTop: '#0f766e', bgBot: '#042f2e', border: '#5eead4', textCol: '#ffffff', tagBg: '#fbbf24', tagCol: '#09090b'},
    {tag: 'তালা হিমসাগর আম', lines: ['হিমসাগর আমের সুমিষ্ট বাগান পেরিয়ে,', 'এগিয়ে যান দেবহাটার ঘেরের পথে!'], bgTop: '#713f12', bgBot: '#422006', border: '#facc15', textCol: '#fef9c3', tagBg: '#34d399', tagCol: '#022c22'},
    {tag: 'দেবহাটা চিংড়ি ঘের', lines: ['সাদা সোনা চিংড়ি ঘেরের আইল পথ —', 'জোয়ারের জল থেকে সাবধান নেতা!'], bgTop: '#164e63', bgBot: '#082f49', border: '#22d3ee', textCol: '#f0f9ff', tagBg: '#f59e0b', tagCol: '#09090b'},
    {tag: 'মুন্সীগঞ্জ সুন্দরবন', lines: ['খোলপেটুয়া পেরিয়ে আকাশলীনা ঘাট —', 'পশ্চিম সুন্দরবনে বিজয় সমাপ্তি!'], bgTop: '#064e3b', bgBot: '#022c22', border: '#34d399', textCol: '#ecfdf5', tagBg: '#fde047', tagCol: '#09090b'},
  ]);

  const bagerhatBillboardFaces = buildBillboardBatch([
    {tag: 'বাগেরহাট সদর ও ভৈরব ঘাট', lines: ['দশানী মোড় ও ভৈরব পাড়ে ব্যস্ততা,', 'সবুজ বাগেরহাটে এগিয়ে যান নেতা!'], bgTop: '#065f46', bgBot: '#022c22', border: '#34d399', textCol: '#ffffff', tagBg: '#fbbf24', tagCol: '#09090b'},
    {tag: 'ষাট গম্বুজ ও খান জাহান আলী', lines: ['সুলতানি পোড়ামাটির ৭৭ গম্বুজ —', 'ঠাকুর দিঘির পাড়ে অদম্য গতি!'], bgTop: '#7c2d12', bgBot: '#431407', border: '#f59e0b', textCol: '#fef3c7', tagBg: '#fde047', tagCol: '#09090b'},
    {tag: 'মোংলা বন্দর ও বাগদা চিংড়ি', lines: ['গ্যান্ট্রি ক্রেন আর সাদা সোনার ঘের —', 'ভারী কার্গো এড়িয়ে লক্ষ্য পূরণ!'], bgTop: '#0c4a6e', bgBot: '#082f49', border: '#38bdf8', textCol: '#f0f9ff', tagBg: '#fb923c', tagCol: '#09090b'},
    {tag: 'শরণখোলা ও কটকা সুন্দরবন', lines: ['পশুর নদী পেরিয়ে পূর্ব সুন্দরবন —', 'রয়েল বেঙ্গলের ভূমি জয়ের পথে!'], bgTop: '#14532d', bgBot: '#052e16', border: '#4ade80', textCol: '#ecfdf5', tagBg: '#facc15', tagCol: '#09090b'},
  ]);

  const districtBillboardFaces: Record<DistrictId, THREE.MeshStandardMaterial[]> = {
    khulna: billboardFaces,
    dhaka: dhakaBillboardFaces,
    sylhet: sylhetBillboardFaces,
    rajshahi: rajshahiBillboardFaces,
    jashore: jashoreBillboardFaces,
    natore: natoreBillboardFaces,
    satkhira: satkhiraBillboardFaces,
    bagerhat: bagerhatBillboardFaces,
  };

  const allMaterials = [
    asphalt,
    bridgeDeck,
    sundarbanDeck,
    curbBrick,
    sidewalkTile,
    water,
    terracotta,
    sandstone,
    concrete,
    steel,
    brass,
    rubber,
    rickshawHood,
    rickshawBody,
    easyBikeGreen,
    easyBikeYellow,
    bamboo,
    teaWood,
    tinRoof,
    hazardYellow,
    jerseyGreen,
    jerseyRed,
    skin,
    darkHair,
    bark,
    foliage,
    krishnachura,
    bioPlant,
    headlight,
    lampGlow,
    signNeon,
    coinGold,
    sundariAura,
    magnetCyan,
    busRed,
    carSilver,
    carBlue,
    truckOrange,
    taillight,
    waveFoam,
    monkeyFur,
    panjabiWhite,
    vestBlack,
    policeKhaki,
    policeNavy,
    lathiWood,
    chorStripe,
    sunglassLens,
    glass,
    icySlick,
    dhakaCurzonBrick,
    glassTower,
    metroConcrete,
    metroTeal,
    sangsadConcrete,
    kashbonWhite,
    teaLeafGreen,
    sadaPathorWhite,
    keaneIronRed,
    rajbariCream,
    mangoGold,
    marigoldOrange,
    roseRed,
    khejurBark,
    beelWater,
    shrimpEmbankment,
    outfitTorsoMats.emerald_desh,
    outfitTorsoMats.gold_jubilee,
    outfitTorsoMats.crimson_march,
    outfitTorsoMats.royal_indigo,
    outfitVestMats.emerald_desh,
    outfitVestMats.gold_jubilee,
    outfitVestMats.crimson_march,
    outfitVestMats.royal_indigo,
  ];

  return {
    asphalt,
    bridgeDeck,
    sundarbanDeck,
    curbBrick,
    sidewalkTile,
    water,
    waterUniforms,
    terracotta,
    sandstone,
    concrete,
    steel,
    brass,
    rubber,
    rickshawHood,
    rickshawBody,
    easyBikeGreen,
    easyBikeYellow,
    bamboo,
    teaWood,
    tinRoof,
    hazardYellow,
    jerseyGreen,
    jerseyRed,
    skin,
    darkHair,
    bark,
    foliage,
    krishnachura,
    bioPlant,
    headlight,
    lampGlow,
    signNeon,
    coinGold,
    sundariAura,
    magnetCyan,
    busRed,
    carSilver,
    carBlue,
    truckOrange,
    taillight,
    waveFoam,
    monkeyFur,
    panjabiWhite,
    vestBlack,
    policeKhaki,
    policeNavy,
    lathiWood,
    chorStripe,
    sunglassLens,
    glass,
    icySlick,
    dhakaCurzonBrick,
    glassTower,
    metroConcrete,
    metroTeal,
    sangsadConcrete,
    kashbonWhite,
    teaLeafGreen,
    sadaPathorWhite,
    keaneIronRed,
    rajbariCream,
    mangoGold,
    marigoldOrange,
    roseRed,
    khejurBark,
    beelWater,
    shrimpEmbankment,
    outfitTorsoMats,
    outfitVestMats,
    billboardFaces,
    dhakaBillboardFaces,
    districtBillboardFaces,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
      billboardFaces.forEach((m) => m.dispose());
      dhakaBillboardFaces.forEach((m) => m.dispose());
      sylhetBillboardFaces.forEach((m) => m.dispose());
      rajshahiBillboardFaces.forEach((m) => m.dispose());
      jashoreBillboardFaces.forEach((m) => m.dispose());
      natoreBillboardFaces.forEach((m) => m.dispose());
      satkhiraBillboardFaces.forEach((m) => m.dispose());
      bagerhatBillboardFaces.forEach((m) => m.dispose());
    },
  };
}
