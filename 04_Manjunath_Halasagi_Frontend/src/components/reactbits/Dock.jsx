import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Dock (React Bits Bouncy Proximity Dock):
 * Defaults match user specification:
 * badgeColor="#ee2e22", baseItemSize=38, feel="bouncy", gap=17, position="top",
 * distance=130, roundness=1
 */
export default function Dock({
  items = [],
  baseItemSize = 38,
  magnification = 56,
  distance = 130,
  gap = 17,
  badgeColor = '#ee2e22',
  position = 'top',
  roundness = 1,
  className = '',
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const dockRef = useRef(null);
  const itemRefs = useRef([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const [mouseX, setMouseX] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [scales, setScales] = useState(() => items.map(() => 1));
  const animStateRef = useRef(items.map(() => ({ scale: 1, vel: 0 })));
  const itemCount = items.length;

  useEffect(() => {
    if (animStateRef.current.length !== itemCount) {
      animStateRef.current = Array.from({ length: itemCount }, () => ({ scale: 1, vel: 0 }));
      setScales(Array.from({ length: itemCount }, () => 1));
    }
  }, [itemCount]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const stiffness = 260;
    const damping = 16; // Bouncy spring feel

    const tick = (now) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
      last = now;

      let active = false;
      const maxScale = magnification / baseItemSize;
      const currentItems = itemsRef.current;

      const nextScales = currentItems.map((_, idx) => {
        const el = itemRefs.current[idx];
        let target = 1;
        if (mouseX !== null && el) {
          const rect = el.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const d = Math.abs(mouseX - centerX);
          if (d < distance) {
            const norm = 1 - d / distance;
            target = 1 + (maxScale - 1) * Math.pow(norm, 1.4);
          }
        }

        const state = animStateRef.current[idx] || { scale: 1, vel: 0 };
        const force = (target - state.scale) * stiffness;
        state.vel = (state.vel + force * dt) * Math.exp(-damping * dt);
        state.scale += state.vel * dt;
        animStateRef.current[idx] = state;

        if (Math.abs(target - state.scale) > 0.003 || Math.abs(state.vel) > 0.003) {
          active = true;
        }
        return state.scale;
      });

      setScales(nextScales);
      if (active) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mouseX, itemCount, baseItemSize, magnification, distance]);

  const radiusStyle = roundness >= 1 ? '9999px' : `${Math.round(roundness * 18)}px`;

  return (
    <div
      ref={dockRef}
      onMouseMove={(e) => setMouseX(e.clientX)}
      onMouseLeave={() => {
        setMouseX(null);
        setHoveredIdx(null);
      }}
      style={{ gap: `${gap}px` }}
      className={`inline-flex items-center px-3 py-1.5 backdrop-blur-xl border transition-colors ${
        isDark
          ? 'bg-slate-900/75 border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-white/90 border-slate-200/90 shadow-[0_8px_28px_rgba(15,23,42,0.09)]'
      } ${className}`}
    >
      {items.map((item, idx) => {
        const scale = scales[idx] ?? 1;
        const sizePx = Math.round(baseItemSize * scale);
        const isTop = position === 'top';

        return (
          <div
            key={item.id || item.label || idx}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="relative flex items-center justify-center"
            style={{
              width: `${baseItemSize}px`,
              height: `${baseItemSize}px`,
            }}
          >
            <button
              type="button"
              onClick={item.onClick}
              aria-label={item.label}
              style={{
                width: `${sizePx}px`,
                height: `${sizePx}px`,
                borderRadius: radiusStyle,
                transform: isTop
                  ? `translateY(${(scale - 1) * 8}px)`
                  : `translateY(${-(scale - 1) * 8}px)`,
              }}
              className={`relative flex items-center justify-center border transition-colors duration-200 cursor-pointer shrink-0 ${
                item.active
                  ? 'bg-[#ff5a1f] text-white border-[#ff5a1f] shadow-[0_0_18px_rgba(255,90,31,0.5)]'
                  : isDark
                  ? 'bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 border-white/15 hover:border-[#ff5a1f]/50'
                  : 'bg-slate-100/95 hover:bg-white text-slate-700 border-slate-200 hover:border-[#ff5a1f]/50 shadow-sm'
              }`}
            >
              {item.icon}

              {/* Status / Alert Badge */}
              {item.badge !== undefined && item.badge !== null && item.badge !== false && (
                <span
                  style={{ backgroundColor: badgeColor }}
                  className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-mono font-bold text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-slate-900"
                >
                  {item.badge === true ? '' : item.badge}
                </span>
              )}
            </button>

            {/* Floating Tooltip */}
            {hoveredIdx === idx && item.label && (
              <div
                className={`absolute left-1/2 -translate-x-1/2 z-[70] px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap pointer-events-none shadow-xl border animate-fadeIn ${
                  isTop ? 'top-full mt-2.5' : 'bottom-full mb-2.5'
                } ${
                  isDark
                    ? 'bg-slate-900/95 text-white border-white/15'
                    : 'bg-slate-900 text-white border-slate-800'
                }`}
              >
                {item.label}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
