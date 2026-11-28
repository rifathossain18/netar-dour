import * as THREE from 'three';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

export const TimeOfDayGradingShader = {
  uniforms: {
    tDiffuse: {value: null},
    uTime: {value: 0.0},
    uGoldenMix: {value: 0.0},
    uNightMix: {value: 0.0},
    uStormMix: {value: 0.0},
    uSlowMo: {value: 0.0},
    uLightning: {value: 0.0},
    uStreetLightFlicker: {value: 0.0},
    uNearMissFlash: {value: 0.0},
    uHeatWave: {value: 0.0},
    uMistMix: {value: 0.0},
    uFoliageOverlay: {value: 0.0},
    uRiverBloom: {value: 0.0},
    uSpeedBoost: {value: 0.0},
    uZoneTransition: {value: 0.0},
    uExposureScale: {value: 1.0},
    uBalancedMode: {value: 0.0},
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGoldenMix;
    uniform float uNightMix;
    uniform float uStormMix;
    uniform float uSlowMo;
    uniform float uLightning;
    uniform float uStreetLightFlicker;
    uniform float uNearMissFlash;
    uniform float uHeatWave;
    uniform float uMistMix;
    uniform float uFoliageOverlay;
    uniform float uRiverBloom;
    uniform float uSpeedBoost;
    uniform float uZoneTransition;
    uniform float uExposureScale;
    uniform float uBalancedMode;
    varying vec2 vUv;

    // Stabilized luminance clamping: lifts crushed dark shadows above minLuma and soft-compresses
    // highlights above shoulder so extreme white-outs or black-outs never occur.
    vec3 clampLuminance(vec3 col, float minLuma, float maxLuma, float shoulder) {
      vec3 safeCol = max(col, vec3(0.0));
      float luma = dot(safeCol, vec3(0.2126, 0.7152, 0.0722));
      if (luma < minLuma) {
        float liftFactor = smoothstep(0.0, minLuma, luma);
        vec3 lifted = safeCol + vec3(minLuma - luma) * 0.78;
        safeCol = mix(lifted, safeCol, liftFactor * 0.35);
      }
      float outLuma = dot(safeCol, vec3(0.2126, 0.7152, 0.0722));
      if (outLuma > shoulder) {
        float excess = outLuma - shoulder;
        float span = max(0.01, maxLuma - shoulder);
        float compressedLuma = shoulder + span * (excess / (excess + span));
        safeCol *= compressedLuma / max(outLuma, 0.0001);
      }
      return clamp(safeCol, vec3(0.0), vec3(maxLuma));
    }

    void main() {
      vec2 sampleUv = vUv;

      // Tropical heat-wave shimmer (strongest near lower-mid horizon in Sundarbans)
      if (uHeatWave > 0.01) {
        float horizonBand = smoothstep(0.12, 0.56, 1.0 - abs(vUv.y - 0.52));
        float shimmerX = sin(vUv.y * 46.0 - uTime * 7.2) * cos(vUv.x * 18.0 + uTime * 2.7);
        float shimmerY = cos(vUv.y * 34.0 - uTime * 5.8);
        sampleUv.x += shimmerX * 0.0021 * uHeatWave * horizonBand;
        sampleUv.y += shimmerY * 0.0009 * uHeatWave * horizonBand;
      }

      vec4 tex = texture2D(tDiffuse, clamp(sampleUv, 0.001, 0.999));
      vec3 col = tex.rgb * uExposureScale;

      // Momentary chromatic aberration & prism edge fade when crossing a landmark gate
      if (uZoneTransition > 0.005) {
        vec2 radialDir = sampleUv - vec2(0.5);
        float radialDist = length(radialDir);
        float chromaOffset = 0.011 * uZoneTransition * smoothstep(0.06, 0.72, radialDist);
        vec2 shift = radialDir * chromaOffset;
        float rCh = texture2D(tDiffuse, clamp(sampleUv + shift, 0.001, 0.999)).r * uExposureScale;
        float bCh = texture2D(tDiffuse, clamp(sampleUv - shift, 0.001, 0.999)).b * uExposureScale;
        col = mix(col, vec3(rCh, col.g, bCh), min(1.0, uZoneTransition * 1.15));
      }

      // Speed Boost directional radial motion blur along perimeter rays (Fidelity uses 3-tap blur, Balanced uses lightweight rim)
      if (uSpeedBoost > 0.01) {
        vec2 toCenter = vec2(0.5) - sampleUv;
        float rDist = length(toCenter);
        if (uBalancedMode < 0.5) {
          vec2 rayDir = rDist > 0.0001 ? toCenter / rDist : vec2(0.0);
          float edgeWeight = smoothstep(0.20, 0.75, rDist) * uSpeedBoost;
          vec3 b1 = texture2D(tDiffuse, clamp(sampleUv + rayDir * (0.009 * edgeWeight), 0.001, 0.999)).rgb * uExposureScale;
          vec3 b2 = texture2D(tDiffuse, clamp(sampleUv + rayDir * (0.019 * edgeWeight), 0.001, 0.999)).rgb * uExposureScale;
          vec3 b3 = texture2D(tDiffuse, clamp(sampleUv + rayDir * (0.030 * edgeWeight), 0.001, 0.999)).rgb * uExposureScale;
          vec3 radialBlur = col * 0.42 + b1 * 0.25 + b2 * 0.19 + b3 * 0.14;
          col = mix(col, radialBlur, clamp(edgeWeight * 0.72, 0.0, 0.68));
        }
        float streakRim = smoothstep(0.38, 0.80, rDist) * uSpeedBoost;
        col += vec3(0.02, 0.055, 0.05) * streakRim;
      }

      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float distFromCenter = length(vUv - vec2(0.5));
      float vignetteMask = smoothstep(0.36, 0.88, distFromCenter);

      // Tropical heat-wave warm humid saturation & golden canopy tint
      if (uHeatWave > 0.01) {
        vec3 heatTint = col * vec3(1.05, 1.01, 0.91) + vec3(0.008, 0.004, -0.003);
        col = mix(col, heatTint, min(0.55, uHeatWave * 0.48));
      }

      // River mist atmospheric veil (gentle, never washes out into solid white)
      if (uMistMix > 0.01) {
        float mistBand = smoothstep(0.14, 0.84, vUv.y);
        vec3 mistColor = mix(vec3(0.54, 0.70, 0.80), vec3(0.20, 0.34, 0.46), uNightMix);
        col = mix(col, mistColor, min(0.13, uMistMix * 0.11 * mistBand));
      }

      // River reflection bloom (strictly soft-clamped so highlights never blow out white)
      if (uRiverBloom > 0.01) {
        vec3 avgBloom = col;
        if (uBalancedMode < 0.5) {
          vec2 bOff1 = vec2(0.0042, 0.0025);
          vec2 bOff2 = vec2(0.0085, 0.0045);
          vec3 s1 = texture2D(tDiffuse, clamp(sampleUv + bOff1, 0.001, 0.999)).rgb * uExposureScale;
          vec3 s2 = texture2D(tDiffuse, clamp(sampleUv - bOff1, 0.001, 0.999)).rgb * uExposureScale;
          vec3 s3 = texture2D(tDiffuse, clamp(sampleUv + vec2(bOff2.x, -bOff2.y), 0.001, 0.999)).rgb * uExposureScale;
          vec3 s4 = texture2D(tDiffuse, clamp(sampleUv + vec2(-bOff2.x, bOff2.y), 0.001, 0.999)).rgb * uExposureScale;
          avgBloom = (s1 + s2 + s3 + s4) * 0.25;
        }
        float bloomLuma = dot(avgBloom, vec3(0.2126, 0.7152, 0.0722));
        float highlight = smoothstep(0.60, 1.10, bloomLuma);
        float sideWaterWeight = smoothstep(0.16, 0.46, abs(vUv.x - 0.5)) * (1.0 - smoothstep(0.68, 0.95, vUv.y));
        vec3 waterGlowTint = mix(vec3(0.68, 0.86, 0.96), vec3(0.92, 0.76, 0.52), uGoldenMix);
        waterGlowTint = mix(waterGlowTint, vec3(0.36, 0.76, 0.96), uNightMix * 0.6);
        float scale = uBalancedMode > 0.5 ? 0.55 : 1.0;
        vec3 bloomAdd = avgBloom * waterGlowTint * (highlight * 0.14 + sideWaterWeight * 0.045) * uRiverBloom * scale;
        col += min(bloomAdd, vec3(0.13));
      }

      // Forest canopy dappled foliage overlay (soft green perimeter without crushing shadows)
      if (uFoliageOverlay > 0.01) {
        float sway = sin(uTime * 1.15 + vUv.y * 5.0) * 0.025;
        float leafWaveA = sin((vUv.x + sway) * 22.0 + sin(vUv.y * 14.0)) * cos(vUv.y * 18.0 - uTime * 0.6);
        float leafWaveB = cos((vUv.x - sway) * 35.0 - vUv.y * 24.0 + uTime * 0.45);
        float dappled = smoothstep(-0.35, 0.65, leafWaveA * 0.65 + leafWaveB * 0.35);
        float perimeter = smoothstep(0.36, 0.82, distFromCenter) * 0.6 + smoothstep(0.68, 0.99, vUv.y) * 0.45;
        float canopyShade = clamp(perimeter * (0.4 + 0.6 * dappled), 0.0, 1.0) * uFoliageOverlay;
        vec3 deepCanopy = mix(vec3(0.10, 0.28, 0.18), vec3(0.08, 0.18, 0.16), uNightMix);
        vec3 sunFleck = mix(vec3(0.86, 0.96, 0.68), vec3(0.34, 0.76, 0.60), uNightMix);
        col = mix(col, col * vec3(0.89, 0.98, 0.91) + deepCanopy * 0.14, canopyShade * 0.22);
        col += sunFleck * (1.0 - dappled) * smoothstep(0.50, 0.96, vUv.y) * 0.03 * uFoliageOverlay;
      }

      // Golden Hour: balanced warm sunset tone without clipping
      if (uGoldenMix > 0.005) {
        vec3 warmCol = col * vec3(1.05, 0.98, 0.87) + vec3(0.008, 0.003, -0.002);
        warmCol *= 1.0 - vignetteMask * 0.07 * vec3(0.25, 0.60, 0.90);
        col = mix(col, warmCol, uGoldenMix);
      }

      // Night Mode: readable cool indigo atmosphere with lifted shadow floor
      if (uNightMix > 0.005) {
        float emissivePreserve = smoothstep(0.55, 1.25, luma);
        float sat = mix(0.82, 1.0, emissivePreserve);
        vec3 coolCol = mix(vec3(luma), col, sat);
        coolCol *= mix(vec3(0.96, 1.02, 1.12), vec3(1.04), emissivePreserve * 0.55);
        coolCol = max(coolCol, vec3(0.030, 0.044, 0.068));
        coolCol *= 1.0 - vignetteMask * 0.08;
        col = mix(col, coolCol, uNightMix);
      }

      // Street Light Flicker: subtle warm amber wash when passing lamps at night
      if (uStreetLightFlicker > 0.005) {
        float topCone = smoothstep(0.22, 0.95, vUv.y) * (1.0 - abs(vUv.x - 0.5) * 0.7);
        vec3 lampTint = vec3(1.10, 1.03, 0.88);
        col = mix(col, col * lampTint, uStreetLightFlicker * 0.32 * topCone);
        col += vec3(0.04, 0.028, 0.008) * uStreetLightFlicker * topCone;
      }

      // Storm atmosphere: slate tone without crushing visibility
      if (uStormMix > 0.005) {
        vec3 stormCol = mix(vec3(luma), col, 0.89) * vec3(0.98, 1.01, 1.06);
        col = mix(col, stormCol, uStormMix * 0.42);
      }

      if (uSlowMo > 0.005) {
        vec3 slowCol = mix(col, col * vec3(0.94, 0.96, 1.07), 0.40);
        slowCol *= 1.0 - vignetteMask * 0.09;
        col = mix(col, slowCol, uSlowMo);
      }

      if (uLightning > 0.005) {
        col += vec3(0.040, 0.052, 0.075) * uLightning;
      }

      // Near-miss adrenaline color flash (subtle rim pulse without white-out)
      if (uNearMissFlash > 0.005) {
        float rim = smoothstep(0.28, 0.82, distFromCenter);
        vec3 flashTint = mix(vec3(0.16, 0.85, 0.72), vec3(0.95, 0.78, 0.24), rim);
        col += flashTint * uNearMissFlash * (0.045 + 0.12 * rim);
      }

      // Momentary soft screen-fade vignette pulse during zone transitions
      if (uZoneTransition > 0.005) {
        float fadeEdge = smoothstep(0.18, 0.86, distFromCenter);
        vec3 gateWash = mix(vec3(0.04, 0.10, 0.12), vec3(0.12, 0.34, 0.28), fadeEdge);
        col = mix(col, gateWash, uZoneTransition * (0.14 + 0.24 * fadeEdge));
      }

      // Final Luminance Clamping layer preventing extreme white-out or dark-out transitions
      col = clampLuminance(col, 0.042, 0.93, 0.78);

      gl_FragColor = vec4(col, tex.a);
    }
  `,
};

export interface PostProcessingPipeline {
  render: () => void;
  setSize: (width: number, height: number, pixelRatio: number) => void;
  setPhotoMode: (enabled: boolean, focus?: number, aperture?: number) => void;
  updateUniforms: (params: {
    time: number;
    goldenMix: number;
    nightMix: number;
    stormMix: number;
    slowMo: number;
    lightningFlash: number;
    streetLightFlicker: number;
    nearMissFlash: number;
    heatWave: number;
    mistMix: number;
    foliageOverlay: number;
    riverBloom: number;
    speedBoost: number;
    zoneTransition?: number;
    exposureScale?: number;
    balancedMode?: boolean;
  }) => void;
  dispose: () => void;
}

export function createPostProcessingPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  pixelRatio: number,
): PostProcessingPipeline {
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(pixelRatio);
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  const bokehPass = new BokehPass(scene, camera, {
    focus: 9.0,
    aperture: 0.0012,
    maxblur: 0.014,
  });
  bokehPass.enabled = false;

  const gradingPass = new ShaderPass(TimeOfDayGradingShader);
  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(bokehPass);
  composer.addPass(gradingPass);
  composer.addPass(outputPass);

  return {
    render() {
      composer.render();
    },
    setSize(w, h, pr) {
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
    },
    setPhotoMode(enabled, focus = 9.0, aperture = 0.0012) {
      bokehPass.enabled = enabled;
      const uniforms = bokehPass.uniforms as Record<string, THREE.IUniform>;
      if (uniforms.focus) uniforms.focus.value = focus;
      if (uniforms.aperture) uniforms.aperture.value = aperture;
    },
    updateUniforms({
      time,
      goldenMix,
      nightMix,
      stormMix,
      slowMo,
      lightningFlash,
      streetLightFlicker,
      nearMissFlash,
      heatWave,
      mistMix,
      foliageOverlay,
      riverBloom,
      speedBoost,
      zoneTransition = 0,
      exposureScale = 1.0,
      balancedMode = false,
    }) {
      gradingPass.uniforms.uTime.value = time;
      gradingPass.uniforms.uGoldenMix.value = goldenMix;
      gradingPass.uniforms.uNightMix.value = nightMix;
      gradingPass.uniforms.uStormMix.value = stormMix;
      gradingPass.uniforms.uSlowMo.value = slowMo;
      gradingPass.uniforms.uLightning.value = lightningFlash;
      gradingPass.uniforms.uStreetLightFlicker.value = streetLightFlicker;
      gradingPass.uniforms.uNearMissFlash.value = nearMissFlash;
      gradingPass.uniforms.uHeatWave.value = heatWave;
      gradingPass.uniforms.uMistMix.value = mistMix;
      gradingPass.uniforms.uFoliageOverlay.value = foliageOverlay;
      gradingPass.uniforms.uRiverBloom.value = riverBloom;
      gradingPass.uniforms.uSpeedBoost.value = speedBoost;
      gradingPass.uniforms.uZoneTransition.value = zoneTransition;
      gradingPass.uniforms.uExposureScale.value = exposureScale;
      gradingPass.uniforms.uBalancedMode.value = balancedMode ? 1.0 : 0.0;
    },
    dispose() {
      bokehPass.dispose();
      composer.dispose();
    },
  };
}
