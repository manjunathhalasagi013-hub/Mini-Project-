import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * FadeContent (React Bits inspired focus/blur reveal):
 * - Day preset: duration=1s, blur=7px, initialOpacity=0.1, delay=0.1s, stagger=0.26s,
 *   ease=power3.out, exit=true, threshold=0.2, once=false
 * - Night preset: duration=0.9s, blur=14px, initialOpacity=0.04, delay=0.1s, stagger=0.13s,
 *   soft easing, threshold=0.2, once=false
 */
export default function FadeContent({
  children,
  index = 0,
  total = 1,
  blur: blurProp,
  duration: durationProp,
  delay: delayProp,
  stagger: staggerProp,
  initialOpacity: initialOpacityProp,
  threshold = 0.08,
  once = false,
  exit: exitProp,
  className = '',
  style = {},
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  const duration = durationProp ?? (isDark ? 0.9 : 1.0);
  const blurAmount = blurProp ?? (isDark ? 14 : 7);
  const baseDelay = delayProp ?? 0.1;
  const stagger = staggerProp ?? (isDark ? 0.13 : 0.26);
  const initialOpacity = initialOpacityProp ?? (isDark ? 0.05 : 0.1);
  const allowExit = exitProp ?? true;

  // Compute stagger offset: center-out in day mode, sequential in night mode
  let staggerIndex = index;
  if (!isDark && total > 1) {
    const center = (total - 1) / 2;
    staggerIndex = Math.abs(index - center);
  }
  const computedDelay = Math.min(0.65, baseDelay + staggerIndex * stagger * 0.45);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    // Reveal immediately if already within initial viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      setVisible(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
          } else if (!once && allowExit) {
            setVisible(false);
          }
        });
      },
      { threshold: Math.min(threshold, 0.08), rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once, allowExit]);

  const easing = isDark
    ? 'cubic-bezier(0.22, 1, 0.36, 1)'
    : 'cubic-bezier(0.215, 0.61, 0.355, 1)';

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: visible ? 1 : initialOpacity,
        filter: visible ? 'blur(0px)' : `blur(${blurAmount}px)`,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 14px, 0) scale(0.992)',
        transitionProperty: 'opacity, filter, transform',
        transitionDuration: `${duration}s`,
        transitionTimingFunction: easing,
        transitionDelay: visible ? `${computedDelay}s` : '0s',
        willChange: 'opacity, filter, transform',
      }}
    >
      {children}
    </div>
  );
}
