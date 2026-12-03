import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const SPARKLE_PARTICLES = [
  { angle: -155, dist: 58 },
  { angle: -115, dist: 64 },
  { angle: -65, dist: 62 },
  { angle: -25, dist: 56 },
  { angle: 25, dist: 56 },
  { angle: 65, dist: 64 },
  { angle: 115, dist: 60 },
  { angle: 155, dist: 58 },
];

interface KeyPhraseHighlightProps {
  segments: string[];
  hovered: boolean;
  staticMode: boolean;
}

const KeyPhraseHighlight: React.FC<KeyPhraseHighlightProps> = ({
  segments,
  hovered,
  staticMode,
}) => (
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
      staticMode || hovered
        ? { backgroundSize: '100% 42%' }
        : { backgroundSize: '0% 42%' }
    }
    transition={{
      duration: staticMode ? 0 : 0.55,
      ease: EASE_OUT,
    }}
  >
    {segments.map((seg, idx) => (
      <React.Fragment key={idx}>
        {idx > 0 && ' '}
        {seg}
      </React.Fragment>
    ))}
  </motion.strong>
);

interface TestimonialCardDef {
  id: string;
  renderQuote: (hovered: boolean, staticMode: boolean) => React.ReactNode;
  renderMedia?: (active: boolean, reducedMotion: boolean) => React.ReactNode;
  name: string;
  role: string;
}

const FOUNDER_TESTIMONIALS: TestimonialCardDef[] = [
  {
    id: 'maria',
    renderQuote: (hovered, staticMode) => (
      <>
        I was afraid of sounding unprofessional in my personal posts. My field
        is pretty serious: pharma, biotech, healthcare. But Hedia gave me a great
        tip:{' '}
        <KeyPhraseHighlight
          segments={[
            'sounding professional ≠',
            'being corporate, lifeless',
            'or impersonal.',
          ]}
          hovered={hovered}
          staticMode={staticMode}
        />{' '}
        This mindset is definitely helping me be more consistent now 🙌
      </>
    ),
    name: 'Maria Zimmermann',
    role: 'Biotech Marketing & Brand Communication',
  },
  {
    id: 'rohab',
    renderQuote: () =>
      "The banner updates are still getting compliments and I'm starting to see results of folks reaching out to chat in the DMs.",
    name: 'Rohab Aamir',
    role: 'Personal Biographer',
  },
  {
    id: 'karol',
    renderQuote: (hovered, staticMode) => (
      <>
        I&apos;d grown to over 7,000 followers, but honestly it all happened a
        bit chaotically, with no real plan. Hedia helped me move to a much more
        structured, strategic approach. She{' '}
        <KeyPhraseHighlight
          segments={['spotted gaps and plenty', 'of content opportunities']}
          hovered={hovered}
          staticMode={staticMode}
        />{' '}
        I&apos;d half-known were there. I now have a{' '}
        <KeyPhraseHighlight
          segments={['clear plan']}
          hovered={hovered}
          staticMode={staticMode}
        />{' '}
        rather than just good intentions.
      </>
    ),
    name: 'Karol Janik',
    role: 'Robotics & Automation Technology Manager',
  },
  {
    id: 'kirstie',
    renderQuote: (hovered, staticMode) => (
      <>
        Training request 2 days ago…{' '}
        <KeyPhraseHighlight
          segments={["it's working!"]}
          hovered={hovered}
          staticMode={staticMode}
        />
      </>
    ),
    renderMedia: (active, reducedMotion) => (
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{
          duration: reducedMotion ? 0 : 0.6,
          delay: reducedMotion ? 0 : 0.18,
          ease: EASE_OUT,
        }}
        className="mt-5 max-w-[260px] w-full rounded-[14px] overflow-hidden border border-[#F4E8D8]/45 shadow-[0_14px_32px_rgba(69,25,49,0.45)]"
      >
        <svg
          viewBox="492 436 230 94"
          role="img"
          aria-label="LinkedIn Training request notification screenshot: Training Requested 2d ago"
          className="w-full aspect-[230/94] h-auto block"
        >
          <image
            href="/assets/aistudio/image_71d2a034.png"
            width="1780"
            height="679"
          />
        </svg>
      </motion.div>
    ),
    name: 'Kirstie',
    role: 'Marketing Consultant & Co-founder, Social Circle',
  },
];

