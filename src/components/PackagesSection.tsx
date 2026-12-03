import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { Check } from 'lucide-react';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { scrollToSection } from '../utils/smoothScroll';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type PackageId = 'intensive' | 'foundations' | 'partnership';

interface PackageDef {
  id: PackageId;
  number: string;
  stageLabel: string;
  matchPrompt: string;
  title: string;
  price: string;
  priceSuffix?: string;
  cadenceSummary: string;
  badgeText?: string;
  subtitlePrimary?: string;
  subtitleItalic?: string;
  featured?: boolean;
  features: React.ReactNode[];
  ctaLabel: string;
}

const PACKAGES: PackageDef[] = [
  {
    id: 'intensive',
    number: '01',
    stageLabel: 'THE RESET',
    matchPrompt: 'I need a profile reset',
    title: 'POSITIONING INTENSIVE',
    price: '£215',
    cadenceSummary: 'One 1:1 call · Strategy deck in 3 days',
    subtitleItalic: 'Your profile and headline, finally saying the right thing.',
    features: [
      <>
        I review your profile{' '}
        <strong className="inline font-bold">before</strong> we meet.
      </>,
      <>
        <strong className="inline font-bold">One</strong> focused 1:1 call on
        what you want to be known for.
      </>,
      <>
        Your own strategy deck within{' '}
        <strong className="inline font-bold">3 days</strong>: positioning,
        headline options, an About framework and a profile checklist.
      </>,
    ],
    ctaLabel: 'Book your Intensive',
  },
  {
    id: 'foundations',
    number: '02',
    stageLabel: 'SELF-RUN SYSTEM',
    matchPrompt: 'I want a plan I can run',
    title: 'FOUNDATIONS',
    price: '£525',
    cadenceSummary: '2 calls · Plan in 2 weeks · Day 30 check-in',
    featured: true,
    badgeText: 'Best place to start.',
    features: [
      <>
        <strong className="inline font-bold">
          Everything in the Intensive
        </strong>
        .
      </>,
      <>
        <strong className="inline font-bold">
          Your pillars and a bank of stories only you can tell.
        </strong>
      </>,
      <>
        A <strong className="inline font-bold">30-day</strong> content roadmap
      </>,
      <>
        A <strong className="inline font-bold">follow-up call</strong> together.
      </>,
      <>
        Your <strong className="inline font-bold">content toolkit</strong> to
        keep.
      </>,
    ],
    ctaLabel: 'Book your Foundations',
  },
  {
    id: 'partnership',
    number: '03',
    stageLabel: 'DONE FOR YOU',
    matchPrompt: 'Write & manage it for me',
    title: 'THE PARTNERSHIP',
    price: '£1,200',
    priceSuffix: '/mo',
    cadenceSummary: 'Up to 8 posts/mo · 3 months minimum',
    subtitlePrimary: 'You talk, I write.',
    features: [
      <>
        <strong className="inline font-bold">Everything in Foundations</strong>,
        plus <strong className="inline font-bold">up to 8 posts</strong>{' '}
        written for you each month.
      </>,
      <>
        Deep research and analysis to get your{' '}
        <strong className="inline font-bold">tone of voice</strong> right.
      </>,
      <>
        <strong className="inline font-bold">A monthly strategy call</strong>{' '}
        and a mini report on what&apos;s working.
      </>,
      <>
        <strong className="inline font-bold">Direct access</strong> in DMs,{' '}
        <strong className="inline font-bold">weekly</strong> check-ins.
      </>,
    ],
    ctaLabel: 'Enquire',
  },
];

interface PackageCardProps {
  pkg: PackageDef;
  index: number;
  isFocused: boolean;
  isDimmed: boolean;
  onSelectFocus: (id: PackageId) => void;
  canHoverPointer: boolean;
  reducedMotion: boolean;
  forceVisible: boolean;
}

