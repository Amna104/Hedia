import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const NEXT_GEN_CHARS = Array.from('Next Gen');

const FEATURED_OUTLETS = [
  'MINT',
  'The Untold Founder Stories',
  'LinkedIn Next Gen Creator',
  'LinkedIn News',
  'LinkedIn HQ',
];

interface TrustMetricCardProps {
  indexLabel: string;
  title: React.ReactNode;
  ariaLabel: string;
  label: string;
  accentGraphic: React.ReactNode;
  delay: number;
  active: boolean;
  canHoverPointer: boolean;
  reducedMotion: boolean;
}

const TrustMetricCard: React.FC<TrustMetricCardProps> = ({
  indexLabel,
  title,
  ariaLabel,
  label,
  accentGraphic,
  delay,
  active,
  canHoverPointer,
  reducedMotion,
}) => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const rawSpotX = useMotionValue(0);
  const rawSpotY = useMotionValue(0);
  const spotX = useSpring(rawSpotX, { stiffness: 240, damping: 28 });
  const spotY = useSpring(rawSpotY, { stiffness: 240, damping: 28 });
  const spotTranslateX = useTransform(spotX, (v) => v - 170);
  const spotTranslateY = useTransform(spotY, (v) => v - 170);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || reducedMotion || !surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    rawSpotX.set(e.clientX - rect.left);
    rawSpotY.set(e.clientY - rect.top);
    if (!isHovered) setIsHovered(true);
  };

  return (
    <motion.div
      ref={surfaceRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setIsHovered(false)}
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{
        duration: reducedMotion ? 0 : 0.65,
        delay: reducedMotion ? 0 : delay,
        ease: EASE_OUT,
      }}
      whileHover={
        canHoverPointer && !reducedMotion ? { y: -4 } : undefined
      }
      className={`group relative rounded-[20px] sm:rounded-[22px] bg-[#F4E8D8]/[0.06] backdrop-blur-md p-5 sm:p-6 overflow-hidden border transition-[border-color,box-shadow] duration-300 ${
        isHovered
          ? 'border-[#F4E8D8]/60 shadow-[0_22px_50px_rgba(69,25,49,0.45)]'
          : 'border-[#F4E8D8]/20 shadow-[0_12px_32px_rgba(69,25,49,0.24)]'
      }`}
    >
      {/* Subtle Top Highlight Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-5 right-5 h-[1px] bg-gradient-to-r from-transparent via-[#F4E8D8]/45 to-transparent"
      />

      {/* Cursor Spotlight */}
      {canHoverPointer && !reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[340px] h-[340px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.12)_0%,transparent_66%)]"
          style={{ x: spotTranslateX, y: spotTranslateY }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      )}

      {/* Top Metadata Row */}
      <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
        <span className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#F4E8D8]/75">
          {indexLabel}
        </span>
        <div className="shrink-0">{accentGraphic}</div>
      </div>

      {/* Primary Metric Figure */}
      <div className="relative z-10">
        <p
          aria-label={ariaLabel}
          className="font-heading font-extrabold text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.02] tracking-[-0.03em] text-[#F4E8D8] tabular-nums"
        >
          {title}
        </p>

        <p className="font-heading font-bold text-[17px] sm:text-[18px] leading-[1.3] text-[#F4E8D8] mt-2.5 text-pretty">
          {label}
        </p>
      </div>
    </motion.div>
  );
};

interface HeroTrustBandProps {
  canHoverPointer: boolean;
  shouldReduceMotion: boolean;
  shouldAnimateLoop: boolean;
  forceVisible: boolean;
}