interface TestimonialCardProps {
  item: TestimonialCardDef;
  index: number;
  canHoverPointer: boolean;
  reducedMotion: boolean;
  forceVisible: boolean;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  item,
  index,
  canHoverPointer,
  reducedMotion,
  forceVisible,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLElement>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.25 });
  const active = reducedMotion || isInView || forceVisible;
  const [isHovered, setIsHovered] = useState(false);

  const rawSpotX = useMotionValue(0);
  const rawSpotY = useMotionValue(0);
  const spotX = useSpring(rawSpotX, { stiffness: 240, damping: 28 });
  const spotY = useSpring(rawSpotY, { stiffness: 240, damping: 28 });
  const spotTranslateX = useTransform(spotX, (v) => v - 240);
  const spotTranslateY = useTransform(spotY, (v) => v - 240);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHoverPointer || reducedMotion || !surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    rawSpotX.set(e.clientX - rect.left);
    rawSpotY.set(e.clientY - rect.top);
    if (!isHovered) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const isStaggeredRight = index % 2 === 1;
  const staticHighlightMode = !canHoverPointer || reducedMotion;

  return (
    <motion.div
      ref={cardRef}
      initial={
        reducedMotion ? false : { opacity: 0, y: 48, scale: 0.96 }
      }
      animate={
        active
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 48, scale: 0.96 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.8,
        delay: reducedMotion ? 0 : (index % 2) * 0.12,
        ease: EASE_OUT,
      }}
      className={`h-full problem-reveal-safety ${
        isStaggeredRight ? 'md:translate-y-[24px]' : ''
      }`}
    >
      <motion.article
        ref={surfaceRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={
          canHoverPointer && !reducedMotion
            ? { y: isHovered ? -8 : 0 }
            : undefined
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className="relative flex flex-col h-full rounded-[24px] bg-[#451931] text-[#F4E8D8] border border-[#F4E8D8]/[0.14] p-[28px] md:p-[36px] overflow-hidden"
      >
        {/* Faint top-right cream radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[80px] -right-[80px] w-[240px] h-[240px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.10)_0%,transparent_70%)]"
        />

        {/* Desktop hover shadow + 1.5px cream border + cursor spotlight */}
        {canHoverPointer && !reducedMotion && (
          <>
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-[24px] border-[1.5px] border-[#F4E8D8]/70 shadow-[0_30px_70px_rgba(69,25,49,0.4)] transition-opacity duration-300 ${
                isHovered ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.12)_0%,transparent_66%)]"
              style={{ x: spotTranslateX, y: spotTranslateY }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            />
          </>
        )}

        <div className="relative z-10">
          <motion.p
            aria-hidden="true"
            initial={reducedMotion ? { scale: 1 } : { scale: 0.4, opacity: 0 }}
            animate={
              active ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    type: 'spring',
                    stiffness: 380,
                    damping: 18,
                    delay: 0.1 + (index % 2) * 0.12,
                  }
            }
            className="inline-block origin-bottom-left font-heading font-extrabold text-[64px] leading-none text-[#C4A47C] select-none mb-2"
          >
            &ldquo;
          </motion.p>

          <p className="font-sans font-medium text-[18px] leading-[1.6] text-[#F4E8D8] text-pretty">
            {item.renderQuote(isHovered, staticHighlightMode)}
          </p>

          {item.renderMedia?.(active, reducedMotion)}
        </div>

        <div className="relative z-10 mt-auto pt-[24px]">
          <motion.div
            aria-hidden="true"
            className="w-full h-[1px] bg-[#F4E8D8]/20 mb-[20px] origin-left"
            initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={active ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.75,
              delay: reducedMotion ? 0 : 0.22 + (index % 2) * 0.1,
              ease: EASE_OUT,
            }}
          />

          <p className="font-heading font-bold text-[18px] leading-[1.3] tracking-[-0.02em] text-[#F4E8D8]">
            {item.name}
          </p>

          <p className="font-sans text-[16px] leading-[1.4] text-[#F4E8D8]/80 mt-1">
            {item.role}
          </p>
        </div>
      </motion.article>
    </motion.div>
  );
};

