import React, { useEffect, useRef } from 'react';

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uWaveColor;
uniform vec3 uBaseColor;
uniform float uColorNum;
uniform float uScale;
uniform float uWaveFrequency;
uniform float uWaveAmplitude;
uniform float uContrast;
uniform float uBrightness;
uniform float uMouseRadius;
uniform float uMouseStrength;
uniform int uTrailCount;
uniform vec3 uTrail[12]; // xy = normalized uv, z = energy

out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 2.02 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

// 8x8 Bayer ordered dithering threshold in [-0.5, 0.5]
float bayer8(vec2 pos) {
  int x = int(mod(pos.x, 8.0));
  int y = int(mod(pos.y, 8.0));
  int index = x + y * 8;
  // Compute bit-reversed 6-bit Bayer value procedurally
  int b = 0;
  int xc = x ^ y;
  for (int i = 0; i < 3; i++) {
    b = (b << 2) | (((y >> i) & 1) << 1) | ((xc >> i) & 1);
  }
  return (float(b) + 0.5) / 64.0 - 0.5;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) / max(uScale, 0.1);

  // Domain-warped FBM wave pattern
  float t = uTime * 0.18;
  vec2 q = vec2(
    fbm(p * uWaveFrequency + vec2(t, -t * 0.6)),
    fbm(p * uWaveFrequency + vec2(5.2 - t * 0.4, 1.3 + t * 0.5))
  );
  float wave = fbm(p * uWaveFrequency + q * (uWaveAmplitude * 4.2) + vec2(0.0, t * 0.45));

  // Mouse "reveal" trail field
  float reveal = 0.0;
  for (int i = 0; i < 12; i++) {
    if (i >= uTrailCount) break;
    vec3 tp = uTrail[i];
    vec2 diff = (uv - tp.xy) * vec2(aspect, 1.0);
    float dist = length(diff);
    float falloff = smoothstep(uMouseRadius, 0.0, dist);
    reveal = max(reveal, falloff * tp.z);
  }

  // Contrast & brightness shaping tuned for crisp light-mode wave relief
  float field = (wave - 0.5) * uContrast + 0.5 + uBrightness * 0.35;
  field = clamp(field, 0.0, 1.0);

  // Reveal effect brightens and sharpens wave detail along cursor trail
  float boosted = clamp(field + reveal * 0.24 * uMouseStrength, 0.0, 1.0);

  // Ordered Bayer dithering at 2px visual cell pitch for clean crisp pattern
  float ditherBias = bayer8(floor(gl_FragCoord.xy / 2.0));
  float levels = max(2.0, uColorNum);
  float quantized = clamp(floor((boosted + ditherBias / levels) * (levels - 0.01)) / (levels - 1.0), 0.0, 1.0);

  // Light & brighter Day Mode composite: pure bright base with subtle dithered wave tint
  vec3 tint = mix(uWaveColor, uBaseColor, 0.64);
  vec3 color = mix(tint, uBaseColor, quantized);

  // Subtle luminous cursor glow on reveal
  color = mix(color, vec3(1.0), reveal * 0.38);

  fragColor = vec4(color, 1.0);
}`;

function hexToRgb(hex) {
  const clean = String(hex || '#9d9d9d').replace('#', '').trim();
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.615, 0.615, 0.615];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

/**
 * Native WebGL2 Dither Background (ReactBits Background Studio Dither recreation):
 * Default parameters match user specification:
 * waveColor="#9d9d9d", colorNum=3, scale=0.55, waveFrequency=2.2, waveAmplitude=0.34,
 * contrast=0.65, brightness=-0.16, mouseEffect="reveal", mouseRadius=0.2,
 * mouseStrength=1.75, trail=0.2 — rendered light & brighter for Day Mode.
 */
export default function Dither({
  waveColor = '#9d9d9d',
  baseColor = '#f8faff',
  colorNum = 3,
  scale = 0.55,
  waveFrequency = 2.2,
  waveAmplitude = 0.34,
  contrast = 0.65,
  brightness = -0.16,
  mouseRadius = 0.2,
  mouseStrength = 1.75,
  trail = 0.2,
  className = '',
  style,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const propsRef = useRef({
    waveColor,
    baseColor,
    colorNum,
    scale,
    waveFrequency,
    waveAmplitude,
    contrast,
    brightness,
    mouseRadius,
    mouseStrength,
    trail,
  });
  propsRef.current = {
    waveColor,
    baseColor,
    colorNum,
    scale,
    waveFrequency,
    waveAmplitude,
    contrast,
    brightness,
    mouseRadius,
    mouseStrength,
    trail,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uWaveColor: gl.getUniformLocation(program, 'uWaveColor'),
      uBaseColor: gl.getUniformLocation(program, 'uBaseColor'),
      uColorNum: gl.getUniformLocation(program, 'uColorNum'),
      uScale: gl.getUniformLocation(program, 'uScale'),
      uWaveFrequency: gl.getUniformLocation(program, 'uWaveFrequency'),
      uWaveAmplitude: gl.getUniformLocation(program, 'uWaveAmplitude'),
      uContrast: gl.getUniformLocation(program, 'uContrast'),
      uBrightness: gl.getUniformLocation(program, 'uBrightness'),
      uMouseRadius: gl.getUniformLocation(program, 'uMouseRadius'),
      uMouseStrength: gl.getUniformLocation(program, 'uMouseStrength'),
      uTrailCount: gl.getUniformLocation(program, 'uTrailCount'),
      uTrail: gl.getUniformLocation(program, 'uTrail'),
    };

    const MAX_TRAIL = 12;
    const trailPoints = [];
    const pointer = { x: 0.5, y: 0.5, active: false };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let start = performance.now();
    let lastNow = start;
    let visible = true;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = 1 - Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
      trailPoints.unshift({ x: nx, y: ny, energy: 1.0 });
      if (trailPoints.length > MAX_TRAIL) trailPoints.length = MAX_TRAIL;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const render = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const p = propsRef.current;
      const elapsed = ((now - start) / 1000) * (reduced ? 0.2 : 1.0);

      // Decay trail energy smoothly based on `trail` persistence
      const decayRate = Math.max(1.2, (1.0 - Math.min(0.9, p.trail)) * 4.5);
      for (let i = trailPoints.length - 1; i >= 0; i--) {
        trailPoints[i].energy -= dt * decayRate;
        if (trailPoints[i].energy <= 0.01) {
          trailPoints.splice(i, 1);
        }
      }
      if (pointer.active && trailPoints.length === 0) {
        trailPoints.push({ x: pointer.x, y: pointer.y, energy: 0.85 });
      }

      const trailBuffer = new Float32Array(MAX_TRAIL * 3);
      for (let i = 0; i < trailPoints.length; i++) {
        trailBuffer[i * 3] = trailPoints[i].x;
        trailBuffer[i * 3 + 1] = trailPoints[i].y;
        trailBuffer[i * 3 + 2] = trailPoints[i].energy;
      }

      const waveRgb = hexToRgb(p.waveColor);
      const baseRgb = hexToRgb(p.baseColor);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform3f(uniforms.uWaveColor, waveRgb[0], waveRgb[1], waveRgb[2]);
      gl.uniform3f(uniforms.uBaseColor, baseRgb[0], baseRgb[1], baseRgb[2]);
      gl.uniform1f(uniforms.uColorNum, p.colorNum);
      gl.uniform1f(uniforms.uScale, p.scale);
      gl.uniform1f(uniforms.uWaveFrequency, p.waveFrequency);
      gl.uniform1f(uniforms.uWaveAmplitude, p.waveAmplitude);
      gl.uniform1f(uniforms.uContrast, p.contrast);
      gl.uniform1f(uniforms.uBrightness, p.brightness);
      gl.uniform1f(uniforms.uMouseRadius, p.mouseRadius);
      gl.uniform1f(uniforms.uMouseStrength, p.mouseStrength);
      gl.uniform1i(uniforms.uTrailCount, trailPoints.length);
      gl.uniform3fv(uniforms.uTrail, trailBuffer);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(render);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !raf) {
        lastNow = performance.now();
        raf = requestAnimationFrame(render);
      }
    });
    io.observe(container);
    const onVis = () => {
      if (!document.hidden && visible && !raf) {
        lastNow = performance.now();
        raf = requestAnimationFrame(render);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVis);

    resize();
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVis);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`.trim()} style={style}>
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
    </div>
  );
}
