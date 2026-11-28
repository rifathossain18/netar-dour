import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {folkAudio, type SurfaceKind} from '../audio/folkAudio';
import {
  detectDeviceGraphicsTier,
  detectSoftwareWebGL,
  getGraphicsProfileFromTier,
  getGraphicsProfileParams,
  getTierFromGraphicsProfile,
} from '../services/graphicsQuality';
import {haptics} from '../services/haptics';
import {getGlobalHideGameplayText} from '../services/offlineSync';
import {
  DISTRICT_ROUTE_META,
  getOrderedLandmarksForDistrict,
  LANDMARK_LORE,
  MAP_COMPLETE_TARGET_DISTANCE,
  ZONE_LEN,
} from '../services/landmarkLore';
import type {
  ChorCaptureEntry,
  ChorTypeId,
  CrashDetails,
  DistrictId,
  GameHudState,
  GameMode,
  GamePhase,
  LandmarkId,
  ObstacleHitSummary,
  ObstacleKind,
  PlayerSettings,
  ResolvedGraphicsTier,
  RoadHazardAlert,
  RunProgressTick,
  RunnerCharacterId,
  RunnerCustomizationState,
  TimeOfDayPhase,
  WeatherKind,
} from '../types/game';
import {getRunnerCustomization} from '../services/characters';
import {buildCrashDetails, getObstacleNameBn, pickKhulnaBanter, type KhulnaBanter} from './banter';
import {createKhulnaMaterials, type KhulnaMaterialLibrary} from './materials';
import {
  applyRunnerCharacter,
  attachVehicleOutlineGroup,
  createAutoRickshawObstacle,
  createBagerhatMosqueShrineCluster,
  createBambooBarricadeObstacle,
  createBazaarGateObstacle,
  createBusObstacle,
  createCarObstacle,
  createCargoStacks,
  createChaaStall,
  createChorTargetModel,
  createCoconutPalm,
  createCurzonHallFacade,
  createDakbanglaArch,
  createDhakaGlassSkyscraper,
  createDhakaLaunchBoat,
  createDhakaMetroTrain,
  createDhakaMetroViaduct,
  createDistantBuilding,
  createEasyBikeObstacle,
  createFallenBranchObstacle,
  createHatirjheelArchBridge,
  createJashoreFlowerAndPalmCluster,
  createKashbonCluster,
  createKhulnaBillboard,
  createKhulnaShopfront,
  createKrishnachuraTree,
  createKuetGate,
  createLathiPickup,
  createMagnetPickup,
  createMangoOrchardTree,
  createMonglaPortCrane,
  createNatorePalaceCluster,
  createNoukaBoat,
  createRajshahiHeritageFacade,
  createRickshawObstacle,
  createRoadsideGardenCluster,
  createRunnerModel,
  createRupshaBridgePylon,
  createSangsadBhabanFacade,
  createSatkhiraGherAndHeritage,
  createSavarMartyrsMemorial,
  createShaplaChattarMonument,
  createShatGombujPavilion,
  createShibbariMonument,
  createShipyardMill,
  createSlowMoPickup,
  createStadiumFloodlightTower,
  createStreetVendorCart,
  createSundarbansMonkeyObstacle,
  createSundariTree,
  createSylhetHeritageCluster,
  createSylhetTeaAndStoneCluster,
  createTideSurgeObstacle,
  createTruckObstacle,
  createUtilityPole,
  type RunnerRig,
} from './models';
import {createPostProcessingPipeline, type PostProcessingPipeline} from './postprocessing';
import {createLandmarkSkyDome, getLandmarkSkyVibe, type LandmarkSkyDome} from './skybox';
import {
  getTrafficProximityWarningBn,
  LANDMARK_CLIMATE_SPECS,
  LandmarkWeatherController,
  type WeatherLightingOutputs,
} from './weatherController';
import {WeatherParticleController} from './weatherParticles';

const LANES = [-2.6, 0, 2.6] as const;
const SEGMENT_LEN = 24;
const SEGMENT_COUNT = 10;
const DAY_CYCLE_DIST = 1100;
const TRAIL_POINTS = 18;

const CHOR_TYPES_ORDER: ChorTypeId[] = [
  'pocketmar',
  'bazaar_chor',
  'chintakari',
  'ghatkhor',
];

const CHOR_TYPE_META: Record<
  ChorTypeId,
  {
    nameBn: string;
    roleBn: string;
    accentColor: string;
    basePoints: number;
    baseScore: number;
  }
> = {
  pocketmar: {
    nameBn: 'পকেটমার চোর',
    roleBn: 'ভিড়ের সুযোগসন্ধানী',
    accentColor: '#f59e0b',
    basePoints: 1,
    baseScore: 25,
  },
  bazaar_chor: {
    nameBn: 'বাজার-লুটেরা',
    roleBn: 'হাটবাজারের মাল-চোর',
    accentColor: '#facc15',
    basePoints: 1,
    baseScore: 30,
  },
  chintakari: {
    nameBn: 'ছিনতাইকারী',
    roleBn: 'সড়কের দ্রুতগতির ছিনতাইকারী',
    accentColor: '#f43f5e',
    basePoints: 2,
    baseScore: 40,
  },
  ghatkhor: {
    nameBn: 'রাতের সিঁধেল চোর',
    roleBn: 'ঘাট ও বন্দরের চোর',
    accentColor: '#38bdf8',
    basePoints: 2,
    baseScore: 45,
  },
};

const STREET_LIT_LANDMARKS = new Set<LandmarkId>([
  'Shibbari',
  'ময়লাপোতা',
  'গল্লামারী ব্রিজ',
  'খুলনা বিশ্ববিদ্যালয়',
  'সোনাডাঙ্গা',
  'খালিশপুর শিপইয়ার্ড',
  'Kuet campus',
  'সদরঘাট',
  'গুলিস্তান',
  'মতিঝিল',
  'ঢাকা বিশ্ববিদ্যালয়',
  'ফার্মগেট',
  'সংসদ ভবন',
  'হাতিরঝিল',
  'মিরপুর ১০',
  'উত্তরা দিয়াবাড়ি',
  'ক্বীন ব্রিজ',
  'আলী আমজাদের ঘড়িঘর',
  'দরগাহ গেট',
  'চৌহাট্টা',
  'শাহজালাল বিশ্ববিদ্যালয়',
  'সাহেব বাজার',
  'তালাইমারী',
  'রাজশাহী বিশ্ববিদ্যালয়',
  'বরেন্দ্র জাদুঘর',
  'কামারুজ্জামান চত্বর',
  'দড়াটানা মোড়',
  'কালেক্টরেট পার্ক',
  'মাইকেল মধুসূদন কলেজ',
  'যশোর রোড',
  'বেনাপোল স্থলবন্দর',
  'মাদ্রাসা মোড়',
  'কানাইখালী',
  'উত্তরা গণভবন',
  'বনপাড়া মোড়',
  'গুরুদাসপুর',
  'পলাশপোল',
  'সাতক্ষীরা সরকারি কলেজ',
  'কালীগঞ্জ',
  'বাগেরহাট সদর',
  'ভৈরব নদ ঘাট',
  'খান জাহান আলী মাজার',
  'ষাট গম্বুজ বাগেরহাট',
  'রামপাল ও দড়াটানা সেতু',
  'মোংলা বন্দর',
]);

type ChorStatBucket = {caughtHand: number; caughtLathi: number; pointsEarned: number};

function createEmptyChorStats(): Record<ChorTypeId, ChorStatBucket> {
  return {
    pocketmar: {caughtHand: 0, caughtLathi: 0, pointsEarned: 0},
    bazaar_chor: {caughtHand: 0, caughtLathi: 0, pointsEarned: 0},
    chintakari: {caughtHand: 0, caughtLathi: 0, pointsEarned: 0},
    ghatkhor: {caughtHand: 0, caughtLathi: 0, pointsEarned: 0},
  };
}

// Pre-allocated math helpers (Zero GC in render loop)
const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _skyTarget = new THREE.Color();
const _vibeFogTarget = new THREE.Color();
const _vibeFogCurrent = new THREE.Color(0x3b82f6);
const _sunColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGnd = new THREE.Color();
const _trailBaseColor = new THREE.Color();

const DAY_SKY = new THREE.Color(0x7dd3fc);
const GOLDEN_SKY = new THREE.Color(0xf97316);
const NIGHT_SKY = new THREE.Color(0x0f2542);

const DAY_RAIN_SKY = new THREE.Color(0x526b7a);
const GOLDEN_RAIN_SKY = new THREE.Color(0x7c4a3a);
const NIGHT_RAIN_SKY = new THREE.Color(0x10283d);

const DAY_FOG_SKY = new THREE.Color(0x9fb4bf);
const GOLDEN_FOG_SKY = new THREE.Color(0xc99678);
const NIGHT_FOG_SKY = new THREE.Color(0x173547);

const DAY_STORM_SKY = new THREE.Color(0x3b4d63);
const GOLDEN_STORM_SKY = new THREE.Color(0x4b3038);
const NIGHT_STORM_SKY = new THREE.Color(0x16263a);
const LIGHTNING_COLOR = new THREE.Color(0xdbeafe);

const DAY_SUN = new THREE.Color(0xfff1d6);
const GOLDEN_SUN = new THREE.Color(0xff9a3c);
const NIGHT_MOON = new THREE.Color(0x93c5fd);

const DAY_HEMI_SKY = new THREE.Color(0xbae6fd);
const GOLDEN_HEMI_SKY = new THREE.Color(0xfdba74);
const NIGHT_HEMI_SKY = new THREE.Color(0x427aa1);

const DAY_HEMI_GND = new THREE.Color(0x3f6212);
const GOLDEN_HEMI_GND = new THREE.Color(0x7c2d12);
const NIGHT_HEMI_GND = new THREE.Color(0x1d473d);

type PickupKind = 'chor' | 'lathi' | 'magnet' | 'slowmo';

interface TrackObstacle {
  active: boolean;
  kind: ObstacleKind;
  lane: number;
  z: number;
  speed: number;
  roadSpeed: number;
  wheels: THREE.Object3D[];
  monkeyActor?: THREE.Object3D;
  outlineGroup?: THREE.Group;
  outlineMat?: THREE.ShaderMaterial;
  outlineStrength: number;
  passed: boolean;
  bellPlayed: boolean;
  hazardNotified: boolean;
  mesh: THREE.Group;
}

interface TrackPickup {
  active: boolean;
  kind: PickupKind;
  chorType?: ChorTypeId;
  lane: number;
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
}

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

interface BoatTrafficActor {
  mesh: THREE.Group;
  baseZ: number;
  baseY: number;
  speed: number;
  dir: 1 | -1;
  phase: number;
}

interface SegmentSlot {
  group: THREE.Group;
  roadMesh: THREE.Mesh;
  sidewalks: THREE.Mesh[];
  shibbariGroup: THREE.Group;
  dakbanglaGroup: THREE.Group;
  bridgeGroup: THREE.Group;
  shipyardGroup: THREE.Group;
  kuetGroup: THREE.Group;
  heritageGroup: THREE.Group;
  sundarbanGroup: THREE.Group;
  dhakaLaunchGroup: THREE.Group;
  dhakaMetroGroup: THREE.Group;
  dhakaCurzonGroup: THREE.Group;
  dhakaViaductGroup: THREE.Group;
  dhakaSangsadGroup: THREE.Group;
  dhakaHatirjheelGroup: THREE.Group;
  dhakaSavarGroup: THREE.Group;
  sylhetCityGroup: THREE.Group;
  sylhetTeaGroup: THREE.Group;
  sylhetWaterGroup: THREE.Group;
  rajshahiCityGroup: THREE.Group;
  rajshahiHeritageGroup: THREE.Group;
  rajshahiOrchardGroup: THREE.Group;
  jashoreCityGroup: THREE.Group;
  jashoreFlowerGroup: THREE.Group;
  jashorePortGroup: THREE.Group;
  natorePalaceGroup: THREE.Group;
  natoreBeelGroup: THREE.Group;
  satkhiraTownGroup: THREE.Group;
  satkhiraGherGroup: THREE.Group;
  satkhiraSundarbanGroup: THREE.Group;
  bagerhatTownGroup: THREE.Group;
  bagerhatHeritageGroup: THREE.Group;
  bagerhatPortGroup: THREE.Group;
  bagerhatSundarbanGroup: THREE.Group;
  dhakaMetroTrain: THREE.Group | null;
  dhakaMetroTrainPhase: number;
  boats: BoatTrafficActor[];
  billboards: THREE.Group[];
  zStart: number;
  zone: LandmarkId;
}

export interface EngineCallbacks {
  onHudUpdate: (state: GameHudState) => void;
  onGameOver: (finalState: GameHudState, newsSnapshotUrl: string | null) => void;
  onLandmarkReached: (landmark: LandmarkId) => void;
  onLathiBoost: () => void;
  onProgressTick: (tick: RunProgressTick) => void;
  onRoadHazard?: (hazard: RoadHazardAlert) => void;
}

