import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useActiveViewport } from '../hooks/useActiveViewport';

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

interface InlineHighlightProps {
  segments: React.ReactNode[];
  active: boolean;
  reduceMotion: boolean;
  baseDelay?: number;
}

const InlineHighlight: React.FC<InlineHighlightProps> = ({
  segments,
  active,
  reduceMotion,
  baseDelay = 0.3,
}) => {
  return (
    <motion.span
      className="inline box-decoration-clone rounded-[3px] px-[2px] -mx-[2px] pb-[1px]"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(196, 164, 124, 0.45), rgba(196, 164, 124, 0.45))',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'left 92%',
      }}
      initial={
        reduceMotion
          ? { backgroundSize: '100% 42%' }
          : { backgroundSize: '0% 42%' }
      }
      animate={
        active
          ? { backgroundSize: '100% 42%' }
          : { backgroundSize: '0% 42%' }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        delay: reduceMotion ? 0 : baseDelay,
        ease: REVEAL_EASE,
      }}
    >
      {segments.map((segment, index) => (
        <React.Fragment key={index}>
          {index > 0 && ' '}
          {segment}
        </React.Fragment>
      ))}
    </motion.span>
  );
};

interface ProblemItemDef {
  id: string;
  num: string;
  renderContent: (active: boolean, reduceMotion: boolean) => React.ReactNode;
}

const SOUND_FAMILIAR_ITEMS: ProblemItemDef[] = [
  {
    id: 'item-1',
    num: '01',
    renderContent: (active, reduceMotion) => (
      <>
        Most of your work still comes from referrals, so{' '}
        <InlineHighlight
          segments={['growth depends on', 'who happens to', 'mention you']}
          active={active}
          reduceMotion={reduceMotion}
        />
        .
      </>
    ),
  },
  {
    id: 'item-2',
    num: '02',
    renderContent: (active, reduceMotion) => (
      <>
        You&apos;ve watched men with half your expertise get the stage, the
        panel{' '}
        <InlineHighlight
          segments={[
            <>
              <strong className="inline font-bold">AND</strong> the press
            </>,
          ]}
          active={active}
          reduceMotion={reduceMotion}
        />
        .
      </>
    ),
  },
  {
    id: 'item-3',
    num: '03',
    renderContent: (active, reduceMotion) => (
      <>
        You&apos;re the brains of the business, yet your LinkedIn is{' '}
        <InlineHighlight
          segments={['mostly reposts', 'of company news']}
          active={active}
          reduceMotion={reduceMotion}
        />
        .
      </>
    ),
  },
  {
    id: 'item-4',
    num: '04',
    renderContent: (active, reduceMotion) => (
      <>
        You write a post, then delete it. &quot;Who am I to say this?&quot;
        &quot;
        <InlineHighlight
          segments={['Will it sound', 'like bragging?']}
          active={active}
          reduceMotion={reduceMotion}
        />
        &quot;
      </>
    ),
  },
  {
    id: 'item-5',
    num: '05',
    renderContent: (active, reduceMotion) => (
      <>
        The intro, the podcast invite, the client who should&apos;ve found you,{' '}
        <InlineHighlight
          segments={['went to', 'someone else']}
          active={active}
          reduceMotion={reduceMotion}
        />
        .
      </>
    ),
  },
];

interface DiagramNodeProps {
  item: ProblemItemDef;
  index: number;
  hoveredIndex: number | null;
  onHoverChange: (index: number | null) => void;
  canHoverPointer: boolean;
  reduceMotion: boolean;
  forceVisible: boolean;
}

