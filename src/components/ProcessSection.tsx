import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import clarifyIllustration from '../assets/images/clarify_step.webp';
import expressIllustration from '../assets/images/express_step.webp';
import amplifyIllustration from '../assets/images/amplify_step.webp';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { scrollToSection } from '../utils/smoothScroll';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface OutcomeHighlightProps {
  segments: string[];
  active: boolean;
  staticMode: boolean;
}

const OutcomeHighlight: React.FC<OutcomeHighlightProps> = ({
  segments,
  active,
  staticMode,
}) => {
  return (
    <motion.strong
      className="inline font-bold box-decoration-clone rounded-[3px] px-[2px] -mx-[2px] pb-[1px]"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(196, 164, 124, 0.45), rgba(196, 164, 124, 0.45))',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'left 92%',
      }}
      initial={
        staticMode
          ? { backgroundSize: '100% 42%' }
          : { backgroundSize: '0% 42%' }
      }
      animate={
        staticMode || active
          ? { backgroundSize: '100% 42%' }
          : { backgroundSize: '0% 42%' }
      }
      transition={{
        duration: staticMode ? 0 : 0.6,
        ease: EASE_OUT,
      }}
    >
      {segments.map((seg, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          {seg}
        </React.Fragment>
      ))}
    </motion.strong>
  );
};

interface ProcessStepCardDef {
  number: string;
  stepName: string;
  title: string;
  renderOutcome: (active: boolean, staticMode: boolean) => React.ReactNode;
  illustrationSrc: string;
  illustrationAlt: string;
}

const PROCESS_CARDS: ProcessStepCardDef[] = [
  {
    number: '01',
    stepName: 'CLARIFY',
    title: 'Get crystal clear on what your business needs.',
    renderOutcome: (active, staticMode) => (
      <>
        Your{' '}
        <OutcomeHighlight
          segments={['positioning nailed', 'in one line']}
          active={active}
          staticMode={staticMode}
        />
        , and a profile that says it.
      </>
    ),
    illustrationSrc: clarifyIllustration,
    illustrationAlt:
      'Editorial illustration showing scattered ideas clarifying through a star prism into a LinkedIn profile card with one highlighted headline.',
  },
  {
    number: '02',
    stepName: 'EXPRESS',
    title: 'Get the good stuff out of your head.',
    renderOutcome: (active, staticMode) => (
      <>
        A{' '}
        <OutcomeHighlight
          segments={['30-day content plan']}
          active={active}
          staticMode={staticMode}
        />
        , up to 8 posts a month if we&apos;re working together ongoing.
      </>
    ),
    illustrationSrc: expressIllustration,
    illustrationAlt:
      'Editorial illustration showing ideas flowing out of a founder silhouette into a 30-day calendar grid with eight scheduled posts.',
  },
  {
    number: '03',
    stepName: 'AMPLIFY',
    title: 'Make sure the right people actually SEE it.',
    renderOutcome: (active, staticMode) => (
      <>
        A{' '}
        <OutcomeHighlight
          segments={['rhythm']}
          active={active}
          staticMode={staticMode}
        />{' '}
        and a{' '}
        <OutcomeHighlight
          segments={['report of', "what's working"]}
          active={active}
          staticMode={staticMode}
        />
        , without it feeling like another FT job.
      </>
    ),
    illustrationSrc: amplifyIllustration,
    illustrationAlt:
      'Editorial illustration showing a warm spotlight and signal ripples illuminating two female founders alongside a rising performance report chart.',
  },
];

interface ProcessStepIllustrationProps {
  src: string;
  alt: string;
  index: number;
  isHighlighted: boolean;
  canHoverPointer: boolean;
  reducedMotion: boolean;
  forceVisible: boolean;
}

