import React, { useEffect, useRef } from 'react';

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uRaysColor;
uniform float uRaysSpeed;
uniform float uLightSpread;
uniform float uRayLength;
uniform float uTilt;
uniform float uRaySharpness;
uniform float uGlow;
uniform float uHaze;
uniform float uFadeDistance;
uniform float uSaturation;
uniform float uMouseInfluence;
uniform float uNoiseAmount;
uniform float uOpacity;
uniform vec2 uMouse;

in vec2 vUv;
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

float rayStrength(vec2 raySource, vec2 rayRefDir, vec2 coord, float seedA, float seedB, float speed) {
  vec2 sourceToCoord = coord - raySource;
  float dist = length(sourceToCoord);
  vec2 dirNorm = dist > 1e-4 ? sourceToCoord / dist : vec2(0.0, -1.0);

  float cosAngle = dot(dirNorm, rayRefDir);
  float spreadFactor = pow(max(cosAngle, 0.0), 1.0 / max(uLightSpread, 0.08));

  float maxLen = uResolution.y * max(uRayLength, 0.25);
  float lengthFalloff = clamp((maxLen - dist) / maxLen, 0.0, 1.0);
  float fadeFalloff = pow(lengthFalloff, max(0.3, uFadeDistance));

  float angle = atan(dirNorm.y, dirNorm.x);
  float sharpness = mix(1.0, 5.5, clamp(uRaySharpness, 0.0, 1.0));
  float pulse1 = 0.5 + 0.5 * sin(angle * seedA + uTime * speed);
  float pulse2 = 0.5 + 0.5 * cos(angle * seedB - uTime * speed * 0.72);
  float rays = pow(pulse1 * 0.58 + pulse2 * 0.42, sharpness);

  return clamp(rays * spreadFactor * fadeFalloff, 0.0, 1.0);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);

  // Origin slightly above top-center, influenced by tilt and pointer
  float tiltRad = radians(uTilt);
  vec2 origin = vec2(uResolution.x * (0.5 + (uMouse.x - 0.5) * uMouseInfluence * 0.35), -uResolution.y * 0.14);
  vec2 refDir = normalize(vec2(sin(tiltRad) + (uMouse.x - 0.5) * uMouseInfluence * 0.45, cos(tiltRad)));

  float t = uTime * uRaysSpeed;
  float r1 = rayStrength(origin, refDir, coord, 18.0, 11.0, 0.75 * uRaysSpeed);
  float r2 = rayStrength(origin, refDir, coord, 27.0, 16.0, 0.55 * uRaysSpeed);
  float combined = r1 * 0.62 + r2 * 0.48;

  // Source glow + atmospheric haze
  float distFromOrigin = length(coord - origin) / max(uResolution.y, 1.0);
  float sourceGlow = exp(-distFromOrigin * 2.2) * uGlow * 0.75;
  float hazeLayer = exp(-distFromOrigin * 0.95) * uHaze * 0.35;

  // Subtle film noise
  float n = (noise(vUv * 42.0 + vec2(t * 0.15, -t * 0.1)) - 0.5) * uNoiseAmount;

  float intensity = clamp(combined + sourceGlow + hazeLayer + n * combined, 0.0, 1.2);
  float luma = dot(uRaysColor, vec3(0.299, 0.587, 0.114));
  vec3 saturated = mix(vec3(luma), uRaysColor, clamp(uSaturation, 0.0, 1.5));

  float alpha = clamp(intensity * uOpacity, 0.0, 1.0);
  fragColor = vec4(saturated * alpha, alpha);
}`;

function parseHexColor(hex) {
  const clean = String(hex || '#ffffff').replace('#', '').trim();
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [1, 1, 1];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export default function LightRays({
  raysColor = '#ffffff',
  raysSpeed = 1.0,
  lightSpread = 0.8,
  rayLength = 1.2,
  tilt = 0,
  raySharpness = 0.5,
  glow = 0.5,
  haze = 0.4,
  fadeDistance = 1.0,
  saturation = 1.0,
  mouseInfluence = 0.2,
  noiseAmount = 0.05,
  opacity = 0.8,
  className = '',
  style,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const propsRef = useRef({
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    tilt,
    raySharpness,
    glow,
    haze,
    fadeDistance,
    saturation,
    mouseInfluence,
    noiseAmount,
    opacity,
  });
  propsRef.current = {
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    tilt,
    raySharpness,
    glow,
    haze,
    fadeDistance,
    saturation,
    mouseInfluence,
    noiseAmount,
    opacity,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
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
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uRaysColor: gl.getUniformLocation(program, 'uRaysColor'),
      uRaysSpeed: gl.getUniformLocation(program, 'uRaysSpeed'),
      uLightSpread: gl.getUniformLocation(program, 'uLightSpread'),
      uRayLength: gl.getUniformLocation(program, 'uRayLength'),
      uTilt: gl.getUniformLocation(program, 'uTilt'),
      uRaySharpness: gl.getUniformLocation(program, 'uRaySharpness'),
      uGlow: gl.getUniformLocation(program, 'uGlow'),
      uHaze: gl.getUniformLocation(program, 'uHaze'),
      uFadeDistance: gl.getUniformLocation(program, 'uFadeDistance'),
      uSaturation: gl.getUniformLocation(program, 'uSaturation'),
      uMouseInfluence: gl.getUniformLocation(program, 'uMouseInfluence'),
      uNoiseAmount: gl.getUniformLocation(program, 'uNoiseAmount'),
      uOpacity: gl.getUniformLocation(program, 'uOpacity'),
      uMouse: gl.getUniformLocation(program, 'uMouse'),
    };

    const mouse = { x: 0.5, y: 0.25, tx: 0.5, ty: 0.25 };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let start = performance.now();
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
      mouse.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      mouse.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    };

    const render = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const p = propsRef.current;
      const elapsed = ((now - start) / 1000) * (reduced ? 0.2 : 1.0);

      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;

      const [r, g, b] = parseHexColor(p.raysColor);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform3f(uniforms.uRaysColor, r, g, b);
      gl.uniform1f(uniforms.uRaysSpeed, p.raysSpeed);
      gl.uniform1f(uniforms.uLightSpread, p.lightSpread);
      gl.uniform1f(uniforms.uRayLength, p.rayLength);
      gl.uniform1f(uniforms.uTilt, p.tilt);
      gl.uniform1f(uniforms.uRaySharpness, p.raySharpness);
      gl.uniform1f(uniforms.uGlow, p.glow);
      gl.uniform1f(uniforms.uHaze, p.haze);
      gl.uniform1f(uniforms.uFadeDistance, p.fadeDistance);
      gl.uniform1f(uniforms.uSaturation, p.saturation);
      gl.uniform1f(uniforms.uMouseInfluence, p.mouseInfluence);
      gl.uniform1f(uniforms.uNoiseAmount, p.noiseAmount);
      gl.uniform1f(uniforms.uOpacity, p.opacity);
      gl.uniform2f(uniforms.uMouse, mouse.x, mouse.y);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(render);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(render);
    });
    io.observe(container);
    const onVis = () => {
      if (!document.hidden && visible && !raf) raf = requestAnimationFrame(render);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    resize();
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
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
