import React, { useEffect, useRef } from 'react';
import type { MaterialMode, ThemeMode } from '../types/slovo';
import { MATERIAL_SPECS, normalizeMaterialMode } from '../lib/materials';

interface LiquidGlassShaderCanvasProps {
  material: MaterialMode;
  theme: ThemeMode;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * Real-Time Liquid Glass Optical Caustics & Prismatic Dispersion Fragment Shader.
 * Supports 3 calibrated materials in both Day (Warm Daylight Paper) and Night (Deep Indigo-Ink):
 *   0 = Crystal (soft refractive caustics + warm alabaster clarity)
 *   1 = Prismatic Refraction (gentle RGB chromatic dispersion bands reacting to pointer)
 *   2 = Smoked Glass (low-glare deep tinted refraction with warm amber subsurface glow)
 */
const FRAGMENT_SHADER_SRC = `
precision mediump float;
varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_dark;
uniform float u_mode;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 1.92 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

float causticField(vec2 p, float t) {
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.14)), fbm(p + vec2(5.2, -t * 0.11)));
  vec2 r = vec2(fbm(p + 2.2 * q + vec2(1.7, 9.2) + t * 0.09), fbm(p + 2.2 * q + vec2(8.3, 2.8) - t * 0.08));
  float f = fbm(p + 1.8 * r);
  return smoothstep(0.32, 0.88, f);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 ptr = (u_pointer - 0.5) * vec2(aspect, 1.0);

  // Subtle organic pointer lens bend
  vec2 diff = p - ptr;
  float dist = length(diff);
  float lens = exp(-dist * 2.6) * 0.11;
  vec2 warped = p + normalize(diff + 0.0001) * lens;

  float t = u_time;

  // Palette anchors (Warm Daylight Paper vs Deep Indigo-Ink)
  vec3 baseDay = vec3(0.980, 0.969, 0.949);     // #FAF7F2
  vec3 baseNight = vec3(0.055, 0.067, 0.106);   // #0E111B
  vec3 indigoDay = vec3(0.263, 0.325, 0.722);   // #4353B8
  vec3 indigoNight = vec3(0.490, 0.553, 1.000); // #7D8DFF
  vec3 amberDay = vec3(0.831, 0.525, 0.145);    // #D48625
  vec3 amberNight = vec3(0.941, 0.671, 0.282);  // #F0AB48
  vec3 violetPrism = vec3(0.560, 0.420, 0.880);
  vec3 tealPrism = vec3(0.220, 0.640, 0.680);

  vec3 baseCol = mix(baseDay, baseNight, u_dark);
  vec3 indigoCol = mix(indigoDay, indigoNight, u_dark);
  vec3 amberCol = mix(amberDay, amberNight, u_dark);

  vec3 col = baseCol;

  if (u_mode < 0.5) {
    // 0: CRYSTAL — Luminous water-clear glass caustics with warm indigo & honey amber
    float c1 = causticField(warped * 1.65 + vec2(0.4, -0.2), t);
    float c2 = causticField(warped * 2.15 - vec2(0.9, 0.5), t * 0.85);
    float spec = pow(max(0.0, 1.0 - dist * 1.15), 2.5) * 0.24;

    float indigoMix = c1 * mix(0.13, 0.20, u_dark);
    float amberMix = c2 * mix(0.11, 0.14, u_dark);
    col = mix(col, indigoCol, indigoMix);
    col = mix(col, amberCol, amberMix);
    col += vec3(1.0, 0.99, 0.96) * spec * mix(0.32, 0.08, u_dark);
  } else if (u_mode < 1.5) {
    // 1: PRISMATIC REFRACTION — Chromatic RGB dispersion bands across optical glass
    vec2 dispDir = normalize(diff + vec2(0.15, 0.08));
    float dispAmt = 0.055 + 0.035 * exp(-dist * 1.8);
    float cR = causticField((warped + dispDir * dispAmt) * 1.9, t * 1.05);
    float cG = causticField(warped * 1.9, t * 1.05);
    float cB = causticField((warped - dispDir * dispAmt) * 1.9, t * 1.05);

    vec3 spectral = vec3(0.0);
    spectral += amberCol * smoothstep(0.36, 0.85, cR) * 0.52;
    spectral += tealPrism * smoothstep(0.42, 0.88, cG) * 0.34;
    spectral += indigoCol * smoothstep(0.34, 0.86, cB) * 0.58;
    spectral += violetPrism * smoothstep(0.55, 0.92, abs(cR - cB) * 2.2) * 0.42;

    float prismGain = mix(0.30, 0.34, u_dark);
    col = mix(col, col * 0.82 + spectral, prismGain);
    float rim = exp(-abs(dist - 0.34) * 9.0) * 0.16;
    col += mix(indigoCol, amberCol, uv.x) * rim;
  } else {
    // 2: SMOKED GLASS — Velvety low-glare architectural glass with warm amber subsurface glow
    vec3 smokeDay = vec3(0.915, 0.892, 0.855);
    vec3 smokeNight = vec3(0.036, 0.044, 0.072);
    col = mix(smokeDay, smokeNight, u_dark);

    float c1 = causticField(warped * 1.35, t * 0.65);
    float c2 = causticField(warped * 1.85 + vec2(2.1, -1.3), t * 0.55);
    float glow = exp(-dist * 1.9) * 0.22;

    col = mix(col, indigoCol * mix(0.75, 0.55, u_dark), c1 * mix(0.16, 0.24, u_dark));
    col = mix(col, amberCol, (c2 * 0.12 + glow * 0.35) * mix(0.85, 0.72, u_dark));
  }

  // Gentle vignette for calm focus at page center
  float vig = smoothstep(1.35, 0.25, length(p));
  col = mix(col * mix(0.955, 0.84, u_dark), col, vig);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const LiquidGlassShaderCanvas: React.FC<LiquidGlassShaderCanvasProps> = ({
  material,
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const materialRef = useRef<MaterialMode>(normalizeMaterialMode(material));
  const themeRef = useRef<ThemeMode>(theme);
  const pointerRef = useRef<{ x: number; y: number; tx: number; ty: number }>({
    x: 0.35,
    y: 0.28,
    tx: 0.35,
    ty: 0.28,
  });

  const dirtyRef = useRef<boolean>(true);
  materialRef.current = normalizeMaterialMode(material);
  themeRef.current = theme;
  dirtyRef.current = true;

  const isPaper = normalizeMaterialMode(material) === 'paper';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      }) as WebGLRenderingContext | null);

    if (!gl) return;

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER) || ''
    );
    const isSoftwareGl = /swiftshader|llvmpipe|software|mesa|softpipe/i.test(rendererStr);

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uPointer = gl.getUniformLocation(program, 'u_pointer');
    const uDark = gl.getUniformLocation(program, 'u_dark');
    const uMode = gl.getUniformLocation(program, 'u_mode');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 1.25);
      const maxDim = isSoftwareGl ? 320 : 960;
      const scale = isSoftwareGl ? 0.35 : 0.7;
      const w = Math.min(maxDim, Math.max(200, Math.floor(window.innerWidth * dpr * scale)));
      const h = Math.min(maxDim, Math.max(150, Math.floor(window.innerHeight * dpr * scale)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      dirtyRef.current = true;
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.tx = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
      pointerRef.current.ty = Math.max(0, Math.min(1, 1 - e.clientY / Math.max(1, window.innerHeight)));
      dirtyRef.current = true;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const frameIntervalMs = isSoftwareGl ? 320 : 32;
    let rafId = 0;
    const startTime = performance.now();
    let lastDraw = 0;

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (document.hidden) return;

      const spec = MATERIAL_SPECS[materialRef.current];
      if (!spec.usesGlass) return;

      const forceDraw = dirtyRef.current;
      if (!forceDraw && now - lastDraw < frameIntervalMs && lastDraw !== 0) return;
      lastDraw = now;
      dirtyRef.current = false;

      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * (isSoftwareGl ? 0.35 : 0.08);
      ptr.y += (ptr.ty - ptr.y) * (isSoftwareGl ? 0.35 : 0.08);

      const elapsed = reducedMotion ? 1.2 : (now - startTime) * 0.001;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uPointer, ptr.x, ptr.y);
      gl.uniform1f(uDark, themeRef.current === 'night' ? 1.0 : 0.0);
      gl.uniform1f(uMode, spec.shaderMode);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="liquid-glass-shader"
      data-material={normalizeMaterialMode(material)}
      aria-hidden="true"
      className={`fixed inset-0 z-0 h-full w-full pointer-events-none transition-opacity duration-300 ${
        isPaper ? 'opacity-0' : 'opacity-100'
      }`}
    />
  );
};