const ProcessStepIllustration: React.FC<ProcessStepIllustrationProps> = ({
  src,
  alt,
  index,
  isHighlighted,
  canHoverPointer,
  reducedMotion,
  forceVisible,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(frameRef, { once: true, amount: 0.25 });
  const visible = reducedMotion || isInView || forceVisible;

  return (
    <motion.div
      ref={frameRef}
      initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
      animate={
        visible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 12, scale: 0.96 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.7,
        delay: reducedMotion ? 0 : 0.08 + index * 0.1,
        ease: EASE_OUT,
      }}
      className={`relative w-full aspect-[16/9] rounded-[16px] overflow-hidden mb-5 border transition-colors duration-300 bg-[#F4E8D8] shadow-[0_8px_22px_rgba(69,25,49,0.08)] ${
        isHighlighted ? 'border-[#451931]/45' : 'border-[#451931]/15'
      }`}
    >
      <motion.img
        src={src}
        alt={alt}
        width={720}
        height={405}
        loading="lazy"
        decoding="async"
        animate={
          canHoverPointer && !reducedMotion
            ? { scale: isHighlighted ? 1.04 : 1 }
            : undefined
        }
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="block w-full h-full object-cover object-center will-change-transform"
      />
    </motion.div>
  );
};

interface ProcessCardItemProps {
  card: ProcessStepCardDef;
  index: number;
  badgeReached: boolean;
  isSelectedNode: boolean;
  onSelectNode: (index: number) => void;
  onHoverNode: (index: number | null) => void;
  canHoverPointer: boolean;
  reducedMotion: boolean;
  forceVisible: boolean;
}