const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  index,
  isFocused,
  isDimmed,
  onSelectFocus,
  canHoverPointer,
  reducedMotion,
  forceVisible,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLElement>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.18 });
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

  const handleBookClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    e.stopPropagation();
    scrollToSection('contact');
  };

  const isFeatured = Boolean(pkg.featured);
  const highlighted = isFocused || isHovered;

  return (
    <motion.div
      ref={cardRef}
      initial={reducedMotion ? false : { opacity: 0, y: 40, scale: 0.97 }}
      animate={
        active
          ? {
              opacity: isDimmed ? 0.78 : 1,
              y: 0,
              scale: isFocused && !reducedMotion ? 1.015 : 1,
            }
          : { opacity: 0, y: 40, scale: 0.97 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.7,
        delay: reducedMotion ? 0 : index * 0.1,
        ease: EASE_OUT,
      }}
      className={`h-full problem-reveal-safety ${
        isFeatured ? 'lg:-translate-y-4 z-10' : 'z-0'
      }`}
    >
      <motion.article
        ref={surfaceRef}
        onClick={() => onSelectFocus(pkg.id)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={
          canHoverPointer && !reducedMotion
            ? { y: isHovered ? -8 : 0 }
            : undefined
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={`relative flex flex-col h-full rounded-[26px] p-[28px] sm:p-[32px] xl:p-[38px] overflow-hidden cursor-pointer transition-[border-color,box-shadow] duration-300 ${
          isFeatured
            ? 'bg-[#F4E8D8] text-[#451931] border-2 border-[#F4E8D8] shadow-[0_32px_84px_rgba(69,25,49,0.62)]'
            : `bg-[#F4E8D8]/[0.07] backdrop-blur-md text-[#F4E8D8] border ${
                highlighted
                  ? 'border-[#F4E8D8]/65 shadow-[0_28px_68px_rgba(69,25,49,0.55)]'
                  : 'border-[#F4E8D8]/25 shadow-[0_18px_46px_rgba(69,25,49,0.34)]'
              }`
        }`}
      >
        {/* Architectural Top Rim Highlight */}
        {isFeatured ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-[#451931] via-[#451931]/65 to-[#451931]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-[#F4E8D8]/45 to-transparent"
          />
        )}

        {/* Ambient Inner Corner Glow on Dark Glass Cards */}
        {!isFeatured && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-[80px] -right-[80px] w-[220px] h-[220px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.12)_0%,transparent_70%)]"
          />
        )}

        {/* Desktop Hover Spotlight */}
        {canHoverPointer && !reducedMotion && (
          <motion.div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-0 w-[480px] h-[480px] rounded-full ${
              isFeatured
                ? 'bg-[radial-gradient(circle,rgba(69,25,49,0.08)_0%,transparent_66%)]'
                : 'bg-[radial-gradient(circle,rgba(244,232,216,0.12)_0%,transparent_66%)]'
            }`}
            style={{ x: spotTranslateX, y: spotTranslateY }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
        )}

        {/* Top Editorial Metadata Line (Unboxed, Zero Pills) */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <p
            className={`font-sans text-[12.5px] font-bold uppercase tracking-[0.08em] whitespace-nowrap ${
              isFeatured ? 'text-[#451931]/75' : 'text-[#F4E8D8]/75'
            }`}
          >
            {pkg.number} <span aria-hidden="true">·</span> {pkg.stageLabel}
          </p>

          {pkg.badgeText && (
            <span className="font-sans text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#451931] inline-flex items-center gap-1 whitespace-nowrap">
              <span aria-hidden="true" className="text-[#451931]">
                ✦
              </span>
              <span>Recommended</span>
            </span>
          )}
        </div>

        {/* Tier Name + Oversized Tabular Price Lockup */}
        <div className="relative z-10 mt-4">
          <h3
            className={`font-heading font-extrabold text-[22px] sm:text-[24px] leading-[1.18] tracking-[-0.02em] uppercase ${
              isFeatured ? 'text-[#451931]' : 'text-[#F4E8D8]'
            }`}
          >
            {pkg.title}
          </h3>

          <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
            <span
              className={`font-heading font-extrabold text-[40px] sm:text-[46px] leading-none tracking-[-0.03em] ${
                isFeatured ? 'text-[#451931]' : 'text-[#F4E8D8]'
              }`}
            >
              {pkg.price}
            </span>
            {pkg.priceSuffix && (
              <span
                className={`font-heading font-bold text-[20px] sm:text-[22px] ${
                  isFeatured ? 'text-[#451931]/75' : 'text-[#F4E8D8]/75'
                }`}
              >
                {pkg.priceSuffix}
              </span>
            )}
          </div>

          <p
            className={`mt-2 font-sans text-[13px] font-semibold uppercase tracking-[0.1em] ${
              isFeatured ? 'text-[#451931]/75' : 'text-[#F4E8D8]/80'
            }`}
          >
            {pkg.cadenceSummary}
          </p>
        </div>

        {/* Tagline / Positioning Copy */}
        <div className="relative z-10 mt-5 min-h-[54px] space-y-1">
          {pkg.badgeText && (
            <p className="font-sans font-bold text-[17px] leading-[1.45] text-[#451931]">
              {pkg.badgeText}
            </p>
          )}
          {pkg.subtitlePrimary && (
            <p
              className={`font-sans font-normal text-[16px] leading-[1.55] ${
                isFeatured ? 'text-[#451931]/90' : 'text-[#F4E8D8]/90'
              }`}
            >
              {pkg.subtitlePrimary}
            </p>
          )}
          {pkg.subtitleItalic && (
            <p
              className={`font-sans italic text-[16px] leading-[1.55] ${
                isFeatured ? 'text-[#451931]/80' : 'text-[#F4E8D8]/85'
              }`}
            >
              {pkg.subtitleItalic}
            </p>
          )}
        </div>

        {/* Hairline Divider */}
        <motion.div
          aria-hidden="true"
          className={`relative z-10 w-full h-[1px] my-6 origin-left ${
            isFeatured ? 'bg-[#451931]/15' : 'bg-[#F4E8D8]/25'
          }`}
          initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
          animate={active ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.75,
            delay: reducedMotion ? 0 : 0.16 + index * 0.1,
            ease: EASE_OUT,
          }}
        />

        {/* Deliverables Checklist */}
        <ul className="relative z-10 flex-1 space-y-3.5">
          {pkg.features.map((feature, fIdx) => (
            <li
              key={fIdx}
              className={`flex items-start gap-3 font-sans font-normal text-[16px] leading-[1.55] ${
                isFeatured ? 'text-[#451931]' : 'text-[#F4E8D8]/95'
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-[4px] w-[19px] h-[19px] rounded-[5px] shrink-0 flex items-center justify-center ${
                  isFeatured
                    ? 'bg-[#451931] text-[#F4E8D8]'
                    : 'bg-[#F4E8D8]/[0.14] border border-[#F4E8D8]/45 text-[#F4E8D8]'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.75]" />
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        {/* Bottom-Pinned Full-Width CTA */}
        <div className="relative z-10 mt-8 pt-2">
          <a
            id={`package-cta-${pkg.id}`}
            href="#contact"
            onClick={handleBookClick}
            className={`group w-full justify-center whitespace-nowrap !text-[16px] sm:!text-[17px] !py-[15px] !px-[24px] ${
              isFeatured
                ? 'btn-primary-inverted hero-btn-primary shadow-[0_12px_28px_rgba(69,25,49,0.28)]'
                : 'btn-primary hero-btn-primary shadow-[0_10px_26px_rgba(69,25,49,0.32)]'
            }`}
          >
            <span>{pkg.ctaLabel}</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[6px]"
            >
              →
            </span>
          </a>
        </div>
      </motion.article>
    </motion.div>
  );
};

export const PackagesSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [headingSettled, setHeadingSettled] = useState(false);
  const [focusedPackage, setFocusedPackage] = useState<PackageId | null>(null);

  const isHeadingInView = useInView(headingRef, { once: true, amount: 0.35 });
  const headingActive = shouldReduceMotion || isHeadingInView || forceVisible;

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const handleTogglePackageFocus = (id: PackageId) => {
    setFocusedPackage((prev) => (prev === id ? null : id));
  };

  const handleFooterCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToSection('contact');
  };

  return (
    <section
      id="packages"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#451931] text-[#F4E8D8] pt-[clamp(48px,5.5vw,68px)] pb-[clamp(88px,8vw,108px)]"
    >
      {/* Seamless 64px top curving SVG wave in plum overlapping cream ProofSection */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute left-0 right-0 -top-[63px] h-[64px] w-full z-20 block"
      >
        <path
          d="M0,22 C420,66 1020,0 1440,42 L1440,64 L0,64 Z"
          fill="#451931"
        />
      </svg>

      {/* Ambient Depth Layer: soft plum/tan blobs + architectural ring + dotted grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            <motion.div
              className={`absolute -top-[10%] -left-[10%] w-[460px] h-[460px] md:w-[640px] md:h-[640px] rounded-full bg-[#F4E8D8]/[0.06] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 46, -22, 0],
                      y: [0, 34, -18, 0],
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
              className={`absolute -bottom-[14%] -right-[10%] w-[440px] h-[440px] md:w-[600px] md:h-[600px] rounded-full bg-[#F4E8D8]/[0.05] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -44, 24, 0],
                      y: [0, -30, 20, 0],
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

            <div className="hidden md:block absolute top-[26%] left-1/2 -translate-x-1/2 w-[560px] h-[440px] rounded-full bg-[#F4E8D8]/[0.08] blur-[140px]" />
          </>
        )}

        {/* Subtle Architectural Orbital Hairline Behind Center Tier */}
        <div className="hidden lg:block absolute top-[56%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[820px] rounded-full border border-[#F4E8D8]/[0.10]" />

        <div className="dotted-grid-cream absolute inset-0" />
      </div>

      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]">
        {/* Header Block */}
        <div
          ref={headingRef}
          className="max-w-[840px] mx-auto text-center mb-[28px] md:mb-[36px]"
        >
          <p className="type-label">SERVICES &amp; PACKAGES</p>

          <SplitReveal
            as="h2"
            label="Let's turn what you know into what you're known for."
            className="type-h2 text-[#F4E8D8] mt-3"
            onRevealComplete={() => setHeadingSettled(true)}
            lines={[
              'Let’s turn what you know',
              <>
                into what you’re{' '}
                <span className="relative inline-block">
                  <span>known for</span>
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 -bottom-[4px] h-[4px] bg-[#C4A47C] origin-left"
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
                </span>
                .
              </>,
            ]}
          />

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={
              headingActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.7,
              delay: shouldReduceMotion ? 0 : 0.25,
              ease: EASE_OUT,
            }}
            className="problem-reveal-safety mt-5 space-y-1.5 font-sans text-[17px] sm:text-[19px] leading-[1.6] text-[#F4E8D8]/95"
          >
            <p className="text-pretty">
              Your business has grown. Your name hasn&apos;t. Your profile still
              reads like a job, not a business.
            </p>
            <p className="text-pretty">
              <strong className="inline font-bold text-[#F4E8D8]">
                Three ways to fix that:
              </strong>{' '}
              A reset, a plan you can run yourself, or done for you.
            </p>
          </motion.div>

          {/* Interactive Goal Match Segmented Selector */}
          <div className="mt-6 flex justify-center">
            <div
              role="group"
              aria-label="Match a package to your goal"
              className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-[22px] sm:rounded-full bg-[#F4E8D8]/[0.06] border border-[#F4E8D8]/[0.14] p-1.5 backdrop-blur-md max-w-full"
            >
              <button
                type="button"
                onClick={() => setFocusedPackage(null)}
                aria-pressed={focusedPackage === null}
                className={`relative px-4 py-2 rounded-full font-sans text-[13px] font-bold uppercase tracking-[0.09em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  focusedPackage === null
                    ? 'text-[#451931]'
                    : 'text-[#F4E8D8]/85 hover:text-[#F4E8D8]'
                }`}
              >
                {focusedPackage === null && (
                  <motion.span
                    layoutId="package-selector-pill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-[#F4E8D8] shadow-[0_6px_18px_rgba(69,25,49,0.28)]"
                  />
                )}
                <span className="relative z-10">Compare all</span>
              </button>

              {PACKAGES.map((pkg) => {
                const isSelected = focusedPackage === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => handleTogglePackageFocus(pkg.id)}
                    aria-pressed={isSelected}
                    className={`relative px-4 py-2 rounded-full font-sans text-[13px] font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-[#451931]'
                        : 'text-[#F4E8D8]/85 hover:text-[#F4E8D8]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="package-selector-pill"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 32 }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[#F4E8D8] shadow-[0_6px_18px_rgba(69,25,49,0.28)]"
                      />
                    )}
                    <span className="relative z-10">{pkg.matchPrompt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Column Contrast-Layered Packages Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 xl:gap-6 items-stretch lg:pt-5">
          {PACKAGES.map((pkg, idx) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              index={idx}
              isFocused={focusedPackage === pkg.id}
              isDimmed={focusedPackage !== null && focusedPackage !== pkg.id}
              onSelectFocus={handleTogglePackageFocus}
              canHoverPointer={canHoverPointer}
              reducedMotion={shouldReduceMotion}
              forceVisible={forceVisible}
            />
          ))}
        </div>

        {/* Quiet Editorial Guidance Strip */}
        <p className="mt-7 md:mt-9 text-center font-sans text-[16px] sm:text-[17px] leading-[1.6] text-[#F4E8D8]/85">
          Not sure which option fits where you&apos;re at?{' '}
          <a
            href="#contact"
            onClick={handleFooterCtaClick}
            className="group relative inline-flex items-center gap-1 font-semibold text-[#F4E8D8] hover:text-[#F4E8D8]/80 underline underline-offset-4 transition-colors pb-[1px]"
          >
            <span>Book a free 15-min call</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[4px]"
            >
              →
            </span>
          </a>
        </p>
      </div>
    </section>
  );
};
