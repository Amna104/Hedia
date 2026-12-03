import React, { useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface SplitRevealProps {
  as?: 'h1' | 'h2' | 'h3';
  label: string;
  lines: React.ReactNode[];
  className?: string;
  style?: React.CSSProperties;
  ready?: boolean;
  immediate?: boolean;
  onRevealComplete?: () => void;
}

export const SplitReveal: React.FC<SplitRevealProps> = ({
  as: Tag = 'h2',
  label,
  lines,
  className = '',
  style,
  ready = true,
  immediate = false,
  onRevealComplete,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(headingRef, { once: true, amount: 0.2 });
  const hasCalledCompleteRef = useRef(false);
  const onCompleteRef = useRef(onRevealComplete);
  onCompleteRef.current = onRevealComplete;

  const isActive = immediate
    ? ready
    : shouldReduceMotion || isInView;

  useEffect(() => {
    if (!isActive || hasCalledCompleteRef.current) return;

    if (shouldReduceMotion) {
      hasCalledCompleteRef.current = true;
      onCompleteRef.current?.();
      return;
    }

    const totalDelayMs = immediate ? 350 : Math.min(450 + lines.length * 80, 750);
    const timer = window.setTimeout(() => {
      if (!hasCalledCompleteRef.current) {
        hasCalledCompleteRef.current = true;
        onCompleteRef.current?.();
      }
    }, totalDelayMs);

    return () => window.clearTimeout(timer);
  }, [isActive, immediate, lines.length, shouldReduceMotion]);

  return (
    <Tag
      ref={headingRef}
      aria-label={label}
      style={style}
      className={`[text-wrap:balance] ${className}`}
    >
      {lines.map((line, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={`block overflow-hidden pt-[0.04em] -mt-[0.04em] pb-[0.14em] -mb-[0.14em] ${
            idx > 0 ? 'mt-[0.06em]' : ''
          }`}
        >
          <motion.span
            data-split-line=""
            className={`block will-change-transform ${
              immediate ? '' : 'split-reveal-safety'
            }`}
            initial={
              shouldReduceMotion || immediate
                ? false
                : { y: '105%', opacity: 0 }
            }
            animate={
              isActive
                ? { y: '0%', opacity: 1 }
                : shouldReduceMotion || immediate
                  ? { y: '0%', opacity: 1 }
                  : { y: '105%', opacity: 0 }
            }
            transition={{
              duration: shouldReduceMotion || immediate ? 0 : 0.72,
              delay: shouldReduceMotion || immediate ? 0 : idx * 0.08,
              ease: EASE_OUT,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};
