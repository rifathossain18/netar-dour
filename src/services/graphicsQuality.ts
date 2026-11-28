import type {GraphicsQualityMode, ResolvedGraphicsTier} from '../types/game';

let cachedSoftwareGl: boolean | null = null;
let cachedDeviceTier: ResolvedGraphicsTier | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false;
    return false;
  }
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

export function detectDeviceGraphicsTier(): ResolvedGraphicsTier {
  if (cachedDeviceTier !== null) return cachedDeviceTier;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    cachedDeviceTier = 'medium';
    return cachedDeviceTier;
  }

  if (detectSoftwareWebGL()) {
    cachedDeviceTier = 'low';
    return cachedDeviceTier;
  }

  const cores = navigator.hardwareConcurrency ?? 4;
  const memoryGb = (navigator as Navigator & {deviceMemory?: number}).deviceMemory ?? 4;
  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const isSmallScreen = Math.min(window.innerWidth, window.innerHeight) <= 820;
  const isMobileLike = isCoarsePointer || isSmallScreen;

  if (cores <= 2 || memoryGb <= 2) {
    cachedDeviceTier = 'low';
  } else if (isMobileLike) {
    cachedDeviceTier = cores <= 4 || memoryGb <= 4 ? 'low' : 'medium';
  } else if (cores <= 4 || memoryGb <= 4) {
    cachedDeviceTier = 'medium';
  } else {
    cachedDeviceTier = 'high';
  }

  return cachedDeviceTier;
}

export function resolveGraphicsTier(
  mode: GraphicsQualityMode,
  autoOverride?: ResolvedGraphicsTier | null,
): ResolvedGraphicsTier {
  if (detectSoftwareWebGL()) return 'low';
  if (mode === 'auto') {
    return autoOverride ?? detectDeviceGraphicsTier();
  }
  return mode;
}

export function getGraphicsTierLabelBn(tier: ResolvedGraphicsTier): string {
  if (tier === 'low') return 'পারফরম্যান্স';
  if (tier === 'medium') return 'ব্যালেন্সড';
  return 'ফিডেলিটি';
}

export interface GraphicsProfileParams {
  profile: 'performance' | 'balanced' | 'fidelity';
  labelBn: string;
  dprCap: number;
  shadowsEnabled: boolean;
  shadowMapSize: 0 | 512 | 1024;
  postProcessingMode: 'off' | 'balanced' | 'fidelity';
  detailSummaryBn: string;
}

export function getGraphicsProfileFromTier(
  tier: ResolvedGraphicsTier,
): 'performance' | 'balanced' | 'fidelity' {
  if (tier === 'low') return 'performance';
  if (tier === 'medium') return 'balanced';
  return 'fidelity';
}

export function getTierFromGraphicsProfile(
  profile: 'performance' | 'balanced' | 'fidelity',
): ResolvedGraphicsTier {
  if (profile === 'performance') return 'low';
  if (profile === 'balanced') return 'medium';
  return 'high';
}

export function getGraphicsProfileParams(
  profile: 'performance' | 'balanced' | 'fidelity',
): GraphicsProfileParams {
  if (profile === 'performance') {
    return {
      profile: 'performance',
      labelBn: 'পারফরম্যান্স',
      dprCap: 1.0,
      shadowsEnabled: false,
      shadowMapSize: 0,
      postProcessingMode: 'off',
      detailSummaryBn: 'ছায়া বন্ধ · ১× রেজল্যুশন · সর্বোচ্চ FPS',
    };
  }
  if (profile === 'balanced') {
    return {
      profile: 'balanced',
      labelBn: 'ব্যালেন্সড',
      dprCap: 1.35,
      shadowsEnabled: true,
      shadowMapSize: 512,
      postProcessingMode: 'balanced',
      detailSummaryBn: '৫১২px ছায়া · লুমিন্যান্স স্টেবিলাইজার · ১.৩৫× রেজল্যুশন',
    };
  }
  return {
    profile: 'fidelity',
    labelBn: 'ফিডেলিটি',
    dprCap: 2.0,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    postProcessingMode: 'fidelity',
    detailSummaryBn: '১০২৪px সফট ছায়া · পূর্ণ পোস্ট-প্রসেসিং · ২× রেজল্যুশন',
  };
}

export function getGraphicsProfileLabelBn(
  profile: 'performance' | 'balanced' | 'fidelity',
): string {
  return getGraphicsProfileParams(profile).labelBn;
}
