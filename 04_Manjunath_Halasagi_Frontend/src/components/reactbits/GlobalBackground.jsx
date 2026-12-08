import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import Antigravity from '../Antigravity';
import LightRays from './LightRays';
import Dither from './Dither';
import IndianFinTechBackdrop from '../IndianFinTechBackdrop';

/**
 * GlobalBackground:
 * Native React Bits Background Studio layers rendered directly in WebGL2 (zero external iframes):
 * - Night Mode:
 *   - LightRays (bg=light-rays)
 *   - Antigravity (count=2350, particleSize=0.3, magnetRadius=4, ringRadius=1.5,
 *     fieldStrength=37.5, waveAmplitude=0, waveCount=8, pulseSpeed=9.1,
 *     depthFactor=2.05, ambient=0.5, lerpSpeed=0.18, colorSpeed=0.44, autoAnimate=false, lightMode=true)
 * - Day Mode:
 *   - Dither (waveColor=#9d9d9d, colorNum=3, scale=0.55, waveFrequency=2.2, waveAmplitude=0.34,
 *     contrast=0.65, brightness=-0.16, mouseEffect=reveal, mouseRadius=0.2, mouseStrength=1.75, trail=0.2)
 *     composited bright & crisp for Day Mode legibility.
 */
export default function GlobalBackground() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none transition-colors duration-500"
    >
      {/* Base Ambient Canvas */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_at_top,_#111c36_0%,_#090e1a_52%,_#05070e_100%)]'
            : 'bg-[radial-gradient(ellipse_at_top,_#ffffff_0%,_#f7f9ff_50%,_#fffaf5_100%)]'
        }`}
      />

      {isDark ? (
        <>
          {/* Night Mode Layer 1: Native WebGL2 Volumetric LightRays */}
          <div className="absolute inset-0">
            <LightRays
              raysColor="#93c5fd"
              raysSpeed={1.0}
              lightSpread={0.85}
              rayLength={1.25}
              tilt={0}
              raySharpness={0.55}
              glow={0.55}
              haze={0.45}
              fadeDistance={1.0}
              saturation={1.0}
              mouseInfluence={0.25}
              noiseAmount={0.05}
              opacity={0.62}
            />
          </div>

          {/* Night Mode Layer 2: Native WebGL2 Antigravity Interactive Particle Field */}
          <div className="absolute inset-0 opacity-90">
            <Antigravity
              count={2350}
              particleSize={0.3}
              magnetRadius={4}
              ringRadius={1.5}
              fieldStrength={37.5}
              waveAmplitude={0}
              waveCount={8}
              pulseSpeed={9.1}
              depthFactor={2.05}
              ambient={0.5}
              lerpSpeed={0.18}
              colorSpeed={0.44}
              autoAnimate={false}
              lightMode={true}
              colorMode="conic"
              particleShape="capsule"
              colors={['#ff5a1f', '#38bdf8', '#818cf8']}
              opacity={0.9}
            />
          </div>
        </>
      ) : (
        /* Day Mode: Native WebGL2 Dither (light, bright & interactive mouse reveal trail) */
        <div className="absolute inset-0 opacity-85">
          <Dither
            waveColor="#9d9d9d"
            baseColor="#fbfcff"
            colorNum={3}
            scale={0.55}
            waveFrequency={2.2}
            waveAmplitude={0.34}
            contrast={0.65}
            brightness={-0.16}
            mouseRadius={0.2}
            mouseStrength={1.75}
            trail={0.2}
          />
        </div>
      )}

      {/* Subtle Indian FinTech Vector Identity Watermark */}
      <IndianFinTechBackdrop className="opacity-20 dark:opacity-15" />
    </div>
  );
}