export const HeroTrustBand: React.FC<HeroTrustBandProps> = ({
  canHoverPointer,
  shouldReduceMotion,
  shouldAnimateLoop,
  forceVisible,
}) => {
  const stripRef = useRef<HTMLDivElement>(null);
  const isStripInView = useInView(stripRef, { once: true, amount: 0.25 });
  const active = shouldReduceMotion || isStripInView || forceVisible;

  const [communityCount, setCommunityCount] = useState(14);
  const [impressionsCount, setImpressionsCount] = useState(1);

  useEffect(() => {
    if (shouldReduceMotion) {
      setCommunityCount(14);
      setImpressionsCount(1);
      return;
    }
    if (!isStripInView) return;

    setCommunityCount(0);
    setImpressionsCount(0);

    const communityCtrl = animate(0, 14, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (latest) => setCommunityCount(Math.round(latest)),
    });
    const impressionsCtrl = animate(0, 1, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate: (latest) => setImpressionsCount(Math.round(latest)),
    });

    return () => {
      communityCtrl.stop();
      impressionsCtrl.stop();
    };
  }, [isStripInView, shouldReduceMotion]);

  return (
    <motion.div
      ref={stripRef}
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      className="mt-[32px] sm:mt-[40px] pt-[24px] sm:pt-[28px] border-t border-[#F4E8D8]/20"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 sm:mb-5">
        <p className="type-label flex items-center gap-2">
          <span aria-hidden="true" className="text-[#F4E8D8]">
            ✦
          </span>
          <span>PROVEN AUTHORITY · BY THE NUMBERS</span>
        </p>
        <p className="font-sans text-[13px] font-medium uppercase tracking-[0.1em] text-[#F4E8D8]/80">
          Built organically on LinkedIn
        </p>
      </div>

      {/* 3 Sculpted Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <TrustMetricCard
          indexLabel="01 · AUDIENCE"
          ariaLabel="14K+"
          title={
            <>
              <span className="sr-only">14K+</span>
              <span aria-hidden="true">
                {shouldReduceMotion ? 14 : communityCount}K+
              </span>
            </>
          }
          label="LinkedIn community"
          accentGraphic={
            <svg
              aria-hidden="true"
              width="38"
              height="16"
              viewBox="0 0 38 16"
              fill="none"
            >
              <circle cx="8" cy="8" r="5" stroke="#F4E8D8" strokeWidth="1.4" strokeOpacity="0.45" />
              <circle cx="19" cy="8" r="5" stroke="#F4E8D8" strokeWidth="1.4" strokeOpacity="0.7" />
              <circle cx="30" cy="8" r="5" fill="#F4E8D8" fillOpacity="0.2" stroke="#F4E8D8" strokeWidth="1.4" />
            </svg>
          }
          delay={0.04}
          active={active}
          canHoverPointer={canHoverPointer}
          reducedMotion={shouldReduceMotion}
        />

        <TrustMetricCard
          indexLabel="02 · REACH"
          ariaLabel="1M+"
          title={
            <>
              <span className="sr-only">1M+</span>
              <span aria-hidden="true">
                {shouldReduceMotion ? 1 : impressionsCount}M+
              </span>
            </>
          }
          label="Organic impressions"
          accentGraphic={
            <svg
              aria-hidden="true"
              width="44"
              height="18"
              viewBox="0 0 44 18"
              fill="none"
            >
              <motion.path
                d="M2 15 C 12 14, 18 9, 26 10 C 33 11, 37 4, 42 2"
                stroke="#F4E8D8"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                animate={active ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 1.1,
                  delay: shouldReduceMotion ? 0 : 0.25,
                  ease: EASE_OUT,
                }}
              />
              <circle cx="42" cy="2" r="2.2" fill="#F4E8D8" />
            </svg>
          }
          delay={0.12}
          active={active}
          canHoverPointer={canHoverPointer}
          reducedMotion={shouldReduceMotion}
        />

        <TrustMetricCard
          indexLabel="03 · RECOGNITION"
          ariaLabel="Next Gen"
          title={
            <>
              <span className="sr-only">Next Gen</span>
              <span aria-hidden="true" className="inline-flex">
                {NEXT_GEN_CHARS.map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    className="inline-block"
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, y: 10 }
                    }
                    animate={
                      active ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.45,
                      delay: shouldReduceMotion ? 0 : 0.14 + idx * 0.04,
                      ease: EASE_OUT,
                    }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
              </span>
            </>
          }
          label="LinkedIn Creator"
          accentGraphic={
            <span
              aria-hidden="true"
              className="text-[#F4E8D8] text-[16px] leading-none"
            >
              ✦
            </span>
          }
          delay={0.2}
          active={active}
          canHoverPointer={canHoverPointer}
          reducedMotion={shouldReduceMotion}
        />
      </div>

      {/* Sleek Press & Featured Marquee Bar */}
      <div className="mt-4 sm:mt-5 rounded-[18px] bg-[#F4E8D8]/[0.05] border border-[#F4E8D8]/20 px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col md:flex-row items-center gap-3 md:gap-6">
        <p className="type-label shrink-0 md:border-r md:border-[#F4E8D8]/25 md:pr-6 whitespace-nowrap">
          AS HEARD ON
        </p>

        {shouldReduceMotion ? (
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2">
            {FEATURED_OUTLETS.map((item, idx) => (
              <React.Fragment key={item}>
                <span className="font-heading font-bold text-[16px] sm:text-[17px] tracking-[-0.01em] text-[#F4E8D8]">
                  {item}
                </span>
                {idx < FEATURED_OUTLETS.length - 1 && (
                  <span aria-hidden="true" className="text-[#F4E8D8]/70 text-[14px]">
                    ✦
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="w-full min-w-0 overflow-hidden proof-marquee-mask">
            <div
              className="proof-marquee-track items-center"
              style={{
                animationPlayState: shouldAnimateLoop ? 'running' : 'paused',
              }}
            >
              <div className="flex items-center shrink-0">
                {FEATURED_OUTLETS.map((item) => (
                  <React.Fragment key={`primary-${item}`}>
                    <span className="font-heading font-bold text-[16px] sm:text-[18px] tracking-[-0.015em] text-[#F4E8D8] whitespace-nowrap">
                      {item}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mx-[22px] sm:mx-[32px] text-[#F4E8D8]/70 text-[14px]"
                    >
                      ✦
                    </span>
                  </React.Fragment>
                ))}
              </div>
              <div aria-hidden="true" className="flex items-center shrink-0">
                {FEATURED_OUTLETS.map((item) => (
                  <React.Fragment key={`dup-${item}`}>
                    <span className="font-heading font-bold text-[16px] sm:text-[18px] tracking-[-0.015em] text-[#F4E8D8] whitespace-nowrap">
                      {item}
                    </span>
                    <span className="mx-[22px] sm:mx-[32px] text-[#F4E8D8]/70 text-[14px]">
                      ✦
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