const DiagramNodeCard: React.FC<DiagramNodeProps> = ({
  item,
  index,
  hoveredIndex,
  onHoverChange,
  canHoverPointer,
  reduceMotion,
  forceVisible,
}) => {
  const nodeRef = useRef<HTMLLIElement>(null);
  const isInView = useInView(nodeRef, { once: true, amount: 0.3 });
  const active = reduceMotion || isInView || forceVisible;

  // Desktop: even indices (01, 03, 05) sit on left column; odd indices (02, 04) sit on right column
  const isLeftOnDesktop = index % 2 === 0;
  const isHovered = canHoverPointer && !reduceMotion && hoveredIndex === index;
  const isDimmed =
    canHoverPointer &&
    !reduceMotion &&
    hoveredIndex !== null &&
    hoveredIndex !== index;

  return (
    <motion.li
      ref={nodeRef}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 24, x: isLeftOnDesktop ? -24 : 24 }
      }
      animate={
        active
          ? { opacity: 1, y: 0, x: 0 }
          : { opacity: 0, y: 24, x: isLeftOnDesktop ? -24 : 24 }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        delay: reduceMotion ? 0 : Math.min(index * 0.08, 0.25),
        ease: REVEAL_EASE,
      }}
      onMouseEnter={() => {
        if (canHoverPointer && !reduceMotion) onHoverChange(index);
      }}
      onMouseLeave={() => {
        if (canHoverPointer && !reduceMotion) onHoverChange(null);
      }}
      className={`problem-reveal-safety relative w-full lg:w-[calc(50%-36px)] ${
        isLeftOnDesktop ? 'lg:mr-auto' : 'lg:ml-auto lg:-mt-[28px]'
      }`}
    >
      {/* Mobile / Tablet Left Spine Connector Stub + Junction Dot */}
      <div
        aria-hidden="true"
        className="lg:hidden pointer-events-none absolute -left-[28px] top-[32px] flex items-center"
      >
        <motion.span
          className={`w-[12px] h-[12px] rounded-full border-2 border-[#F4E8D8] transition-transform duration-200 ${
            isHovered ? 'bg-[#451931] scale-125' : 'bg-[#451931]/65'
          }`}
          initial={reduceMotion ? { scale: 1 } : { scale: 0 }}
          animate={active ? { scale: 1 } : { scale: 0 }}
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 16,
            delay: reduceMotion ? 0 : 0.1,
          }}
        />
        <motion.span
          className="h-[2px] w-[16px] bg-[#451931]/55 origin-left"
          initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
          animate={active ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.45,
            delay: reduceMotion ? 0 : 0.18,
            ease: REVEAL_EASE,
          }}
        />
      </div>

      {/* Desktop Center-Spine Connector Branch + Junction Node */}
      <div
        aria-hidden="true"
        className={`hidden lg:flex pointer-events-none absolute top-[36px] items-center ${
          isLeftOnDesktop
            ? '-right-[42px] flex-row-reverse'
            : '-left-[42px] flex-row'
        }`}
      >
        {/* Central spine node dot */}
        <motion.span
          className={`w-[14px] h-[14px] rounded-full border-2 border-[#F4E8D8] shadow-[0_0_0_3px_rgba(69,25,49,0.18)] transition-transform duration-200 ${
            isHovered ? 'bg-[#451931] scale-125' : 'bg-[#451931]/70'
          }`}
          initial={reduceMotion ? { scale: 1 } : { scale: 0 }}
          animate={active ? { scale: isHovered ? 1.25 : 1 } : { scale: 0 }}
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 16,
            delay: reduceMotion ? 0 : 0.1,
          }}
        />

        {/* Horizontal dashed + solid branch arm */}
        <motion.span
          className={`h-[2px] w-[28px] transition-colors duration-200 ${
            isLeftOnDesktop ? 'origin-right' : 'origin-left'
          } ${isHovered ? 'bg-[#451931]' : 'bg-[#451931]/50'}`}
          initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
          animate={active ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.5,
            delay: reduceMotion ? 0 : 0.16,
            ease: REVEAL_EASE,
          }}
        />

        {/* Card edge terminal dot */}
        <span
          className={`w-[7px] h-[7px] rounded-full transition-colors duration-200 ${
            isHovered ? 'bg-[#451931]' : 'bg-[#451931]/55'
          }`}
        />
      </div>

      {/* Schematic Node Card */}
      <motion.div
        animate={{
          y: isHovered ? -4 : 0,
          x: isHovered ? (isLeftOnDesktop ? -4 : 4) : 0,
          opacity: isDimmed ? 0.55 : 1,
        }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={`relative rounded-[20px] bg-[#F4E8D8] border p-[22px] md:p-[26px] transition-colors duration-250 ${
          isHovered
            ? 'border-[#451931]/45 shadow-[0_20px_48px_rgba(69,25,49,0.14)]'
            : 'border-[#451931]/[0.16] shadow-[0_12px_32px_rgba(69,25,49,0.06)]'
        }`}
      >
        {/* Subtle corner architectural crosshairs */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3.5 font-sans text-[13px] font-bold leading-none text-[#451931]/40 select-none"
        >
          +
        </span>

        <div className="flex items-start gap-[14px]">
          {/* Node badge counter ("01".."05" visible on md+ desktop/tablet, hidden on small mobile) */}
          <span
            aria-hidden="true"
            className={`hidden md:inline-flex items-center justify-center shrink-0 px-2.5 py-1 rounded-full text-[13px] font-bold tracking-[0.12em] transition-colors duration-200 mt-[2px] ${
              isHovered
                ? 'bg-[#451931] text-[#F4E8D8]'
                : 'bg-[#451931]/10 text-[#451931] border border-[#451931]/20'
            }`}
          >
            {item.num}
          </span>

          {/* Mobile minimal dot */}
          <motion.span
            aria-hidden="true"
            className="md:hidden w-[10px] h-[10px] rounded-full bg-[#451931] shrink-0 mt-[9px] origin-center"
            initial={reduceMotion ? { scale: 1 } : { scale: 0 }}
            animate={active ? { scale: 1 } : { scale: 0 }}
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 16,
              delay: reduceMotion ? 0 : 0.12,
            }}
          />

          <div className="relative flex-1 min-w-0 pr-3">
            <p className="font-sans font-medium text-[17px] md:text-[18px] leading-[1.55] text-[#451931] text-pretty">
              {item.renderContent(active, reduceMotion)}
            </p>
            {canHoverPointer && !reduceMotion && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none block h-[1.5px] w-full bg-[#451931]/65 origin-left mt-2"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isHovered ? 1 : 0 }}
                transition={{ duration: 0.28, ease: REVEAL_EASE }}
              />
            )}
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
};

