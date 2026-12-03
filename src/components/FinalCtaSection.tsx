import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const INTEREST_OPTIONS = [
  '15-min Intro Call',
  'Intensive (£215)',
  'Foundations (£525)',
  'Partnership (£1,200/mo)',
] as const;

type InterestOption = (typeof INTEREST_OPTIONS)[number];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FinalCtaSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [headingSettled, setHeadingSettled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Interactive Booking / Enquiry Form State
  const [selectedInterest, setSelectedInterest] =
    useState<InterestOption>('15-min Intro Call');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isCardInView = useInView(cardRef, { once: true, amount: 0.2 });
  const active = shouldReduceMotion || isCardInView || forceVisible;

  const rawSpotX = useMotionValue(0);
  const rawSpotY = useMotionValue(0);
  const spotX = useSpring(rawSpotX, { stiffness: 240, damping: 28 });
  const spotY = useSpring(rawSpotY, { stiffness: 240, damping: 28 });
  const spotTranslateX = useTransform(spotX, (v) => v - 260);
  const spotTranslateY = useTransform(spotY, (v) => v - 260);

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    rawSpotX.set(e.clientX - rect.left);
    rawSpotY.set(e.clientY - rect.top);
    if (!isHovered) setIsHovered(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('hello@hediazadeh.com');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setFormError('Please enter your name so Hedia knows who she is replying to.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError(null);
    setSubmitted(true);
  };

  const handleResetForm = () => {
    setSubmitted(false);
    setFormError(null);
    setNote('');
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#451931] text-[#F4E8D8] pt-[clamp(48px,5.5vw,68px)] pb-[clamp(88px,8vw,108px)]"
    >
      {/* Subtle Tan Architectural Hairline Separating FAQ and Final CTA */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 z-20 max-w-[1160px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]"
      >
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#F4E8D8]/25 to-transparent" />
      </div>

      {/* Ambient Depth Layer: luminous refraction orbs + orbital ring + radial grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            <motion.div
              className={`absolute -top-[18%] -left-[8%] w-[460px] h-[460px] md:w-[660px] md:h-[660px] rounded-full bg-[#F4E8D8]/[0.06] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 48, -22, 0],
                      y: [0, 32, -18, 0],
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

            {/* Cream Refraction Orb Positioned Behind Glass Shell & Form */}
            <motion.div
              className={`absolute top-[10%] right-[-4%] md:right-[6%] w-[360px] h-[360px] md:w-[540px] md:h-[540px] rounded-full bg-[#F4E8D8]/[0.09] blur-[80px] md:blur-[125px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -36, 20, 0],
                      y: [0, 26, -16, 0],
                      scale: [1, 1.06, 0.96, 1],
                    }
                  : undefined
              }
              transition={{
                duration: 24,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />

            <motion.div
              className={`absolute -bottom-[16%] left-[22%] w-[420px] h-[420px] md:w-[580px] md:h-[580px] rounded-full bg-[#F4E8D8]/[0.05] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -40, 22, 0],
                      y: [0, -28, 18, 0],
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

        {/* Subtle Architectural Ring Refracting Behind Glass Shell */}
        <div className="hidden md:block absolute top-1/2 left-[62%] -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full border border-[#F4E8D8]/[0.12]" />

        <div className="dotted-grid-cream absolute inset-0 opacity-75" />
      </div>

      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]">
        {/* Frosted Glassmorphism Split Booking Shell */}
        <motion.div
          ref={cardRef}
          onMouseMove={handleCardMouseMove}
          onMouseLeave={() => setIsHovered(false)}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.75, ease: EASE_OUT }}
          className="problem-reveal-safety relative rounded-[28px] sm:rounded-[32px] bg-gradient-to-br from-[#F4E8D8]/[0.10] via-[#F4E8D8]/[0.05] to-[#451931]/[0.78] backdrop-blur-2xl border border-[#F4E8D8]/[0.24] shadow-[inset_0_1px_0_rgba(244,232,216,0.32),inset_1px_0_0_rgba(244,232,216,0.12),0_36px_96px_rgba(69,25,49,0.62)] p-5 sm:p-8 lg:p-10 overflow-hidden"
        >
          {/* Specular Top Rim Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-[#F4E8D8]/60 to-transparent"
          />

          {/* Subtle Diagonal Frost Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.10)_0%,transparent_70%)]"
          />

          {/* Subtle Desktop Cursor Spotlight */}
          {canHoverPointer && !shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(244,232,216,0.12)_0%,transparent_66%)]"
              style={{ x: spotTranslateX, y: spotTranslateY }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            />
          )}

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-7 lg:gap-10 items-center">
            {/* Left Column: Editorial Headline + Frosted Direct Contact Channels */}
            <div className="flex flex-col items-start text-left min-w-0">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-[1.5px] w-7 bg-[#C4A47C] shrink-0"
                />
                <p className="type-label">
                  LET&apos;S TALK <span aria-hidden="true">·</span> FREE 15-MIN
                  INTRO CALL
                </p>
              </div>

              <div className="w-full max-w-none">
                <SplitReveal
                  as="h2"
                  label="Let's hear from you!"
                  className="w-full font-heading font-extrabold text-[34px] sm:text-[42px] lg:text-[46px] leading-[1.06] tracking-[-0.025em] text-[#F4E8D8] mt-4 [text-wrap:balance]"
                  onRevealComplete={() => setHeadingSettled(true)}
                  lines={[
                    <span
                      key="cta-heading"
                      className="inline [text-wrap:balance]"
                    >
                      Let&apos;s hear from{' '}
                      <span className="relative inline">
                        <span className="text-[#C4A47C]">you!</span>
                        <motion.span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 right-0 -bottom-[3px] h-[3.5px] rounded-full bg-[#C4A47C] origin-left"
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
                    </span>,
                  ]}
                />
              </div>

              <p className="font-sans font-normal text-[17px] sm:text-[18px] leading-[1.6] text-[#F4E8D8]/92 mt-5 max-w-[520px] text-pretty">
                Book a free 15-minute introductory call to talk through your
                goals, which package fits best, and whether we&apos;d be a good
                fit. No fluff or hard sell.
              </p>

              {/* Hairline Divider */}
              <div
                aria-hidden="true"
                className="w-full h-[1px] bg-gradient-to-r from-[#F4E8D8]/35 via-[#F4E8D8]/15 to-transparent my-6"
              />

              {/* Direct Alternative Frosted Glass Channels (1-Column Full-Width Stack, Wrapping Text) */}
              <div className="w-full grid grid-cols-1 gap-3.5">
                <div className="w-full rounded-[18px] bg-[#F4E8D8]/[0.07] backdrop-blur-md border border-[#F4E8D8]/[0.18] shadow-[inset_0_1px_0_rgba(244,232,216,0.16),0_12px_28px_rgba(69,25,49,0.28)] px-4 py-3.5 flex items-center justify-between gap-3 transition-[background-color,border-color] duration-200 hover:bg-[#F4E8D8]/[0.11] hover:border-[#F4E8D8]/55">
                  <a
                    href="mailto:hello@hediazadeh.com"
                    className="min-w-0 flex-1 flex items-center gap-3 text-[#F4E8D8] hover:text-[#F4E8D8]/85 transition-colors"
                  >
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 rounded-full bg-[#F4E8D8]/[0.10] border border-[#F4E8D8]/30 flex items-center justify-center text-[#F4E8D8] shrink-0"
                    >
                      <Mail className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-sans text-[13px] font-bold uppercase tracking-[0.08em] text-[#F4E8D8]/75">
                        Email directly
                      </span>
                      <span className="block font-sans text-[15px] sm:text-[16px] font-medium whitespace-normal break-words">
                        hello@hediazadeh.com
                      </span>
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={
                      copiedEmail
                        ? 'Email copied to clipboard'
                        : 'Copy email address'
                    }
                    className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[#F4E8D8]/75 hover:text-[#F4E8D8] hover:bg-[#F4E8D8]/[0.12] transition-colors cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="w-4 h-4 text-[#F4E8D8]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <a
                  href="#contact-name"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedInterest('15-min Intro Call');
                    document.getElementById('contact-name')?.focus();
                  }}
                  className="w-full rounded-[18px] bg-[#F4E8D8]/[0.07] backdrop-blur-md border border-[#F4E8D8]/[0.18] shadow-[inset_0_1px_0_rgba(244,232,216,0.16),0_12px_28px_rgba(69,25,49,0.28)] px-4 py-3.5 flex items-center gap-3 text-[#F4E8D8] hover:bg-[#F4E8D8]/[0.11] hover:border-[#F4E8D8]/55 transition-[background-color,border-color,color] duration-200"
                >
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 rounded-full bg-[#F4E8D8]/[0.10] border border-[#F4E8D8]/30 flex items-center justify-center text-[#F4E8D8] shrink-0"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-[13px] font-bold uppercase tracking-[0.08em] text-[#F4E8D8]/75">
                      LinkedIn DM
                    </span>
                    <span className="block font-sans text-[15px] sm:text-[16px] font-medium whitespace-normal break-words">
                      Message @hediazadeh
                    </span>
                  </span>
                </a>
              </div>

              <p className="mt-5 font-sans text-[13px] font-semibold uppercase tracking-[0.1em] text-[#F4E8D8]/80">
                Replies within 24 hours <span aria-hidden="true">·</span> UK
                &amp; Global Founders
              </p>
            </div>

            {/* Right Column: Inner Frosted Glass Booking Pane */}
            <div className="relative rounded-[24px] bg-[#451931]/[0.78] backdrop-blur-2xl text-[#F4E8D8] border border-[#F4E8D8]/28 shadow-[inset_0_1px_1px_rgba(244,232,216,0.26),0_28px_72px_rgba(69,25,49,0.55)] p-6 sm:p-7 overflow-hidden">
              {/* Top Specular Glass Rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-[#F4E8D8]/50 to-transparent"
              />

              <AnimatePresence mode="wait" initial={false}>
                {submitted ? (
                  <motion.div
                    key="submitted"
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.96 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.3,
                      ease: EASE_OUT,
                    }}
                    className="relative z-10 py-8 text-center space-y-4"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#F4E8D8] text-[#451931] flex items-center justify-center mx-auto shadow-[0_8px_24px_rgba(244,232,216,0.25)]">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading font-bold text-[24px] leading-[1.2] text-[#F4E8D8]">
                      Request received, {name.trim()}!
                    </h3>
                    <p className="font-sans text-[16px] leading-[1.6] text-[#F4E8D8]/90 max-w-[360px] mx-auto text-pretty">
                      Hedia will review your note for{' '}
                      <strong className="inline font-semibold text-[#F4E8D8]">
                        {selectedInterest}
                      </strong>{' '}
                      and reply to{' '}
                      <strong className="inline font-semibold text-[#F4E8D8]">
                        {email.trim()}
                      </strong>{' '}
                      within 24 hours.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleResetForm}
                        className="btn-secondary font-semibold text-[16px] text-[#F4E8D8] hover:text-[#F4E8D8]/80"
                      >
                        Send another note →
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleFormSubmit}
                    noValidate
                    initial={
                      shouldReduceMotion ? false : { opacity: 0 }
                    }
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative z-10 space-y-4"
                  >
                    <div>
                      <h3 className="font-heading font-extrabold text-[22px] sm:text-[24px] leading-[1.2] tracking-[-0.02em] text-[#F4E8D8]">
                        Book your free intro call
                      </h3>
                      <p className="font-sans text-[16px] leading-[1.45] text-[#F4E8D8]/80 mt-1">
                        Select what you&apos;re exploring and leave your details.
                      </p>
                    </div>

                    {/* Interactive Frosted Topic / Package Selector */}
                    <div>
                      <p className="font-sans text-[13px] font-bold uppercase tracking-[0.1em] text-[#F4E8D8]/80 mb-2">
                        I&apos;M INTERESTED IN
                      </p>
                      <div
                        role="group"
                        aria-label="Select package or call type"
                        className="flex flex-wrap gap-1.5"
                      >
                        {INTEREST_OPTIONS.map((option) => {
                          const isSelected = selectedInterest === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setSelectedInterest(option)}
                              aria-pressed={isSelected}
                              className={`px-3 py-2 rounded-[10px] font-sans text-[14px] font-semibold transition-all duration-200 cursor-pointer min-h-[40px] border ${
                                isSelected
                                  ? 'bg-[#F4E8D8] border-[#F4E8D8] text-[#451931] shadow-[0_8px_22px_rgba(244,232,216,0.24)]'
                                  : 'bg-[#F4E8D8]/[0.07] border-[#F4E8D8]/15 text-[#F4E8D8]/90 hover:bg-[#F4E8D8]/[0.14] hover:border-[#F4E8D8]/45'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 min-[1200px]:grid-cols-2 gap-3.5">
                      <div className="min-w-0">
                        <label
                          htmlFor="contact-name"
                          className="block font-sans text-[13px] font-bold uppercase tracking-[0.1em] text-[#F4E8D8]/85 mb-1.5"
                        >
                          Your name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Sarah Jenkins"
                          required
                          aria-invalid={Boolean(formError && !name.trim())}
                          aria-describedby={formError ? 'contact-form-error' : undefined}
                          className="w-full min-w-0 min-h-[44px] rounded-[12px] bg-[#F4E8D8]/[0.08] backdrop-blur-sm border border-[#F4E8D8]/20 px-3.5 py-2.5 font-sans text-[16px] text-[#F4E8D8] placeholder:text-[#F4E8D8]/70 focus:bg-[#F4E8D8]/[0.13] focus:border-[#F4E8D8] transition-colors"
                        />
                      </div>

                      <div className="min-w-0">
                        <label
                          htmlFor="contact-email"
                          className="block font-sans text-[13px] font-bold uppercase tracking-[0.1em] text-[#F4E8D8]/85 mb-1.5"
                        >
                          Work email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="sarah@company.com"
                          required
                          aria-invalid={Boolean(formError)}
                          aria-describedby={formError ? 'contact-form-error' : undefined}
                          className="w-full min-w-0 min-h-[44px] rounded-[12px] bg-[#F4E8D8]/[0.08] backdrop-blur-sm border border-[#F4E8D8]/20 px-3.5 py-2.5 font-sans text-[16px] text-[#F4E8D8] placeholder:text-[#F4E8D8]/70 focus:bg-[#F4E8D8]/[0.13] focus:border-[#F4E8D8] transition-colors"
                        />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="contact-note"
                        className="block font-sans text-[13px] font-bold uppercase tracking-[0.1em] text-[#F4E8D8]/85 mb-1.5"
                      >
                        LinkedIn goal (optional)
                      </label>
                      <textarea
                        id="contact-note"
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g. Repositioning after growing our agency, want inbound clients..."
                        className="w-full min-w-0 rounded-[12px] bg-[#F4E8D8]/[0.08] backdrop-blur-sm border border-[#F4E8D8]/20 px-3.5 py-2.5 font-sans text-[16px] leading-[1.45] text-[#F4E8D8] placeholder:text-[#F4E8D8]/70 focus:bg-[#F4E8D8]/[0.13] focus:border-[#F4E8D8] transition-colors resize-none"
                      />
                    </div>

                    {formError && (
                      <div
                        id="contact-form-error"
                        role="alert"
                        className="flex items-start gap-2 rounded-[10px] bg-[#F4E8D8]/[0.12] border border-[#F4E8D8]/45 px-3.5 py-2.5 font-sans text-[15px] font-medium text-[#F4E8D8]"
                      >
                        <AlertCircle
                          aria-hidden="true"
                          className="w-4 h-4 mt-0.5 shrink-0 text-[#F4E8D8]"
                        />
                        <span>{formError}</span>
                      </div>
                    )}

                    <button
                      id="final-cta-primary-button"
                      type="submit"
                      className="group btn-primary hero-btn-primary w-full justify-center !py-[15px] !text-[17px] shadow-[0_14px_34px_rgba(69,25,49,0.45)]"
                    >
                      <span>Book a free intro call</span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[6px]"
                      >
                        →
                      </span>
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