export const ProofSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [headingSettled, setHeadingSettled] = useState(false);

  const isResultInView = useInView(resultRef, { once: true, amount: 0.5 });

  const resultActive = shouldReduceMotion || isResultInView || forceVisible;

  // Count-up states (initialized to final DOM values for accessibility/screenshots)
  const [beforeCount, setBeforeCount] = useState(196);
  const [afterCount, setAfterCount] = useState(71145);
  const [beforeMetaVisible, setBeforeMetaVisible] = useState(false);
  const [afterStarted, setAfterStarted] = useState(false);
  const [afterLanded, setAfterLanded] = useState(false);
  const [arrowDrawDone, setArrowDrawDone] = useState(false);
  const hasTriggeredCountRef = useRef(false);

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) {
      setBeforeCount(196);
      setAfterCount(71145);
      setBeforeMetaVisible(true);
      setAfterStarted(true);
      setAfterLanded(true);
      setArrowDrawDone(true);
      return;
    }

    if (!isResultInView || hasTriggeredCountRef.current) return;
    hasTriggeredCountRef.current = true;

    setBeforeCount(0);
    setAfterCount(0);
    setBeforeMetaVisible(false);
    setAfterStarted(false);
    setAfterLanded(false);
    setArrowDrawDone(false);

    const beforeCtrl = animate(0, 196, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => setBeforeCount(Math.round(v)),
      onComplete: () => {
        setBeforeCount(196);
        setBeforeMetaVisible(true);
      },
    });

    const arrowDoneTimer = window.setTimeout(() => {
      setArrowDrawDone(true);
    }, 1900);

    let afterCtrl: ReturnType<typeof animate> | null = null;
    const afterStartTimer = window.setTimeout(() => {
      setAfterStarted(true);
      afterCtrl = animate(0, 71145, {
        duration: 2.4,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => setAfterCount(Math.round(v)),
        onComplete: () => {
          setAfterCount(71145);
          setAfterLanded(true);
        },
      });
    }, 1900);

    return () => {
      beforeCtrl.stop();
      if (afterCtrl) afterCtrl.stop();
      window.clearTimeout(arrowDoneTimer);
      window.clearTimeout(afterStartTimer);
    };
  }, [isResultInView, shouldReduceMotion]);

  return (
    <section
      id="proof"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#F4E8D8] text-[#451931] pt-[clamp(48px,5.5vw,68px)] pb-[clamp(88px,8vw,108px)]"
    >
      {/* Seamless 64px top curving SVG wave in cream overlapping plum ProcessSection */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute left-0 right-0 -top-[63px] h-[64px] w-full z-20 block"
      >
        <path
          d="M0,42 C420,0 1020,66 1440,22 L1440,64 L0,64 Z"
          fill="#F4E8D8"
        />
      </svg>

      {/* Ambient Depth Layer: 2 soft blobs + 5% grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            <motion.div
              className={`absolute -top-[120px] -right-[140px] w-[480px] h-[480px] md:w-[640px] md:h-[640px] rounded-full bg-[#451931]/[0.06] blur-[80px] md:blur-[140px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -48, 22, 0],
                      y: [0, 36, -18, 0],
                    }
                  : undefined
              }
              transition={{
                duration: 28,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />

            <motion.div
              className={`absolute -bottom-[140px] -left-[140px] w-[460px] h-[460px] md:w-[620px] md:h-[620px] rounded-full bg-[#451931]/[0.05] blur-[80px] md:blur-[140px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 44, -20, 0],
                      y: [0, -32, 20, 0],
                    }
                  : undefined
              }
              transition={{
                duration: 34,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />
          </>
        )}

      </div>

      <div className="relative z-10 w-full max-w-[1120px] mx-auto px-[24px] md:px-[48px]">
        {/* Heading Block */}
        <div className="text-center mb-[28px] md:mb-[36px]">
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#451931]">
            THE PROOF
          </p>

          <SplitReveal
            as="h2"
            label="Don't just take my word for it."
            className="type-h2 text-[#451931] mt-3"
            onRevealComplete={() => setHeadingSettled(true)}
            lines={[
              "Don't just take",
              <>
                <span className="relative inline-block">
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[-4px] bottom-[6%] h-[38%] rounded-[4px] origin-left z-0 bg-[#C4A47C]/[0.45]"
                    initial={
                      shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }
                    }
                    animate={
                      shouldReduceMotion || headingSettled
                        ? { scaleX: 1 }
                        : { scaleX: 0 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.7,
                      delay: shouldReduceMotion ? 0 : 0.15,
                      ease: EASE_OUT,
                    }}
                  />
                  <span className="relative z-10">my word</span>
                </span>{' '}
                for it.
              </>,
            ]}
          />
        </div>

        {/* Result Block: What One Post Did */}
        <motion.div
          ref={resultRef}
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 40, scale: 0.97 }
          }
          animate={
            resultActive
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 40, scale: 0.97 }
          }
          transition={{
            duration: shouldReduceMotion ? 0 : 0.9,
            ease: EASE_OUT,
          }}
          className="problem-reveal-safety relative w-full rounded-[24px] bg-[#451931] text-[#F4E8D8] border border-[#F4E8D8]/[0.14] shadow-[0_30px_80px_rgba(69,25,49,0.28)] p-[32px] md:p-[56px] overflow-hidden"
        >
          {/* Inner depth: subtle cream refraction glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -top-[100px] -left-[80px] w-[340px] h-[340px] rounded-full bg-[#F4E8D8]/[0.07] blur-[80px] md:blur-[110px]" />
            <div className="absolute -bottom-[60px] right-[4%] md:right-[10%] w-[320px] h-[320px] rounded-full bg-[#F4E8D8]/[0.09] blur-[80px] md:blur-[100px]" />
          </div>

          <div className="relative z-10 text-center">
            <p className="type-label">WHAT ONE POST DID</p>

            <p className="font-sans font-medium italic text-[20px] md:text-[22px] leading-[1.45] text-[#F4E8D8] mt-3">
              Same story, told properly. Two weeks apart.
            </p>
          </div>

          <div className="relative z-10 mt-10 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-stretch gap-[32px] text-center">
            {/* BEFORE */}
            <div className="flex flex-col items-center">
              <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#F4E8D8]">
                BEFORE
              </p>

              <div className="mt-2 min-h-[54px] md:min-h-[76px] flex items-center justify-center">
                <p
                  aria-label="196"
                  className="font-heading font-extrabold text-[48px] md:text-[72px] leading-[1.05] tracking-[-0.02em] text-[#F4E8D8] tabular-nums"
                >
                  <span className="sr-only">196</span>
                  <span aria-hidden="true">
                    {shouldReduceMotion ? 196 : beforeCount}
                  </span>
                </p>
              </div>

              <p className="font-sans font-medium text-[18px] text-[#F4E8D8] mt-1">
                impressions
              </p>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={
                  shouldReduceMotion || beforeMetaVisible || forceVisible
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
                className="problem-reveal-safety font-sans text-[16px] text-[#F4E8D8] mt-3 min-h-[26px]"
              >
                11 likes · 8 comments · 2 reposts
              </motion.p>

              {/* Real LinkedIn Before Screenshot */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={
                  resultActive
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.65,
                  delay: shouldReduceMotion ? 0 : 0.25,
                  ease: EASE_OUT,
                }}
                className="mt-5 w-full max-w-[340px] rounded-[14px] overflow-hidden border border-[#F4E8D8]/25 shadow-[0_14px_34px_rgba(69,25,49,0.45)]"
              >
                <svg
                  viewBox="518 256 334 104"
                  role="img"
                  aria-label="LinkedIn post screenshot before: 11 likes, 8 comments, 2 reposts, 196 impressions"
                  className="w-full aspect-[334/104] h-auto block"
                >
                  <image
                    href="/assets/aistudio/image_71d2a034.png"
                    width="1780"
                    height="679"
                  />
                </svg>
              </motion.div>
            </div>

            {/* CENTER ARROW (Desktop horizontal / Mobile vertical) */}
            <div
              aria-hidden="true"
              className="flex items-center justify-center self-center"
            >
              {/* Desktop horizontal arrow */}
              <motion.svg
                width="72"
                height="32"
                viewBox="0 0 72 32"
                fill="none"
                className="hidden md:block"
                animate={
                  shouldAnimateLoop && arrowDrawDone
                    ? { x: [0, 6, 0] }
                    : undefined
                }
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <motion.path
                  d="M4 16H64M54 6L66 16L54 26"
                  stroke="#F4E8D8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={
                    shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                  }
                  animate={
                    resultActive ? { pathLength: 1 } : { pathLength: 0 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 1,
                    delay: shouldReduceMotion ? 0 : 0.9,
                    ease: EASE_OUT,
                  }}
                />
              </motion.svg>

              {/* Mobile vertical downward arrow */}
              <motion.svg
                width="32"
                height="56"
                viewBox="0 0 32 56"
                fill="none"
                className="md:hidden"
                animate={
                  shouldAnimateLoop && arrowDrawDone
                    ? { y: [0, 6, 0] }
                    : undefined
                }
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <motion.path
                  d="M16 4V50M6 40L16 52L26 40"
                  stroke="#F4E8D8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={
                    shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                  }
                  animate={
                    resultActive ? { pathLength: 1 } : { pathLength: 0 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 1,
                    delay: shouldReduceMotion ? 0 : 0.9,
                    ease: EASE_OUT,
                  }}
                />
              </motion.svg>
            </div>

            {/* AFTER */}
            <div className="relative flex flex-col items-center">
              <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#F4E8D8]">
                AFTER
              </p>

              <div className="relative inline-flex items-center justify-center mt-2 min-h-[54px] md:min-h-[76px]">
                {/* 8 tiny cream sparkle particles burst once when 71,145 lands */}
                {!shouldReduceMotion && afterLanded && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    {SPARKLE_PARTICLES.map((p, idx) => {
                      const rad = (p.angle * Math.PI) / 180;
                      const tx = Math.cos(rad) * p.dist;
                      const ty = Math.sin(rad) * p.dist;
                      return (
                        <motion.span
                          key={idx}
                          className="absolute w-[4px] h-[4px] rounded-full bg-[#F4E8D8]"
                          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                          animate={{ x: tx, y: ty, scale: 0.4, opacity: 0 }}
                          transition={{ duration: 0.9, ease: EASE_OUT }}
                        />
                      );
                    })}
                  </div>
                )}

                <motion.p
                  aria-label="71,145"
                  animate={
                    !shouldReduceMotion && afterLanded
                      ? { scale: [1, 1.04, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="relative font-heading font-extrabold text-[48px] md:text-[72px] leading-[1.05] tracking-[-0.02em] text-[#F4E8D8] tabular-nums"
                >
                  <span className="sr-only">71,145</span>
                  <span aria-hidden="true">
                    {shouldReduceMotion
                      ? '71,145'
                      : afterCount.toLocaleString('en-US')}
                  </span>
                </motion.p>
              </div>

              <p className="font-sans font-medium text-[18px] text-[#F4E8D8] mt-1">
                impressions
              </p>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={
                  shouldReduceMotion || afterLanded || forceVisible
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
                className="problem-reveal-safety font-sans text-[16px] text-[#F4E8D8] mt-3 min-h-[26px]"
              >
                99 likes · 12 comments · 1 repost
              </motion.p>

              {/* Real LinkedIn After Screenshot */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={
                  resultActive
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.65,
                  delay: shouldReduceMotion ? 0 : 0.4,
                  ease: EASE_OUT,
                }}
                className="mt-5 w-full max-w-[356px] rounded-[14px] overflow-hidden border border-[#F4E8D8]/60 shadow-[0_18px_40px_rgba(69,25,49,0.5)]"
              >
                <svg
                  viewBox="876 260 370 100"
                  role="img"
                  aria-label="LinkedIn post screenshot after: 99 likes, 12 comments, 1 repost, 71,145 impressions"
                  className="w-full aspect-[370/100] h-auto block"
                >
                  <image
                    href="/assets/aistudio/image_71d2a034.png"
                    width="1780"
                    height="679"
                  />
                </svg>
              </motion.div>
            </div>
          </div>

          {/* Decorative Growth Bar */}
          <div
            aria-hidden="true"
            className="relative z-10 mt-9 md:mt-11 w-full h-[6px] rounded-full bg-[#F4E8D8]/[0.14]"
          >
            {/* Left cream BEFORE marker */}
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[10px] h-[10px] rounded-full bg-[#F4E8D8] z-10" />

            {/* Cream scaleX growth fill */}
            <motion.div
              className="relative w-full h-full rounded-full bg-[#F4E8D8] origin-left"
              initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={
                shouldReduceMotion || afterStarted || forceVisible
                  ? { scaleX: 1 }
                  : { scaleX: 0 }
              }
              transition={{
                duration: shouldReduceMotion ? 0 : 2.2,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-[14px] h-[14px] rounded-full bg-[#F4E8D8] blur-[5px]" />
            </motion.div>
          </div>
        </motion.div>

        {/* Testimonials */}
        <div className="mt-[40px] md:mt-[52px] pb-0">
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#451931] text-center mb-6 md:mb-8">
            WHAT FOUNDERS SAY
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] md:gap-[24px] items-stretch">
            {FOUNDER_TESTIMONIALS.map((item, idx) => (
              <TestimonialCard
                key={item.id}
                item={item}
                index={idx}
                canHoverPointer={canHoverPointer}
                reducedMotion={shouldReduceMotion}
                forceVisible={forceVisible}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
