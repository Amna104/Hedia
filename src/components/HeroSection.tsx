import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { scrollToSection } from '../utils/smoothScroll';
import { HeroTrustBand } from './HeroTrustBand';
import { SplitReveal } from './SplitReveal';
import hediaPortrait from '../images/hedia-portrait.webp';

const H1_EASE = [0.22, 1, 0.36, 1] as const;

interface HeroSectionProps {
  heroReady?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ heroReady = true }) => {
  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [h1Settled, setH1Settled] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { shouldReduceMotion, shouldAnimateLoop } = useActiveViewport(
    heroRef,
    true
  );
  const ctaWrapRef = useRef<HTMLDivElement>(null);

  // Desktop mouse parallax values (portrait depth planes + ambient background blobs)
  const rawPhotoX = useMotionValue(0);
  const rawPhotoY = useMotionValue(0);
  const rawInnerImgX = useMotionValue(0);
  const rawInnerImgY = useMotionValue(0);

  const rawBlob1X = useMotionValue(0);
  const rawBlob1Y = useMotionValue(0);
  const rawBlob2X = useMotionValue(0);
  const rawBlob2Y = useMotionValue(0);
  const rawBlob3X = useMotionValue(0);
  const rawBlob3Y = useMotionValue(0);

  const photoX = useSpring(rawPhotoX, { stiffness: 110, damping: 22, mass: 0.7 });
  const photoY = useSpring(rawPhotoY, { stiffness: 110, damping: 22, mass: 0.7 });
  const innerImgX = useSpring(rawInnerImgX, { stiffness: 100, damping: 22, mass: 0.75 });
  const innerImgY = useSpring(rawInnerImgY, { stiffness: 100, damping: 22, mass: 0.75 });

  const blob1X = useSpring(rawBlob1X, { stiffness: 55, damping: 24, mass: 1 });
  const blob1Y = useSpring(rawBlob1Y, { stiffness: 55, damping: 24, mass: 1 });
  const blob2X = useSpring(rawBlob2X, { stiffness: 50, damping: 24, mass: 1.1 });
  const blob2Y = useSpring(rawBlob2Y, { stiffness: 50, damping: 24, mass: 1.1 });
  const blob3X = useSpring(rawBlob3X, { stiffness: 48, damping: 25, mass: 1.15 });
  const blob3Y = useSpring(rawBlob3Y, { stiffness: 48, damping: 25, mass: 1.15 });

  // Magnetic primary CTA motion values
  const rawMagX = useMotionValue(0);
  const rawMagY = useMotionValue(0);
  const magX = useSpring(rawMagX, { stiffness: 260, damping: 20 });
  const magY = useSpring(rawMagY, { stiffness: 260, damping: 20 });

  useEffect(() => {
    setCanHoverPointer(
      window.matchMedia('(pointer: fine) and (hover: hover)').matches
    );
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      !canHoverPointer ||
      shouldReduceMotion ||
      !heroRef.current ||
      window.innerWidth < 1024
    ) {
      return;
    }
    const rect = heroRef.current.getBoundingClientRect();
    const normX = Math.max(
      -1,
      Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)
    );
    const normY = Math.max(
      -1,
      Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)
    );

    rawPhotoX.set(normX * 14);
    rawPhotoY.set(normY * 12);
    rawInnerImgX.set(-normX * 8);
    rawInnerImgY.set(-normY * 6);

    rawBlob1X.set(normX * 24);
    rawBlob1Y.set(normY * 18);
    rawBlob2X.set(-normX * 34);
    rawBlob2Y.set(-normY * 24);
    rawBlob3X.set(normX * 26);
    rawBlob3Y.set(-normY * 20);
  };

  const handleHeroMouseLeave = () => {
    rawPhotoX.set(0);
    rawPhotoY.set(0);
    rawInnerImgX.set(0);
    rawInnerImgY.set(0);

    rawBlob1X.set(0);
    rawBlob1Y.set(0);
    rawBlob2X.set(0);
    rawBlob2Y.set(0);
    rawBlob3X.set(0);
    rawBlob3Y.set(0);
  };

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

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    e.preventDefault();
    scrollToSection(targetId);
  };

  const heroEnter = heroReady || forceVisible;

  return (
    <section
      id="top"
      ref={heroRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative w-full bg-[#451931] text-[#F4E8D8] pt-[96px] sm:pt-[104px] md:pt-[112px] lg:pt-[120px] pb-[48px] sm:pb-[56px] lg:pb-[64px] overflow-x-clip"
    >
      {/* Ambient Depth Layer: subtle drifting blobs with mouse parallax + radial dot grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        <motion.div
          style={
            canHoverPointer && !shouldReduceMotion
              ? { x: blob1X, y: blob1Y }
              : undefined
          }
          className="absolute -top-[16%] -left-[10%] w-[520px] h-[520px] md:w-[680px] md:h-[680px] will-change-transform"
        >
          <motion.div
            className={`w-full h-full rounded-full bg-[#5A2B45] opacity-75 blur-[80px] md:blur-[125px] ${
              shouldAnimateLoop ? 'will-change-transform' : ''
            }`}
            animate={
              shouldAnimateLoop
                ? {
                    x: [0, 52, -22, 0],
                    y: [0, -34, 28, 0],
                    scale: [1, 1.07, 0.96, 1],
                  }
                : undefined
            }
            transition={{
              duration: 24,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          />
        </motion.div>

        <motion.div
          style={
            canHoverPointer && !shouldReduceMotion
              ? { x: blob2X, y: blob2Y }
              : undefined
          }
          className="absolute top-[4%] right-[-8%] w-[460px] h-[460px] md:w-[600px] md:h-[600px] will-change-transform"
        >
          <motion.div
            className={`w-full h-full rounded-full bg-[#C4A47C]/[0.20] blur-[80px] md:blur-[125px] ${
              shouldAnimateLoop ? 'will-change-transform' : ''
            }`}
            animate={
              shouldAnimateLoop
                ? {
                    x: [0, -48, 24, 0],
                    y: [0, 36, -22, 0],
                    scale: [1, 0.95, 1.06, 1],
                  }
                : undefined
            }
            transition={{
              duration: 28,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          />
        </motion.div>

        <motion.div
          style={
            canHoverPointer && !shouldReduceMotion
              ? { x: blob3X, y: blob3Y }
              : undefined
          }
          className="hidden md:block absolute bottom-[-14%] left-[22%] w-[480px] h-[480px] md:w-[620px] md:h-[620px] will-change-transform"
        >
          <motion.div
            className={`w-full h-full rounded-full bg-[#7A3A5C]/[0.40] blur-[120px] ${
              shouldAnimateLoop ? 'will-change-transform' : ''
            }`}
            animate={
              shouldAnimateLoop
                ? {
                    x: [0, 38, -32, 0],
                    y: [0, -30, 22, 0],
                    scale: [1, 1.05, 0.95, 1],
                  }
                : undefined
            }
            transition={{
              duration: 22,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          />
        </motion.div>

        <div className="dotted-grid-cream absolute inset-0 opacity-70" />
      </div>

      {/* Main Content Container (Matched to 1120px Site Grid & Navbar) */}
      <div className="relative z-10 w-full max-w-[1120px] mx-auto px-[20px] sm:px-[24px] md:px-[48px] overflow-visible">
        {/* Responsive CSS Grid Balancing Left Copy & Right Portrait (360px–1920px) */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.12fr)_minmax(270px,0.88fr)] lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] items-center gap-y-6 sm:gap-y-7 md:gap-x-6 md:gap-y-4 lg:gap-x-8 lg:gap-y-5 xl:gap-x-10 overflow-visible">
          {/* Grid Area 1: Kicker & 3-Line Display Headline */}
          <div className="min-w-0 flex flex-col items-start row-start-1 md:col-start-1 md:row-start-1 md:self-end">
            {/* Unboxed Editorial Kicker */}
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-[1.5px] w-7 bg-[#C4A47C] shrink-0"
              />
              <p className="type-label text-left">
                LINKEDIN PERSONAL BRANDING <span aria-hidden="true">·</span> FOR
                FEMALE FOUNDERS
              </p>
            </div>

            {/* Primary Display H1 (3 Crisp Editorial Lines) */}
            <SplitReveal
              as="h1"
              label="You built the expertise. Now let's make sure people SEE it."
              className="font-heading font-extrabold leading-[1.06] tracking-[-0.025em] text-[#F4E8D8] mt-3 sm:mt-4 w-full text-[clamp(23px,6.8vw,40px)] sm:text-[clamp(34px,5.4vw,44px)] md:text-[clamp(26px,3.3vw,34px)] lg:text-[clamp(35px,3.6vw,48px)]"
              ready={heroReady}
              immediate={true}
              onRevealComplete={() => setH1Settled(true)}
              lines={[
                <span key="l1" className="whitespace-nowrap">
                  You built the expertise.
                </span>,
                <span key="l2" className="whitespace-nowrap">
                  Now let&apos;s make sure
                </span>,
                <span key="l3" className="whitespace-nowrap">
                  people{' '}
                  <span className="relative inline-block">
                    <span className="text-[#E3CFA8]">SEE</span>
                    <motion.span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[4px] h-[4px] rounded-full bg-[#C4A47C] origin-left will-change-transform"
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { scaleX: 0 }
                      }
                      animate={
                        h1Settled || forceVisible
                          ? { scaleX: 1, opacity: 1 }
                          : shouldReduceMotion
                            ? { opacity: heroEnter ? 1 : 0 }
                            : { scaleX: 0 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0.3 : 0.6,
                        ease: H1_EASE,
                      }}
                    />
                  </span>{' '}
                  it.
                </span>,
              ]}
            />
          </div>

          {/* Grid Area 2: Sub-Headline, Positioning Statement & CTAs */}
          <div className="min-w-0 flex flex-col items-start row-start-3 md:col-start-1 md:row-start-2 md:self-start">
            {/* Main Value Proposition */}
            <p className="font-sans text-[16.5px] sm:text-[18px] lg:text-[18.5px] leading-[1.58] text-[#F4E8D8]/92 max-w-[540px]">
              I help female founders turn what they know into a LinkedIn presence
              that brings{' '}
              <strong className="font-semibold text-[#F4E8D8]">
                clients, invites and opportunities
              </strong>{' '}
              to them. Without posting every day, and without sounding like a
              LinkedIn person.
            </p>

            {/* Concise Positioning Statement */}
            <div className="mt-[12px] sm:mt-[14px] max-w-[540px] space-y-1">
              <p className="font-sans text-[16px] sm:text-[17px] lg:text-[17.5px] font-semibold leading-[1.5] text-[#E3CFA8]">
                I&apos;m a marketer first, not a content creator. I don&apos;t
                sell posts, I build demand.
              </p>
              <p className="font-sans text-[15.5px] sm:text-[16px] leading-[1.5] text-[#F4E8D8]/85">
                Strategy <span aria-hidden="true">·</span> 1:1 coaching{' '}
                <span aria-hidden="true">·</span> ghostwriting — all rooted in
                psychology.
              </p>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-[20px] sm:mt-[22px] w-full flex flex-col sm:flex-row sm:items-center gap-[14px] sm:gap-[24px]">
              <motion.div
                ref={ctaWrapRef}
                onMouseMove={handleCtaMouseMove}
                onMouseLeave={handleCtaMouseLeave}
                style={
                  canHoverPointer && !shouldReduceMotion
                    ? { x: magX, y: magY }
                    : undefined
                }
                className="w-full sm:w-auto will-change-transform"
              >
                <a
                  id="hero-primary-cta"
                  href="#contact"
                  onClick={(e) => handleAnchorClick(e, 'contact')}
                  className="group btn-primary hero-btn-primary w-full sm:w-auto px-[24px] sm:px-[32px] py-[15px] sm:py-[17px] text-[16px] sm:text-[18px] shadow-[0_14px_34px_rgba(20,5,13,0.45)]"
                >
                  <span>Book a free intro call</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[6px]"
                  >
                    →
                  </span>
                </a>
              </motion.div>

              <a
                id="hero-secondary-cta"
                href="#newsletter"
                onClick={(e) => handleAnchorClick(e, 'newsletter')}
                className="group inline-flex items-center justify-center sm:justify-start gap-2 text-[#F4E8D8] font-sans font-medium text-[16px] sm:text-[18px] leading-[1.4] no-underline cursor-pointer whitespace-nowrap"
              >
                <span className="relative py-0.5">
                  <span>Join my newsletter</span>
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#C4A47C] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[4px]"
                >
                  →
                </span>
              </a>
            </div>
          </div>

          {/* Grid Area 3: Tightly Cropped Cutout Portrait with Natural Studio Lighting Falloff */}
          <div className="w-full flex items-center justify-center md:justify-end row-start-2 md:col-start-2 md:row-start-1 md:row-span-2 md:self-center md:pt-2 lg:pt-3 overflow-visible">
            <div className="relative w-full max-w-[290px] min-[400px]:max-w-[330px] sm:max-w-[375px] md:max-w-[295px] lg:max-w-[385px] xl:max-w-[410px] aspect-[596/752] flex items-center justify-center overflow-visible">
              {/* Soft Studio Backdrop Falloff Behind Portrait (Natural Mulberry + Subtle Warmth) */}
              <motion.div
                aria-hidden="true"
                style={
                  canHoverPointer && !shouldReduceMotion
                    ? { x: photoX, y: photoY }
                    : undefined
                }
                className="pointer-events-none absolute -inset-10 sm:-inset-16 rounded-full bg-[radial-gradient(ellipse_at_50%_42%,rgba(122,58,92,0.55)_0%,rgba(196,164,124,0.14)_36%,rgba(90,43,69,0.22)_60%,transparent_76%)] blur-3xl will-change-transform"
              />

              {/* Transparent Cutout Portrait with Grounded Studio Shadow */}
              <motion.div
                style={
                  canHoverPointer && !shouldReduceMotion
                    ? { x: innerImgX, y: innerImgY }
                    : undefined
                }
                initial={false}
                animate={
                  heroEnter
                    ? { opacity: 1, scale: 1, y: 0 }
                    : { opacity: 1, scale: 1, y: 0 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.5,
                  ease: H1_EASE,
                }}
                className="relative z-10 w-full h-full will-change-transform"
              >
                <img
                  src={hediaPortrait}
                  alt="Hedia Zadeh, LinkedIn personal brand strategist"
                  width={596}
                  height={752}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="block w-full h-full object-contain object-top contrast-[1.03] saturate-[0.98] [mask-image:linear-gradient(to_bottom,#000_86%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,#000_86%,transparent_100%)] drop-shadow-[0_24px_38px_rgba(20,4,12,0.52)]"
                />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Modern Trust & Authority Section */}
        <HeroTrustBand
          canHoverPointer={canHoverPointer}
          shouldReduceMotion={shouldReduceMotion}
          shouldAnimateLoop={shouldAnimateLoop}
          forceVisible={forceVisible}
        />
      </div>
    </section>
  );
};
