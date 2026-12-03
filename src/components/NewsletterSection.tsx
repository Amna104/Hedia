import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const NewsletterSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [headingSettled, setHeadingSettled] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  // Subtle mouse tilt on portrait card (desktop fine pointer only)
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 160, damping: 24 });
  const tiltY = useSpring(rawTiltY, { stiffness: 160, damping: 24 });
  const frameX = useTransform(tiltY, [-4, 4], [-5, 5]);
  const frameY = useTransform(tiltX, [-4, 4], [5, -5]);

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const active = shouldReduceMotion || isInView || forceVisible;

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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = firstName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter your first name.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubscribed(true);
  };

  const handleReset = () => {
    setSubscribed(false);
    setError(null);
    setFirstName('');
    setEmail('');
  };

  return (
    <section
      id="newsletter"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#F4E8D8] text-[#451931] pt-[clamp(48px,5.5vw,68px)] pb-[clamp(88px,8vw,108px)]"
    >
      {/* Seamless 64px top curving SVG wave in cream overlapping plum FinalCtaSection */}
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

      {/* Ambient Depth Layer: warm cream canvas with soft tan/plum blobs & subtle dot matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            <motion.div
              className={`absolute -top-[100px] right-[6%] w-[380px] h-[380px] md:w-[540px] md:h-[540px] rounded-full bg-[#451931]/[0.06] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -36, 20, 0],
                      y: [0, 26, -16, 0],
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
              className={`absolute -bottom-[120px] -left-[8%] w-[420px] h-[420px] md:w-[560px] md:h-[560px] rounded-full bg-[#451931]/[0.05] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 38, -18, 0],
                      y: [0, -24, 18, 0],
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

        <div
          className="absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              'radial-gradient(circle, #451931 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]">
        {/* Editorial Dispatch Top Hairline Bar */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: EASE_OUT }}
          className="problem-reveal-safety mb-6 md:mb-8"
        >
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#451931]/20">
            <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#451931]/80 flex items-center gap-2">
              <span aria-hidden="true" className="text-[#451931]/75">
                ✦
              </span>
              <span>THE NEWSLETTER</span>
            </p>
            <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#451931]">
              WEEKLY NEWSLETTER
            </p>
          </div>
        </motion.div>

        {/* Two-Column Editorial Split: Inside Scoop Copy + Signup Stack on Left, Blazer Portrait on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center">
          {/* Left Column: Title, Editorial Pitch & Signup Stack */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.75,
              ease: EASE_OUT,
            }}
            className="problem-reveal-safety flex flex-col items-start text-left"
          >
            <SplitReveal
              as="h2"
              label="Inside Scoop"
              className="font-heading font-extrabold text-[44px] sm:text-[56px] lg:text-[64px] leading-[0.98] tracking-[-0.03em] text-[#451931]"
              onRevealComplete={() => setHeadingSettled(true)}
              lines={[
                'Inside',
                <>
                  <span className="relative inline-block">
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-[-4px] bottom-[4%] h-[34%] rounded-[4px] bg-[#C4A47C]/[0.45] origin-left z-0"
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
                    <span className="relative z-10">Scoop</span>
                  </span>
                </>,
              ]}
            />

            <div className="mt-5 space-y-3.5 max-w-[560px] font-sans text-[17px] sm:text-[18px] leading-[1.6] text-[#451931]/90">
              <p>
                Imagine what I post on my LinkedIn, but juicier. The honest
                stories, personal branding lessons, psychology behind
                visibility, and BTS thoughts that don&apos;t always make it onto
                my feed.
              </p>

              <p>
                I&apos;ll share what&apos;s worked, what hasn&apos;t, and the
                little things that can make a big difference in how you&apos;re
                seen, remembered, and recognised.
              </p>

              <p>
                Part personal diary. Part strategy. Always something to take
                away.
              </p>

              <p className="font-bold text-[#451931] pt-1 text-pretty">
                <strong className="inline font-bold">
                  Welcome to the Inside Scoop
                </strong>{' '}
                <Mail
                  aria-hidden="true"
                  className="inline-block w-4 h-4 text-[#451931]/80 align-text-bottom"
                />
              </p>
            </div>

            {/* Stacked Newsletter Form Framed in Deep Plum on Cream */}
            <div className="mt-6 w-full max-w-[460px]">
              <AnimatePresence mode="wait" initial={false}>
                {subscribed ? (
                  <motion.div
                    key="subscribed"
                    role="status"
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.28,
                      ease: EASE_OUT,
                    }}
                    className="rounded-[20px] bg-[#451931] border border-[#F4E8D8]/35 p-6 shadow-[0_24px_60px_rgba(69,25,49,0.24)] space-y-3"
                  >
                    <div className="flex items-center gap-2.5 text-[#F4E8D8]">
                      <CheckCircle2
                        aria-hidden="true"
                        className="w-5 h-5 shrink-0"
                      />
                      <p className="font-heading font-bold text-[20px] text-[#F4E8D8]">
                        You&apos;re on the list, {firstName.trim()}!
                      </p>
                    </div>
                    <p className="font-sans text-[16px] leading-[1.55] text-[#F4E8D8]/85">
                      Welcome to the Inside Scoop. Weekly notes will land at{' '}
                      <strong className="font-semibold text-[#F4E8D8]">
                        {email.trim()}
                      </strong>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 font-sans text-[15px] font-semibold text-[#F4E8D8] hover:text-[#F4E8D8]/80 underline underline-offset-4 cursor-pointer"
                    >
                      Subscribe another email
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={shouldReduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-[20px] bg-[#451931] border border-[#F4E8D8]/25 p-3.5 sm:p-4 shadow-[0_24px_60px_rgba(69,25,49,0.22)] space-y-2.5"
                  >
                    <div>
                      <label htmlFor="newsletter-first-name" className="sr-only">
                        First name
                      </label>
                      <input
                        id="newsletter-first-name"
                        type="text"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="First name"
                        required
                        aria-invalid={Boolean(error && !firstName.trim())}
                        aria-describedby={error ? 'newsletter-error' : undefined}
                        className="w-full min-h-[48px] rounded-[12px] bg-[#F4E8D8] border border-[#451931]/20 px-4 py-3 font-sans text-[16px] text-[#451931] placeholder:text-[#451931]/65 focus:border-[#451931] transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="newsletter-email" className="sr-only">
                        Email
                      </label>
                      <input
                        id="newsletter-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Email"
                        required
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? 'newsletter-error' : undefined}
                        className="w-full min-h-[48px] rounded-[12px] bg-[#F4E8D8] border border-[#451931]/20 px-4 py-3 font-sans text-[16px] text-[#451931] placeholder:text-[#451931]/65 focus:border-[#451931] transition-colors"
                      />
                    </div>

                    {error && (
                      <p
                        id="newsletter-error"
                        role="alert"
                        className="flex items-center gap-1.5 px-1 font-sans text-[15px] font-medium text-[#F4E8D8]"
                      >
                        <AlertCircle
                          aria-hidden="true"
                          className="w-4 h-4 shrink-0"
                        />
                        <span>{error}</span>
                      </p>
                    )}

                    <button
                      id="newsletter-cta-button"
                      type="submit"
                      className="group hero-btn-primary w-full min-h-[52px] rounded-[12px] bg-[#F4E8D8] hover:bg-[#F4E8D8]/90 text-[#451931] font-heading font-extrabold text-[16px] uppercase tracking-[0.06em] px-5 py-3.5 inline-flex items-center justify-center gap-2 shadow-[0_10px_26px_rgba(69,25,49,0.3)] cursor-pointer transition-colors"
                    >
                      <span>GET THE INSIDE SCOOP</span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[5px]"
                      >
                        →
                      </span>
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              <p className="mt-3 text-center font-sans text-[15px] font-medium text-[#451931]/75">
                No spammy nonsense. Unsubscribe whenever.
              </p>
            </div>
          </motion.div>

          {/* Right Column: Editorial Blazer Portrait Card */}
          <motion.div
            ref={photoRef}
            onMouseMove={handlePhotoMouseMove}
            onMouseLeave={handlePhotoMouseLeave}
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }
            }
            animate={
              active
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.97 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.8,
              delay: shouldReduceMotion ? 0 : 0.12,
              ease: EASE_OUT,
            }}
            className="problem-reveal-safety relative w-full max-w-[330px] sm:max-w-[380px] mx-auto lg:ml-auto lg:mr-0"
          >
            {/* Offset Architectural Hairline Backplate */}
            <motion.div
              aria-hidden="true"
              style={
                canHoverPointer && !shouldReduceMotion
                  ? { x: frameX, y: frameY }
                  : undefined
              }
              className="pointer-events-none absolute -inset-[10px] translate-x-2 translate-y-2 rounded-[28px] border border-[#451931]/35 z-0 will-change-transform"
            />

            {/* Framed Portrait Surface */}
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
              className="relative z-10 rounded-[24px] overflow-hidden bg-[#451931] border-2 border-[#451931] shadow-[0_28px_68px_rgba(69,25,49,0.28)] pt-5 px-4 pb-0 will-change-transform"
            >
              {/* Unboxed Editorial Corner Tag */}
              <div className="flex items-center justify-between px-1 pb-2">
                <span className="font-sans text-[13px] font-semibold uppercase tracking-[0.1em] text-[#F4E8D8]">
                  INSIDE SCOOP
                </span>
                <span
                  aria-hidden="true"
                  className="text-[#F4E8D8]/80 text-[15px] leading-none"
                >
                  ✦
                </span>
              </div>

              <svg
                viewBox="674 194 246 344"
                role="img"
                aria-label="Hedia Zadeh wearing a beige blazer, smiling warmly"
                className="w-full aspect-[246/344] h-auto block"
              >
                <image
                  href="/assets/aistudio/image_aed983f4.png"
                  width="1287"
                  height="760"
                />
              </svg>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