const ProcessCardItem: React.FC<ProcessCardItemProps> = ({
  card,
  index,
  badgeReached,
  isSelectedNode,
  onSelectNode,
  onHoverNode,
  canHoverPointer,
  reducedMotion,
  forceVisible,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.2 });
  const active = reducedMotion || isInView || forceVisible;
  const [isHovered, setIsHovered] = useState(false);

  const rawSpotX = useMotionValue(0);
  const rawSpotY = useMotionValue(0);
  const spotX = useSpring(rawSpotX, { stiffness: 240, damping: 28 });
  const spotY = useSpring(rawSpotY, { stiffness: 240, damping: 28 });
  const spotTranslateX = useTransform(spotX, (v) => v - 220);
  const spotTranslateY = useTransform(spotY, (v) => v - 220);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || reducedMotion || !surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    rawSpotX.set(e.clientX - rect.left);
    rawSpotY.set(e.clientY - rect.top);
    if (!isHovered) {
      setIsHovered(true);
      onHoverNode(index);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHoverNode(null);
  };

  const handleCardSelect = () => {
    onSelectNode(index);
  };

  const highlightActive = isHovered || isSelectedNode;
  const staticHighlights = !canHoverPointer || reducedMotion;

  return (
    <motion.article
      ref={cardRef}
      initial={
        reducedMotion ? false : { opacity: 0, y: 56, scale: 0.96 }
      }
      animate={
        active
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 56, scale: 0.96 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.9,
        delay: reducedMotion ? 0 : index * 0.15,
        ease: EASE_OUT,
      }}
      className="relative z-10 flex flex-col h-full problem-reveal-safety"
    >
      <motion.div
        ref={surfaceRef}
        onClick={handleCardSelect}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={
          canHoverPointer && !reducedMotion
            ? { y: isHovered ? -8 : 0 }
            : undefined
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className="relative flex flex-col h-full rounded-[24px] bg-[#F4E8D8] text-[#451931] pt-[52px] px-[24px] pb-[28px] sm:px-[28px] xl:px-[36px] xl:pb-[36px] cursor-pointer"
      >
        {/* Active/Hover 1.5px cream border + soft plum shadow layer (opacity-only GPU fade) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[24px] border-[1.5px] border-[#F4E8D8] shadow-[0_30px_70px_rgba(69,25,49,0.45)] transition-opacity duration-300 ${
            highlightActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Inner overflow-hidden spotlight wrapper */}
        {canHoverPointer && !reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[24px] overflow-hidden"
          >
            <motion.div
              className="absolute top-0 left-0 w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(69,25,49,0.08)_0%,transparent_68%)]"
              style={{ x: spotTranslateX, y: spotTranslateY }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            />
          </div>
        )}

        {/* 72px Deep Plum Orbit Node Badge (top-left on <lg vertical loop, top-center on lg+ circular arc) */}
        <div className="absolute -top-[36px] left-[24px] sm:left-[28px] lg:left-1/2 lg:-translate-x-1/2 z-20">
          {!reducedMotion && (badgeReached || isSelectedNode) && (
            <motion.span
              key={isSelectedNode ? `pulse-sel-${index}` : `pulse-reach-${index}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#F4E8D8]"
              initial={{ scale: 1, opacity: 0.75 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.75, ease: EASE_OUT }}
            />
          )}
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleCardSelect();
            }}
            aria-label={`Focus step ${card.number}: ${card.stepName}`}
            aria-pressed={isSelectedNode}
            animate={
              reducedMotion
                ? undefined
                : badgeReached || isSelectedNode
                ? { scale: [1, 1.12, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className={`w-[72px] h-[72px] rounded-full bg-[#451931] border-2 flex items-center justify-center transition-colors duration-300 shadow-[0_10px_24px_rgba(69,25,49,0.35)] cursor-pointer ${
              isSelectedNode
                ? 'border-[#F4E8D8] ring-4 ring-[#F4E8D8]/25'
                : badgeReached || reducedMotion
                ? 'border-[#F4E8D8]'
                : 'border-[#F4E8D8]/45'
            }`}
          >
            <span className="font-heading font-extrabold text-[26px] leading-none tracking-[-0.02em] text-[#F4E8D8]">
              {card.number}
            </span>
          </motion.button>
        </div>

        {/* Top Content */}
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#451931]">
              {card.stepName}
            </p>
            <span
              aria-hidden="true"
              className={`font-sans text-[13px] font-bold leading-none transition-colors duration-200 ${
                highlightActive ? 'text-[#451931]' : 'text-[#451931]/35'
              }`}
            >
              ↻
            </span>
          </div>

          <motion.div
            aria-hidden="true"
            className="w-[56px] h-[3px] bg-[#451931]/40 mt-3 mb-5 origin-left"
            initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={active ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.6,
              delay: reducedMotion ? 0 : 0.12 + index * 0.1,
              ease: EASE_OUT,
            }}
          />

          {/* Custom Editorial Step Illustration */}
          <ProcessStepIllustration
            src={card.illustrationSrc}
            alt={card.illustrationAlt}
            index={index}
            isHighlighted={highlightActive}
            canHoverPointer={canHoverPointer}
            reducedMotion={reducedMotion}
            forceVisible={forceVisible}
          />

          <h3 className="font-heading font-bold text-[21px] sm:text-[22px] xl:text-[24px] leading-[1.25] tracking-[-0.02em] text-[#451931]">
            {card.title}
          </h3>
        </div>

        {/* Bottom-Pinned Outcome Block */}
        <div className="relative z-10 mt-auto pt-[20px]">
          <motion.div
            aria-hidden="true"
            className="w-full h-[1px] bg-[#451931]/20 mb-[20px] origin-left"
            initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={active ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.8,
              delay: reducedMotion ? 0 : 0.25 + index * 0.1,
              ease: EASE_OUT,
            }}
          />

          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#451931]">
            YOU LEAVE WITH
          </p>

          <p className="font-sans font-medium text-[17px] sm:text-[18px] leading-[1.6] text-[#451931] mt-[8px] text-pretty">
            {card.renderOutcome(highlightActive, staticHighlights)}
          </p>
        </div>
      </motion.div>
    </motion.article>
  );
};

export const ProcessSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [reachedSteps, setReachedSteps] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const isHeadingInView = useInView(headingRef, { once: true, amount: 0.4 });
  const isCtaInView = useInView(ctaWrapRef, { once: true, amount: 0.25 });

  const headingActive = shouldReduceMotion || isHeadingInView || forceVisible;
  const ctaActive = shouldReduceMotion || isCtaInView || forceVisible;

  // Scroll-linked sequential arc path highlight (01 -> 02 -> 03 -> loop back to 01)
  const { scrollYProgress } = useScroll({
    target: cardsContainerRef,
    offset: ['start 86%', 'end 68%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
  });

  const arc1Progress = useTransform(smoothProgress, [0.05, 0.42], [0, 1]);
  const arc2Progress = useTransform(smoothProgress, [0.36, 0.72], [0, 1]);
  const arcLoopProgress = useTransform(smoothProgress, [0.68, 0.96], [0, 1]);

  // Magnetic button motion values
  const rawMagX = useMotionValue(0);
  const rawMagY = useMotionValue(0);
  const magX = useSpring(rawMagX, { stiffness: 260, damping: 20 });
  const magY = useSpring(rawMagY, { stiffness: 260, damping: 20 });

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) {
      setReachedSteps([true, true, true]);
    }
  }, [shouldReduceMotion]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (shouldReduceMotion) return;
    setReachedSteps((prev) => {
      const next0 = prev[0] || latest >= 0.04;
      const next1 = prev[1] || latest >= 0.4;
      const next2 = prev[2] || latest >= 0.72;
      if (next0 === prev[0] && next1 === prev[1] && next2 === prev[2]) {
        return prev;
      }
      return [next0, next1, next2];
    });
  });

  const handleCtaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || shouldReduceMotion || !ctaWrapRef.current) return;
    const rect = ctaWrapRef.current.getBoundingClientRect();
    const dx =
      ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 6;
    const dy =
      ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 6;
    rawMagX.set(Math.max(-6, Math.min(6, dx)));
    rawMagY.set(Math.max(-6, Math.min(6, dy)));
  };

  const handleCtaMouseLeave = () => {
    rawMagX.set(0);
    rawMagY.set(0);
  };

  const handlePackagesClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToSection('packages');
  };

  const activeLoopFocus = hoveredStep ?? selectedStep;

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#451931] text-[#F4E8D8] pt-[clamp(48px,5.5vw,68px)] pb-[clamp(88px,8vw,108px)]"
    >
      {/* Seamless 64px top curving SVG wave in plum overlapping cream ProblemSection */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute left-0 right-0 -top-[63px] h-[64px] w-full z-20 block"
      >
        <path
          d="M0,26 C420,68 1020,0 1440,42 L1440,64 L0,64 Z"
          fill="#451931"
        />
      </svg>

      {/* Ambient Depth Layer: 2 blurred blobs + radial dotted grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            <motion.div
              className={`absolute -top-[12%] -left-[10%] w-[460px] h-[460px] md:w-[640px] md:h-[640px] rounded-full bg-[#F4E8D8]/[0.06] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 52, -24, 0],
                      y: [0, 38, -22, 0],
                    }
                  : undefined
              }
              transition={{
                duration: 27,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />

            <motion.div
              className={`absolute -bottom-[14%] -right-[10%] w-[440px] h-[440px] md:w-[600px] md:h-[600px] rounded-full bg-[#F4E8D8]/[0.04] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -48, 26, 0],
                      y: [0, -34, 24, 0],
                    }
                  : undefined
              }
              transition={{
                duration: 33,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />
          </>
        )}

        {/* Faint dotted grid pattern with radial mask */}
        <div className="dotted-grid-cream absolute inset-0" />
      </div>

      <div className="relative z-10 w-full max-w-[1120px] mx-auto px-[24px] md:px-[48px]">
        {/* Heading Block */}
        <div
          ref={headingRef}
          className="max-w-[880px] mx-auto text-center mb-[24px] md:mb-[32px]"
        >
          <p className="type-label">THE PROCESS</p>

          <SplitReveal
            as="h2"
            label="So, how do we close your Skill-Sight Gap?"
            className="type-h2 text-[#F4E8D8] mt-3"
            lines={[
              'So, how do we close',
              <>
                your <span className="skill-sight-shimmer">Skill-Sight Gap</span>?
              </>,
            ]}
          />

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={
              headingActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.65,
              delay: shouldReduceMotion ? 0 : 0.36,
              ease: EASE_OUT,
            }}
            className="problem-reveal-safety font-sans font-medium text-[20px] md:text-[22px] leading-[1.4] text-[#F4E8D8] mt-[16px]"
          >
            Three steps:
          </motion.p>

          {/* Interactive Workflow Loop Node Selector Bar */}
          <div
            role="group"
            aria-label="Workflow loop steps"
            className="mt-[28px] inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-[#F4E8D8]/[0.05] border border-[#F4E8D8]/[0.14] px-3 py-2 backdrop-blur-sm"
          >
            {PROCESS_CARDS.map((card, idx) => {
              const isFocused = activeLoopFocus === idx;
              const isReached = reachedSteps[idx] || forceVisible;
              return (
                <React.Fragment key={card.number}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedStep((prev) => (prev === idx ? null : idx))
                    }
                    onMouseEnter={() => {
                      if (canHoverPointer) setHoveredStep(idx);
                    }}
                    onMouseLeave={() => {
                      if (canHoverPointer) setHoveredStep(null);
                    }}
                    aria-pressed={selectedStep === idx}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-sans text-[13px] font-bold uppercase tracking-[0.12em] transition-all duration-200 cursor-pointer ${
                      isFocused
                        ? 'bg-[#F4E8D8] text-[#451931] shadow-[0_6px_18px_rgba(244,232,216,0.22)]'
                        : isReached
                        ? 'bg-[#F4E8D8]/[0.10] text-[#F4E8D8] hover:bg-[#F4E8D8]/[0.16]'
                        : 'text-[#F4E8D8]/85 hover:bg-[#F4E8D8]/[0.08]'
                    }`}
                  >
                    <span>{card.number}</span>
                    <span>{card.stepName}</span>
                  </button>
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline-block text-[#F4E8D8]/70 text-[13px] font-bold select-none"
                  >
                    {idx < PROCESS_CARDS.length - 1 ? '→' : '↻'}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Circular Workflow Loop Diagram + Three Equal-Height Cards */}
        <div
          ref={cardsContainerRef}
          className="relative max-w-[560px] mx-auto lg:max-w-none pl-[28px] lg:pl-0 pt-[24px] lg:pt-[32px]"
        >
          {/* DESKTOP (lg+): Large Faint Tan Circular Workflow Loop Arc Centered Behind the Cards */}
          <svg
            aria-hidden="true"
            viewBox="0 -36 1024 620"
            preserveAspectRatio="none"
            className="hidden lg:block pointer-events-none absolute top-0 left-0 w-full h-[620px] z-0 overflow-visible"
          >
            {/* Large faint orbital background ring centered behind cards */}
            <circle
              cx="512"
              cy="252"
              r="308"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.12"
              strokeWidth="1.25"
              strokeDasharray="6 8"
            />
            <circle
              cx="512"
              cy="252"
              r="364"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.06"
              strokeWidth="1"
            />

            {/* Faint base loop track passing cleanly through Clarify (162.7, 0) -> Express (512, 0) -> Amplify (861.3, 0) */}
            <path
              d="M 162.7 0 Q 337.3 -38 512 0 Q 686.7 -38 861.3 0"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.2"
              strokeWidth="2"
            />
            <path
              d="M 861.3 0 C 965 250, 810 470, 512 470 C 214 470, 59 250, 162.7 0"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.14"
              strokeWidth="1.75"
              strokeDasharray="6 6"
            />

            {/* Sequential Scroll-Highlighted Path 1: 01 Clarify -> 02 Express */}
            <motion.path
              d="M 162.7 0 Q 337.3 -38 512 0"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity={
                activeLoopFocus === 0 || activeLoopFocus === 1 ? 0.95 : 0.65
              }
              strokeWidth={
                activeLoopFocus === 0 || activeLoopFocus === 1 ? 3 : 2.5
              }
              strokeLinecap="round"
              style={{
                pathLength: shouldReduceMotion ? 1 : arc1Progress,
              }}
            />

            {/* Sequential Scroll-Highlighted Path 2: 02 Express -> 03 Amplify */}
            <motion.path
              d="M 512 0 Q 686.7 -38 861.3 0"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity={
                activeLoopFocus === 1 || activeLoopFocus === 2 ? 0.95 : 0.65
              }
              strokeWidth={
                activeLoopFocus === 1 || activeLoopFocus === 2 ? 3 : 2.5
              }
              strokeLinecap="round"
              style={{
                pathLength: shouldReduceMotion ? 1 : arc2Progress,
              }}
            />

            {/* Sequential Scroll-Highlighted Return Loop Path 3: 03 Amplify -> 01 Clarify */}
            <motion.path
              d="M 861.3 0 C 965 250, 810 470, 512 470 C 214 470, 59 250, 162.7 0"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity={
                activeLoopFocus === 2 || activeLoopFocus === 0 ? 0.8 : 0.4
              }
              strokeWidth="2"
              strokeLinecap="round"
              style={{
                pathLength: shouldReduceMotion ? 1 : arcLoopProgress,
              }}
            />

            {/* Mid-arc directional workflow arrows along the loop */}
            <path
              d="M 332 -25 L 343 -19 L 332 -13"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity={reachedSteps[1] || forceVisible ? 0.9 : 0.25}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 681 -25 L 692 -19 L 681 -13"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity={reachedSteps[2] || forceVisible ? 0.9 : 0.25}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 520 464 L 508 470 L 520 476"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity={reachedSteps[2] || forceVisible ? 0.8 : 0.2}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* MOBILE & TABLET (< lg): Vertical Curving Workflow Loop Track Along Left Edge */}
          <svg
            aria-hidden="true"
            viewBox="0 0 40 900"
            preserveAspectRatio="none"
            className="lg:hidden pointer-events-none absolute top-[28px] bottom-[48px] left-[2px] w-[26px] h-[calc(100%-76px)] z-0 overflow-visible"
          >
            {/* Faint dashed return loop track */}
            <path
              d="M 14 28 C 2 220, 2 680, 14 860"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.2"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            {/* Segment 1: 01 -> 02 */}
            <motion.path
              d="M 14 28 C 26 170, 26 300, 14 440"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.7"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{
                pathLength: shouldReduceMotion ? 1 : arc1Progress,
              }}
            />
            {/* Segment 2: 02 -> 03 */}
            <motion.path
              d="M 14 440 C 26 580, 26 720, 14 860"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.7"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{
                pathLength: shouldReduceMotion ? 1 : arc2Progress,
              }}
            />
            {/* Return Loop indicator 03 -> 01 */}
            <motion.path
              d="M 14 860 C 2 680, 2 220, 14 28"
              fill="none"
              stroke="#F4E8D8"
              strokeOpacity="0.4"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={{
                pathLength: shouldReduceMotion ? 1 : arcLoopProgress,
              }}
            />
          </svg>

          {/* 3 Equal-Height Cards Placed as Nodes on the Arc */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-y-[64px] lg:gap-y-0 lg:gap-x-[24px] items-stretch">
            {PROCESS_CARDS.map((card, index) => (
              <ProcessCardItem
                key={card.number}
                card={card}
                index={index}
                badgeReached={reachedSteps[index] || forceVisible}
                isSelectedNode={activeLoopFocus === index}
                onSelectNode={(idx) =>
                  setSelectedStep((prev) => (prev === idx ? null : idx))
                }
                onHoverNode={setHoveredStep}
                canHoverPointer={canHoverPointer}
                reducedMotion={shouldReduceMotion}
                forceVisible={forceVisible}
              />
            ))}
          </div>
        </div>

        {/* Section Button */}
        <motion.div
          ref={ctaWrapRef}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={ctaActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.7,
            delay: shouldReduceMotion ? 0 : 0.2,
            ease: EASE_OUT,
          }}
          className="problem-reveal-safety mt-[28px] md:mt-[40px] flex justify-center"
        >
          <motion.div
            onMouseMove={handleCtaMouseMove}
            onMouseLeave={handleCtaMouseLeave}
            style={
              canHoverPointer && !shouldReduceMotion
                ? { x: magX, y: magY }
                : undefined
            }
            className="w-full sm:w-auto flex justify-center"
          >
            <a
              id="process-packages-cta"
              href="#packages"
              onClick={handlePackagesClick}
              className="group btn-primary hero-btn-primary w-full sm:w-auto justify-center px-[20px] sm:px-[32px] text-[16px] sm:text-[18px] whitespace-normal sm:whitespace-nowrap text-center"
            >
              <span>See the packages, from £215</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[6px]"
              >
                →
              </span>
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
