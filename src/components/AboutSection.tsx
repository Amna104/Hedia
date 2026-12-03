import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { scrollToSection } from '../utils/smoothScroll';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface TextHighlightProps {
  segments: string[];
  active: boolean;
  reduceMotion: boolean;
  delay?: number;
}

const TextHighlight: React.FC<TextHighlightProps> = ({
  segments,
  active,
  reduceMotion,
  delay = 0.25,
}) => (
  <motion.strong
    className="inline font-bold text-[#451931] box-decoration-clone rounded-[3px] px-[2px] -mx-[2px] pb-[1px]"
    style={{
      backgroundImage:
        'linear-gradient(to right, rgba(196, 164, 124, 0.45), rgba(196, 164, 124, 0.45))',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'left 92%',
    }}
    initial={
      reduceMotion
        ? { backgroundSize: '100% 40%' }
        : { backgroundSize: '0% 40%' }
    }
    animate={
      active
        ? { backgroundSize: '100% 40%' }
        : { backgroundSize: '0% 40%' }
    }
    transition={{
      duration: reduceMotion ? 0 : 0.6,
      delay: reduceMotion ? 0 : delay,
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

const MORE_ABOUT_NOTES = [
  {
    label: 'PSYCHOLOGY-LED',
    detail:
      'Understanding why people trust, remember, and buy shapes every headline, story arc, and content pillar we build together.',
  },
  {
    label: 'LUXURY POSITIONING',
    detail:
      'Years leading marketing for fine jewellery taught me how to articulate value without discounting, shouting, or hard-selling.',
  },
  {
    label: 'INBOUND FIRST',
    detail:
      'Everything is built around bringing aligned clients, speaking invites, and partnerships directly into your DMs and inbox.',
  },
];

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [headingSettled, setHeadingSettled] = useState(false);
  const [showMoreBio, setShowMoreBio] = useState(false);

  const isContentInView = useInView(contentRef, { once: true, amount: 0.2 });
  const isPhotoInView = useInView(photoRef, { once: true, amount: 0.2 });

  const contentActive = shouldReduceMotion || isContentInView || forceVisible;
  const photoActive = shouldReduceMotion || isPhotoInView || forceVisible;

  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 160, damping: 24 });
  const tiltY = useSpring(rawTiltY, { stiffness: 160, damping: 24 });
  const frameX = useTransform(tiltY, [-4, 4], [-6, 6]);
  const frameY = useTransform(tiltX, [-4, 4], [6, -6]);

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || shouldReduceMotion || !photoRef.current) return;
    const rect = photoRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawTiltY.set(Math.max(-4, Math.min(4, nx * 4)));
    rawTiltX.set(Math.max(-4, Math.min(4, -ny * 4)));
  };

  const handlePhotoMouseLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#F4E8D8] text-[#451931] pt-[clamp(48px,5.5vw,68px)] pb-[clamp(88px,8vw,108px)]"
    >
      {/* Seamless 64px top curving SVG wave in cream overlapping plum PackagesSection */}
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

      {/* Ambient Depth Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            <motion.div
              className={`absolute -top-[120px] -left-[120px] w-[440px] h-[440px] md:w-[580px] md:h-[580px] rounded-full bg-[#451931]/[0.06] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 40, -18, 0],
                      y: [0, 28, -16, 0],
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
              className={`absolute -bottom-[140px] -right-[120px] w-[460px] h-[460px] md:w-[620px] md:h-[620px] rounded-full bg-[#451931]/[0.05] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -44, 22, 0],
                      y: [0, -30, 18, 0],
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

      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]">
        {/* Section Heading */}
        <div className="text-center mb-[28px] md:mb-[40px]">
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#451931]/80">
            ABOUT HEDIA
          </p>

          <SplitReveal
            as="h2"
            label="Hey, I'm Hedia!"
            className="type-h2 text-[#451931] mt-3"
            onRevealComplete={() => setHeadingSettled(true)}
            lines={[
              <>
                Hey, I&apos;m{' '}
                <span className="relative inline-block">
                  <span>Hedia!</span>
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[-3px] bottom-[6%] h-[36%] rounded-[4px] bg-[#C4A47C]/[0.45] origin-left z-0"
                    initial={
                      shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }
                    }
                    animate={
                      shouldReduceMotion || headingSettled
                        ? { scaleX: 1 }
                        : { scaleX: 0 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.65,
                      delay: shouldReduceMotion ? 0 : 0.15,
                      ease: EASE_OUT,
                    }}
                  />
                </span>
              </>,
            ]}
          />
        </div>

        {/* Asymmetric 2-Column Editorial Bio + Portrait */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center">
          {/* Left Column: Narrative Copy */}
          <motion.div
            ref={contentRef}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={
              contentActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.75,
              ease: EASE_OUT,
            }}
            className="problem-reveal-safety space-y-4 font-sans text-[17px] sm:text-[18px] leading-[1.65] text-[#451931]/90"
          >
            <p className="font-bold text-[19px] sm:text-[21px] leading-[1.45] text-[#451931]">
              I&apos;m a marketer first, then a psychology grad, now a personal
              brand strategist for female founders.
            </p>

            <p>
              Before this, I was Head of Marketing for a luxury jewellery brand,
              so I know how to make something precious feel worth choosing. One
              campaign I ran hit a{' '}
              <TextHighlight
                segments={['75% open rate']}
                active={contentActive}
                reduceMotion={shouldReduceMotion}
                delay={0.25}
              />{' '}
              and landed four retail partners.
            </p>

            <p>
              I started posting on LinkedIn for myself. 14K+ followers and 1M+
              impressions later, I&apos;ve been chosen as a{' '}
              <TextHighlight
                segments={['LinkedIn Next Gen', 'Creator']}
                active={contentActive}
                reduceMotion={shouldReduceMotion}
                delay={0.35}
              />
              , been a guest on podcasts like MINT and The Untold Founder
              Stories, and had opportunities land in my inbox that younger Hedia
              would&apos;ve been absolutely GIDDY about.
            </p>

            <p className="font-bold text-[18px] sm:text-[19px] text-[#451931] pt-1">
              Now I help female founders get the same, if not more.
            </p>

            <p>
              Because lemme tell you, the founders who stand out aren&apos;t the
              loudest. They&apos;re the ones sharing their real takes and
              stories. That travels SO much further than a job title ever will.
            </p>

            {/* Interactive Controls */}
            <div className="pt-3 flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                id="about-more-btn"
                type="button"
                aria-expanded={showMoreBio}
                aria-controls="about-more-panel"
                onClick={() => setShowMoreBio((prev) => !prev)}
                className="group btn-primary-inverted hero-btn-primary"
              >
                <span>{showMoreBio ? 'Show less' : 'More about me'}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[5px]"
                >
                  {showMoreBio ? '↑' : '→'}
                </span>
              </button>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('contact');
                }}
                className="btn-secondary-dark font-semibold"
              >
                <span>Book a free intro call</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>

            {/* Expandable Founder Notes Drawer */}
            <AnimatePresence initial={false}>
              {showMoreBio && (
                <motion.div
                  id="about-more-panel"
                  initial={
                    shouldReduceMotion ? false : { height: 0, opacity: 0 }
                  }
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { height: 0, opacity: 0 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.34,
                    ease: EASE_OUT,
                  }}
                  className="overflow-hidden"
                >
                  <div className="pt-2">
                    <div className="rounded-[20px] bg-[#451931] text-[#F4E8D8] border border-[#F4E8D8]/25 p-5 sm:p-6 shadow-[0_18px_44px_rgba(69,25,49,0.22)] grid grid-cols-1 sm:grid-cols-3 gap-5">
                      {MORE_ABOUT_NOTES.map((note) => (
                        <div key={note.label} className="space-y-1.5">
                          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.1em] text-[#F4E8D8]/80">
                            {note.label}
                          </p>
                          <p className="font-sans text-[16px] leading-[1.55] text-[#F4E8D8]/90">
                            {note.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right Column: Editorial Candid Portrait */}
          <motion.div
            ref={photoRef}
            onMouseMove={handlePhotoMouseMove}
            onMouseLeave={handlePhotoMouseLeave}
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 28, scale: 0.97 }
            }
            animate={
              photoActive
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 28, scale: 0.97 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.8,
              delay: shouldReduceMotion ? 0 : 0.12,
              ease: EASE_OUT,
            }}
            className="problem-reveal-safety relative w-full max-w-[380px] sm:max-w-[400px] mx-auto lg:ml-auto lg:mr-0"
          >
            {/* Offset Architectural Backplate */}
            <motion.div
              aria-hidden="true"
              style={
                canHoverPointer && !shouldReduceMotion
                  ? { x: frameX, y: frameY }
                  : undefined
              }
              className="pointer-events-none absolute -inset-[10px] translate-x-2 translate-y-2 rounded-[28px] border border-[#451931]/35 z-0 will-change-transform"
            />

            {/* Main Framed Portrait Container */}
            <motion.div
              style={
                canHoverPointer && !shouldReduceMotion
                  ? {
                      rotateX: tiltX,
                      rotateY: tiltY,
                      transformPerspective: 1000,
                    }
                  : undefined
              }
              className="relative z-10 rounded-[24px] overflow-hidden bg-[#451931] border-2 border-[#451931] shadow-[0_28px_68px_rgba(69,25,49,0.28)] will-change-transform"
            >
              <svg
                viewBox="1212 168 380 604"
                role="img"
                aria-label="Hedia Zadeh smiling at her desk"
                className="w-full aspect-[380/604] h-auto block"
              >
                <image
                  href="/assets/aistudio/image_2f1ade40.png"
                  width="1807"
                  height="825"
                />
              </svg>

              {/* Subtle Bottom Plum Gradient Scrim + Unboxed Caption */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-[#451931]/90 via-[#451931]/40 to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 text-[#F4E8D8]">
                <span className="font-sans text-[13px] font-semibold uppercase tracking-[0.1em] text-[#F4E8D8]">
                  75% Open Rate <span aria-hidden="true">·</span> 14K+
                  Followers
                </span>
                <span aria-hidden="true" className="text-[#F4E8D8]/85 text-[15px]">
                  ✦
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
