import React, { useEffect, useId, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * GooeyNav (React Bits Ember Accent Navigation):
 * - Night: size=lg, preset=accent, palette=ember, color=#ff5a1f
 * - Day: size=lg, preset=accent, palette=ember, color=#ff5a1f, gooeyness=0.7,
 *   icons=true, wobble=0.6, animationTime=800, spread=42
 */
export default function GooeyNav({
  items = [],
  activeId,
  onSelect,
  accentColor = '#ff5a1f',
  className = '',
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const filterId = useId().replace(/:/g, '');
  const containerRef = useRef(null);
  const buttonRefs = useRef({});
  const burstTimerRef = useRef(null);
  const [pill, setPill] = useState({ left: 0, top: 4, width: 0, height: 0, ready: false });
  const [particles, setParticles] = useState([]);
  const [wobbling, setWobbling] = useState(false);

  const animationTime = isDark ? 550 : 800;
  const spread = isDark ? 24 : 42;
  const gooBlur = isDark ? 5 : 7; // gooeyness=0.7 in Day mode

  useEffect(() => {
    const updatePill = () => {
      const container = containerRef.current;
      const activeBtn = buttonRefs.current[activeId];
      if (!container || !activeBtn) return;
      const cRect = container.getBoundingClientRect();
      const bRect = activeBtn.getBoundingClientRect();
      setPill({
        left: bRect.left - cRect.left,
        top: bRect.top - cRect.top,
        width: bRect.width,
        height: bRect.height,
        ready: true,
      });
    };

    updatePill();
    const ro = new ResizeObserver(updatePill);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [activeId, items.length, isDark]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, []);

  const spawnEmberBurst = (itemId) => {
    const btn = buttonRefs.current[itemId];
    const container = containerRef.current;
    if (!btn || !container) return;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const cx = bRect.left - cRect.left + bRect.width / 2;
    const cy = bRect.top - cRect.top + bRect.height / 2;

    const count = isDark ? 8 : 12;
    const burst = Array.from({ length: count }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.4;
      const dist = spread * (0.55 + Math.random() * 0.55);
      return {
        id: `${Date.now()}-${idx}`,
        x: cx,
        y: cy,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist * 0.55,
        size: isDark ? 7 + Math.random() * 5 : 9 + Math.random() * 6,
      };
    });

    setParticles(burst);
    setWobbling(true);
    if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    burstTimerRef.current = setTimeout(() => {
      setParticles([]);
      setWobbling(false);
    }, animationTime);
  };

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      {/* SVG Goo Filter with expanded region so spread=42 particles do not clip */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={`goo-${filterId}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={gooBlur} result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Container */}
      <div
        ref={containerRef}
        className={`relative flex items-center gap-1 p-1.5 rounded-full border backdrop-blur-xl transition-colors ${
          isDark
            ? 'bg-slate-900/75 border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.4)]'
            : 'bg-white/90 border-slate-200/90 shadow-[0_6px_24px_rgba(15,23,42,0.08)]'
        }`}
      >
        {/* Gooey Morphing Ember Layer */}
        <div
          className="absolute inset-0 pointer-events-none overflow-visible"
          style={{ filter: `url(#goo-${filterId})` }}
        >
          {pill.ready && (
            <div
              className="absolute rounded-full"
              style={{
                left: `${pill.left}px`,
                top: `${pill.top}px`,
                width: `${pill.width}px`,
                height: `${pill.height}px`,
                background: `linear-gradient(135deg, ${accentColor}, #ff7e47)`,
                boxShadow: `0 0 22px ${accentColor}66`,
                transform: wobbling && !isDark ? 'scale(1.06, 0.94)' : 'scale(1, 1)',
                transition: `left ${animationTime}ms cubic-bezier(0.34, ${
                  isDark ? 1.2 : 1.56
                }, 0.64, 1), width ${animationTime}ms cubic-bezier(0.34, 1.35, 0.64, 1), transform 260ms cubic-bezier(0.34, 1.6, 0.64, 1)`,
              }}
            />
          )}

          {particles.map((pt) => (
            <span
              key={pt.id}
              className="gooey-ember-particle absolute rounded-full"
              style={{
                left: `${pt.x - pt.size / 2}px`,
                top: `${pt.y - pt.size / 2}px`,
                width: `${pt.size}px`,
                height: `${pt.size}px`,
                backgroundColor: accentColor,
                '--dx': `${pt.dx}px`,
                '--dy': `${pt.dy}px`,
                animationDuration: `${animationTime}ms`,
              }}
            />
          ))}
        </div>

        {/* Interactive Nav Buttons (size=lg) */}
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                buttonRefs.current[item.id] = el;
              }}
              type="button"
              onClick={() => {
                spawnEmberBurst(item.id);
                onSelect?.(item.id, item);
              }}
              className={`relative z-10 flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold tracking-tight transition-colors duration-300 whitespace-nowrap select-none ${
                isActive
                  ? 'text-white'
                  : isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              {item.icon && (
                <span
                  className={`material-symbols-outlined text-[17px] transition-transform duration-300 ${
                    !isDark ? 'inline-flex' : 'hidden xl:inline-flex'
                  } ${isActive ? 'scale-110' : ''}`}
                >
                  {item.icon}
                </span>
              )}
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold leading-none ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-[#ff5a1f]/15 text-[#ff5a1f]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
