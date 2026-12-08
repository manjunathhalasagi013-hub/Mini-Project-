import React, { createContext, useContext, useMemo, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

const BentoGridContext = createContext({
  mouse: { x: -9999, y: -9999, active: false },
  spotlightRadius: 600,
  enableStars: true,
  radius: 31,
});

/**
 * MagicBentoGrid (React Bits Interactive Bento Container):
 * - Night: radius=31, gap=24 (gap-6), spotlightRadius=600, enableStars=true
 * - Day: crisp frosted glass cards, subtle spotlight & border glow
 */
export function MagicBentoGrid({
  children,
  className = '',
  gap,
  spotlightRadius,
  enableStars,
  radius,
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridRef = useRef(null);
  const [mouse, setMouse] = useState({ x: -9999, y: -9999, active: false });

  const resolvedSpotlight = spotlightRadius ?? (isDark ? 600 : 380);
  const resolvedStars = enableStars ?? isDark;
  const resolvedRadius = radius ?? (isDark ? 31 : 24);
  const resolvedGap = gap ?? (isDark ? 'gap-6' : 'gap-4');

  const value = useMemo(
    () => ({
      mouse,
      spotlightRadius: resolvedSpotlight,
      enableStars: resolvedStars,
      radius: resolvedRadius,
    }),
    [mouse, resolvedSpotlight, resolvedStars, resolvedRadius]
  );

  return (
    <BentoGridContext.Provider value={value}>
      <div
        ref={gridRef}
        onMouseMove={(e) => setMouse({ x: e.clientX, y: e.clientY, active: true })}
        onMouseLeave={() => setMouse((m) => ({ ...m, active: false }))}
        className={`relative grid ${resolvedGap} ${className}`.trim()}
      >
        {children}
      </div>
    </BentoGridContext.Provider>
  );
}

/**
 * MagicBentoCard:
 * Interactive card with mouse-tracking radial border glow, interior spotlight,
 * optional twinkling Night stars (enableStars), subtle 3D hover lift, and click ripple.
 */
export function MagicBentoCard({
  children,
  className = '',
  onClick,
  glowColor,
  minHeight,
  radius: radiusProp,
  enableStars: starsProp,
  enableTilt = false,
  style = {},
  ...rest
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const ctx = useContext(BentoGridContext);
  const cardRef = useRef(null);
  const [localPos, setLocalPos] = useState({ x: 0, y: 0, inside: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [ripples, setRipples] = useState([]);

  const radius = radiusProp ?? ctx.radius ?? (isDark ? 31 : 24);
  const showStars = starsProp ?? ctx.enableStars ?? isDark;
  const spotlightRadius = ctx.spotlightRadius ?? (isDark ? 600 : 380);
  const accentRgb = glowColor || (isDark ? '255, 90, 31' : '0, 85, 199');
  const secondaryRgb = isDark ? '56, 189, 248' : '255, 90, 31';

  // Deterministic twinkling star positions when enableStars=true
  const stars = useMemo(
    () => [
      { top: '14%', left: '18%', size: 2, delay: '0s' },
      { top: '28%', left: '78%', size: 2.5, delay: '0.7s' },
      { top: '66%', left: '85%', size: 1.8, delay: '1.3s' },
      { top: '76%', left: '24%', size: 2.2, delay: '0.4s' },
      { top: '45%', left: '54%', size: 1.6, delay: '1.8s' },
      { top: '19%', left: '48%', size: 1.9, delay: '1.0s' },
    ],
    []
  );

  // Compute pointer coordinates relative to this card even when hovering neighboring cards (MagicBento global spotlight)
  let relX = localPos.x;
  let relY = localPos.y;
  let spotlightVisible = localPos.inside;

  if (ctx.mouse.active && cardRef.current) {
    const rect = cardRef.current.getBoundingClientRect();
    relX = ctx.mouse.x - rect.left;
    relY = ctx.mouse.y - rect.top;
    spotlightVisible = true;
  }

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLocalPos({ x, y, inside: true });
    if (enableTilt) {
      const rx = ((y - rect.height / 2) / (rect.height / 2)) * -3.5;
      const ry = ((x - rect.width / 2) / (rect.width / 2)) * 3.5;
      setTilt({ rx, ry });
    }
  };

  const handleMouseLeave = () => {
    setLocalPos((p) => ({ ...p, inside: false }));
    if (enableTilt) setTilt({ rx: 0, ry: 0 });
  };

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now();
    setRipples((prev) => [
      ...prev.slice(-2),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 650);
    onClick?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{
        borderRadius: `${radius}px`,
        minHeight: minHeight ? `${minHeight}px` : undefined,
        transform: enableTilt
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          : undefined,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease, border-color 300ms ease',
        ...style,
      }}
      className={`group relative overflow-hidden backdrop-blur-2xl border ${
        isDark
          ? 'bg-[#0b1324]/78 border-white/[0.11] shadow-[0_14px_40px_rgba(0,0,0,0.45)] hover:border-white/25'
          : 'bg-white/88 border-slate-200/90 shadow-[0_10px_32px_rgba(0,22,55,0.07)] hover:border-slate-300'
      } ${className}`.trim()}
      {...rest}
    >
      {/* Dynamic Radial Spotlight Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlightVisible ? (isDark ? 0.9 : 0.7) : 0,
          background: `radial-gradient(${spotlightRadius}px circle at ${relX}px ${relY}px, rgba(${accentRgb}, ${
            isDark ? '0.14' : '0.09'
          }), rgba(${secondaryRgb}, ${isDark ? '0.06' : '0.04'}) 40%, transparent 70%)`,
        }}
      />

      {/* Glowing Border Mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          borderRadius: `${radius}px`,
          padding: '1px',
          opacity: spotlightVisible ? 1 : 0,
          background: `radial-gradient(${Math.round(spotlightRadius * 0.65)}px circle at ${relX}px ${relY}px, rgba(${accentRgb}, ${
            isDark ? '0.75' : '0.55'
          }), rgba(${secondaryRgb}, 0.28) 45%, transparent 72%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      {/* Ambient Twinkling Stars (Night MagicBento enableStars=true) */}
      {showStars && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-60 group-hover:opacity-100 transition-opacity duration-500">
          {stars.map((star, idx) => (
            <span
              key={idx}
              className="magic-bento-star absolute rounded-full bg-white"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                boxShadow: '0 0 8px rgba(255,255,255,0.85)',
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Click Ripple Effect */}
      {ripples.map((rp) => (
        <span
          key={rp.id}
          aria-hidden="true"
          className="magic-bento-ripple pointer-events-none absolute rounded-full"
          style={{
            left: `${rp.x}px`,
            top: `${rp.y}px`,
            background: `radial-gradient(circle, rgba(${accentRgb}, 0.35) 0%, transparent 70%)`,
          }}
        />
      ))}

      {/* Card Inner Content */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

export default MagicBentoCard;
