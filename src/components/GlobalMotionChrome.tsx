import React, { useEffect, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

export const GlobalMotionChrome: React.FC = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => setIsTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <>
      {/* Single Global Film-Grain Overlay (5% opacity, steps every 0.15s) */}
      <div
        aria-hidden="true"
        className={`hero-grain-overlay pointer-events-none fixed inset-0 z-[45] opacity-[0.05] ${
          !shouldReduceMotion && isTabVisible ? 'global-grain-animated' : ''
        }`}
      />

      {/* Top 3px Cream Scroll-Progress Bar */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 h-[3px] bg-[#F4E8D8] shadow-[0_1px_0_rgba(69,25,49,0.28)] origin-left z-[60] will-change-transform"
        style={{
          scaleX: shouldReduceMotion ? scrollYProgress : smoothProgress,
        }}
      />
    </>
  );
};