export class KhulnaRunnerEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private mats!: KhulnaMaterialLibrary;
  private runner!: RunnerRig;
  private contactShadow!: THREE.Mesh;
  private dirLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private streetLampLight!: THREE.PointLight;
  private fog!: THREE.FogExp2;
  private skyDome!: LandmarkSkyDome;
  private postPipeline: PostProcessingPipeline | null = null;
  private weatherParticles!: WeatherParticleController;
  private fireflies!: THREE.Points;
  private particleMesh!: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];

  // Trail renderer state
  private trailMesh!: THREE.Mesh;
  private trailNodes: Array<{x: number; y: number; z: number}> = [];

  private segments: SegmentSlot[] = [];
  private obstacles: TrackObstacle[] = [];
  private pickups: TrackPickup[] = [];
  private icePatches: Array<{active: boolean; lane: number; z: number; mesh: THREE.Mesh}> = [];
  private nextIcePatchSpawn = 0.8;

  private isSoftwareGl = false;
  private autoBaselineTier: ResolvedGraphicsTier = detectDeviceGraphicsTier();
  private autoDowngradedTier: ResolvedGraphicsTier | null = null;
  private fpsSampleTime = 0;
  private fpsSampleFrames = 0;
  private highFpsStreak = 0;
  private fpsTierCooldown = 0;
  private currentShadowSize = 1024;
  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private elapsed = 0;

  // Game State
  private phase: GamePhase = 'title';
  private districtId: DistrictId = 'khulna';
  private gameMode: GameMode = 'endless';
  private mapCompleted = false;
  private photoMode = false;
  private settings: PlayerSettings;
  private goldenMix = 0;
  private nightMix = 0;
  private timeOfDay: TimeOfDayPhase = 'day';
  private lastAnnouncedTimePhase: TimeOfDayPhase = 'day';
  private weatherController = new LandmarkWeatherController();
  private lastWeatherOutputs!: WeatherLightingOutputs;
  private streetLightFlicker = 0;
  private stabilizedExposure = 0.92;
  private distance = 0;

  private get weather(): WeatherKind {
    return this.weatherController.weather;
  }
  private score = 0;
  private coins = 0;
  private chorsCaught = 0;
  private chorStats = createEmptyChorStats();
  private chorCombo = 0;
  private chorComboTimer = 0;
  private chorComboMultiplier = 1;
  private readonly chorComboWindow = 3.8;
  private baseSpeed = 18.5;
  private currentSpeed = 18.5;
  private targetLane = 1;
  private laneX = 0;
  private playerY = 0;
  private velY = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private slideTimer = 0;
  private slideDustTimer = 0;
  private strikeAnimTimer = 0;
  private stridePhase = 0;
  private lastStrideHalfCycle = -1;
  private squashY = 1;
  private lathiTimer = 0;
  private magnetTimer = 0;
  private slowMoTimer = 0;
  private speedBoostTimer = 0;
  private hasShield = false;
  private collisionCounts: Partial<Record<ObstacleKind, number>> = {};
  private trafficWarningActive = false;
  private trafficWarningLevel = 0;
  private trafficWarningHapticCooldown = 0;
  private trafficDensityPct = 55;
  private trafficDensityLabelBn = 'মাঝারি';
  private approachingZoneAlerted: LandmarkId | null = null;
  private clusterAlertCooldown = 0;
  private nearMissCombo = 0;
  private nearMissFlash = 0;
  private calloutText: string | null = null;
  private calloutTimer = 0;
  private crashBanter: KhulnaBanter | null = null;
  private crashDetails: CrashDetails | null = null;
  private hitstopTimer = 0;
  private shakeTimer = 0;
  private shakeDuration = 0.45;
  private shakeIntensity = 0;
  private nextSpawnZ = -48;
  private lastLandmark: LandmarkId = 'Shibbari';
  private zoneTransitionPulse = 0;
  private hudThrottle = 0;
  private missionAccDist = 0;
  private missionAccCoins = 0;
  private missionThrottle = 0;

  // Touch & Keyboard tracking
  private heldKeys = new Set<string>();
  private touchStartX = 0;
  private touchStartY = 0;
  private touchHandled = false;

  private characterId: RunnerCharacterId;
  private customization: RunnerCustomizationState = getRunnerCustomization();

  constructor(
    container: HTMLElement,
    initialSettings: PlayerSettings,
    callbacks: EngineCallbacks,
    initialCharacter: RunnerCharacterId = 'khulna_sprinter',
  ) {
    this.container = container;
    this.settings = {...initialSettings};
    haptics.setEnabled(this.settings.hapticsEnabled);
    this.characterId = initialCharacter;
    this.nightMix = initialSettings.nightMode ? 1 : 0;
    this.timeOfDay = initialSettings.nightMode ? 'night' : 'day';
    this.callbacks = callbacks;

    this.weatherController.reset('Shibbari');
    this.lastWeatherOutputs = this.weatherController.update(0.016, {
      landmark: 'Shibbari',
      distance: 0,
      currentSpeed: 18.5,
      isPlaying: false,
      nightMix: this.nightMix,
    }).outputs;

    this.initRenderer();
    this.initScene();
    this.initWorldPools();
    this.bindEvents();
    this.lastTime = performance.now();
    this.tick();
  }

  private getResolvedGraphicsTier(): ResolvedGraphicsTier {
    if (this.isSoftwareGl) return 'low';
    if (this.settings.graphicsQuality === 'auto') {
      return this.autoDowngradedTier ?? this.autoBaselineTier;
    }
    return getTierFromGraphicsProfile(this.settings.graphicsProfile);
  }

  private getEffectivePixelRatio(tier: ResolvedGraphicsTier): number {
    const profileParams = getGraphicsProfileParams(getGraphicsProfileFromTier(tier));
    return Math.min(window.devicePixelRatio || 1, profileParams.dprCap);
  }

  private applyGraphicsTier() {
    if (!this.renderer) return;
    const tier = this.getResolvedGraphicsTier();
    const profileParams = getGraphicsProfileParams(getGraphicsProfileFromTier(tier));
    const pr = this.getEffectivePixelRatio(tier);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(pr);
    const enableShadows = profileParams.shadowsEnabled;
    const targetShadowSize = profileParams.shadowMapSize || 512;
    this.renderer.shadowMap.enabled = enableShadows;
    if (this.dirLight) {
      this.dirLight.castShadow = enableShadows;
      if (enableShadows && this.currentShadowSize !== targetShadowSize) {
        this.currentShadowSize = targetShadowSize;
        this.dirLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
        if (this.dirLight.shadow.map) {
          this.dirLight.shadow.map.dispose();
          this.dirLight.shadow.map = null;
        }
      }
    }
    this.renderer.shadowMap.needsUpdate = true;
    this.postPipeline?.setSize(w, h, pr);
  }

  private initRenderer() {
    this.isSoftwareGl = detectSoftwareWebGL();
    const tier = this.getResolvedGraphicsTier();
    const useLowEnd = tier === 'low';

    this.renderer = new THREE.WebGLRenderer({
      antialias: !useLowEnd,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.setPixelRatio(this.getEffectivePixelRatio(tier));
    this.renderer.setSize(
      this.container.clientWidth || window.innerWidth,
      this.container.clientHeight || window.innerHeight,
    );
    this.renderer.shadowMap.enabled = tier !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.currentShadowSize = tier === 'high' ? 1024 : 512;
    this.container.appendChild(this.renderer.domElement);
  }

  private initScene() {
    this.scene = new THREE.Scene();
    const sky = this.nightMix > 0.5 ? NIGHT_SKY : DAY_SKY;
    this.scene.background = null;
    this.scene.environmentIntensity = 0.52;
    this.fog = new THREE.FogExp2(sky.getHex(), 0.0075);
    this.scene.fog = this.fog;

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    const framing = this.getCameraFraming(aspect);
    this.camera = new THREE.PerspectiveCamera(framing.baseFov, aspect, 0.2, 260);
    this.camera.position.set(0, framing.camY, framing.camZ);
    this.camera.lookAt(0, 1.35, -14);

    const tier = this.getResolvedGraphicsTier();
    this.skyDome = createLandmarkSkyDome(this.isSoftwareGl || tier === 'low');
    this.scene.add(this.skyDome.mesh);

    if (!this.isSoftwareGl) {
      const pr = this.getEffectivePixelRatio(tier);
      this.postPipeline = createPostProcessingPipeline(this.renderer, this.scene, this.camera, w, h, pr);
    }

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    envScene.dispose();
    pmrem.dispose();

    this.mats = createKhulnaMaterials(this.renderer, this.isSoftwareGl);

    this.hemiLight = new THREE.HemisphereLight(
      this.nightMix > 0.5 ? NIGHT_HEMI_SKY : DAY_HEMI_SKY,
      this.nightMix > 0.5 ? NIGHT_HEMI_GND : DAY_HEMI_GND,
      this.nightMix > 0.5 ? 0.86 : 0.82,
    );
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(
      this.nightMix > 0.5 ? NIGHT_MOON : DAY_SUN,
      this.nightMix > 0.5 ? 1.12 : 1.38,
    );
    this.dirLight.position.set(16, 26, 14);
    this.dirLight.castShadow = tier !== 'low';
    this.dirLight.shadow.mapSize.set(this.currentShadowSize, this.currentShadowSize);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 90;
    const d = 22;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0005;
    this.dirLight.shadow.normalBias = 0.02;
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    this.streetLampLight = new THREE.PointLight(0xffcf70, 0, 26, 1.5);
    this.streetLampLight.position.set(-4.8, 5.1, -3);
    this.scene.add(this.streetLampLight);

    // Main Character (নেতা ও তার সাজসজ্জা)
    this.runner = createRunnerModel(this.mats);
    applyRunnerCharacter(this.runner, this.characterId, this.mats, this.customization);
    this.scene.add(this.runner.root);

    // Character Speed Trail Ribbon Renderer
    for (let i = 0; i < TRAIL_POINTS; i++) {
      this.trailNodes.push({x: 0, y: 0.7, z: i * 0.35});
    }
    const trailGeo = new THREE.BufferGeometry();
    const trailPos = new Float32Array(TRAIL_POINTS * 2 * 3);
    const trailCol = new Float32Array(TRAIL_POINTS * 2 * 3);
    const indices: number[] = [];
    for (let i = 0; i < TRAIL_POINTS - 1; i++) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const dIdx = (i + 1) * 2 + 1;
      indices.push(a, b, c, b, dIdx, c);
    }
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    trailGeo.setIndex(indices);
    const trailMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.trailMesh = new THREE.Mesh(trailGeo, trailMat);
    this.trailMesh.frustumCulled = false;
    this.trailMesh.visible = false;
    this.scene.add(this.trailMesh);

    // Radial contact shadow
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 64;
    shadowCanvas.height = 64;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const g = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, 'rgba(0,0,0,0.58)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 64, 64);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      }),
    );
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.y = 0.025;
    this.scene.add(this.contactShadow);

    // Bioluminescent Fireflies / Sundarban Pollen Points
    const fireflyCount = 140;
    const fPos = new Float32Array(fireflyCount * 3);
    for (let i = 0; i < fireflyCount; i++) {
      fPos[i * 3] = (Math.random() - 0.5) * 34;
      fPos[i * 3 + 1] = 0.5 + Math.random() * 7.5;
      fPos[i * 3 + 2] = -Math.random() * 140;
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    const fMat = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 0.24,
      transparent: true,
      opacity: this.nightMix > 0.5 ? 0.85 : 0.15,
      sizeAttenuation: true,
    });
    this.fireflies = new THREE.Points(fGeo, fMat);
    this.scene.add(this.fireflies);

    // Dedicated Weather-Specific Particle Controller (Rain, Storm Lightning Bolts, Fog Wisps)
    this.weatherParticles = new WeatherParticleController(this.scene);

    // Pooled InstancedMesh Particle System (130 particles: bursts + dust clouds, zero GC)
    const pGeo = new THREE.DodecahedronGeometry(0.14, 0);
    const pMat = new THREE.MeshBasicMaterial({color: 0xffffff});
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, 130);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < 130; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: 14,
        life: 0,
        maxLife: 0.5,
        size: 1,
        color: new THREE.Color(0x34d399),
      });
      _mat4.makeTranslation(0, -50, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, _color.setHex(0x34d399));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.particleMesh);
  }

  private initWorldPools() {
    const roadGeo = new THREE.PlaneGeometry(9.6, SEGMENT_LEN);
    const curbGeo = new THREE.BoxGeometry(0.55, 0.24, SEGMENT_LEN);
    const sidewalkGeo = new THREE.BoxGeometry(2.6, 0.14, SEGMENT_LEN);
    const groundGeo = new THREE.PlaneGeometry(120, SEGMENT_LEN);
    const waterGeo = new THREE.PlaneGeometry(120, SEGMENT_LEN, 14, 6);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const group = new THREE.Group();
      const zStart = -i * SEGMENT_LEN + SEGMENT_LEN * 0.5;
      group.position.z = zStart;

      const roadMesh = new THREE.Mesh(roadGeo, this.mats.asphalt);
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.receiveShadow = true;
      group.add(roadMesh);

      const sidewalks: THREE.Mesh[] = [];
      [-5.05, 5.05].forEach((cx) => {
        const curb = new THREE.Mesh(curbGeo, this.mats.curbBrick);
        curb.position.set(cx, 0.12, 0);
        curb.receiveShadow = true;
        group.add(curb);
      });
      [-6.6, 6.6].forEach((sx) => {
        const sw = new THREE.Mesh(sidewalkGeo, this.mats.sidewalkTile);
        sw.position.set(sx, 0.07, 0);
        sw.receiveShadow = true;
        group.add(sw);
        sidewalks.push(sw);
      });

      const sideTerrain = new THREE.Mesh(groundGeo, this.mats.foliage);
      sideTerrain.rotation.x = -Math.PI / 2;
      sideTerrain.position.y = -0.06;
      group.add(sideTerrain);

      // 1. Shibbari Scenery
      const shibbariGroup = new THREE.Group();
      if (i % 4 === 1) {
        const monument = createShibbariMonument(this.mats);
        monument.position.set(-12.8, 0, -4);
        shibbariGroup.add(monument);
      }
      [-10.2, 10.2].forEach((sx, sideIdx) => {
        const shop = createKhulnaShopfront(this.mats, i + sideIdx);
        shop.position.set(sx, 0, -4);
        shop.rotation.y = sideIdx === 0 ? Math.PI / 2 : -Math.PI / 2;
        shibbariGroup.add(shop);

        const shopBack = createKhulnaShopfront(this.mats, i + sideIdx + 1);
        shopBack.position.set(sx, 0, 6.5);
        shopBack.rotation.y = sideIdx === 0 ? Math.PI / 2 : -Math.PI / 2;
        shibbariGroup.add(shopBack);

        const skyTower = createDistantBuilding(this.mats, i + sideIdx);
        skyTower.position.set(sideIdx === 0 ? -18.5 : 18.5, 0, sideIdx === 0 ? -3 : 3);
        shibbariGroup.add(skyTower);
      });
      const chaa = createChaaStall(this.mats);
      chaa.position.set(i % 2 === 0 ? -6.7 : 6.7, 0.12, 4.5);
      chaa.rotation.y = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
      shibbariGroup.add(chaa);
      const cartShib = createStreetVendorCart(this.mats);
      cartShib.position.set(i % 2 === 0 ? 6.65 : -6.65, 0.08, -2.5);
      cartShib.rotation.y = i % 2 === 0 ? -Math.PI / 2 : Math.PI / 2;
      shibbariGroup.add(cartShib);
      const parkedR = createRickshawObstacle(this.mats);
      parkedR.scale.setScalar(0.84);
      parkedR.position.set(i % 2 === 0 ? -6.35 : 6.35, 0.12, -8.5);
      parkedR.rotation.y = i % 2 === 0 ? 0.12 : Math.PI - 0.12;
      shibbariGroup.add(parkedR);
      [-5.95, 5.95].forEach((gx, idx) => {
        const garden = createRoadsideGardenCluster(this.mats);
        garden.position.set(gx, 0.08, idx === 0 ? -0.8 : 7.2);
        if (idx === 1) garden.rotation.y = Math.PI;
        shibbariGroup.add(garden);
      });
      [-7.4, 7.4].forEach((tx, idx) => {
        const kTree = createKrishnachuraTree(this.mats);
        kTree.position.set(tx, 0, idx === 0 ? -8 : 8.5);
        shibbariGroup.add(kTree);
      });
      [-5.7, 5.7].forEach((px, idx) => {
        const pole = createUtilityPole(this.mats);
        pole.position.set(px, 0, idx === 0 ? 7 : -5);
        if (idx === 1) pole.rotation.y = Math.PI;
        shibbariGroup.add(pole);
      });
      const segmentBillboards: THREE.Group[] = [];
      const segmentBoats: BoatTrafficActor[] = [];

      const billS = createKhulnaBillboard(this.mats, i);
      billS.position.set(i % 2 === 0 ? 7.9 : -7.9, 0, 1.5);
      billS.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      shibbariGroup.add(billS);
      segmentBillboards.push(billS);
      group.add(shibbariGroup);

      // 2. ময়লাপোতা ও সোনাডাঙ্গা বাজার/বাসস্ট্যান্ড দৃশ্যপট
      const dakbanglaGroup = new THREE.Group();
      if (i % 3 === 0) {
        const arch = createDakbanglaArch(this.mats);
        arch.position.set(0, 0, -4);
        dakbanglaGroup.add(arch);
      }
      [-9.8, 9.8].forEach((sx, sideIdx) => {
        const shop1 = createKhulnaShopfront(this.mats, i + sideIdx + 2);
        shop1.position.set(sx, 0, -4.5);
        shop1.rotation.y = sideIdx === 0 ? Math.PI / 2 : -Math.PI / 2;
        dakbanglaGroup.add(shop1);

        const shop2 = createKhulnaShopfront(this.mats, i + sideIdx);
        shop2.position.set(sx, 0, 5.8);
        shop2.rotation.y = sideIdx === 0 ? Math.PI / 2 : -Math.PI / 2;
        dakbanglaGroup.add(shop2);

        const towerD = createDistantBuilding(this.mats, i + sideIdx + 1);
        towerD.position.set(sideIdx === 0 ? -18 : 18, 0, 0);
        dakbanglaGroup.add(towerD);
      });
      const stall = createChaaStall(this.mats);
      stall.position.set(i % 2 === 0 ? 6.6 : -6.6, 0.12, 5.5);
      stall.rotation.y = i % 2 === 0 ? -Math.PI / 2 : Math.PI / 2;
      dakbanglaGroup.add(stall);
      const cartD = createStreetVendorCart(this.mats);
      cartD.position.set(i % 2 === 0 ? -6.6 : 6.6, 0.1, -1.5);
      cartD.rotation.y = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
      dakbanglaGroup.add(cartD);
      const parkedD = createRickshawObstacle(this.mats);
      parkedD.scale.setScalar(0.84);
      parkedD.position.set(i % 2 === 0 ? 6.4 : -6.4, 0.12, -8);
      parkedD.rotation.y = i % 2 === 0 ? Math.PI : 0;
      dakbanglaGroup.add(parkedD);
      const billD = createKhulnaBillboard(this.mats, i + 1);
      billD.position.set(i % 2 === 0 ? -7.9 : 7.9, 0, 8.2);
      billD.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      dakbanglaGroup.add(billD);
      segmentBillboards.push(billD);
      [-5.7, 5.7].forEach((px, idx) => {
        const poleD = createUtilityPole(this.mats);
        poleD.position.set(px, 0, idx === 0 ? 3.5 : -8);
        if (idx === 1) poleD.rotation.y = Math.PI;
        dakbanglaGroup.add(poleD);
      });
      dakbanglaGroup.visible = false;
      group.add(dakbanglaGroup);

      // 3. গল্লামারী ব্রিজ ও জেলখানা ফেরিঘাট নদী দৃশ্যপট
      const bridgeGroup = new THREE.Group();
      const waterPlane = new THREE.Mesh(waterGeo, this.mats.water);
      waterPlane.rotation.x = -Math.PI / 2;
      waterPlane.position.y = -3.8;
      bridgeGroup.add(waterPlane);
      [-5.05, 5.05].forEach((rx, idx) => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.95, SEGMENT_LEN),
          this.mats.steel,
        );
        rail.position.set(rx, 0.58, 0);
        bridgeGroup.add(rail);

        const poleB = createUtilityPole(this.mats);
        poleB.position.set(rx + (idx === 0 ? -0.3 : 0.3), 0, idx === 0 ? -6 : 6);
        if (idx === 1) poleB.rotation.y = Math.PI;
        bridgeGroup.add(poleB);
      });
      const pylon = createRupshaBridgePylon(this.mats);
      pylon.position.set(0, -3.5, 0);
      bridgeGroup.add(pylon);

      const boatB1 = createNoukaBoat(this.mats);
      boatB1.position.set(i % 2 === 0 ? -12.5 : 13.5, -3.68, 0);
      bridgeGroup.add(boatB1);
      segmentBoats.push({
        mesh: boatB1,
        baseZ: -2 + (i % 3) * 3,
        baseY: -3.68,
        speed: 3.1,
        dir: 1,
        phase: i * 1.1,
      });

      const boatB2 = createNoukaBoat(this.mats);
      boatB2.position.set(i % 2 === 0 ? 17.5 : -18.5, -3.68, -5);
      boatB2.rotation.y = Math.PI;
      bridgeGroup.add(boatB2);
      segmentBoats.push({
        mesh: boatB2,
        baseZ: 4 - (i % 4) * 2.5,
        baseY: -3.68,
        speed: 2.6,
        dir: -1,
        phase: i * 1.7 + 0.8,
      });

      const boatB3 = createNoukaBoat(this.mats);
      boatB3.position.set(i % 2 === 0 ? -21.5 : 22.0, -3.68, 6);
      bridgeGroup.add(boatB3);
      segmentBoats.push({
        mesh: boatB3,
        baseZ: 6,
        baseY: -3.68,
        speed: 2.2,
        dir: 1,
        phase: i * 2.1 + 1.4,
      });

      const billB = createKhulnaBillboard(this.mats, i + 2);
      billB.position.set(i % 2 === 0 ? 6.8 : -6.8, 0, -4.2);
      billB.rotation.y = i % 2 === 0 ? -0.32 : 0.32;
      bridgeGroup.add(billB);
      segmentBillboards.push(billB);

      [-26, 26].forEach((bx) => {
        const bankPalm = createCoconutPalm(this.mats);
        bankPalm.position.set(bx, -3.2, bx < 0 ? -4 : 4);
        bridgeGroup.add(bankPalm);
      });
      bridgeGroup.visible = false;
      group.add(bridgeGroup);

      // 4. খালিশপুর শিপইয়ার্ড দৃশ্যপট
      const shipyardGroup = new THREE.Group();
      [-12.5, 12.5].forEach((sx, idx) => {
        const mill = createShipyardMill(this.mats);
        mill.position.set(sx, 0, 0);
        mill.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        shipyardGroup.add(mill);

        const cargo = createCargoStacks(this.mats);
        cargo.position.set(idx === 0 ? -7.4 : 7.4, 0.08, idx === 0 ? -6.5 : 6.5);
        shipyardGroup.add(cargo);

        const skyS = createDistantBuilding(this.mats, i + idx + 2);
        skyS.position.set(idx === 0 ? -20 : 20, 0, 4);
        shipyardGroup.add(skyS);
      });
      [-5.7, 5.7].forEach((px, idx) => {
        const poleS = createUtilityPole(this.mats);
        poleS.position.set(px, 0, idx === 0 ? 0 : -8);
        if (idx === 1) poleS.rotation.y = Math.PI;
        shipyardGroup.add(poleS);
      });
      [-7.4, 7.4].forEach((tx, idx) => {
        const palmS = createCoconutPalm(this.mats);
        palmS.position.set(tx, 0, idx === 0 ? 6 : -6);
        shipyardGroup.add(palmS);
      });
      const billShip = createKhulnaBillboard(this.mats, i + 3);
      billShip.position.set(i % 2 === 0 ? -7.9 : 7.9, 0, 7.5);
      billShip.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      shipyardGroup.add(billShip);
      segmentBillboards.push(billShip);
      shipyardGroup.visible = false;
      group.add(shipyardGroup);

      // 5. খুলনা বিশ্ববিদ্যালয় ও কুয়েট ক্যাম্পাস দৃশ্যপট
      const kuetGroup = new THREE.Group();
      if (i % 3 === 1) {
        const gate = createKuetGate(this.mats);
        gate.position.set(0, 0, 0);
        kuetGroup.add(gate);
      }
      [-8.8, 8.8].forEach((tx, idx) => {
        const flame = createKrishnachuraTree(this.mats);
        flame.position.set(tx, 0, idx === 0 ? -5 : 5);
        kuetGroup.add(flame);

        const flame2 = createKrishnachuraTree(this.mats);
        flame2.position.set(tx, 0, idx === 0 ? 7 : -7);
        kuetGroup.add(flame2);
      });
      [-12, 12].forEach((cx, idx) => {
        const campusBuilding = createKhulnaShopfront(this.mats, 3);
        campusBuilding.position.set(cx, 0, idx === 0 ? 2 : -3);
        campusBuilding.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        kuetGroup.add(campusBuilding);

        const dorm = createDistantBuilding(this.mats, idx + 1);
        dorm.position.set(idx === 0 ? -19.5 : 19.5, 0, 0);
        kuetGroup.add(dorm);
      });
      [-5.95, 5.95].forEach((gx, idx) => {
        const gardenK = createRoadsideGardenCluster(this.mats);
        gardenK.position.set(gx, 0.08, idx === 0 ? 4 : -4);
        if (idx === 1) gardenK.rotation.y = Math.PI;
        kuetGroup.add(gardenK);
      });
      const cartK = createStreetVendorCart(this.mats);
      cartK.position.set(i % 2 === 0 ? -6.65 : 6.65, 0.1, -6.5);
      cartK.rotation.y = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
      kuetGroup.add(cartK);
      const billK = createKhulnaBillboard(this.mats, i + 4);
      billK.position.set(i % 2 === 0 ? 7.8 : -7.8, 0, 2.2);
      billK.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      kuetGroup.add(billK);
      segmentBillboards.push(billK);
      [-5.7, 5.7].forEach((px, idx) => {
        const poleK = createUtilityPole(this.mats);
        poleK.position.set(px, 0, idx === 0 ? -6 : 6);
        if (idx === 1) poleK.rotation.y = Math.PI;
        kuetGroup.add(poleK);
      });
      kuetGroup.visible = false;
      group.add(kuetGroup);

      // 6. ষাট গম্বুজ মসজিদ ঐতিহ্যবাহী দৃশ্যপট
      const heritageGroup = new THREE.Group();
      [-11.8, 11.8].forEach((hx, idx) => {
        const pav = createShatGombujPavilion(this.mats);
        pav.position.set(hx, 0, 0);
        pav.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        heritageGroup.add(pav);

        const bg = createDistantBuilding(this.mats, 2);
        bg.position.set(idx === 0 ? -20 : 20, 0, -4);
        heritageGroup.add(bg);
      });
      [-7.2, 7.2].forEach((px, idx) => {
        const palm1 = createCoconutPalm(this.mats);
        palm1.position.set(px, 0, idx === 0 ? 7 : -7);
        heritageGroup.add(palm1);

        const palm2 = createCoconutPalm(this.mats);
        palm2.position.set(px, 0, idx === 0 ? -6.5 : 6.5);
        heritageGroup.add(palm2);
      });
      const billH = createKhulnaBillboard(this.mats, i + 5);
      billH.position.set(i % 2 === 0 ? -7.8 : 7.8, 0, -5.2);
      billH.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      heritageGroup.add(billH);
      segmentBillboards.push(billH);
      [-5.95, 5.95].forEach((gx, idx) => {
        const gardenH = createRoadsideGardenCluster(this.mats);
        gardenH.position.set(gx, 0.08, idx === 0 ? -1 : 1);
        if (idx === 1) gardenH.rotation.y = Math.PI;
        heritageGroup.add(gardenH);

        const poleH = createUtilityPole(this.mats);
        poleH.position.set(idx === 0 ? -5.7 : 5.7, 0, idx === 0 ? 8 : -8);
        if (idx === 1) poleH.rotation.y = Math.PI;
        heritageGroup.add(poleH);
      });
      heritageGroup.visible = false;
      group.add(heritageGroup);

      // 7. সুন্দরবন ম্যানগ্রোভ অরণ্য ও স্থানীয় নদীর নৌকা দৃশ্যপট
      const sundarbanGroup = new THREE.Group();
      const creekGeo = new THREE.PlaneGeometry(16, SEGMENT_LEN);
      [-15.2, 15.2].forEach((cx) => {
        const creek = new THREE.Mesh(creekGeo, this.mats.water);
        creek.rotation.x = -Math.PI / 2;
        creek.position.set(cx, -0.38, 0);
        sundarbanGroup.add(creek);
      });
      const boatS1 = createNoukaBoat(this.mats);
      boatS1.position.set(-13.8, -0.32, 0);
      sundarbanGroup.add(boatS1);
      segmentBoats.push({
        mesh: boatS1,
        baseZ: -4 + (i % 3) * 3,
        baseY: -0.32,
        speed: 2.35,
        dir: 1,
        phase: i * 0.9,
      });
      const boatS2 = createNoukaBoat(this.mats);
      boatS2.position.set(14.4, -0.32, 2);
      boatS2.rotation.y = Math.PI;
      sundarbanGroup.add(boatS2);
      segmentBoats.push({
        mesh: boatS2,
        baseZ: 3 - (i % 3) * 2.5,
        baseY: -0.32,
        speed: 2.05,
        dir: -1,
        phase: i * 1.3 + 0.7,
      });

      [-7.4, 7.4, -22.2, 22.2].forEach((tx, idx) => {
        const tree = createSundariTree(this.mats, 0.85 + (idx % 3) * 0.24);
        tree.position.set(tx, 0, ((idx % 3) - 1) * 6.4);
        sundarbanGroup.add(tree);
      });
      const billSu = createKhulnaBillboard(this.mats, i + 6);
      billSu.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, 5.4);
      billSu.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      sundarbanGroup.add(billSu);
      segmentBillboards.push(billSu);
      [-5.65, 5.65].forEach((bx, sideIdx) => {
        const fence = createRoadsideGardenCluster(this.mats);
        fence.position.set(bx, 0, sideIdx === 0 ? -4 : 4);
        if (sideIdx === 1) fence.rotation.y = Math.PI;
        sundarbanGroup.add(fence);

        for (let k = -9; k <= 9; k += 6) {
          const fern = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.4, 0),
            this.mats.bioPlant,
          );
          fern.position.set(bx, 0.4, k);
          sundarbanGroup.add(fern);
        }
      });
      sundarbanGroup.visible = false;
      group.add(sundarbanGroup);

      // --- ঢাকা জেলার ৭টি সম্পূর্ণ স্বতন্ত্র ৩ডি দৃশ্যপট ---
      // D1. সদরঘাট ও বুড়িগঙ্গা নদীবন্দর (দুই পাশে দোতলা লঞ্চ, পন্টুন ও পুরান ঢাকা)
      const dhakaLaunchGroup = new THREE.Group();
      const burigangaGeo = new THREE.PlaneGeometry(24, SEGMENT_LEN);
      [-17, 17].forEach((rx) => {
        const river = new THREE.Mesh(burigangaGeo, this.mats.water);
        river.rotation.x = -Math.PI / 2;
        river.position.set(rx, -0.45, 0);
        dhakaLaunchGroup.add(river);
      });
      [-6.3, 6.3].forEach((px, idx) => {
        const dock = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, SEGMENT_LEN), this.mats.steel);
        dock.position.set(px, 0.22, 0);
        dhakaLaunchGroup.add(dock);

        const pole = createUtilityPole(this.mats);
        pole.position.set(px, 0, idx === 0 ? -7 : 7);
        if (idx === 1) pole.rotation.y = Math.PI;
        dhakaLaunchGroup.add(pole);
      });
      const launch1 = createDhakaLaunchBoat(this.mats);
      launch1.position.set(-14.2, -0.25, 0);
      dhakaLaunchGroup.add(launch1);
      segmentBoats.push({
        mesh: launch1,
        baseZ: -3 + (i % 3) * 3,
        baseY: -0.25,
        speed: 2.2,
        dir: 1,
        phase: i * 1.1,
      });
      const launch2 = createDhakaLaunchBoat(this.mats);
      launch2.position.set(14.5, -0.25, 2);
      launch2.rotation.y = Math.PI;
      dhakaLaunchGroup.add(launch2);
      segmentBoats.push({
        mesh: launch2,
        baseZ: 4 - (i % 3) * 2.5,
        baseY: -0.25,
        speed: 1.9,
        dir: -1,
        phase: i * 0.8 + 0.5,
      });
      const billD1 = createKhulnaBillboard(this.mats, i);
      billD1.position.set(i % 2 === 0 ? -7.2 : 7.2, 0, -4);
      billD1.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      dhakaLaunchGroup.add(billD1);
      segmentBillboards.push(billD1);
      dhakaLaunchGroup.visible = false;
      group.add(dhakaLaunchGroup);

      // D2. গুলিস্তান জিরো পয়েন্ট ও মতিঝিল শাপলা চত্বর (গগনচুম্বী কাঁচের টাওয়ার ও শাপলা মনুমেন্ট)
      const dhakaMetroGroup = new THREE.Group();
      [-10.2, 10.2].forEach((tx, idx) => {
        const tower = createDhakaGlassSkyscraper(this.mats, i + idx);
        tower.position.set(tx, 0, idx === 0 ? -4 : 5);
        dhakaMetroGroup.add(tower);

        const tower2 = createDhakaGlassSkyscraper(this.mats, i + idx + 2);
        tower2.position.set(tx * 1.45, 0, idx === 0 ? 6 : -6);
        dhakaMetroGroup.add(tower2);
      });
      if (i % 2 === 0) {
        const shapla = createShaplaChattarMonument(this.mats);
        shapla.position.set(i % 4 === 0 ? -7.4 : 7.4, 0, 1);
        dhakaMetroGroup.add(shapla);
      }
      const billD2 = createKhulnaBillboard(this.mats, i + 1);
      billD2.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, -5);
      billD2.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      dhakaMetroGroup.add(billD2);
      segmentBillboards.push(billD2);
      [-5.7, 5.7].forEach((px, idx) => {
        const poleD2 = createUtilityPole(this.mats);
        poleD2.position.set(px, 0, idx === 0 ? 6 : -6);
        if (idx === 1) poleD2.rotation.y = Math.PI;
        dhakaMetroGroup.add(poleD2);
      });
      dhakaMetroGroup.visible = false;
      group.add(dhakaMetroGroup);

      // D3. ঢাকা বিশ্ববিদ্যালয় (কার্জন হল ও টিএসসি লাল ইটের স্থাপত্য + কৃষ্ণচূড়া)
      const dhakaCurzonGroup = new THREE.Group();
      [-10.4, 10.4].forEach((cx, idx) => {
        const curzon = createCurzonHallFacade(this.mats);
        curzon.position.set(cx, 0, 0);
        if (idx === 0) curzon.rotation.y = Math.PI;
        dhakaCurzonGroup.add(curzon);
      });
      [-6.8, 6.8].forEach((tx, idx) => {
        const tree = createKrishnachuraTree(this.mats);
        tree.scale.setScalar(1.05);
        tree.position.set(tx, 0, idx === 0 ? -6.5 : 6.5);
        dhakaCurzonGroup.add(tree);

        const tea = createChaaStall(this.mats);
        tea.position.set(tx + (idx === 0 ? -0.6 : 0.6), 0, idx === 0 ? 5.5 : -5.5);
        tea.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        dhakaCurzonGroup.add(tea);
      });
      const billD3 = createKhulnaBillboard(this.mats, i + 3);
      billD3.position.set(i % 2 === 0 ? -7.5 : 7.5, 0, 3);
      billD3.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      dhakaCurzonGroup.add(billD3);
      segmentBillboards.push(billD3);
      dhakaCurzonGroup.visible = false;
      group.add(dhakaCurzonGroup);

      // D4. ফার্মগেট উড়াল মেট্রোরেল ভায়াডাক্ট ও চলমান মেট্রো ট্রেন
      const dhakaViaductGroup = new THREE.Group();
      const viaduct = createDhakaMetroViaduct(this.mats);
      dhakaViaductGroup.add(viaduct);
      let segmentMetroTrain: THREE.Group | null = null;
      if (i % 2 === 0) {
        segmentMetroTrain = createDhakaMetroTrain(this.mats);
        segmentMetroTrain.position.set(-14, 8.9, 0);
        dhakaViaductGroup.add(segmentMetroTrain);
      }
      [-12.6, 12.6].forEach((bx, idx) => {
        const tower = createDhakaGlassSkyscraper(this.mats, i + idx + 1);
        tower.position.set(bx, 0, idx === 0 ? -5 : 5);
        dhakaViaductGroup.add(tower);
      });
      const billD4 = createKhulnaBillboard(this.mats, i + 4);
      billD4.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, -6.5);
      billD4.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      dhakaViaductGroup.add(billD4);
      segmentBillboards.push(billD4);
      dhakaViaductGroup.visible = false;
      group.add(dhakaViaductGroup);

      // D5. জাতীয় সংসদ ভবন এভিনিউ ও ক্রিসেন্ট লেক
      const dhakaSangsadGroup = new THREE.Group();
      [-11.2, 11.2].forEach((sx, idx) => {
        const sangsad = createSangsadBhabanFacade(this.mats);
        sangsad.position.set(sx, 0, 0);
        if (idx === 0) sangsad.rotation.y = Math.PI;
        dhakaSangsadGroup.add(sangsad);
      });
      [-6.8, 6.8].forEach((lx, idx) => {
        const lakeStrip = new THREE.Mesh(
          new THREE.PlaneGeometry(2.6, SEGMENT_LEN),
          this.mats.water,
        );
        lakeStrip.rotation.x = -Math.PI / 2;
        lakeStrip.position.set(lx, 0.04, 0);
        dhakaSangsadGroup.add(lakeStrip);

        const pole = createUtilityPole(this.mats);
        pole.position.set(idx === 0 ? -5.6 : 5.6, 0, idx === 0 ? -5 : 5);
        if (idx === 1) pole.rotation.y = Math.PI;
        dhakaSangsadGroup.add(pole);
      });
      const billD5 = createKhulnaBillboard(this.mats, i + 5);
      billD5.position.set(i % 2 === 0 ? -7.6 : 7.6, 0, 5.5);
      billD5.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      dhakaSangsadGroup.add(billD5);
      segmentBillboards.push(billD5);
      dhakaSangsadGroup.visible = false;
      group.add(dhakaSangsadGroup);

      // D6. হাতিরঝিল আর্চ সেতু ও মিরপুর-১০ স্টেডিয়াম ফ্লাডলাইট
      const dhakaHatirjheelGroup = new THREE.Group();
      const lakeGeo = new THREE.PlaneGeometry(22, SEGMENT_LEN);
      [-16.2, 16.2].forEach((lx) => {
        const water = new THREE.Mesh(lakeGeo, this.mats.water);
        water.rotation.x = -Math.PI / 2;
        water.position.set(lx, -0.45, 0);
        dhakaHatirjheelGroup.add(water);
      });
      [-6.2, 6.2].forEach((ax) => {
        const arch = createHatirjheelArchBridge(this.mats);
        arch.position.set(ax, 0, 0);
        dhakaHatirjheelGroup.add(arch);
      });
      const flood = createStadiumFloodlightTower(this.mats);
      flood.position.set(i % 2 === 0 ? -11.5 : 11.5, 0, -4);
      if (i % 2 === 1) flood.rotation.y = Math.PI;
      dhakaHatirjheelGroup.add(flood);
      const billD6 = createKhulnaBillboard(this.mats, i + 6);
      billD6.position.set(i % 2 === 0 ? 7.4 : -7.4, 0, 5);
      billD6.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      dhakaHatirjheelGroup.add(billD6);
      segmentBillboards.push(billD6);
      dhakaHatirjheelGroup.visible = false;
      group.add(dhakaHatirjheelGroup);

      // D7. উত্তরা দিয়াবাড়ি কাশবন ও সাভার জাতীয় স্মৃতিসৌধ বিজয় উদ্যান
      const dhakaSavarGroup = new THREE.Group();
      [-11.4, 11.4].forEach((mx, idx) => {
        const memorial = createSavarMartyrsMemorial(this.mats);
        memorial.position.set(mx, 0, 0);
        memorial.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        dhakaSavarGroup.add(memorial);
      });
      [-6.8, 6.8].forEach((kx, idx) => {
        const kash = createKashbonCluster(this.mats);
        kash.position.set(kx, 0, idx === 0 ? -4.5 : 4.5);
        dhakaSavarGroup.add(kash);

        const garden = createRoadsideGardenCluster(this.mats);
        garden.position.set(kx, 0.05, idx === 0 ? 4.5 : -4.5);
        if (idx === 1) garden.rotation.y = Math.PI;
        dhakaSavarGroup.add(garden);
      });
      const billD7 = createKhulnaBillboard(this.mats, i + 8);
      billD7.position.set(i % 2 === 0 ? -7.8 : 7.8, 0, -2.5);
      billD7.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      dhakaSavarGroup.add(billD7);
      segmentBillboards.push(billD7);
      dhakaSavarGroup.visible = false;
      group.add(dhakaSavarGroup);

      // --- ৫ নতুন জেলার স্বতন্ত্র ৩ডি দৃশ্যপট ---
      // S1. সিলেট নগর, ঘড়িঘর ও শাহজালাল-দরগাহ গেট
      const sylhetCityGroup = new THREE.Group();
      [-10.4, 10.4].forEach((sx, idx) => {
        const heritage = createSylhetHeritageCluster(this.mats);
        heritage.position.set(sx, 0, 0);
        if (idx === 0) heritage.rotation.y = Math.PI;
        sylhetCityGroup.add(heritage);

        const shop = createKhulnaShopfront(this.mats, i + idx);
        shop.position.set(sx * 1.15, 0, idx === 0 ? 7 : -7);
        shop.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        sylhetCityGroup.add(shop);
      });
      [-6.8, 6.8].forEach((tx, idx) => {
        const tea = createChaaStall(this.mats);
        tea.position.set(tx, 0.08, idx === 0 ? -5.5 : 5.5);
        tea.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        sylhetCityGroup.add(tea);

        const pole = createUtilityPole(this.mats);
        pole.position.set(tx > 0 ? 5.7 : -5.7, 0, idx === 0 ? 6 : -6);
        if (idx === 1) pole.rotation.y = Math.PI;
        sylhetCityGroup.add(pole);
      });
      const billSy1 = createKhulnaBillboard(this.mats, i);
      billSy1.position.set(i % 2 === 0 ? -7.7 : 7.7, 0, 3.2);
      billSy1.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      sylhetCityGroup.add(billSy1);
      segmentBillboards.push(billSy1);
      sylhetCityGroup.visible = false;
      group.add(sylhetCityGroup);

      // S2. সিলেট মালনীছড়া ও লাক্কাতুরা সবুজ চা বাগান
      const sylhetTeaGroup = new THREE.Group();
      [-9.8, 9.8].forEach((tx, idx) => {
        const teaHill = createSylhetTeaAndStoneCluster(this.mats);
        teaHill.position.set(tx, 0, idx === 0 ? -2 : 2);
        if (idx === 1) teaHill.rotation.y = Math.PI;
        sylhetTeaGroup.add(teaHill);

        const teaHillBack = createSylhetTeaAndStoneCluster(this.mats);
        teaHillBack.position.set(tx * 1.45, 0, idx === 0 ? 7 : -7);
        sylhetTeaGroup.add(teaHillBack);
      });
      const billSy2 = createKhulnaBillboard(this.mats, i + 1);
      billSy2.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, -4.5);
      billSy2.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      sylhetTeaGroup.add(billSy2);
      segmentBillboards.push(billSy2);
      sylhetTeaGroup.visible = false;
      group.add(sylhetTeaGroup);

      // S3. সিলেট সুরমা ক্বীন ব্রিজ, রাতারগুল জলারবন, ভোলাগঞ্জ ও জাফলং
      const sylhetWaterGroup = new THREE.Group();
      const surmaPlane = new THREE.Mesh(waterGeo, this.mats.water);
      surmaPlane.rotation.x = -Math.PI / 2;
      surmaPlane.position.y = -3.4;
      sylhetWaterGroup.add(surmaPlane);
      [-5.05, 5.05].forEach((rx) => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.9, SEGMENT_LEN),
          this.mats.keaneIronRed,
        );
        rail.position.set(rx, 0.54, 0);
        sylhetWaterGroup.add(rail);
      });
      [-10.2, 10.2].forEach((hx, idx) => {
        const cluster =
          i % 2 === 0
            ? createSylhetHeritageCluster(this.mats)
            : createSylhetTeaAndStoneCluster(this.mats);
        cluster.position.set(hx, -2.6, idx === 0 ? -3 : 3);
        sylhetWaterGroup.add(cluster);
      });
      const boatSy = createNoukaBoat(this.mats);
      boatSy.position.set(i % 2 === 0 ? -13.5 : 13.5, -3.28, 0);
      sylhetWaterGroup.add(boatSy);
      segmentBoats.push({
        mesh: boatSy,
        baseZ: -2 + (i % 3) * 3,
        baseY: -3.28,
        speed: 2.8,
        dir: i % 2 === 0 ? 1 : -1,
        phase: i * 1.2,
      });
      const billSy3 = createKhulnaBillboard(this.mats, i + 2);
      billSy3.position.set(i % 2 === 0 ? -6.9 : 6.9, 0, 4.5);
      billSy3.rotation.y = i % 2 === 0 ? 0.32 : -0.32;
      sylhetWaterGroup.add(billSy3);
      segmentBillboards.push(billSy3);
      sylhetWaterGroup.visible = false;
      group.add(sylhetWaterGroup);

      // R1. রাজশাহী সাহেব বাজার, তালাইমারী, রেশম পল্লী ও কামারুজ্জামান চত্বর
      const rajshahiCityGroup = new THREE.Group();
      [-10.2, 10.2].forEach((rx, idx) => {
        const shop = createKhulnaShopfront(this.mats, i + idx + 1);
        shop.position.set(rx, 0, -4);
        shop.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        rajshahiCityGroup.add(shop);

        const mango = createMangoOrchardTree(this.mats);
        mango.position.set(rx * 0.72, 0, 6);
        rajshahiCityGroup.add(mango);
      });
      [-5.7, 5.7].forEach((px, idx) => {
        const pole = createUtilityPole(this.mats);
        pole.position.set(px, 0, idx === 0 ? -6 : 6);
        if (idx === 1) pole.rotation.y = Math.PI;
        rajshahiCityGroup.add(pole);
      });
      const billRj1 = createKhulnaBillboard(this.mats, i);
      billRj1.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, -2);
      billRj1.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      rajshahiCityGroup.add(billRj1);
      segmentBillboards.push(billRj1);
      rajshahiCityGroup.visible = false;
      group.add(rajshahiCityGroup);

      // R2. রাজশাহী বিশ্ববিদ্যালয়, বরেন্দ্র জাদুঘর, পুঠিয়া রাজবাড়ী ও বাঘা মসজিদ
      const rajshahiHeritageGroup = new THREE.Group();
      [-10.8, 10.8].forEach((rx, idx) => {
        const facade = createRajshahiHeritageFacade(this.mats);
        facade.position.set(rx, 0, 0);
        if (idx === 0) facade.rotation.y = Math.PI;
        rajshahiHeritageGroup.add(facade);
      });
      [-6.8, 6.8].forEach((tx, idx) => {
        const tree = createKrishnachuraTree(this.mats);
        tree.position.set(tx, 0, idx === 0 ? -7 : 7);
        rajshahiHeritageGroup.add(tree);
      });
      const billRj2 = createKhulnaBillboard(this.mats, i + 2);
      billRj2.position.set(i % 2 === 0 ? -7.6 : 7.6, 0, 4.8);
      billRj2.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      rajshahiHeritageGroup.add(billRj2);
      segmentBillboards.push(billRj2);
      rajshahiHeritageGroup.visible = false;
      group.add(rajshahiHeritageGroup);

      // R3. রাজশাহী টি বাঁধ (পদ্মার পাড়) ও চারঘাট সোনালী আমবাগান
      const rajshahiOrchardGroup = new THREE.Group();
      const padmaStrip = new THREE.Mesh(new THREE.PlaneGeometry(20, SEGMENT_LEN), this.mats.water);
      padmaStrip.rotation.x = -Math.PI / 2;
      padmaStrip.position.set(-18.5, -0.35, 0);
      rajshahiOrchardGroup.add(padmaStrip);
      [-7.6, 7.6, 13.8].forEach((mx, idx) => {
        const tree = createMangoOrchardTree(this.mats);
        tree.position.set(mx, 0, ((idx % 3) - 1) * 6.5);
        rajshahiOrchardGroup.add(tree);
      });
      const boatRj = createNoukaBoat(this.mats);
      boatRj.position.set(-15.5, -0.25, 0);
      rajshahiOrchardGroup.add(boatRj);
      segmentBoats.push({
        mesh: boatRj,
        baseZ: -3 + (i % 3) * 3,
        baseY: -0.25,
        speed: 2.5,
        dir: 1,
        phase: i * 0.9,
      });
      const billRj3 = createKhulnaBillboard(this.mats, i + 3);
      billRj3.position.set(i % 2 === 0 ? 7.5 : -7.5, 0, 5.2);
      billRj3.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      rajshahiOrchardGroup.add(billRj3);
      segmentBillboards.push(billRj3);
      rajshahiOrchardGroup.visible = false;
      group.add(rajshahiOrchardGroup);

      // J1. যশোর দড়াটানা মোড়, কালেক্টরেট পার্ক, এমএম কলেজ ও যশোর রোড
      const jashoreCityGroup = new THREE.Group();
      [-8.4, 8.4].forEach((jx, idx) => {
        const rainTree = createKrishnachuraTree(this.mats);
        rainTree.scale.setScalar(1.22);
        rainTree.position.set(jx, 0, idx === 0 ? -5.5 : 5.5);
        jashoreCityGroup.add(rainTree);

        const shop = createKhulnaShopfront(this.mats, i + idx + 2);
        shop.position.set(jx * 1.28, 0, idx === 0 ? 4 : -4);
        shop.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        jashoreCityGroup.add(shop);
      });
      [-5.7, 5.7].forEach((px, idx) => {
        const pole = createUtilityPole(this.mats);
        pole.position.set(px, 0, idx === 0 ? 6.5 : -6.5);
        if (idx === 1) pole.rotation.y = Math.PI;
        jashoreCityGroup.add(pole);
      });
      const billJs1 = createKhulnaBillboard(this.mats, i);
      billJs1.position.set(i % 2 === 0 ? -7.6 : 7.6, 0, -2.2);
      billJs1.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      jashoreCityGroup.add(billJs1);
      segmentBillboards.push(billJs1);
      jashoreCityGroup.visible = false;
      group.add(jashoreCityGroup);

      // J2. যশোর খাজুরা খেজুর বন, গদখালী ফুলের বাজার ও চাঁচড়া শিবমন্দির
      const jashoreFlowerGroup = new THREE.Group();
      [-8.6, 8.6].forEach((jx, idx) => {
        const cluster = createJashoreFlowerAndPalmCluster(this.mats);
        cluster.position.set(jx, 0, idx === 0 ? -2 : 2);
        if (idx === 1) cluster.rotation.y = Math.PI;
        jashoreFlowerGroup.add(cluster);

        const clusterBack = createJashoreFlowerAndPalmCluster(this.mats);
        clusterBack.position.set(jx * 1.45, 0, idx === 0 ? 6 : -6);
        jashoreFlowerGroup.add(clusterBack);
      });
      const billJs2 = createKhulnaBillboard(this.mats, i + 1);
      billJs2.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, -5);
      billJs2.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      jashoreFlowerGroup.add(billJs2);
      segmentBillboards.push(billJs2);
      jashoreFlowerGroup.visible = false;
      group.add(jashoreFlowerGroup);

      // J3. যশোর ভবদহ বিল, সাগরদাঁড়ি কপোতাক্ষ নদ ও বেনাপোল স্থলবন্দর
      const jashorePortGroup = new THREE.Group();
      const beelPlaneJ = new THREE.Mesh(new THREE.PlaneGeometry(22, SEGMENT_LEN), this.mats.beelWater);
      beelPlaneJ.rotation.x = -Math.PI / 2;
      beelPlaneJ.position.set(-16.8, -0.35, 0);
      jashorePortGroup.add(beelPlaneJ);
      [-11.2, 11.2].forEach((px, idx) => {
        const cargo = createCargoStacks(this.mats);
        cargo.position.set(px > 0 ? 8.5 : -8.5, 0.08, idx === 0 ? -5 : 5);
        jashorePortGroup.add(cargo);
      });
      const boatJs = createNoukaBoat(this.mats);
      boatJs.position.set(-14.2, -0.25, 0);
      jashorePortGroup.add(boatJs);
      segmentBoats.push({
        mesh: boatJs,
        baseZ: -2 + (i % 3) * 3,
        baseY: -0.25,
        speed: 2.2,
        dir: 1,
        phase: i * 1.3,
      });
      const billJs3 = createKhulnaBillboard(this.mats, i + 2);
      billJs3.position.set(i % 2 === 0 ? 7.5 : -7.5, 0, 4);
      billJs3.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      jashorePortGroup.add(billJs3);
      segmentBillboards.push(billJs3);
      jashorePortGroup.visible = false;
      group.add(jashorePortGroup);

      // N1. নাটোর রানী ভবানী রাজবাড়ী, উত্তরা গণভবন, মাদ্রাসা মোড় ও কাঁচাগোল্লা বাজার
      const natorePalaceGroup = new THREE.Group();
      [-10.6, 10.6].forEach((nx, idx) => {
        const palace = createNatorePalaceCluster(this.mats);
        palace.position.set(nx, 0, 0);
        if (idx === 0) palace.rotation.y = Math.PI;
        natorePalaceGroup.add(palace);
      });
      [-6.8, 6.8].forEach((nx, idx) => {
        const garden = createRoadsideGardenCluster(this.mats);
        garden.position.set(nx, 0.08, idx === 0 ? -5 : 5);
        if (idx === 1) garden.rotation.y = Math.PI;
        natorePalaceGroup.add(garden);

        const palm = createCoconutPalm(this.mats);
        palm.position.set(nx, 0, idx === 0 ? 6.5 : -6.5);
        natorePalaceGroup.add(palm);
      });
      const billNt1 = createKhulnaBillboard(this.mats, i);
      billNt1.position.set(i % 2 === 0 ? -7.6 : 7.6, 0, 3.5);
      billNt1.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      natorePalaceGroup.add(billNt1);
      segmentBillboards.push(billNt1);
      natorePalaceGroup.visible = false;
      group.add(natorePalaceGroup);

      // N2. নাটোর নারদ নদ, হালতি বিল ও চলনবিল জলপথ
      const natoreBeelGroup = new THREE.Group();
      const chalanWater = new THREE.Mesh(waterGeo, this.mats.beelWater);
      chalanWater.rotation.x = -Math.PI / 2;
      chalanWater.position.y = -2.2;
      natoreBeelGroup.add(chalanWater);
      [-5.05, 5.05].forEach((rx) => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.82, SEGMENT_LEN),
          this.mats.bamboo,
        );
        rail.position.set(rx, 0.45, 0);
        natoreBeelGroup.add(rail);
      });
      const boatNt = createNoukaBoat(this.mats);
      boatNt.position.set(i % 2 === 0 ? -12.8 : 12.8, -2.08, 0);
      natoreBeelGroup.add(boatNt);
      segmentBoats.push({
        mesh: boatNt,
        baseZ: -3 + (i % 3) * 3,
        baseY: -2.08,
        speed: 2.5,
        dir: i % 2 === 0 ? 1 : -1,
        phase: i * 1.1,
      });
      const billNt2 = createKhulnaBillboard(this.mats, i + 1);
      billNt2.position.set(i % 2 === 0 ? 6.9 : -6.9, 0, -4.5);
      billNt2.rotation.y = i % 2 === 0 ? -0.32 : 0.32;
      natoreBeelGroup.add(billNt2);
      segmentBillboards.push(billNt2);
      natoreBeelGroup.visible = false;
      group.add(natoreBeelGroup);

      // ST1. সাতক্ষীরা পলাশপোল, কলেজ রোড, তালা আমবাগান ও শ্যামনগর জমিদার বাড়ি
      const satkhiraTownGroup = new THREE.Group();
      [-10.2, 10.2].forEach((sx, idx) => {
        const shop = createKhulnaShopfront(this.mats, i + idx);
        shop.position.set(sx, 0, -4.5);
        shop.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        satkhiraTownGroup.add(shop);

        const mango = createMangoOrchardTree(this.mats);
        mango.position.set(sx * 0.75, 0, 5.8);
        satkhiraTownGroup.add(mango);
      });
      const billSk1 = createKhulnaBillboard(this.mats, i);
      billSk1.position.set(i % 2 === 0 ? -7.6 : 7.6, 0, -1.8);
      billSk1.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      satkhiraTownGroup.add(billSk1);
      segmentBillboards.push(billSk1);
      satkhiraTownGroup.visible = false;
      group.add(satkhiraTownGroup);

      // ST2. সাতক্ষীরা প্রাণসায়র খাল ও দেবহাটা চিংড়ি ঘের
      const satkhiraGherGroup = new THREE.Group();
      [-9.4, 9.4].forEach((gx, idx) => {
        const gher = createSatkhiraGherAndHeritage(this.mats);
        gher.position.set(gx, 0, 0);
        if (idx === 1) gher.rotation.y = Math.PI;
        satkhiraGherGroup.add(gher);
      });
      const boatSk1 = createNoukaBoat(this.mats);
      boatSk1.position.set(-14.5, -0.25, 0);
      satkhiraGherGroup.add(boatSk1);
      segmentBoats.push({
        mesh: boatSk1,
        baseZ: -2 + (i % 3) * 3,
        baseY: -0.25,
        speed: 2.1,
        dir: 1,
        phase: i * 0.9,
      });
      const billSk2 = createKhulnaBillboard(this.mats, i + 1);
      billSk2.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, 5);
      billSk2.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      satkhiraGherGroup.add(billSk2);
      segmentBillboards.push(billSk2);
      satkhiraGherGroup.visible = false;
      group.add(satkhiraGherGroup);

      // ST3. সাতক্ষীরা বুড়িগোয়ালিনী ও মুন্সীগঞ্জ সুন্দরবন গেটওয়ে
      const satkhiraSundarbanGroup = new THREE.Group();
      const riverSk = new THREE.Mesh(new THREE.PlaneGeometry(18, SEGMENT_LEN), this.mats.water);
      riverSk.rotation.x = -Math.PI / 2;
      riverSk.position.set(-16.2, -0.35, 0);
      satkhiraSundarbanGroup.add(riverSk);
      [-7.4, 7.4, 15.8].forEach((tx, idx) => {
        const sundari = createSundariTree(this.mats, 0.9 + (idx % 2) * 0.22);
        sundari.position.set(tx, 0, ((idx % 3) - 1) * 6);
        satkhiraSundarbanGroup.add(sundari);
      });
      const boatSk2 = createNoukaBoat(this.mats);
      boatSk2.position.set(-14.0, -0.25, 2);
      satkhiraSundarbanGroup.add(boatSk2);
      segmentBoats.push({
        mesh: boatSk2,
        baseZ: 2 - (i % 3) * 2.5,
        baseY: -0.25,
        speed: 2.25,
        dir: -1,
        phase: i * 1.4,
      });
      const billSk3 = createKhulnaBillboard(this.mats, i + 2);
      billSk3.position.set(i % 2 === 0 ? -7.5 : 7.5, 0, -4.5);
      billSk3.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      satkhiraSundarbanGroup.add(billSk3);
      segmentBillboards.push(billSk3);
      satkhiraSundarbanGroup.visible = false;
      group.add(satkhiraSundarbanGroup);

      // BG1. বাগেরহাট সদর ও সিঙ্গাইর-বিবি বেগনী মসজিদ পথ
      const bagerhatTownGroup = new THREE.Group();
      [-10.2, 10.2].forEach((bx, idx) => {
        const shop = createKhulnaShopfront(this.mats, i + idx + 1);
        shop.position.set(bx, 0, -4.5);
        shop.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        bagerhatTownGroup.add(shop);

        const palm = createCoconutPalm(this.mats);
        palm.position.set(bx * 0.72, 0, 5.5);
        bagerhatTownGroup.add(palm);

        const poleBg = createUtilityPole(this.mats);
        poleBg.position.set(idx === 0 ? -5.7 : 5.7, 0, idx === 0 ? 6 : -6);
        if (idx === 1) poleBg.rotation.y = Math.PI;
        bagerhatTownGroup.add(poleBg);
      });
      const billBg1 = createKhulnaBillboard(this.mats, i);
      billBg1.position.set(i % 2 === 0 ? -7.6 : 7.6, 0, -1.5);
      billBg1.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      bagerhatTownGroup.add(billBg1);
      segmentBillboards.push(billBg1);
      bagerhatTownGroup.visible = false;
      group.add(bagerhatTownGroup);

      // BG2. খান জাহান আলী মাজার, ঠাকুর দিঘি ও বিশ্ব ঐতিহ্য ষাট গম্বুজ মসজিদ
      const bagerhatHeritageGroup = new THREE.Group();
      [-9.8, 9.8].forEach((bx, idx) => {
        const shrine =
          (i + idx) % 2 === 0
            ? createBagerhatMosqueShrineCluster(this.mats)
            : createShatGombujPavilion(this.mats);
        shrine.position.set(bx, 0, 0);
        if (idx === 1) shrine.rotation.y = Math.PI;
        bagerhatHeritageGroup.add(shrine);

        const palmH = createCoconutPalm(this.mats);
        palmH.position.set(bx * 0.68, 0, 7.2);
        bagerhatHeritageGroup.add(palmH);
      });
      const billBg2 = createKhulnaBillboard(this.mats, i + 1);
      billBg2.position.set(i % 2 === 0 ? 7.6 : -7.6, 0, 5.5);
      billBg2.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      bagerhatHeritageGroup.add(billBg2);
      segmentBillboards.push(billBg2);
      bagerhatHeritageGroup.visible = false;
      group.add(bagerhatHeritageGroup);

      // BG3. ভৈরব নদ ঘাট, দড়াটানা সেতু, মোংলা সমুদ্র বন্দর ও চিংড়ি পল্লী
      const bagerhatPortGroup = new THREE.Group();
      const riverBg = new THREE.Mesh(new THREE.PlaneGeometry(24, SEGMENT_LEN), this.mats.water);
      riverBg.rotation.x = -Math.PI / 2;
      riverBg.position.set(-18.5, -0.38, 0);
      bagerhatPortGroup.add(riverBg);
      [-10.4, 10.4].forEach((px, idx) => {
        const portObj =
          idx === 0
            ? createMonglaPortCrane(this.mats)
            : i % 2 === 0
              ? createCargoStacks(this.mats)
              : createSatkhiraGherAndHeritage(this.mats);
        portObj.position.set(px, 0, 0);
        if (idx === 1) portObj.rotation.y = Math.PI;
        bagerhatPortGroup.add(portObj);
      });
      if (i % 3 === 0) {
        const pylonBg = createRupshaBridgePylon(this.mats);
        pylonBg.position.set(0, 0, -6);
        bagerhatPortGroup.add(pylonBg);
      }
      const boatBg1 = createNoukaBoat(this.mats);
      boatBg1.position.set(-14.6, -0.28, 0);
      bagerhatPortGroup.add(boatBg1);
      segmentBoats.push({
        mesh: boatBg1,
        baseZ: -2 + (i % 3) * 3,
        baseY: -0.28,
        speed: 2.3,
        dir: 1,
        phase: i * 1.1,
      });
      const billBg3 = createKhulnaBillboard(this.mats, i + 2);
      billBg3.position.set(i % 2 === 0 ? -7.4 : 7.4, 0, -4.5);
      billBg3.rotation.y = i % 2 === 0 ? 0.34 : -0.34;
      bagerhatPortGroup.add(billBg3);
      segmentBillboards.push(billBg3);
      bagerhatPortGroup.visible = false;
      group.add(bagerhatPortGroup);

      // BG4. পশুর নদী, কটকা ও শরণখোলা পূর্ব সুন্দরবন
      const bagerhatSundarbanGroup = new THREE.Group();
      const pashurRiver = new THREE.Mesh(new THREE.PlaneGeometry(20, SEGMENT_LEN), this.mats.water);
      pashurRiver.rotation.x = -Math.PI / 2;
      pashurRiver.position.set(-16.5, -0.35, 0);
      bagerhatSundarbanGroup.add(pashurRiver);
      [-7.4, 7.4, 15.8].forEach((tx, idx) => {
        const sundari = createSundariTree(this.mats, 0.92 + (idx % 2) * 0.24);
        sundari.position.set(tx, 0, ((idx % 3) - 1) * 6);
        bagerhatSundarbanGroup.add(sundari);
      });
      const boatBg2 = createNoukaBoat(this.mats);
      boatBg2.position.set(-14.2, -0.25, 2);
      bagerhatSundarbanGroup.add(boatBg2);
      segmentBoats.push({
        mesh: boatBg2,
        baseZ: 2 - (i % 3) * 2.5,
        baseY: -0.25,
        speed: 2.4,
        dir: -1,
        phase: i * 1.5,
      });
      const billBg4 = createKhulnaBillboard(this.mats, i + 3);
      billBg4.position.set(i % 2 === 0 ? 7.5 : -7.5, 0, -4.2);
      billBg4.rotation.y = i % 2 === 0 ? -0.34 : 0.34;
      bagerhatSundarbanGroup.add(billBg4);
      segmentBillboards.push(billBg4);
      bagerhatSundarbanGroup.visible = false;
      group.add(bagerhatSundarbanGroup);

      this.scene.add(group);
      const slot: SegmentSlot = {
        group,
        roadMesh,
        sidewalks,
        shibbariGroup,
        dakbanglaGroup,
        bridgeGroup,
        shipyardGroup,
        kuetGroup,
        heritageGroup,
        sundarbanGroup,
        dhakaLaunchGroup,
        dhakaMetroGroup,
        dhakaCurzonGroup,
        dhakaViaductGroup,
        dhakaSangsadGroup,
        dhakaHatirjheelGroup,
        dhakaSavarGroup,
        sylhetCityGroup,
        sylhetTeaGroup,
        sylhetWaterGroup,
        rajshahiCityGroup,
        rajshahiHeritageGroup,
        rajshahiOrchardGroup,
        jashoreCityGroup,
        jashoreFlowerGroup,
        jashorePortGroup,
        natorePalaceGroup,
        natoreBeelGroup,
        satkhiraTownGroup,
        satkhiraGherGroup,
        satkhiraSundarbanGroup,
        bagerhatTownGroup,
        bagerhatHeritageGroup,
        bagerhatPortGroup,
        bagerhatSundarbanGroup,
        dhakaMetroTrain: segmentMetroTrain,
        dhakaMetroTrainPhase: i * 1.4,
        boats: segmentBoats,
        billboards: segmentBillboards,
        zStart,
        zone: 'Shibbari',
      };
      this.configureSegmentForDistance(slot, Math.max(0, -zStart));
      this.segments.push(slot);
    }

    const poolConfig: Array<{kind: ObstacleKind; count: number}> = [
      {kind: 'rickshaw', count: 7},
      {kind: 'auto_rickshaw', count: 7},
      {kind: 'easybike', count: 5},
      {kind: 'car', count: 6},
      {kind: 'bus', count: 5},
      {kind: 'truck', count: 5},
      {kind: 'barricade', count: 7},
      {kind: 'gate', count: 5},
      {kind: 'branch', count: 6},
      {kind: 'tide_surge', count: 5},
      {kind: 'monkey', count: 5},
    ];
    for (const cfg of poolConfig) {
      for (let i = 0; i < cfg.count; i++) {
        const mesh =
          cfg.kind === 'rickshaw'
            ? createRickshawObstacle(this.mats)
            : cfg.kind === 'auto_rickshaw'
              ? createAutoRickshawObstacle(this.mats)
              : cfg.kind === 'easybike'
                ? createEasyBikeObstacle(this.mats)
                : cfg.kind === 'car'
                  ? createCarObstacle(this.mats, i)
                  : cfg.kind === 'bus'
                    ? createBusObstacle(this.mats)
                    : cfg.kind === 'truck'
                      ? createTruckObstacle(this.mats)
                      : cfg.kind === 'barricade'
                        ? createBambooBarricadeObstacle(this.mats)
                        : cfg.kind === 'branch'
                          ? createFallenBranchObstacle(this.mats)
                          : cfg.kind === 'tide_surge'
                            ? createTideSurgeObstacle(this.mats)
                            : cfg.kind === 'monkey'
                              ? createSundarbansMonkeyObstacle(this.mats)
                              : createBazaarGateObstacle(this.mats);
        let outlineGroup: THREE.Group | undefined;
        let outlineMat: THREE.ShaderMaterial | undefined;
        if (this.isVehicleKind(cfg.kind)) {
          const attached = attachVehicleOutlineGroup(mesh, this.mats);
          outlineGroup = attached.outlineGroup;
          outlineMat = attached.outlineMat;
        }
        mesh.visible = false;
        this.scene.add(mesh);
        this.obstacles.push({
          active: false,
          kind: cfg.kind,
          lane: 1,
          z: 50,
          speed: 0,
          roadSpeed: 0,
          wheels: (mesh.userData.wheels as THREE.Object3D[]) ?? [],
          monkeyActor: mesh.userData.monkeyActor as THREE.Object3D | undefined,
          outlineGroup,
          outlineMat,
          outlineStrength: 0,
          passed: false,
          bellPlayed: false,
          hazardNotified: false,
          mesh,
        });
      }
    }

    // 42 Chor (চোর) targets across 4 distinct character archetypes + Lathi, Magnet, Slow-Mo pickups
    for (let i = 0; i < 42; i++) {
      const chorType = CHOR_TYPES_ORDER[i % CHOR_TYPES_ORDER.length];
      const mesh = createChorTargetModel(this.mats, chorType);
      mesh.visible = false;
      this.scene.add(mesh);
      this.pickups.push({
        active: false,
        kind: 'chor',
        chorType,
        lane: 1,
        x: 0,
        y: 0,
        z: 50,
        mesh,
      });
    }
    for (let i = 0; i < 4; i++) {
      const lMesh = createLathiPickup(this.mats);
      lMesh.visible = false;
      this.scene.add(lMesh);
      this.pickups.push({active: false, kind: 'lathi', lane: 1, x: 0, y: 0, z: 50, mesh: lMesh});

      const mMesh = createMagnetPickup(this.mats);
      mMesh.visible = false;
      this.scene.add(mMesh);
      this.pickups.push({active: false, kind: 'magnet', lane: 1, x: 0, y: 0, z: 50, mesh: mMesh});

      const slMesh = createSlowMoPickup(this.mats);
      slMesh.visible = false;
      this.scene.add(slMesh);
      this.pickups.push({active: false, kind: 'slowmo', lane: 1, x: 0, y: 0, z: 50, mesh: slMesh});
    }

    // Pool of icy slick road patches for Challenge Mode
    const iceGeo = new THREE.PlaneGeometry(2.35, 7.5);
    for (let i = 0; i < 10; i++) {
      const mesh = new THREE.Mesh(iceGeo, this.mats.icySlick);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.032, 40);
      mesh.receiveShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);
      this.icePatches.push({active: false, lane: 1, z: 40, mesh});
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private zoneForDistance(dist: number): LandmarkId {
    const ordered = getOrderedLandmarksForDistrict(this.districtId);
    const rawIdx = Math.floor(dist / ZONE_LEN);
    if (this.gameMode === 'map_complete') {
      return ordered[Math.min(ordered.length - 1, Math.max(0, rawIdx))];
    }
    return ordered[Math.max(0, rawIdx) % ordered.length];
  }

  private getCurrentSurfaceMaterial(): SurfaceKind {
    if (
      this.lastLandmark === 'গল্লামারী ব্রিজ' ||
      this.lastLandmark === 'জেলখানা ফেরিঘাট' ||
      this.lastLandmark === 'সদরঘাট' ||
      this.lastLandmark === 'হাতিরঝিল' ||
      this.lastLandmark === 'ক্বীন ব্রিজ' ||
      this.lastLandmark === 'টি বাঁধ' ||
      this.lastLandmark === 'ভবদহ বিল' ||
      this.lastLandmark === 'হালতি বিল' ||
      this.lastLandmark === 'চলনবিল' ||
      this.lastLandmark === 'ভৈরব নদ ঘাট' ||
      this.lastLandmark === 'রামপাল ও দড়াটানা সেতু'
    ) {
      return 'bridge_metal';
    }
    if (
      this.lastLandmark === 'সুন্দরবন' ||
      this.lastLandmark === 'জাতীয় স্মৃতিসৌধ' ||
      this.lastLandmark === 'মালনীছড়া চা বাগান' ||
      this.lastLandmark === 'লাক্কাতুরা' ||
      this.lastLandmark === 'রাতারগুল জলারবন' ||
      this.lastLandmark === 'ভোলাগঞ্জ সাদা পাথর' ||
      this.lastLandmark === 'জাফলং' ||
      this.lastLandmark === 'চারঘাট আমবাগান' ||
      this.lastLandmark === 'খাজুরা খেজুর বন' ||
      this.lastLandmark === 'সাগরদাঁড়ি' ||
      this.lastLandmark === 'দেবহাটা চিংড়ি ঘের' ||
      this.lastLandmark === 'বুড়িগোয়ালিনী' ||
      this.lastLandmark === 'মুন্সীগঞ্জ সুন্দরবন' ||
      this.lastLandmark === 'সিঙ্গাইর ও বিবি বেগনী মসজিদ' ||
      this.lastLandmark === 'বাগেরহাট চিংড়ি পল্লী' ||
      this.lastLandmark === 'পশুর নদী ও কটকা' ||
      this.lastLandmark === 'শরণখোলা সুন্দরবন'
    ) {
      return 'forest';
    }
    for (const obs of this.obstacles) {
      if (obs.active && obs.kind === 'barricade' && obs.z > -15 && obs.z < 5) {
        return 'gravel';
      }
    }
    if (
      (this.lastLandmark === 'খালিশপুর শিপইয়ার্ড' ||
        this.lastLandmark === 'ফার্মগেট' ||
        this.lastLandmark === 'বেনাপোল স্থলবন্দর' ||
        this.lastLandmark === 'মোংলা বন্দর') &&
      Math.floor(this.distance / 22) % 2 === 0
    ) {
      return 'gravel';
    }
    return 'asphalt';
  }

  private configureSegmentForDistance(slot: SegmentSlot, worldDist: number) {
    const zone = this.zoneForDistance(worldDist);
    slot.zone = zone;
    const d = this.districtId;

    slot.shibbariGroup.visible = d === 'khulna' && zone === 'Shibbari';
    slot.dakbanglaGroup.visible = d === 'khulna' && (zone === 'ময়লাপোতা' || zone === 'সোনাডাঙ্গা');
    slot.bridgeGroup.visible = d === 'khulna' && (zone === 'গল্লামারী ব্রিজ' || zone === 'জেলখানা ফেরিঘাট');
    slot.shipyardGroup.visible = d === 'khulna' && zone === 'খালিশপুর শিপইয়ার্ড';
    slot.kuetGroup.visible = d === 'khulna' && (zone === 'খুলনা বিশ্ববিদ্যালয়' || zone === 'Kuet campus');
    slot.heritageGroup.visible = d === 'khulna' && zone === 'ষাট গম্বুজ মসজিদ';
    slot.sundarbanGroup.visible = d === 'khulna' && zone === 'সুন্দরবন';

    slot.dhakaLaunchGroup.visible = d === 'dhaka' && zone === 'সদরঘাট';
    slot.dhakaMetroGroup.visible = d === 'dhaka' && (zone === 'গুলিস্তান' || zone === 'মতিঝিল');
    slot.dhakaCurzonGroup.visible = d === 'dhaka' && zone === 'ঢাকা বিশ্ববিদ্যালয়';
    slot.dhakaViaductGroup.visible = d === 'dhaka' && zone === 'ফার্মগেট';
    slot.dhakaSangsadGroup.visible = d === 'dhaka' && zone === 'সংসদ ভবন';
    slot.dhakaHatirjheelGroup.visible = d === 'dhaka' && (zone === 'হাতিরঝিল' || zone === 'মিরপুর ১০');
    slot.dhakaSavarGroup.visible = d === 'dhaka' && (zone === 'উত্তরা দিয়াবাড়ি' || zone === 'জাতীয় স্মৃতিসৌধ');

    slot.sylhetCityGroup.visible =
      d === 'sylhet' &&
      (zone === 'আলী আমজাদের ঘড়িঘর' ||
        zone === 'দরগাহ গেট' ||
        zone === 'চৌহাট্টা' ||
        zone === 'শাহজালাল বিশ্ববিদ্যালয়');
    slot.sylhetTeaGroup.visible =
      d === 'sylhet' && (zone === 'মালনীছড়া চা বাগান' || zone === 'লাক্কাতুরা');
    slot.sylhetWaterGroup.visible =
      d === 'sylhet' &&
      (zone === 'ক্বীন ব্রিজ' ||
        zone === 'রাতারগুল জলারবন' ||
        zone === 'ভোলাগঞ্জ সাদা পাথর' ||
        zone === 'জাফলং');

    slot.rajshahiCityGroup.visible =
      d === 'rajshahi' &&
      (zone === 'সাহেব বাজার' ||
        zone === 'তালাইমারী' ||
        zone === 'রেশম পল্লী' ||
        zone === 'কামারুজ্জামান চত্বর');
    slot.rajshahiHeritageGroup.visible =
      d === 'rajshahi' &&
      (zone === 'রাজশাহী বিশ্ববিদ্যালয়' ||
        zone === 'বরেন্দ্র জাদুঘর' ||
        zone === 'পুঠিয়া রাজবাড়ী' ||
        zone === 'বাঘা মসজিদ');
    slot.rajshahiOrchardGroup.visible =
      d === 'rajshahi' && (zone === 'টি বাঁধ' || zone === 'চারঘাট আমবাগান');

    slot.jashoreCityGroup.visible =
      d === 'jashore' &&
      (zone === 'দড়াটানা মোড়' ||
        zone === 'কালেক্টরেট পার্ক' ||
        zone === 'মাইকেল মধুসূদন কলেজ' ||
        zone === 'যশোর রোড');
    slot.jashoreFlowerGroup.visible =
      d === 'jashore' &&
      (zone === 'চাঁচড়া শিবমন্দির' ||
        zone === 'খাজুরা খেজুর বন' ||
        zone === 'গদখালী ফুলের বাজার');
    slot.jashorePortGroup.visible =
      d === 'jashore' &&
      (zone === 'ভবদহ বিল' || zone === 'সাগরদাঁড়ি' || zone === 'বেনাপোল স্থলবন্দর');

    slot.natorePalaceGroup.visible =
      d === 'natore' &&
      (zone === 'মাদ্রাসা মোড়' ||
        zone === 'কানাইখালী' ||
        zone === 'রানী ভবানী রাজবাড়ী' ||
        zone === 'উত্তরা গণভবন' ||
        zone === 'বনপাড়া মোড়' ||
        zone === 'লালপুর গ্রিন ভ্যালি' ||
        zone === 'গুরুদাসপুর');
    slot.natoreBeelGroup.visible =
      d === 'natore' &&
      (zone === 'নারদ নদ' || zone === 'হালতি বিল' || zone === 'চলনবিল');

    slot.satkhiraTownGroup.visible =
      d === 'satkhira' &&
      (zone === 'পলাশপোল' ||
        zone === 'সাতক্ষীরা সরকারি কলেজ' ||
        zone === 'তালা আমবাগান' ||
        zone === 'মোজাফফর গার্ডেন' ||
        zone === 'কালীগঞ্জ' ||
        zone === 'শ্যামনগর জমিদার বাড়ি');
    slot.satkhiraGherGroup.visible =
      d === 'satkhira' && (zone === 'প্রাণসায়র খাল' || zone === 'দেবহাটা চিংড়ি ঘের');
    slot.satkhiraSundarbanGroup.visible =
      d === 'satkhira' && (zone === 'বুড়িগোয়ালিনী' || zone === 'মুন্সীগঞ্জ সুন্দরবন');

    slot.bagerhatTownGroup.visible =
      d === 'bagerhat' && (zone === 'বাগেরহাট সদর' || zone === 'সিঙ্গাইর ও বিবি বেগনী মসজিদ');
    slot.bagerhatHeritageGroup.visible =
      d === 'bagerhat' && (zone === 'খান জাহান আলী মাজার' || zone === 'ষাট গম্বুজ বাগেরহাট');
    slot.bagerhatPortGroup.visible =
      d === 'bagerhat' &&
      (zone === 'ভৈরব নদ ঘাট' ||
        zone === 'রামপাল ও দড়াটানা সেতু' ||
        zone === 'মোংলা বন্দর' ||
        zone === 'বাগেরহাট চিংড়ি পল্লী');
    slot.bagerhatSundarbanGroup.visible =
      d === 'bagerhat' && (zone === 'পশুর নদী ও কটকা' || zone === 'শরণখোলা সুন্দরবন');

    const isBridgeSurface =
      slot.bridgeGroup.visible ||
      slot.dhakaLaunchGroup.visible ||
      slot.dhakaHatirjheelGroup.visible ||
      slot.sylhetWaterGroup.visible ||
      slot.natoreBeelGroup.visible ||
      (d === 'bagerhat' && (zone === 'ভৈরব নদ ঘাট' || zone === 'রামপাল ও দড়াটানা সেতু'));
    const isGardenOrForest =
      slot.sundarbanGroup.visible ||
      slot.dhakaSavarGroup.visible ||
      slot.sylhetTeaGroup.visible ||
      slot.rajshahiOrchardGroup.visible ||
      slot.jashoreFlowerGroup.visible ||
      slot.satkhiraGherGroup.visible ||
      slot.satkhiraSundarbanGroup.visible ||
      slot.bagerhatSundarbanGroup.visible ||
      (d === 'bagerhat' && zone === 'বাগেরহাট চিংড়ি পল্লী');
    const showSidewalks = !isBridgeSurface && !isGardenOrForest;
    for (const sw of slot.sidewalks) {
      sw.visible = showSidewalks;
    }

    if (isBridgeSurface) {
      slot.roadMesh.material = this.mats.bridgeDeck;
    } else if (isGardenOrForest) {
      slot.roadMesh.material = this.mats.sundarbanDeck;
    } else {
      slot.roadMesh.material = this.mats.asphalt;
    }

    // Procedurally swap Bengali billboard posters (district-matched) each time a segment recycles
    const activeFaces = this.mats.districtBillboardFaces[d] ?? this.mats.billboardFaces;
    const faceCount = activeFaces.length;
    if (faceCount > 0) {
      for (const bill of slot.billboards) {
        const meshes = bill.userData.signMeshes as THREE.Mesh[] | undefined;
        if (!meshes || meshes.length === 0) continue;
        const nextMat = activeFaces[Math.floor(Math.random() * faceCount)];
        for (const m of meshes) {
          m.material = nextMat;
        }
      }
    }
  }

  // Public Controls
  public setCharacter(id: RunnerCharacterId) {
    this.characterId = id;
    if (this.runner && this.mats) {
      applyRunnerCharacter(this.runner, id, this.mats, this.customization);
    }
  }

  public setCustomization(next: RunnerCustomizationState) {
    this.customization = next;
    if (this.runner && this.mats) {
      applyRunnerCharacter(this.runner, this.characterId, this.mats, this.customization);
    }
  }

  public setDistrict(districtId: DistrictId) {
    if (this.districtId === districtId) return;
    this.districtId = districtId;
    if (this.phase === 'title') {
      this.resetWorld();
      this.emitHud(true);
    }
  }

  public triggerZoneTransitionEffect(strength = 1) {
    this.zoneTransitionPulse = Math.max(
      this.zoneTransitionPulse,
      THREE.MathUtils.clamp(strength, 0, 1),
    );
  }

  public startRun(mode: GameMode = 'endless', districtId?: DistrictId, startDistance = 0) {
    folkAudio.unlock();
    if (districtId) {
      this.districtId = districtId;
    }
    const cleanStart = Math.max(0, Math.floor(startDistance));
    this.gameMode = mode;
    this.weatherController.setChallengeMode(mode === 'challenge');
    this.photoMode = false;
    this.postPipeline?.setPhotoMode(false);
    this.fpsSampleTime = 0;
    this.fpsSampleFrames = 0;
    this.zoneTransitionPulse = 0;
    this.resetWorld(cleanStart);
    const startZone = this.zoneForDistance(this.distance);
    this.applyLandmarkWeather(startZone, false);
    this.phase = 'playing';
    folkAudio.setGameplayActive(true);
    folkAudio.setLandmark(startZone);
    this.callbacks.onLandmarkReached(startZone);
    this.emitHud(true);
  }

  public pauseRun() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      folkAudio.setSlowMo(false);
      folkAudio.setGameplayActive(false);
      this.emitHud(true);
    }
  }

  public resumeRun() {
    if (this.phase === 'paused') {
      this.photoMode = false;
      this.postPipeline?.setPhotoMode(false);
      this.lastTime = performance.now();
      this.phase = 'playing';
      folkAudio.setSlowMo(this.slowMoTimer > 0);
      folkAudio.setGameplayActive(true);
      this.emitHud(true);
    }
  }

  public returnToTitle() {
    this.photoMode = false;
    this.postPipeline?.setPhotoMode(false);
    this.weatherController.setChallengeMode(false);
    this.resetWorld();
    this.phase = 'title';
    folkAudio.setGameplayActive(false);
    this.emitHud(true);
  }

  public setPhotoMode(enabled: boolean, focus = 9.0, aperture = 0.0012) {
    this.photoMode = enabled;
    this.postPipeline?.setPhotoMode(enabled, focus, aperture);
  }

  public updatePhotoDof(focus: number, aperture: number) {
    this.postPipeline?.setPhotoMode(this.photoMode, focus, aperture);
  }

  public captureScreenshot(): string | null {
    if (this.disposed) return null;
    this.skyDome.mesh.position.copy(this.camera.position);

    if (this.postPipeline && !this.isSoftwareGl) {
      this.postPipeline.render();
      return this.renderer.domElement.toDataURL('image/png');
    }

    this.renderer.render(this.scene, this.camera);
    const src = this.renderer.domElement;
    if (!this.photoMode) {
      return src.toDataURL('image/png');
    }

    const out = document.createElement('canvas');
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext('2d');
    if (!ctx) return src.toDataURL('image/png');

    ctx.filter = 'blur(5px)';
    ctx.drawImage(src, 0, 0);
    ctx.filter = 'none';

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(src.width * 0.5, src.height * 0.56, src.width * 0.28, src.height * 0.34, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(src, 0, 0);
    ctx.restore();
    return out.toDataURL('image/png');
  }

  private captureNewsSnapshot(): string | null {
    if (this.disposed) return null;
    try {
      this.skyDome.mesh.position.copy(this.camera.position);
      if (this.postPipeline && !this.isSoftwareGl) {
        this.postPipeline.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
      return this.renderer.domElement.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  public updateSettings(next: PlayerSettings) {
    const graphicsChanged =
      next.lowEndMode !== this.settings.lowEndMode ||
      next.graphicsQuality !== this.settings.graphicsQuality ||
      next.graphicsProfile !== this.settings.graphicsProfile;
    const hudPrefsChanged =
      next.minimalistHud !== this.settings.minimalistHud ||
      next.hideGameplayText !== this.settings.hideGameplayText ||
      next.cleanGameplay !== this.settings.cleanGameplay;
    this.settings = {...next};
    haptics.setEnabled(next.hapticsEnabled);
    folkAudio.setMuted(next.muted);
    folkAudio.setMusicEnabled(next.musicEnabled);
    folkAudio.setNightMode(next.nightMode);

    if (graphicsChanged) {
      this.autoDowngradedTier = null;
      this.fpsSampleTime = 0;
      this.fpsSampleFrames = 0;
      this.highFpsStreak = 0;
      this.fpsTierCooldown = 0;
      this.applyGraphicsTier();
    }
    if (this.isHideGameplayTextActive()) {
      this.calloutText = null;
      this.calloutTimer = 0;
    }
    if (graphicsChanged || hudPrefsChanged) {
      this.emitHud(true);
    }
  }

  public inputLane(delta: -1 | 1) {
    if (this.phase !== 'playing') return;
    const next = Math.max(0, Math.min(2, this.targetLane + delta));
    if (next !== this.targetLane) {
      this.targetLane = next;
      folkAudio.playLaneSwitch();
    }
  }

  public inputJump() {
    if (this.phase !== 'playing') return;
    this.jumpBufferTimer = 0.14;
  }

  public inputSlide() {
    if (this.phase !== 'playing') return;
    if (!this.isGrounded) {
      this.velY = Math.min(this.velY, -24);
    }
    if (this.slideTimer <= 0.1) {
      folkAudio.playSlide();
      if ((this.weather === 'rain' || this.weather === 'storm') && this.isGrounded) {
        folkAudio.playPuddleSplash(0.8);
      }
    }
    this.slideTimer = 0.68;
  }

  private resetWorld(initialDistance = 0) {
    const cleanStart = Math.max(0, Math.floor(initialDistance));
    const startZone = this.zoneForDistance(cleanStart);
    this.distance = cleanStart;
    this.score = 0;
    this.coins = 0;
    this.chorsCaught = 0;
    this.chorStats = createEmptyChorStats();
    this.chorCombo = 0;
    this.chorComboTimer = 0;
    this.chorComboMultiplier = 1;
    this.mapCompleted = false;
    this.baseSpeed = Math.min(36, 18.5 + cleanStart * 0.0085);
    this.currentSpeed = this.baseSpeed;
    this.weatherController.reset(startZone);
    this.lastWeatherOutputs = this.weatherController.update(0.016, {
      landmark: startZone,
      distance: cleanStart,
      currentSpeed: this.baseSpeed,
      isPlaying: false,
      nightMix: this.nightMix,
    }).outputs;
    this.streetLightFlicker = 0;
    if (this.streetLampLight) {
      this.streetLampLight.intensity = 0;
    }
    this.lastAnnouncedTimePhase = this.settings.nightMode ? 'night' : 'day';
    this.targetLane = 1;
    this.laneX = 0;
    this.playerY = 0;
    this.velY = 0;
    this.isGrounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.slideTimer = 0;
    this.slideDustTimer = 0;
    this.strikeAnimTimer = 0;
    this.stridePhase = 0;
    this.lastStrideHalfCycle = -1;
    this.squashY = 1;
    this.lathiTimer = 0;
    this.magnetTimer = 0;
    this.slowMoTimer = 0;
    this.speedBoostTimer = 0;
    this.hasShield = false;
    this.collisionCounts = {};
    this.trafficWarningActive = false;
    this.trafficWarningLevel = 0;
    this.trafficWarningHapticCooldown = 0;
    this.trafficDensityPct = 55;
    this.trafficDensityLabelBn = 'মাঝারি';
    this.nextIcePatchSpawn = 0.8;
    this.approachingZoneAlerted = null;
    this.clusterAlertCooldown = 0;
    folkAudio.setWeather('clear');
    folkAudio.setLandmark(startZone);
    folkAudio.setSlowMo(false);
    this.nearMissCombo = 0;
    this.nearMissFlash = 0;
    this.calloutText = null;
    this.calloutTimer = 0;
    this.crashBanter = null;
    this.crashDetails = null;
    this.hitstopTimer = 0;
    this.shakeTimer = 0;
    this.nextSpawnZ = cleanStart > 0 ? -74 : -48;
    this.lastLandmark = startZone;
    this.missionAccDist = 0;
    this.missionAccCoins = 0;
    this.missionThrottle = 0;

    this.runner.root.position.set(0, 0, 0);
    this.runner.root.scale.set(1, 1, 1);
    this.runner.body.rotation.y = 0;
    this.runner.lathiProp.visible = false;
    this.runner.shieldRing.visible = false;
    this.trailMesh.visible = false;
    for (let i = 0; i < TRAIL_POINTS; i++) {
      this.trailNodes[i].x = 0;
      this.trailNodes[i].y = 0.7;
      this.trailNodes[i].z = i * 0.25;
    }

    for (let i = 0; i < this.segments.length; i++) {
      const seg = this.segments[i];
      seg.zStart = -i * SEGMENT_LEN + SEGMENT_LEN * 0.5;
      seg.group.position.z = seg.zStart;
      this.configureSegmentForDistance(seg, cleanStart + Math.max(0, -seg.zStart));
    }
    for (const obs of this.obstacles) {
      obs.active = false;
      obs.mesh.visible = false;
      obs.outlineStrength = 0;
      if (obs.outlineGroup) obs.outlineGroup.visible = false;
      if (obs.outlineMat) obs.outlineMat.uniforms.uIntensity.value = 0;
    }
    for (const p of this.pickups) {
      p.active = false;
      p.mesh.visible = false;
    }
    for (const ice of this.icePatches) {
      ice.active = false;
      ice.mesh.visible = false;
    }
    while (this.nextSpawnZ > -165) {
      this.spawnWave(this.nextSpawnZ);
      const aheadZone = this.zoneForDistance(cleanStart + Math.max(0, Math.abs(this.nextSpawnZ)));
      const traffic = LANDMARK_CLIMATE_SPECS[aheadZone].traffic;
      this.nextSpawnZ -=
        traffic.waveSpacingMin + Math.random() * (traffic.waveSpacingMax - traffic.waveSpacingMin);
    }
  }

  private pickLandmarkObstacle(zone: LandmarkId): ObstacleKind {
    const weights = LANDMARK_CLIMATE_SPECS[zone].traffic.obstacleWeights;
    const branchBonus = this.weather === 'storm' ? 0.45 : 0;
    const entries: Array<[ObstacleKind, number]> = [
      ['rickshaw', weights.rickshaw],
      ['auto_rickshaw', weights.auto_rickshaw],
      ['easybike', weights.easybike],
      ['car', weights.car],
      ['bus', weights.bus],
      ['truck', weights.truck],
      ['barricade', weights.barricade],
      ['gate', weights.gate],
      ['branch', weights.branch + branchBonus],
      ['tide_surge', weights.tide_surge],
      ['monkey', weights.monkey],
    ];
    let total = 0;
    for (const [, w] of entries) total += w;
    let roll = Math.random() * total;
    for (const [kind, w] of entries) {
      if (w <= 0) continue;
      roll -= w;
      if (roll <= 0) return kind;
    }
    return 'barricade';
  }

  private getObstacleHalfDepth(kind: ObstacleKind): number {
    if (kind === 'bus') return 2.45;
    if (kind === 'truck') return 2.2;
    if (kind === 'car') return 1.78;
    if (kind === 'auto_rickshaw') return 1.08;
    if (kind === 'easybike') return 1.05;
    if (kind === 'rickshaw') return 0.92;
    if (kind === 'tide_surge') return 0.62;
    if (kind === 'monkey') return 0.55;
    if (kind === 'branch') return 0.52;
    return 0.45;
  }

  private isVehicleKind(kind: ObstacleKind): boolean {
    return (
      kind === 'rickshaw' ||
      kind === 'auto_rickshaw' ||
      kind === 'easybike' ||
      kind === 'car' ||
      kind === 'bus' ||
      kind === 'truck'
    );
  }

  private spawnWave(zPos: number) {
    const lanes = [0, 1, 2];
    const primaryLane = lanes[Math.floor(Math.random() * 3)];
    const waveZone = this.zoneForDistance(Math.max(0, this.distance + Math.abs(zPos)));
    const traffic = LANDMARK_CLIMATE_SPECS[waveZone].traffic;
    const kind = this.pickLandmarkObstacle(waveZone);

    this.activateObstacle(kind, primaryLane, zPos);

    let secondLane: number | null = null;
    if (this.distance > 110 && Math.random() < traffic.trafficDoubleChance) {
      const otherLanes = lanes.filter((l) => l !== primaryLane);
      secondLane = otherLanes[Math.floor(Math.random() * otherLanes.length)];
      const secondKind: ObstacleKind =
        this.weather === 'storm' && Math.random() < 0.45
          ? 'branch'
          : this.pickLandmarkObstacle(waveZone);
      this.activateObstacle(secondKind, secondLane, zPos - 2.2);

      // ব্যস্ত নগর মোড়ে (Shibbari, ময়লাপোতা, সোনাডাঙ্গা) মাঝে মাঝে ৩য় লেনে লাফিয়ে পার হওয়া যায় এমন বাধা থাকে
      if (
        traffic.trafficTripleChance > 0 &&
        this.distance > 220 &&
        Math.random() < traffic.trafficTripleChance
      ) {
        const thirdLane = otherLanes.find((l) => l !== secondLane);
        if (thirdLane !== undefined) {
          this.activateObstacle('barricade', thirdLane, zPos - 1.0);
        }
      }
    }

    const safeLanes = lanes.filter((l) => l !== primaryLane);
    const targetLane = safeLanes[Math.floor(Math.random() * safeLanes.length)];

    const roll = Math.random();
    if (roll < 0.13) {
      this.activatePickup('lathi', targetLane, 0, zPos - 6);
    } else if (roll < 0.21) {
      this.activatePickup('magnet', targetLane, 0, zPos - 6);
    } else if (roll < 0.28) {
      this.activatePickup('slowmo', targetLane, 0, zPos - 6);
    } else {
      // রাস্তায় দৌড়ানো চোর চরিত্র স্পন — হাত বা লাঠি দিয়ে মারলেই পয়েন্ট!
      const count = 2 + Math.floor(Math.random() * 2);
      for (let c = 0; c < count; c++) {
        this.activatePickup('chor', targetLane, 0, zPos + 4 - c * 3.8);
      }
    }
  }

  private activateObstacle(kind: ObstacleKind, lane: number, z: number) {
    const slot = this.obstacles.find((o) => !o.active && o.kind === kind);
    if (!slot) return;

    const myHalf = this.getObstacleHalfDepth(kind);
    for (const other of this.obstacles) {
      if (!other.active || other.lane !== lane) continue;
      const minDist = myHalf + this.getObstacleHalfDepth(other.kind) + 5.0;
      if (Math.abs(other.z - z) < minDist) {
        return;
      }
    }

    slot.active = true;
    slot.lane = lane;
    slot.z = z;
    slot.passed = false;
    slot.bellPlayed = false;
    slot.hazardNotified = false;

    if (this.isVehicleKind(kind)) {
      const baseRoadSpeed =
        kind === 'car'
          ? 9.2
          : kind === 'bus'
            ? 7.6
            : kind === 'auto_rickshaw'
              ? 6.8
              : kind === 'truck'
                ? 6.4
                : kind === 'easybike'
                  ? 5.4
                  : 3.8;
      const oncoming = lane === 2;
      slot.roadSpeed = baseRoadSpeed;
      slot.speed = oncoming ? baseRoadSpeed : -baseRoadSpeed;
      slot.mesh.rotation.y = oncoming ? Math.PI : 0;
    } else {
      slot.roadSpeed = 0;
      slot.speed = 0;
      slot.mesh.rotation.y = 0;
    }

    slot.mesh.position.set(LANES[lane], 0, z);
    slot.mesh.visible = true;
  }

  private activatePickup(kind: PickupKind, lane: number, y: number, z: number) {
    let slot: TrackPickup | undefined;
    if (kind === 'chor') {
      const available = this.pickups.filter((p) => !p.active && p.kind === 'chor');
      if (available.length > 0) {
        slot = available[Math.floor(Math.random() * available.length)];
      }
    } else {
      slot = this.pickups.find((p) => !p.active && p.kind === kind);
    }
    if (!slot) return;
    slot.active = true;
    slot.lane = lane;
    slot.x = LANES[lane];
    slot.y = y;
    slot.z = z;
    slot.mesh.rotation.y = 0;
    slot.mesh.position.set(slot.x, y, z);
    slot.mesh.visible = true;
  }

  private emitBurst(x: number, y: number, z: number, colorHex: number, count: number) {
    const tier = this.getResolvedGraphicsTier();
    const limit =
      tier === 'low' ? Math.ceil(count * 0.45) : tier === 'medium' ? Math.ceil(count * 0.72) : count;
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = (Math.random() - 0.5) * 6;
      p.vy = 1.5 + Math.random() * 5;
      p.vz = (Math.random() - 0.5) * 4;
      p.gravity = 14;
      p.life = 0;
      p.maxLife = 0.35 + Math.random() * 0.25;
      p.size = 0.7 + Math.random() * 0.7;
      p.color.setHex(colorHex);
      spawned++;
      if (spawned >= limit) break;
    }
  }

  private emitDust(x: number, y: number, z: number, count: number, spread = 3.6) {
    const tier = this.getResolvedGraphicsTier();
    const limit =
      tier === 'low'
        ? Math.max(1, Math.ceil(count * 0.45))
        : tier === 'medium'
          ? Math.max(1, Math.ceil(count * 0.72))
          : count;
    const dustColor =
      this.weather === 'rain' || this.weather === 'storm'
        ? 0x93c5fd
        : this.lastLandmark === 'সুন্দরবন'
          ? 0x6b705c
          : 0xd6c7b2;
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.45;
      p.y = y + Math.random() * 0.14;
      p.z = z + Math.random() * 0.35;
      p.vx = (Math.random() - 0.5) * spread;
      p.vy = 0.7 + Math.random() * 2.1;
      p.vz = 2.5 + Math.random() * 3.5;
      p.gravity = 4.2;
      p.life = 0;
      p.maxLife = 0.32 + Math.random() * 0.22;
      p.size = 0.9 + Math.random() * 0.85;
      p.color.setHex(dustColor);
      spawned++;
      if (spawned >= limit) break;
    }
  }

  private isHideGameplayTextActive(): boolean {
    return (
      getGlobalHideGameplayText() ||
      this.settings.cleanGameplay ||
      this.settings.hideGameplayText ||
      this.settings.minimalistHud ||
      (this.phase === 'playing' && this.currentSpeed >= 24.5)
    );
  }

  private showCallout(_text: string, _duration = 1.8) {
    // Suppress non-essential callout text whenever hideGameplayText is enabled or at high speed
    this.calloutText = null;
    this.calloutTimer = 0;
  }

  private getWeatherSpeedFactor(): number {
    return this.weatherController.getSpeedFactor();
  }

  private applyLandmarkWeather(zone: LandmarkId, announceEntry = false) {
    const res = this.weatherController.applyLandmarkEntry(zone, this.distance, announceEntry);
    folkAudio.setWeather(this.weather);

    if (res.lightningStrike) {
      this.weatherParticles.triggerLightningStrike();
      this.triggerShake(0.16, 0.25);
    }

    if (res.newHazard) {
      this.callbacks.onRoadHazard?.(res.newHazard);
    }
  }

  private updateWeather(dt: number) {
    const tick = this.weatherController.update(dt, {
      landmark: this.lastLandmark,
      distance: this.distance,
      currentSpeed: this.currentSpeed,
      isPlaying: this.phase === 'playing',
      nightMix: this.nightMix,
    });
    this.lastWeatherOutputs = tick.outputs;

    if (tick.weatherTransitionedTo) {
      folkAudio.setWeather(tick.weatherTransitionedTo);
    }
    if (tick.lightningStrike) {
      this.weatherParticles.triggerLightningStrike();
      this.triggerShake(0.14, 0.22);
    }
    if (tick.thunderIntensity !== null) {
      folkAudio.playThunder(tick.thunderIntensity);
    }
    if (tick.newHazard) {
      this.callbacks.onRoadHazard?.(tick.newHazard);
    }

    const tier = this.getResolvedGraphicsTier();
    const effectiveFogMix = Math.max(tick.outputs.fogMix, tick.outputs.mistMix * 0.72);
    this.weatherParticles.update(dt, {
      rainMix: tick.outputs.rainMix,
      fogMix: effectiveFogMix,
      stormMix: tick.outputs.stormMix,
      dustMix: tick.outputs.dustMix,
      heatMix: tick.outputs.heatWaveMix,
      windForceX: tick.outputs.windForceX,
      lightningFlash: tick.outputs.lightningFlash,
      currentSpeed: this.currentSpeed,
      speedNorm: tick.speedNorm,
      isPlaying: this.phase === 'playing',
      lowEndMode: tier !== 'high',
    });
  }

  private computeDynamicTimeTargets(): {golden: number; night: number; phase: TimeOfDayPhase} {
    if (this.settings.nightMode) {
      return {golden: 0, night: 1, phase: 'night'};
    }
    if (this.phase === 'title') {
      return {golden: 0.15, night: 0, phase: 'day'};
    }
    const t = (this.distance % DAY_CYCLE_DIST) / DAY_CYCLE_DIST;
    let golden = 0;
    let night = 0;

    if (t < 0.25) {
      golden = 0;
      night = 0;
    } else if (t < 0.42) {
      golden = THREE.MathUtils.smoothstep(t, 0.25, 0.42);
      night = 0;
    } else if (t < 0.56) {
      golden = 1 - THREE.MathUtils.smoothstep(t, 0.44, 0.56);
      night = THREE.MathUtils.smoothstep(t, 0.44, 0.56);
    } else if (t < 0.82) {
      golden = 0;
      night = 1;
    } else {
      const dawn = THREE.MathUtils.smoothstep(t, 0.82, 1.0);
      night = 1 - dawn;
      golden = Math.sin(dawn * Math.PI) * 0.55;
    }

    const phase: TimeOfDayPhase = night > 0.48 ? 'night' : golden > 0.42 ? 'golden_hour' : 'day';
    return {golden, night, phase};
  }

  private updateEnvironmentLighting(dt: number) {
    const targets = this.computeDynamicTimeTargets();
    this.goldenMix = THREE.MathUtils.damp(this.goldenMix, targets.golden, 2.0, dt);
    this.nightMix = THREE.MathUtils.damp(this.nightMix, targets.night, 2.2, dt);
    this.timeOfDay = targets.phase;

    if (this.phase === 'playing' && targets.phase !== this.lastAnnouncedTimePhase) {
      this.lastAnnouncedTimePhase = targets.phase;
      folkAudio.setNightMode(targets.phase === 'night' || this.settings.nightMode);
    }

    const wOut = this.lastWeatherOutputs;

    _color.copy(DAY_SKY).lerp(GOLDEN_SKY, this.goldenMix).lerp(NIGHT_SKY, this.nightMix);
    _color.lerp(wOut.climateTintColor, wOut.climateTintMix * (1 - this.nightMix * 0.45));
    if (wOut.rainMix > 0.01) {
      _skyTarget
        .copy(DAY_RAIN_SKY)
        .lerp(GOLDEN_RAIN_SKY, this.goldenMix)
        .lerp(NIGHT_RAIN_SKY, this.nightMix);
      _color.lerp(_skyTarget, wOut.rainMix);
    }
    if (wOut.fogMix > 0.01) {
      _skyTarget
        .copy(DAY_FOG_SKY)
        .lerp(GOLDEN_FOG_SKY, this.goldenMix)
        .lerp(NIGHT_FOG_SKY, this.nightMix);
      _color.lerp(_skyTarget, wOut.fogMix);
    }
    if (wOut.stormMix > 0.01) {
      _skyTarget
        .copy(DAY_STORM_SKY)
        .lerp(GOLDEN_STORM_SKY, this.goldenMix)
        .lerp(NIGHT_STORM_SKY, this.nightMix);
      _color.lerp(_skyTarget, wOut.stormMix);
    }
    if (wOut.lightningFlash > 0.01) {
      _color.lerp(LIGHTNING_COLOR, Math.min(0.26, wOut.lightningFlash * 0.24));
    }

    // Subtle horizon-fog tint aligned with the current landmark's skybox vibe
    const zoneVibe = getLandmarkSkyVibe(this.lastLandmark);
    _vibeFogTarget.setHex(zoneVibe.horizonHex);
    _vibeFogCurrent.lerp(_vibeFogTarget, 1 - Math.exp(-Math.max(0.001, dt) * 1.45));
    const vibeAtten = (1 - this.nightMix * 0.6) * (1 - wOut.stormMix * 0.5) * (1 - wOut.fogMix * 0.35);
    _color.lerp(_vibeFogCurrent, zoneVibe.horizonWeight * 0.65 * vibeAtten);

    this.fog.color.copy(_color);
    this.skyDome.update(
      this.lastLandmark,
      _color,
      this.goldenMix,
      this.nightMix,
      wOut.stormMix,
      Math.max(wOut.fogMix, wOut.mistMix * 0.55),
      wOut.lightningFlash,
      this.elapsed,
      this.camera.position,
      dt,
    );
    // Night street light-flicker effect when passing under street-lit urban/bridge landmarks
    if (this.nightMix > 0.35 && STREET_LIT_LANDMARKS.has(this.lastLandmark)) {
      const segPhase = (this.distance % SEGMENT_LEN) / SEGMENT_LEN;
      const pulseA = Math.exp(-Math.pow((segPhase - 0.22) / 0.14, 2));
      const pulseB = Math.exp(-Math.pow((segPhase - 0.72) / 0.14, 2));
      const passIntensity = Math.max(pulseA, pulseB);
      const nightStrength = THREE.MathUtils.smoothstep(this.nightMix, 0.35, 0.85);
      const ballastFlicker =
        0.82 +
        Math.sin(this.elapsed * 47.0) * 0.12 +
        Math.sin(this.elapsed * 89.0 + this.distance * 0.5) * 0.08;
      const targetFlicker = THREE.MathUtils.clamp(
        passIntensity * nightStrength * ballastFlicker,
        0,
        1,
      );
      this.streetLightFlicker = THREE.MathUtils.damp(this.streetLightFlicker, targetFlicker, 18, dt);
      const sideSign = pulseA >= pulseB ? -1 : 1;
      const activeOffset = pulseA >= pulseB ? segPhase - 0.22 : segPhase - 0.72;
      this.streetLampLight.position.set(sideSign * 4.8, 5.1, activeOffset * 18);
      this.streetLampLight.intensity =
        this.streetLightFlicker * (this.getResolvedGraphicsTier() === 'low' ? 3.4 : 4.8);
    } else {
      this.streetLightFlicker = THREE.MathUtils.damp(this.streetLightFlicker, 0, 10, dt);
      this.streetLampLight.intensity = this.streetLightFlicker * 2.5;
    }

    const tier = this.getResolvedGraphicsTier();
    const expScale = this.clampRendererLuminance(dt, wOut);
    this.zoneTransitionPulse = Math.max(0, this.zoneTransitionPulse - dt * 1.35);
    const speedBoostNorm =
      this.phase === 'playing' ? THREE.MathUtils.clamp(this.speedBoostTimer / 2.2, 0, 1) : 0;
    this.postPipeline?.updateUniforms({
      time: this.elapsed,
      goldenMix: this.goldenMix,
      nightMix: this.nightMix,
      stormMix: wOut.stormMix,
      slowMo: this.slowMoTimer > 0 ? Math.min(1, this.slowMoTimer / 0.35) : 0,
      lightningFlash: wOut.lightningFlash,
      streetLightFlicker: this.streetLightFlicker,
      nearMissFlash: this.nearMissFlash,
      heatWave: wOut.heatWaveMix,
      mistMix: wOut.mistMix,
      foliageOverlay: wOut.foliageOverlayMix,
      riverBloom: wOut.riverBloomMix,
      speedBoost: speedBoostNorm,
      zoneTransition: this.zoneTransitionPulse,
      exposureScale: expScale,
      balancedMode: tier === 'medium',
    });

    const speedNorm =
      this.phase === 'playing'
        ? THREE.MathUtils.clamp((this.currentSpeed - 18.5) / 18.0, 0, 1.35)
        : 0;
    const baseFog =
      THREE.MathUtils.lerp(0.0064, 0.0096, this.nightMix) +
      this.goldenMix * 0.0014 +
      wOut.climateFogExtra * (0.7 + speedNorm * 0.25);
    this.fog.density = Math.min(
      0.0175,
      baseFog +
        wOut.rainMix * 0.0032 +
        wOut.fogMix * (0.0085 + speedNorm * 0.0022) +
        wOut.mistMix * 0.0020 +
        wOut.stormMix * 0.0042,
    );

    const sunElev = THREE.MathUtils.lerp(26, 11, this.goldenMix);
    this.dirLight.position.set(
      THREE.MathUtils.lerp(16, -18, this.goldenMix),
      THREE.MathUtils.lerp(sunElev, 22, this.nightMix),
      THREE.MathUtils.lerp(14, -10, this.goldenMix),
    );
    _sunColor.copy(DAY_SUN).lerp(GOLDEN_SUN, this.goldenMix).lerp(NIGHT_MOON, this.nightMix);
    _sunColor.lerp(wOut.climateDirTintColor, 0.24 * (1 - this.nightMix * 0.55));
    if (wOut.lightningFlash > 0.01) {
      _sunColor.lerp(LIGHTNING_COLOR, Math.min(0.45, wOut.lightningFlash * 0.45));
    }
    this.dirLight.color.copy(_sunColor);

    const weatherDim = Math.max(
      0.70,
      1 -
        Math.min(1.4, wOut.rainMix) * 0.12 -
        Math.min(1.4, wOut.fogMix) * 0.11 -
        Math.min(1.4, wOut.stormMix) * 0.16,
    );
    const sunScale = THREE.MathUtils.clamp(wOut.climateSunScale, 0.86, 1.04);
    const baseIntensity =
      (THREE.MathUtils.lerp(1.38, 1.24, this.goldenMix) * (1 - this.nightMix) +
        1.12 * this.nightMix) *
      sunScale;
    this.dirLight.intensity = baseIntensity * weatherDim + wOut.lightningFlash * 0.75;

    _hemiSky
      .copy(DAY_HEMI_SKY)
      .lerp(GOLDEN_HEMI_SKY, this.goldenMix)
      .lerp(NIGHT_HEMI_SKY, this.nightMix);
    _hemiSky.lerp(wOut.climateHemiTintColor, 0.24 * (1 - this.nightMix * 0.5));
    _hemiGnd
      .copy(DAY_HEMI_GND)
      .lerp(GOLDEN_HEMI_GND, this.goldenMix)
      .lerp(NIGHT_HEMI_GND, this.nightMix);
    this.hemiLight.color.copy(_hemiSky);
    this.hemiLight.groundColor.copy(_hemiGnd);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.84, 0.88, this.nightMix);
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.54, 0.42, this.nightMix);

    const glowFactor = Math.min(1, this.nightMix + this.goldenMix * 0.42);
    this.mats.bioPlant.emissiveIntensity = THREE.MathUtils.lerp(0.18, 2.35, glowFactor);
    this.mats.lampGlow.emissiveIntensity =
      THREE.MathUtils.lerp(0.35, 1.95, glowFactor) + this.streetLightFlicker * 1.45;
    this.mats.signNeon.emissiveIntensity = THREE.MathUtils.lerp(0.3, 1.85, glowFactor);
    this.mats.headlight.emissiveIntensity = THREE.MathUtils.lerp(0.6, 2.1, glowFactor);
    this.mats.waterUniforms.uNight.value = glowFactor;

    const fMat = this.fireflies.material as THREE.PointsMaterial;
    fMat.opacity = THREE.MathUtils.lerp(0.14, 0.92, glowFactor);
  }

  private clampRendererLuminance(dt: number, wOut: WeatherLightingOutputs): number {
    // Target stabilized exposure that avoids white-out on river/lightning/fog and avoids dark-out at night
    const baseExp = THREE.MathUtils.lerp(0.92, 0.97, this.nightMix) - this.goldenMix * 0.03;
    const fogPull =
      wOut.fogMix * 0.06 +
      wOut.mistMix * 0.04 +
      wOut.riverBloomMix * 0.03 +
      wOut.lightningFlash * 0.09;
    const stormLift = wOut.stormMix * 0.05;
    const clampedTarget = THREE.MathUtils.clamp(baseExp - fogPull + stormLift, 0.80, 1.02);
    this.stabilizedExposure = THREE.MathUtils.damp(this.stabilizedExposure, clampedTarget, 6.5, dt);
    this.renderer.toneMappingExposure = this.stabilizedExposure;
    return THREE.MathUtils.clamp(this.stabilizedExposure / 0.92, 0.86, 1.08);
  }

  private updateTrailRenderer(stepDist: number, isSliding: boolean) {
    if (this.phase !== 'playing') {
      this.trailMesh.visible = false;
      return;
    }
    this.trailMesh.visible = true;

    for (let i = TRAIL_POINTS - 1; i > 0; i--) {
      this.trailNodes[i].x = this.trailNodes[i - 1].x;
      this.trailNodes[i].y = this.trailNodes[i - 1].y;
      this.trailNodes[i].z = this.trailNodes[i - 1].z + stepDist;
    }
    this.trailNodes[0].x = this.laneX;
    this.trailNodes[0].y = this.playerY + (isSliding ? 0.34 : 0.78);
    this.trailNodes[0].z = 0.22;

    if (this.lathiTimer > 0) {
      _trailBaseColor.setHex(0x34d399);
    } else if (this.slowMoTimer > 0) {
      _trailBaseColor.setHex(0xa855f7);
    } else if (this.characterId === 'rickshaw_puller') {
      _trailBaseColor.setHex(0xfbbf24);
    } else if (this.characterId === 'local_student') {
      _trailBaseColor.setHex(0x38bdf8);
    } else if (this.characterId === 'sundarbans_ranger') {
      _trailBaseColor.setHex(0x10b981);
    } else {
      _trailBaseColor.setHex(0xf59e0b);
    }

    const speedFactor = THREE.MathUtils.clamp((this.currentSpeed - 17) / 18, 0.25, 1.25);
    const posAttr = this.trailMesh.geometry.attributes.position as THREE.BufferAttribute;
    const colAttr = this.trailMesh.geometry.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < TRAIL_POINTS; i++) {
      const node = this.trailNodes[i];
      const t = 1 - i / (TRAIL_POINTS - 1);
      const halfWidth =
        (0.04 + 0.32 * t) *
        speedFactor *
        (this.lathiTimer > 0 ? 1.35 : 1);
      posAttr.setXYZ(i * 2, node.x - halfWidth, node.y, node.z);
      posAttr.setXYZ(i * 2 + 1, node.x + halfWidth, node.y, node.z);

      const brightness = t * t * speedFactor;
      colAttr.setXYZ(
        i * 2,
        _trailBaseColor.r * brightness,
        _trailBaseColor.g * brightness,
        _trailBaseColor.b * brightness,
      );
      colAttr.setXYZ(
        i * 2 + 1,
        _trailBaseColor.r * brightness,
        _trailBaseColor.g * brightness,
        _trailBaseColor.b * brightness,
      );
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    (this.trailMesh.material as THREE.MeshBasicMaterial).opacity =
      this.lathiTimer > 0 ? 0.78 : Math.min(0.6, 0.25 + speedFactor * 0.32);
  }

  private updateSimulation(dt: number) {
    this.elapsed += dt;
    this.mats.waterUniforms.uTime.value = this.elapsed;
    this.updateWeather(dt);
    this.updateEnvironmentLighting(dt);

    const fPos = this.fireflies.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fPos.count; i++) {
      let z = fPos.getZ(i) + (this.phase === 'playing' ? this.currentSpeed * dt * 0.7 : 2 * dt);
      if (z > 12) z -= 150;
      fPos.setZ(i, z);
      fPos.setY(i, fPos.getY(i) + Math.sin(this.elapsed * 2 + i) * 0.008);
    }
    fPos.needsUpdate = true;

    let anyParticle = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyParticle = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _mat4.makeTranslation(0, -50, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.05, p.y + p.vy * dt);
      p.z += p.vz * dt;
      const s = p.size * (1 - p.life / p.maxLife);
      _vec3.set(p.x, p.y, p.z);
      _scale.setScalar(Math.max(0.01, s));
      _mat4.compose(_vec3, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (anyParticle) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }

    if (this.phase === 'title') {
      const isPortrait = this.camera.aspect < 0.95;
      const angle = Math.sin(this.elapsed * 0.35) * 0.45;
      this.camera.position.set(
        Math.sin(angle) * (isPortrait ? 5.2 : 7.5),
        (isPortrait ? 4.5 : 4.1) + Math.sin(this.elapsed * 0.6) * 0.3,
        isPortrait ? 9.8 : 8.6,
      );
      this.camera.lookAt(isPortrait ? -0.35 : -1.2, 1.75, -10);
      this.runner.body.position.y = 0.92 + Math.sin(this.elapsed * 3.5) * 0.04;
      this.runner.leftArm.rotation.x = Math.sin(this.elapsed * 3.5) * 0.12;
      this.runner.rightArm.rotation.x = -Math.sin(this.elapsed * 3.5) * 0.12;
      this.runner.lathiProp.visible = false;
      return;
    }

    if (this.phase !== 'playing') return;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    if (this.lathiTimer > 0) this.lathiTimer = Math.max(0, this.lathiTimer - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.slowMoTimer > 0) this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
    if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
    if (this.chorComboTimer > 0) {
      this.chorComboTimer = Math.max(0, this.chorComboTimer - dt);
      if (this.chorComboTimer === 0) {
        this.chorCombo = 0;
        this.chorComboMultiplier = 1;
      }
    }
    if (this.trafficWarningHapticCooldown > 0) {
      this.trafficWarningHapticCooldown = Math.max(0, this.trafficWarningHapticCooldown - dt);
    }
    if (this.clusterAlertCooldown > 0) {
      this.clusterAlertCooldown = Math.max(0, this.clusterAlertCooldown - dt);
    }
    if (this.strikeAnimTimer > 0) {
      this.strikeAnimTimer = Math.max(0, this.strikeAnimTimer - dt);
    }
    folkAudio.setSlowMo(this.slowMoTimer > 0);
    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) this.calloutText = null;
    }
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.nearMissFlash > 0) this.nearMissFlash = Math.max(0, this.nearMissFlash - dt * 3.4);

    // Progressive speed + Lathi boost + Weather + Slow-Mo + Challenge Modifier
    this.baseSpeed = Math.min(36, 18.5 + this.distance * 0.0085);
    const lathiMult = this.lathiTimer > 0 ? 1.24 : 1.0;
    const weatherMult = this.getWeatherSpeedFactor();
    const slowMoMult = this.slowMoTimer > 0 ? 0.54 : 1.0;
    const activeChallenge = this.lastWeatherOutputs.challengeModifier;
    const challengeSpeedScale = activeChallenge ? activeChallenge.speedScale : 1.0;
    const targetSpeed = this.baseSpeed * lathiMult * weatherMult * slowMoMult * challengeSpeedScale;
    this.currentSpeed = THREE.MathUtils.damp(
      this.currentSpeed,
      targetSpeed,
      this.slowMoTimer > 0 ? 12 : 7,
      dt,
    );

    const stepDist = this.currentSpeed * dt;
    this.distance += stepDist;
    this.missionAccDist += stepDist;
    const mult =
      (this.lathiTimer > 0 ? 2 : 1) + Math.min(3, Math.floor(this.nearMissCombo / 3));
    this.score += stepDist * 2.2 * mult;

    // মানচিত্র সম্পূর্ণ মোড — সব ১০টি স্থান (২,২০০ মিটার) সম্পন্ন হলে জয়!
    if (this.gameMode === 'map_complete' && this.distance >= MAP_COMPLETE_TARGET_DISTANCE) {
      this.distance = MAP_COMPLETE_TARGET_DISTANCE;
      this.mapCompleted = true;
      this.trafficWarningActive = false;
      this.trafficWarningLevel = 0;
      this.score += 1000;
      this.coins += 100;
      this.flushMissionProgress();
      this.slowMoTimer = 0;
      folkAudio.setSlowMo(false);
      folkAudio.setGameplayActive(false);
      folkAudio.playVictoryFanfare();
      haptics.mapCompleted();
      const newsSnapshot = this.captureNewsSnapshot();
      this.phase = 'gameover';
      this.trailMesh.visible = false;
      this.emitHud(true);
      this.callbacks.onGameOver(this.buildHudState(), newsSnapshot);
      return;
    }

    const zone = this.zoneForDistance(this.distance);
    if (zone !== this.lastLandmark) {
      this.lastLandmark = zone;
      this.approachingZoneAlerted = null;
      folkAudio.setLandmark(zone);
      this.applyLandmarkWeather(zone, true);
      this.callbacks.onLandmarkReached(zone);
    }

    // Track zone changes ahead for traffic state without popping text boxes on screen
    const aheadZone = this.zoneForDistance(this.distance + 70);
    if (aheadZone !== this.lastLandmark && aheadZone !== this.approachingZoneAlerted) {
      const warn = getTrafficProximityWarningBn(aheadZone);
      if (warn) {
        this.approachingZoneAlerted = aheadZone;
      }
    }

    // Challenge Mode: Icy slick road patches + Crosswind lateral drift
    const icyActive = this.lastWeatherOutputs.icySlickActive;
    if (icyActive) {
      this.nextIcePatchSpawn -= dt;
      if (this.nextIcePatchSpawn <= 0) {
        this.nextIcePatchSpawn = 1.05 + Math.random() * 0.85;
        const slot = this.icePatches.find((p) => !p.active);
        if (slot) {
          slot.active = true;
          slot.lane = Math.floor(Math.random() * 3);
          slot.z = -112;
          slot.mesh.position.set(LANES[slot.lane], 0.032, slot.z);
          slot.mesh.visible = true;
        }
      }
    }

    let onIcePatch = false;
    for (const ice of this.icePatches) {
      if (!ice.active) continue;
      ice.z += stepDist;
      ice.mesh.position.z = ice.z;
      if (
        icyActive &&
        this.isGrounded &&
        Math.abs(ice.z) < 3.85 &&
        Math.abs(LANES[ice.lane] - this.laneX) < 1.28
      ) {
        onIcePatch = true;
      }
      if (ice.z > 14 || (!icyActive && ice.z < -75)) {
        ice.active = false;
        ice.mesh.visible = false;
      }
    }

    const steeringDamp = icyActive && this.isGrounded ? (onIcePatch ? 3.8 : 6.2) : 15;
    this.laneX = THREE.MathUtils.damp(this.laneX, LANES[this.targetLane], steeringDamp, dt);

    const windForceX = this.lastWeatherOutputs.windForceX;
    if (Math.abs(windForceX) > 0.05) {
      const windGain = this.isGrounded ? 0.58 : 0.85;
      this.laneX = THREE.MathUtils.clamp(this.laneX + windForceX * windGain * dt, -2.9, 2.9);
      const offsetFromTarget = this.laneX - LANES[this.targetLane];
      if (Math.abs(offsetFromTarget) > 1.45) {
        const driftedLane = Math.max(0, Math.min(2, this.targetLane + Math.sign(offsetFromTarget)));
        if (driftedLane !== this.targetLane) {
          this.targetLane = driftedLane;
        }
      }
    }

    if (onIcePatch && Math.random() < 0.35) {
      this.emitBurst(this.laneX, 0.08, 0.25, 0x7dd3fc, 2);
    }

    if (this.isGrounded) this.coyoteTimer = 0.11;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      if (this.coyoteTimer > 0) {
        this.velY = 14.2;
        this.isGrounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.slideTimer = 0;
        this.squashY = 1.24;
        folkAudio.playJump();
        if (this.weather === 'rain' || this.weather === 'storm') {
          folkAudio.playPuddleSplash(0.65);
        }
        this.emitDust(this.laneX, 0.12, 0.15, 7, 3.2);
      }
    }

    if (!this.isGrounded) {
      this.velY -= 38 * dt;
      this.playerY += this.velY * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.velY = 0;
        this.isGrounded = true;
        this.squashY = 0.76;
        const wetRoad = this.weather === 'rain' || this.weather === 'storm';
        folkAudio.playFootstep(this.getCurrentSurfaceMaterial(), wetRoad, 1.35, true);
        if (wetRoad) {
          folkAudio.playPuddleSplash(0.85);
        }
        this.emitDust(this.laneX, 0.12, 0.1, 12, 5.2);
      }
    }

    if (this.slideTimer > 0) this.slideTimer = Math.max(0, this.slideTimer - dt);
    const isSliding = this.slideTimer > 0 && this.isGrounded;

    if (isSliding) {
      this.slideDustTimer -= dt;
      if (this.slideDustTimer <= 0) {
        this.slideDustTimer = 0.045;
        this.emitDust(this.laneX, 0.1, 0.3, 3, 2.4);
      }
    } else {
      this.slideDustTimer = 0;
    }

    const targetScaleY = isSliding ? 0.56 : 1;
    this.squashY = THREE.MathUtils.damp(this.squashY, targetScaleY, 14, dt);
    const horizScale = 1 / Math.sqrt(Math.max(0.5, this.squashY));

    this.runner.root.position.set(this.laneX, this.playerY, 0);
    this.runner.root.scale.set(horizScale, this.squashY, horizScale);
    this.runner.root.rotation.z = THREE.MathUtils.damp(
      this.runner.root.rotation.z,
      (this.laneX - LANES[this.targetLane]) * 0.12 - windForceX * 0.055,
      12,
      dt,
    );

    const gaitSpeed = this.currentSpeed * 0.68;
    this.stridePhase += dt * gaitSpeed;
    const phase = this.stridePhase;
    if (isSliding) {
      this.runner.body.rotation.x = -0.55;
      this.runner.leftLeg.rotation.x = 0.7;
      this.runner.rightLeg.rotation.x = 0.4;
      this.lastStrideHalfCycle = Math.floor(phase / Math.PI);
    } else if (!this.isGrounded) {
      this.runner.body.rotation.x = 0.18;
      this.runner.leftLeg.rotation.x = 0.65;
      this.runner.rightLeg.rotation.x = -0.45;
      this.runner.leftArm.rotation.x = -0.8;
      this.runner.rightArm.rotation.x = -0.8;
      this.lastStrideHalfCycle = Math.floor(phase / Math.PI);
    } else {
      this.runner.body.rotation.x = 0.14;
      this.runner.leftLeg.rotation.x = Math.sin(phase) * 0.95;
      this.runner.rightLeg.rotation.x = -Math.sin(phase) * 0.95;
      this.runner.leftArm.rotation.x = -Math.sin(phase) * 0.85;
      this.runner.rightArm.rotation.x = Math.sin(phase) * 0.85;

      const halfCycle = Math.floor(phase / Math.PI);
      if (halfCycle !== this.lastStrideHalfCycle) {
        this.lastStrideHalfCycle = halfCycle;
        const wetRoad = this.weather === 'rain' || this.weather === 'storm';
        folkAudio.playFootstep(
          this.getCurrentSurfaceMaterial(),
          wetRoad,
          1.0,
          halfCycle % 2 === 0,
        );
      }
    }

    // হাতে লাঠি দেখা যাবে শুধু লাঠি বুস্ট থাকলে; আর চোর মারার সময় হাত/লাঠি চালানোর অ্যানিমেশন
    this.runner.lathiProp.visible = this.lathiTimer > 0;
    if (this.strikeAnimTimer > 0) {
      const swing = Math.sin((this.strikeAnimTimer / 0.28) * Math.PI);
      this.runner.rightArm.rotation.x = -1.85 * swing;
      this.runner.body.rotation.y = swing * 0.28;
    } else {
      this.runner.body.rotation.y = 0;
    }

    const shieldActive = this.hasShield || this.lathiTimer > 0;
    this.runner.shieldRing.visible = shieldActive;
    if (shieldActive) {
      this.runner.shieldRing.rotation.z += dt * 4;
      if (this.lathiTimer > 0 && Math.random() < 0.32) {
        this.emitBurst(this.laneX, this.playerY + 0.9, 0.5, 0x34d399, 2);
      }
    }

    this.updateTrailRenderer(stepDist, isSliding);

    this.contactShadow.position.set(this.laneX, 0.025, 0);
    const shadowScale = Math.max(0.4, 1 - this.playerY * 0.18);
    this.contactShadow.scale.setScalar(shadowScale);

    for (const seg of this.segments) {
      seg.zStart += stepDist;
      if (seg.zStart > SEGMENT_LEN * 1.5) {
        seg.zStart -= SEGMENT_COUNT * SEGMENT_LEN;
        const aheadDist = this.distance + Math.abs(seg.zStart);
        this.configureSegmentForDistance(seg, aheadDist);
      }
      seg.group.position.z = seg.zStart;
      if (
        seg.bridgeGroup.visible ||
        seg.sundarbanGroup.visible ||
        seg.dhakaLaunchGroup.visible ||
        seg.sylhetWaterGroup.visible ||
        seg.rajshahiOrchardGroup.visible ||
        seg.jashorePortGroup.visible ||
        seg.natoreBeelGroup.visible ||
        seg.satkhiraGherGroup.visible ||
        seg.satkhiraSundarbanGroup.visible ||
        seg.bagerhatHeritageGroup.visible ||
        seg.bagerhatPortGroup.visible ||
        seg.bagerhatSundarbanGroup.visible
      ) {
        for (const boat of seg.boats) {
          const travel = ((boat.baseZ + this.elapsed * boat.speed * boat.dir + 36) % 24) - 12;
          boat.mesh.position.z = travel;
          boat.mesh.position.y =
            boat.baseY + Math.sin(this.elapsed * 2.4 + boat.phase) * 0.07;
          boat.mesh.rotation.z = Math.sin(this.elapsed * 1.9 + boat.phase) * 0.045;
        }
      }
      if (seg.dhakaViaductGroup.visible && seg.dhakaMetroTrain) {
        const trainX = ((this.elapsed * 11 + seg.dhakaMetroTrainPhase * 6) % 44) - 22;
        seg.dhakaMetroTrain.position.x = trainX;
      }
    }

    this.nextSpawnZ += stepDist;
    while (this.nextSpawnZ > -160) {
      const waveZ = this.nextSpawnZ - 26;
      this.spawnWave(waveZ);
      const waveZone = this.zoneForDistance(Math.max(0, this.distance + Math.abs(waveZ)));
      const traffic = LANDMARK_CLIMATE_SPECS[waveZone].traffic;
      const speedTighten = Math.min(4.2, this.distance * 0.0025);
      const minGap = Math.max(14.5, traffic.waveSpacingMin - speedTighten);
      const spread = Math.max(3.5, traffic.waveSpacingMax - traffic.waveSpacingMin);
      this.nextSpawnZ -= minGap + Math.random() * spread;
    }

    const magnetOn = this.magnetTimer > 0 || this.lathiTimer > 0;
    for (const p of this.pickups) {
      if (!p.active) continue;
      p.z += stepDist;

      if (p.kind === 'chor') {
        p.mesh.rotation.y = Math.sin(this.elapsed * 8 + p.z) * 0.28;
        if (magnetOn && p.z > -16 && p.z < 2.2) {
          p.x = THREE.MathUtils.damp(p.x, this.laneX, 12, dt);
          p.y = THREE.MathUtils.damp(p.y, this.playerY, 12, dt);
        }
        p.mesh.position.set(
          p.x,
          p.y + Math.abs(Math.sin(this.elapsed * 9 + p.z)) * 0.14,
          p.z,
        );
      } else {
        p.mesh.rotation.y += dt * 3.2;
        p.mesh.position.set(p.x, p.y + Math.sin(this.elapsed * 4 + p.z) * 0.12, p.z);
      }

      const hitXRadius = p.kind === 'chor' && this.lathiTimer > 0 ? 1.38 : 1.08;
      if (
        Math.abs(p.z) < 1.35 &&
        Math.abs(p.x - this.laneX) < hitXRadius &&
        Math.abs(p.y - this.playerY) < 1.45
      ) {
        p.active = false;
        p.mesh.visible = false;
        if (p.kind === 'chor') {
          this.strikeAnimTimer = 0.28;
          this.chorsCaught += 1;
          this.chorCombo += 1;
          this.chorComboTimer = this.chorComboWindow;
          this.chorComboMultiplier =
            this.chorCombo >= 6 ? 3 : this.chorCombo >= 4 ? 2 : this.chorCombo >= 2 ? 1.5 : 1;

          const chorId: ChorTypeId = p.chorType ?? 'pocketmar';
          const meta = CHOR_TYPE_META[chorId];
          const usingLathi = this.lathiTimer > 0;
          const comboCoinBonus = this.chorCombo >= 6 ? 2 : this.chorCombo >= 3 ? 1 : 0;
          const pts = (usingLathi ? meta.basePoints * 2 : meta.basePoints) + comboCoinBonus;
          const stat = this.chorStats[chorId];
          if (usingLathi) {
            stat.caughtLathi += 1;
          } else {
            stat.caughtHand += 1;
          }
          stat.pointsEarned += pts;
          this.coins += pts;
          this.missionAccCoins += pts;
          this.score += Math.round(
            (usingLathi ? meta.baseScore * 2 : meta.baseScore) * mult * this.chorComboMultiplier,
          );
          if (usingLathi) {
            folkAudio.playLathiWhack();
            haptics.chorLathiHit();
            this.emitBurst(p.x, p.y + 0.95, 0, 0xfbbf24, 10);
          } else {
            folkAudio.playHandPunch();
            haptics.chorHandHit();
            this.emitBurst(p.x, p.y + 0.95, 0, this.chorCombo >= 2 ? 0xf97316 : 0x34d399, 8);
          }
        } else if (p.kind === 'lathi') {
          this.lathiTimer = 7.5;
          this.speedBoostTimer = 2.2;
          this.hasShield = true;
          this.runner.lathiProp.visible = true;
          this.score += 150;
          this.triggerShake(0.2, 0.28);
          folkAudio.playSundariBoost();
          haptics.powerUp();
          this.emitBurst(p.x, 1.0, 0, 0x10b981, 18);
          this.callbacks.onLathiBoost();
        } else if (p.kind === 'magnet') {
          this.magnetTimer = 8.0;
          this.speedBoostTimer = 2.2;
          this.triggerShake(0.14, 0.22);
          folkAudio.playSundariBoost();
          haptics.powerUp();
          this.emitBurst(p.x, 1.0, 0, 0x38bdf8, 14);
        } else if (p.kind === 'slowmo') {
          this.slowMoTimer = 3.0;
          this.speedBoostTimer = 2.2;
          this.score += 120;
          this.triggerShake(0.14, 0.22);
          folkAudio.playSlowMo();
          folkAudio.setSlowMo(true);
          haptics.powerUp();
          this.emitBurst(p.x, 1.0, 0, 0xa855f7, 16);
        }
      } else if (p.z > 10) {
        p.active = false;
        p.mesh.visible = false;
      }
    }

    const playerLow = this.playerY;
    const playerHigh = this.playerY + (isSliding ? 0.92 : 1.75);
    let maxVehicleDanger = 0;
    let aheadVehicleClusterCount = 0;
    let approachingVehicleCount = 0;

    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      obs.z += stepDist + obs.speed * dt;

      if (obs.roadSpeed > 0) {
        const myHalf = this.getObstacleHalfDepth(obs.kind);
        for (const other of this.obstacles) {
          if (!other.active || other === obs || other.lane !== obs.lane) continue;
          const minGap = myHalf + this.getObstacleHalfDepth(other.kind) + 1.8;
          const dz = obs.z - other.z;
          if (Math.abs(dz) < minGap) {
            obs.z = dz >= 0 ? other.z + minGap : other.z - minGap;
          }
        }
      }

      obs.mesh.position.z = obs.z;

      if (obs.wheels.length > 0 && obs.roadSpeed > 0) {
        const spin = -obs.roadSpeed * dt * 2.4;
        for (const w of obs.wheels) {
          w.rotation.x += spin;
        }
      }

      if (obs.monkeyActor) {
        obs.monkeyActor.rotation.z = Math.sin(this.elapsed * 5.2 + obs.z) * 0.28;
        obs.monkeyActor.position.x = Math.sin(this.elapsed * 3.1 + obs.z) * 0.34;
      }

      if (!obs.hazardNotified && obs.z > -46 && obs.z < -26) {
        if (obs.kind === 'tide_surge') {
          obs.hazardNotified = true;
          folkAudio.playPuddleSplash(0.7);
        } else if (obs.kind === 'monkey') {
          obs.hazardNotified = true;
        }
      }

      if (!obs.bellPlayed && obs.roadSpeed > 0 && obs.z > -28 && obs.z < -18) {
        obs.bellPlayed = true;
        folkAudio.playRickshawBell();
      }

      const dx = Math.abs(obs.mesh.position.x - this.laneX);

      if (this.isVehicleKind(obs.kind) && !obs.passed) {
        if (obs.z > -95 && obs.z < 2) {
          approachingVehicleCount += 1;
        }
        if (obs.z > -48 && obs.z < -24) {
          aheadVehicleClusterCount += 1;
        }
        if (obs.z < 1.2 && obs.z > -19) {
          const sameLaneDanger = dx < 1.55;
          const closeSideDanger = dx < 2.95 && obs.z > -10.5;
          if (sameLaneDanger || closeSideDanger) {
            const prox = THREE.MathUtils.clamp(1 - Math.max(0, -obs.z) / 19, 0, 1);
            if (prox > maxVehicleDanger) {
              maxVehicleDanger = prox;
            }
          }
        }
      }

      // Red outline shader on high-density vehicles in player's current lane within critical distance
      if (obs.outlineGroup && obs.outlineMat) {
        const inPlayerLane = obs.lane === this.targetLane || dx < 1.38;
        const criticalDistance = obs.z > -27 && obs.z < 1.2 && !obs.passed;
        const highDensityActive =
          this.trafficDensityPct >= 44 ||
          this.trafficWarningActive ||
          aheadVehicleClusterCount >= 1;
        const targetOutline =
          inPlayerLane && criticalDistance && highDensityActive
            ? THREE.MathUtils.clamp(1.08 - Math.max(0, -obs.z) / 27, 0.38, 1.0)
            : 0;
        obs.outlineStrength = THREE.MathUtils.damp(obs.outlineStrength, targetOutline, 14, dt);
        obs.outlineMat.uniforms.uTime.value = this.elapsed;
        obs.outlineMat.uniforms.uIntensity.value = obs.outlineStrength;
        obs.outlineGroup.visible = obs.outlineStrength > 0.04;
      }

      if (!obs.passed && obs.z > 1.35) {
        obs.passed = true;
        if (dx < 2.95) {
          this.nearMissCombo += 1;
          this.score += 35;
          this.nearMissFlash = 1.0;
          this.triggerShake(this.nearMissCombo % 3 === 0 ? 0.34 : 0.22, 0.24);
          this.emitBurst(this.laneX, this.playerY + 0.9, -0.35, 0x2dd4bf, 8);
          folkAudio.playNearMiss(this.nearMissCombo);
        }
      }

      const halfDepth = this.getObstacleHalfDepth(obs.kind);
      const halfWidth =
        obs.kind === 'tide_surge'
          ? 1.04
          : obs.kind === 'gate' || obs.kind === 'monkey'
            ? 0.96
            : obs.kind === 'bus' || obs.kind === 'truck'
              ? 0.92
              : obs.kind === 'branch' || obs.kind === 'car'
                ? 0.82
                : 0.72;
      if (Math.abs(obs.z) < halfDepth + 0.35 && dx < halfWidth + 0.25) {
        let obsMinY = 0;
        let obsMaxY = 1.85;
        if (obs.kind === 'barricade' || obs.kind === 'tide_surge') {
          obsMaxY = 0.86;
        } else if (obs.kind === 'branch') {
          obsMaxY = 0.92;
        } else if (obs.kind === 'gate') {
          obsMinY = 1.24;
          obsMaxY = 2.6;
        } else if (obs.kind === 'monkey') {
          obsMinY = 1.12;
          obsMaxY = 2.45;
        } else if (obs.kind === 'car') {
          obsMaxY = 1.42;
        } else if (obs.kind === 'bus' || obs.kind === 'truck') {
          obsMaxY = 2.52;
        } else if (
          obs.kind === 'rickshaw' ||
          obs.kind === 'auto_rickshaw' ||
          obs.kind === 'easybike'
        ) {
          obsMaxY = 1.78;
        }

        const overlapsY = playerHigh > obsMinY && playerLow < obsMaxY;
        if (overlapsY) {
          this.collisionCounts[obs.kind] = (this.collisionCounts[obs.kind] ?? 0) + 1;
          if (this.hasShield || this.lathiTimer > 0) {
            if (this.lathiTimer <= 0) {
              this.hasShield = false;
            }
            obs.active = false;
            obs.mesh.visible = false;
            this.strikeAnimTimer = 0.28;
            this.hitstopTimer = 0.045;
            this.triggerShake(0.42, 0.35);
            folkAudio.playLathiWhack();
            haptics.obstacleHit();
            this.emitBurst(this.laneX, 1.0, 0, 0x34d399, 18);
          } else {
            // বাধায় ধাক্কা — দৌড় সমাপ্ত!
            this.trafficWarningActive = false;
            this.trafficWarningLevel = 0;
            this.hitstopTimer = 0.065;
            this.triggerShake(0.75, 0.55);
            folkAudio.playCrash(false);
            haptics.crash();
            this.emitBurst(this.laneX, 1.0, 0, 0xf87171, 22);
            const hideTextNow =
              getGlobalHideGameplayText() ||
              this.settings.cleanGameplay ||
              this.settings.hideGameplayText ||
              this.settings.minimalistHud;
            this.crashBanter = hideTextNow ? null : pickKhulnaBanter(obs.kind);
            const placeBn = LANDMARK_LORE[this.lastLandmark]?.bengaliName ?? this.lastLandmark;
            this.crashDetails = buildCrashDetails(
              obs.kind,
              placeBn,
              Math.round(this.currentSpeed * 3.2),
              this.weather,
            );
            this.flushMissionProgress();
            this.slowMoTimer = 0;
            folkAudio.setSlowMo(false);
            folkAudio.setGameplayActive(false);
            const newsSnapshot = this.captureNewsSnapshot();
            this.phase = 'gameover';
            this.trailMesh.visible = false;
            this.emitHud(true);
            this.callbacks.onGameOver(this.buildHudState(), newsSnapshot);
            return;
          }
        }
      }

      if (obs.z > 14) {
        obs.active = false;
        obs.mesh.visible = false;
      }
    }

    if (aheadVehicleClusterCount >= 2 && this.clusterAlertCooldown <= 0) {
      this.clusterAlertCooldown = 14.0;
    }

    const trafficProfile = LANDMARK_CLIMATE_SPECS[this.lastLandmark].traffic;
    const baseDensity = Math.round(
      THREE.MathUtils.clamp(
        trafficProfile.trafficDoubleChance * 72 + trafficProfile.trafficTripleChance * 85,
        12,
        78,
      ),
    );
    const liveDensityBoost = Math.min(34, approachingVehicleCount * 5.5);
    const rawDensity = THREE.MathUtils.clamp(baseDensity * 0.72 + liveDensityBoost, 10, 100);
    this.trafficDensityPct = Math.round(THREE.MathUtils.damp(this.trafficDensityPct, rawDensity, 4.5, dt));
    this.trafficDensityLabelBn =
      this.trafficDensityPct >= 75
        ? 'চরম ভিড়'
        : this.trafficDensityPct >= 55
          ? 'ঘন'
          : this.trafficDensityPct >= 35
            ? 'মাঝারি'
            : 'হালকা';

    const prevWarn = this.trafficWarningActive;
    this.trafficWarningLevel = maxVehicleDanger;
    this.trafficWarningActive = maxVehicleDanger >= 0.36;
    if (
      this.trafficWarningActive &&
      (!prevWarn || this.trafficWarningHapticCooldown <= 0)
    ) {
      haptics.trafficWarning();
      this.trafficWarningHapticCooldown = 1.35;
    }

    const framing = this.getCameraFraming(this.camera.aspect);
    const speedBoostNorm = THREE.MathUtils.clamp(this.speedBoostTimer / 2.2, 0, 1);
    const targetFov = THREE.MathUtils.clamp(
      framing.baseFov + (this.currentSpeed - 18) * 0.6 + speedBoostNorm * 7.5,
      framing.baseFov,
      framing.maxFov + 4.5,
    );
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
    this.camera.updateProjectionMatrix();

    // Screen-Shake: Obstacle Impact + High-Speed Sprint + Power-up Speed Boost Shake
    let sx = 0;
    let sy = 0;
    if (!this.settings.reducedShake) {
      if (this.shakeTimer > 0) {
        const mag = this.shakeIntensity * (this.shakeTimer / Math.max(0.1, this.shakeDuration));
        sx += (Math.random() - 0.5) * mag;
        sy += (Math.random() - 0.5) * mag;
      }
      if (this.currentSpeed > 23.5 || this.lathiTimer > 0 || speedBoostNorm > 0.02) {
        const speedNorm = THREE.MathUtils.clamp((this.currentSpeed - 23.5) / 14, 0, 1);
        const sprintMag =
          speedNorm * 0.095 +
          (this.lathiTimer > 0 ? 0.055 : 0) +
          speedBoostNorm * 0.11;
        sx += Math.sin(this.elapsed * 42) * sprintMag + (Math.random() - 0.5) * sprintMag * 0.6;
        sy += Math.cos(this.elapsed * 37) * sprintMag * 0.8 + (Math.random() - 0.5) * sprintMag * 0.5;
      }
    }
    const camX = THREE.MathUtils.damp(this.camera.position.x, this.laneX * 0.52, 8, dt) + sx;
    const camY =
      THREE.MathUtils.damp(this.camera.position.y, framing.camY + this.playerY * 0.45, 8, dt) + sy;
    this.camera.position.set(camX, camY, framing.camZ);
    this.camera.lookAt(this.laneX * 0.35, 1.35 + this.playerY * 0.35, -14);

    this.missionThrottle += dt;
    if (this.missionThrottle >= 0.4) {
      this.missionThrottle = 0;
      this.flushMissionProgress();
    }

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.066) {
      this.hudThrottle = 0;
      this.emitHud(false);
    }
  }

  private flushMissionProgress() {
    if (this.missionAccDist <= 0 && this.missionAccCoins <= 0) return;
    const dDist = Math.floor(this.missionAccDist);
    const dCoins = this.missionAccCoins;
    if (dDist <= 0 && dCoins <= 0) return;
    this.missionAccDist -= dDist;
    this.missionAccCoins = 0;
    this.callbacks.onProgressTick({
      landmark: this.lastLandmark,
      deltaDistance: dDist,
      deltaCoins: dCoins,
      weather: this.weather,
      timeOfDay: this.timeOfDay,
    });
  }

  private triggerShake(intensity: number, duration: number) {
    if (this.settings.reducedShake) return;
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  }

  private buildHudState(): GameHudState {
    const zoneProgress =
      this.gameMode === 'map_complete' && this.distance >= MAP_COMPLETE_TARGET_DISTANCE
        ? 1
        : (this.distance % ZONE_LEN) / ZONE_LEN;
    const mult =
      (this.lathiTimer > 0 ? 2 : 1) + Math.min(3, Math.floor(this.nearMissCombo / 3));

    const chorLog: ChorCaptureEntry[] = CHOR_TYPES_ORDER.map((id) => {
      const s = this.chorStats[id];
      const meta = CHOR_TYPE_META[id];
      return {
        id,
        nameBn: meta.nameBn,
        roleBn: meta.roleBn,
        accentColor: meta.accentColor,
        caughtHand: s.caughtHand,
        caughtLathi: s.caughtLathi,
        totalCaught: s.caughtHand + s.caughtLathi,
        pointsEarned: s.pointsEarned,
      };
    })
      .filter((entry) => entry.totalCaught > 0)
      .sort((a, b) => b.pointsEarned - a.pointsEarned);

    const collisionSummary: ObstacleHitSummary[] = (
      Object.entries(this.collisionCounts) as Array<[ObstacleKind, number]>
    )
      .filter(([, count]) => count > 0)
      .map(([kind, count]) => ({
        kind,
        nameBn: getObstacleNameBn(kind),
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const speedBoostIntensity = Number(
      THREE.MathUtils.clamp(this.speedBoostTimer / 2.2, 0, 1).toFixed(2),
    );

    return {
      phase: this.phase,
      districtId: this.districtId,
      gameMode: this.gameMode,
      characterId: this.characterId,
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      mapTargetDistance: MAP_COMPLETE_TARGET_DISTANCE,
      mapCompleted: this.mapCompleted,
      coins: this.coins,
      chorsCaught: this.chorsCaught,
      chorLog,
      collisionSummary,
      multiplier: mult,
      speedKmh: Math.round(this.currentSpeed * 3.2),
      landmark: this.lastLandmark,
      landmarkProgress: zoneProgress,
      weather: this.weather,
      weatherSpeedFactor: this.getWeatherSpeedFactor(),
      weatherIntensityPct: this.lastWeatherOutputs.weatherIntensityPct,
      climateAura: this.lastWeatherOutputs.climateSpec.aura,
      climateLabelBn: this.lastWeatherOutputs.climateSpec.auraLabelBn,
      challengeModifier: this.lastWeatherOutputs.challengeModifier,
      roadHazard: this.settings.cleanGameplay ? null : this.weatherController.getActiveRoadHazard(),
      timeOfDay: this.timeOfDay,
      lathiRemaining: Number(this.lathiTimer.toFixed(1)),
      magnetRemaining: Number(this.magnetTimer.toFixed(1)),
      slowMoRemaining: Number(this.slowMoTimer.toFixed(1)),
      speedBoostActive: this.speedBoostTimer > 0.05,
      speedBoostIntensity,
      hasShield: this.hasShield || this.lathiTimer > 0,
      trafficDensityPct: this.trafficDensityPct,
      trafficDensityLabelBn: this.trafficDensityLabelBn,
      trafficWarningActive: this.trafficWarningActive,
      trafficWarningLevel: Number(this.trafficWarningLevel.toFixed(2)),
      nearMissCombo: this.nearMissCombo,
      chorCombo: this.chorCombo,
      chorComboHeat: Number((this.chorComboTimer / this.chorComboWindow).toFixed(2)),
      chorComboMultiplier: this.chorComboMultiplier,
      calloutText: this.isHideGameplayTextActive() ? null : this.calloutText,
      crashBanter:
        getGlobalHideGameplayText() ||
        this.settings.cleanGameplay ||
        this.settings.hideGameplayText ||
        this.settings.minimalistHud
          ? null
          : this.crashBanter,
      crashDetails: this.crashDetails,
      minimalistHud: this.settings.minimalistHud,
      hideGameplayText: this.isHideGameplayTextActive(),
      cleanGameplay: this.settings.cleanGameplay,
      graphicsTier: this.getResolvedGraphicsTier(),
      graphicsProfile: getGraphicsProfileFromTier(this.getResolvedGraphicsTier()),
    };
  }

  private emitHud(force: boolean) {
    if (force || this.phase === 'playing') {
      this.callbacks.onHudUpdate(this.buildHudState());
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (
      this.phase === 'playing' &&
      this.settings.graphicsQuality === 'auto' &&
      !this.isSoftwareGl &&
      rawDt < 0.3
    ) {
      if (this.fpsTierCooldown > 0) {
        this.fpsTierCooldown = Math.max(0, this.fpsTierCooldown - rawDt);
      }
      this.fpsSampleTime += rawDt;
      this.fpsSampleFrames += 1;
      if (this.fpsSampleTime >= 2.0) {
        const avgFps = this.fpsSampleFrames / this.fpsSampleTime;
        this.fpsSampleTime = 0;
        this.fpsSampleFrames = 0;
        const currentTier = this.getResolvedGraphicsTier();
        if (avgFps < 44 && currentTier !== 'low' && this.fpsTierCooldown <= 0) {
          this.highFpsStreak = 0;
          this.autoDowngradedTier = currentTier === 'high' ? 'medium' : 'low';
          this.fpsTierCooldown = 4.0;
          this.applyGraphicsTier();
          this.emitHud(true);
        } else if (avgFps >= 57 && currentTier !== this.autoBaselineTier && this.fpsTierCooldown <= 0) {
          this.highFpsStreak += 1;
          if (this.highFpsStreak >= 3) {
            this.highFpsStreak = 0;
            const upgraded: ResolvedGraphicsTier = currentTier === 'low' ? 'medium' : 'high';
            this.autoDowngradedTier = upgraded === this.autoBaselineTier ? null : upgraded;
            this.fpsTierCooldown = 6.0;
            this.applyGraphicsTier();
            this.emitHud(true);
          }
        } else {
          this.highFpsStreak = 0;
        }
      }
    }

    this.updateSimulation(dt);
    this.skyDome.mesh.position.copy(this.camera.position);

    const activeTier = this.getResolvedGraphicsTier();
    if (this.postPipeline && !this.isSoftwareGl && (activeTier !== 'low' || this.photoMode)) {
      this.postPipeline.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private getCameraFraming(aspect: number): {
    baseFov: number;
    maxFov: number;
    camY: number;
    camZ: number;
  } {
    if (aspect < 0.72) {
      return {baseFov: 73, maxFov: 84, camY: 5.25, camZ: 10.6};
    }
    if (aspect < 1.0) {
      return {baseFov: 67, maxFov: 79, camY: 4.95, camZ: 10.0};
    }
    return {baseFov: 60, maxFov: 75, camY: 4.65, camZ: 9.4};
  }

  private onResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const pr = this.getEffectivePixelRatio(this.getResolvedGraphicsTier());
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postPipeline?.setSize(w, h, pr);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.heldKeys.has(e.code)) return;
    this.heldKeys.add(e.code);

    if (this.phase !== 'playing') return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      this.inputLane(-1);
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      this.inputLane(1);
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      e.preventDefault();
      this.inputJump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      this.inputSlide();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
  };

  private onWindowBlur = () => {
    this.heldKeys.clear();
  };

  private onTouchStart = (e: TouchEvent) => {
    if (this.phase !== 'playing' || e.touches.length === 0) return;
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
    this.touchHandled = false;
  };

  private onTouchMove = (e: TouchEvent) => {
    if (this.phase !== 'playing' || this.touchHandled || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - this.touchStartX;
    const dy = e.touches[0].clientY - this.touchStartY;
    const threshold = 18;

    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      this.touchHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.inputLane(dx > 0 ? 1 : -1);
      } else if (dy < 0) {
        this.inputJump();
      } else {
        this.inputSlide();
      }
    }
  };

  private onTouchEnd = () => {
    this.touchHandled = false;
  };

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    const el = this.renderer.domElement;
    el.addEventListener('touchstart', this.onTouchStart, {passive: true});
    el.addEventListener('touchmove', this.onTouchMove, {passive: true});
    el.addEventListener('touchend', this.onTouchEnd, {passive: true});
    el.addEventListener('touchcancel', this.onTouchEnd, {passive: true});
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    const el = this.renderer.domElement;
    el.removeEventListener('touchstart', this.onTouchStart);
    el.removeEventListener('touchmove', this.onTouchMove);
    el.removeEventListener('touchend', this.onTouchEnd);
    el.removeEventListener('touchcancel', this.onTouchEnd);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else if (obj.material) obj.material.dispose();
      }
    });
    this.weatherParticles.dispose();
    this.skyDome.dispose();
    this.postPipeline?.dispose();
    this.mats.dispose();
    this.renderer.dispose();
    if (el.parentElement) el.parentElement.removeChild(el);
  }
}
