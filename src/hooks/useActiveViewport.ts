import { RefObject, useEffect, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

export function useActiveViewport(
  ref: RefObject<HTMLElement | null>,
  initiallyMounted = false
) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isNearViewport = useInView(ref, { margin: '300px 0px 300px 0px' });
  const [hasMountedNear, setHasMountedNear] = useState(initiallyMounted);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    if (isNearViewport) {
      setHasMountedNear(true);
    }
  }, [isNearViewport]);

  useEffect(() => {
    const updateVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    return () =>
      document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  return {
    shouldReduceMotion,
    isNearViewport,
    hasMountedNear,
    isTabVisible,
    shouldAnimateLoop: isNearViewport && isTabVisible && !shouldReduceMotion,
  };
}