export const ProblemSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);
  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isCardHovered, setIsCardHovered] = useState(false);

  const headingRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  const isHeadingInView = useInView(headingRef, { once: true, amount: 0.4 });
  const isCardInView = useInView(cardRef, { once: true, amount: 0.3 });

  const headingActive = shouldReduceMotion || isHeadingInView || forceVisible;
  const cardActive = shouldReduceMotion || isCardInView || forceVisible;

  // Scroll-linked central diagram spine fill
  const { scrollYProgress } = useScroll({
    target: diagramRef,
    offset: ['start 82%', 'end 68%'],
  });
  const smoothSpine = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
  });

  // Desktop 3D tilt + spotlight motion values on Skill-Sight Gap Hub
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 24 });

  const rawSpotX = useMotionValue(0);
  const rawSpotY = useMotionValue(0);
  const spotX = useSpring(rawSpotX, { stiffness: 220, damping: 28 });
  const spotY = useSpring(rawSpotY, { stiffness: 220, damping: 28 });
  const spotTranslateX = useTransform(spotX, (v) => v - 280);
  const spotTranslateY = useTransform(spotY, (v) => v - 280);

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || shouldReduceMotion || !tiltRef.current) return;
    const rect = tiltRef.current.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const normX = (localX / rect.width - 0.5) * 2;
    const normY = (localY / rect.height - 0.5) * 2;

    rawRotateY.set(Math.max(-3, Math.min(3, normX * 3)));
    rawRotateX.set(Math.max(-3, Math.min(3, -normY * 3)));
    rawSpotX.set(localX);
    rawSpotY.set(localY);
    if (!isCardHovered) setIsCardHovered(true);
  };

  const handleCardMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setIsCardHovered(false);
  };

  return (
    <section
      id="problem"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#F4E8D8] text-[#451931] pt-[48px] pb-[88px] md:pt-[64px] md:pb-[104px]"
    >
      {/* Seamless 64px top curving SVG wave overlapping bottom of plum hero */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute left-0 right-0 -top-[63px] h-[64px] w-full z-20 block"
      >
        <path
          d="M0,44 C360,0 1080,68 1440,18 L1440,64 L0,64 Z"
          fill="#F4E8D8"
        />
      </svg>

      {/* Ambient blobs + architectural schematic grid + subtle grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            {/* Top-left subtle plum blob */}
            <motion.div
              className={`absolute -top-[140px] -left-[140px] w-[480px] h-[480px] md:w-[620px] md:h-[620px] rounded-full bg-[#451931]/[0.06] blur-[80px] md:blur-[140px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 48, -20, 0],
                      y: [0, 34, -18, 0],
                    }
                  : undefined
              }
              transition={{
                duration: 26,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />

            {/* Bottom-right subtle plum blob */}
            <motion.div
              className={`absolute -bottom-[160px] -right-[140px] w-[480px] h-[480px] md:w-[640px] md:h-[640px] rounded-full bg-[#451931]/[0.07] blur-[80px] md:blur-[140px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -50, 22, 0],
                      y: [0, -36, 20, 0],
                    }
                  : undefined
              }
              transition={{
                duration: 32,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />
          </>
        )}

        {/* Faint schematic dot matrix in plum at 5% opacity */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(circle, #451931 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* 5% Subtle grain texture */}
        <div className="hero-grain-overlay absolute inset-0 opacity-[0.05]" />
      </div>

      <div className="relative z-10 w-full max-w-[1120px] mx-auto px-[24px] md:px-[48px]">
        {/* Heading block (centered, up to 900px) */}
        <div
          ref={headingRef}
          className="max-w-[900px] mx-auto text-center mb-[28px] md:mb-[36px]"
        >
          <h2 className="font-heading font-extrabold text-[38px] md:text-[60px] leading-[1.1] tracking-[-0.02em] text-[#451931]">
            <span className="block overflow-hidden">
              <motion.span
                className="block problem-reveal-safety"
                initial={
                  shouldReduceMotion ? false : { y: '110%', opacity: 0 }
                }
                animate={
                  headingActive
                    ? { y: '0%', opacity: 1 }
                    : { y: '110%', opacity: 0 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.9,
                  ease: REVEAL_EASE,
                }}
              >
                Your business has grown.
              </motion.span>
            </span>

            <span className="block overflow-hidden mt-1">
              <motion.span
                className="inline-block relative problem-reveal-safety"
                initial={
                  shouldReduceMotion ? false : { y: '110%', opacity: 0 }
                }
                animate={
                  headingActive
                    ? { y: '0%', opacity: 1 }
                    : { y: '110%', opacity: 0 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.9,
                  delay: shouldReduceMotion ? 0 : 0.14,
                  ease: REVEAL_EASE,
                }}
              >
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 bottom-[6%] h-[38%] rounded-[4px] origin-left z-0 bg-[#C4A47C]/[0.45]"
                  initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={headingActive ? { scaleX: 1 } : { scaleX: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.7,
                    delay: shouldReduceMotion ? 0 : 1.05,
                    ease: REVEAL_EASE,
                  }}
                />
                <span className="relative z-10">Your name hasn&apos;t.</span>
              </motion.span>
            </span>
          </h2>
        </div>

        {/* Modern Schematic Diagram Container */}
        <div
          ref={diagramRef}
          className="relative max-w-[680px] lg:max-w-[1024px] mx-auto"
        >
          {/* Diagram Origin Node Pill: SOUND FAMILIAR? */}
          <div className="flex lg:justify-center mb-[20px] lg:mb-[28px] pl-[28px] lg:pl-0">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#451931] text-[#F4E8D8] shadow-[0_10px_24px_rgba(69,25,49,0.18)]">
              <span
                aria-hidden="true"
                className="w-[8px] h-[8px] rounded-full bg-[#F4E8D8]"
              />
              <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-[#F4E8D8]">
                SOUND FAMILIAR?
              </p>
            </div>
          </div>

          {/* Connected Node-and-Spine Flow */}
          <div className="relative pl-[28px] lg:pl-0">
            {/* Mobile / Tablet Left Vertical Spine */}
            <div
              aria-hidden="true"
              className="lg:hidden pointer-events-none absolute top-[-18px] bottom-[-32px] left-[5px] w-[2px]"
            >
              <div className="w-full h-full border-l-2 border-dashed border-[#451931]/20" />
              <motion.div
                className="absolute inset-0 w-[2px] bg-[#451931]/60 origin-top"
                style={
                  shouldReduceMotion ? { scaleY: 1 } : { scaleY: smoothSpine }
                }
              />
            </div>

            {/* Desktop Central Vertical Spine */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute -top-[28px] bottom-[-40px] left-1/2 -translate-x-1/2 w-[2px]"
            >
              {/* Faint dashed architectural track */}
              <div className="w-full h-full border-l-2 border-dashed border-[#451931]/20" />
              {/* Scroll-driven solid plum flow line */}
              <motion.div
                className="absolute inset-0 w-[2px] bg-[#451931]/60 origin-top"
                style={
                  shouldReduceMotion ? { scaleY: 1 } : { scaleY: smoothSpine }
                }
              />
              {/* Animated signal pulse traveling down the central spine */}
              {shouldAnimateLoop && (
                <motion.span
                  className="absolute left-1/2 -translate-x-1/2 top-0 w-[8px] h-[8px] rounded-full bg-[#451931] shadow-[0_0_12px_rgba(69,25,49,0.55)] will-change-transform"
                  animate={{ y: [0, 420], opacity: [0, 1, 1, 0] }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              )}
            </div>

            {/* 5 Branching Diagnostic Nodes */}
            <ul className="relative z-10 flex flex-col gap-[16px] lg:gap-[20px]">
              {SOUND_FAMILIAR_ITEMS.map((item, index) => (
                <DiagramNodeCard
                  key={item.id}
                  item={item}
                  index={index}
                  hoveredIndex={hoveredIndex}
                  onHoverChange={setHoveredIndex}
                  canHoverPointer={canHoverPointer}
                  reduceMotion={shouldReduceMotion}
                  forceVisible={forceVisible}
                />
              ))}
            </ul>
          </div>

          {/* Converging SVG Circuit Connector into Skill-Sight Gap Hub */}
          <div
            aria-hidden="true"
            className="relative h-[48px] md:h-[64px] w-full max-w-[760px] mx-auto flex items-center justify-center pointer-events-none"
          >
            {/* Desktop 3-branch convergence funnel */}
            <svg
              viewBox="0 0 600 64"
              fill="none"
              className="hidden lg:block w-full h-full overflow-visible"
            >
              <motion.path
                d="M120 0 C120 34, 300 28, 300 64"
                stroke="#451931"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                initial={
                  shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                }
                animate={cardActive ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.8,
                  ease: REVEAL_EASE,
                }}
              />
              <motion.path
                d="M480 0 C480 34, 300 28, 300 64"
                stroke="#451931"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                initial={
                  shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                }
                animate={cardActive ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.8,
                  ease: REVEAL_EASE,
                }}
              />
              <line
                x1="300"
                y1="0"
                x2="300"
                y2="64"
                stroke="#451931"
                strokeOpacity="0.6"
                strokeWidth="2"
              />
              <circle cx="300" cy="60" r="5" fill="#451931" />
            </svg>

            {/* Mobile/Tablet convergence elbow into card center */}
            <svg
              viewBox="0 0 320 48"
              fill="none"
              className="lg:hidden w-full h-full overflow-visible"
            >
              <path
                d="M6 0 C6 26, 160 18, 160 48"
                stroke="#451931"
                strokeOpacity="0.6"
                strokeWidth="2"
              />
              <circle cx="160" cy="44" r="4.5" fill="#451931" />
            </svg>
          </div>

          {/* Skill-Sight Gap Synthesis Hub Card */}
          <motion.div
            ref={cardRef}
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 40, scale: 0.96 }
            }
            animate={
              cardActive
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 40, scale: 0.96 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.9,
              ease: REVEAL_EASE,
            }}
            className="w-full max-w-[780px] mx-auto problem-reveal-safety"
          >
            <motion.div
              ref={tiltRef}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              style={
                canHoverPointer && !shouldReduceMotion
                  ? {
                      rotateX,
                      rotateY,
                      transformPerspective: 1000,
                    }
                  : undefined
              }
              className="relative overflow-hidden rounded-[24px] bg-[#451931] text-[#F4E8D8] border border-[#F4E8D8]/[0.16] shadow-[0_30px_80px_rgba(69,25,49,0.35)] p-[24px] md:p-[36px] will-change-transform"
            >
              {/* Desktop cursor-following spotlight OR touch static corner glow */}
              {canHoverPointer && !shouldReduceMotion ? (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.14)_0%,transparent_65%)]"
                  style={{
                    x: spotTranslateX,
                    y: spotTranslateY,
                  }}
                  animate={{ opacity: isCardHovered ? 1 : 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[90px] -right-[90px] w-[260px] h-[260px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.14)_0%,transparent_70%)]"
                />
              )}

              {/* Embedded Geometric "Gap Bridge" Schematic Graphic (purely decorative, no extra text) */}
              <div
                aria-hidden="true"
                className="relative z-10 mb-[24px] flex items-center justify-center"
              >
                <svg
                  viewBox="0 0 320 44"
                  fill="none"
                  className="w-[260px] sm:w-[320px] h-[44px] overflow-visible"
                >
                  {/* Left node: Expertise core */}
                  <circle
                    cx="26"
                    cy="22"
                    r="16"
                    stroke="#F4E8D8"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                  />
                  <circle cx="26" cy="22" r="7" fill="#F4E8D8" />

                  {/* Dashed baseline track */}
                  <line
                    x1="50"
                    y1="22"
                    x2="270"
                    y2="22"
                    stroke="#F4E8D8"
                    strokeOpacity="0.2"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Animated Gap Bridge arc connecting Expertise -> Visibility */}
                  <motion.path
                    d="M 48 22 C 110 2, 210 2, 272 22"
                    stroke="#F4E8D8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={
                      shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                    }
                    animate={
                      cardActive ? { pathLength: 1 } : { pathLength: 0 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 1.1,
                      delay: shouldReduceMotion ? 0 : 0.25,
                      ease: REVEAL_EASE,
                    }}
                  />

                  {/* Center spark on bridge */}
                  <motion.circle
                    cx="160"
                    cy="7"
                    r="4"
                    fill="#F4E8D8"
                    initial={
                      shouldReduceMotion
                        ? { scale: 1, opacity: 1 }
                        : { scale: 0, opacity: 0 }
                    }
                    animate={
                      cardActive
                        ? { scale: 1, opacity: 1 }
                        : { scale: 0, opacity: 0 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.4,
                      delay: shouldReduceMotion ? 0 : 0.75,
                    }}
                  />

                  {/* Right node: Visibility halo */}
                  <circle
                    cx="294"
                    cy="22"
                    r="16"
                    stroke="#F4E8D8"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                  <circle cx="294" cy="22" r="7" fill="#F4E8D8" />
                </svg>
              </div>

              <div className="relative z-10 text-center max-w-[660px] mx-auto">
                <p className="font-sans font-normal text-[19px] md:text-[22px] leading-[1.5] text-[#F4E8D8] text-pretty">
                  I call it the{' '}
                  <strong className="inline font-bold skill-sight-shimmer">
                    Skill-Sight Gap
                  </strong>
                  . The gap between how good you are, and how much of it people
                  can actually see.
                </p>

                <p className="mt-[20px] font-heading font-bold text-[22px] md:text-[26px] leading-[1.3] tracking-[-0.02em] text-[#F4E8D8] text-pretty">
                  You&apos;re not &quot;not enough&quot;. You&apos;re just not{' '}
                  <span className="relative inline">
                    <span className="text-[#C4A47C]">SEEN</span>
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 right-0 -bottom-[4px] h-[3px] bg-[#C4A47C] origin-left"
                      initial={
                        shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }
                      }
                      animate={cardActive ? { scaleX: 1 } : { scaleX: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.6,
                        delay: shouldReduceMotion ? 0 : 0.6,
                        ease: REVEAL_EASE,
                      }}
                    />
                  </span>{' '}
                  yet. And lemme tell you, that&apos;s fixable.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
