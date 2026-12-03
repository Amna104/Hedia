import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { scrollToSection } from '../utils/smoothScroll';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const FOOTER_LINKS = [
  { label: 'Home', href: '#top', targetId: 'top' },
  { label: 'Process', href: '#process', targetId: 'process' },
  { label: 'Proof', href: '#proof', targetId: 'proof' },
  { label: 'Packages', href: '#packages', targetId: 'packages' },
  { label: 'About', href: '#about', targetId: 'about' },
  { label: 'FAQ', href: '#faq', targetId: 'faq' },
];

export const Footer: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(footerRef, { once: true, amount: 0.2 });
  const [forceVisible, setForceVisible] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);

    const onScroll = () => {
      setShowBackToTop(window.scrollY > 600);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const active = shouldReduceMotion || isInView || forceVisible;

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    e.preventDefault();
    scrollToSection(targetId);
  };

  const handleBackToTop = () => {
    scrollToSection('top');
  };

  const linkClasses =
    'group relative inline-flex items-center gap-1.5 font-sans font-medium text-[16px] text-[#F4E8D8]/90 hover:text-[#E3CFA8] pb-[2px] transition-colors w-fit';

  return (
    <>
      <footer
        id="site-footer"
        ref={footerRef}
        className="relative w-full bg-[#451931] text-[#F4E8D8] pt-[44px] pb-0 md:pt-[52px] overflow-visible"
      >
        {/* Seamless 64px top curving SVG wave in plum overlapping cream NewsletterSection */}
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

        {/* Faint Ambient Radial Warmth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -bottom-[160px] left-1/2 -translate-x-1/2 w-[540px] h-[240px] rounded-full bg-[#C4A47C]/[0.08] blur-[90px]" />
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.7,
            ease: EASE_OUT,
          }}
          className="problem-reveal-safety relative z-10 w-full max-w-[1160px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]"
        >
          {/* Editorial 3-Column Footer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr_1fr] gap-8 lg:gap-12 pb-8 border-b border-[#C4A47C]/20">
            {/* Column 1: Brand Logo, Positioning & Primary Action */}
            <div className="space-y-4">
              <a
                href="#top"
                aria-label="HZ Directed — Hedia Zadeh, Back to top"
                onClick={(e) => handleNavClick(e, 'top')}
                className="group inline-flex items-center rounded-[14px] transition-transform duration-200 ease-out hover:scale-[1.03]"
              >
                <span className="inline-flex items-center justify-center rounded-[14px] bg-[#481631] border border-[#C4A47C]/35 px-2.5 py-2 shadow-[0_10px_28px_rgba(20,5,13,0.4)] overflow-hidden">
                  <svg
                    viewBox="46 62 208 176"
                    role="img"
                    aria-hidden="true"
                    className="h-[64px] sm:h-[72px] aspect-[208/176] w-auto block"
                  >
                    <image
                      href="/assets/aistudio/hedia-logo_2c34e8f0.png"
                      width="300"
                      height="300"
                    />
                  </svg>
                </span>
              </a>

              <p className="font-sans text-[16px] leading-[1.6] text-[#F4E8D8]/80 max-w-[360px]">
                Personal brand strategist for female founders. Turning what you
                know into a LinkedIn presence that brings clients, invites, and
                opportunities to you.
              </p>

              <div className="pt-1">
                <a
                  href="#contact"
                  onClick={(e) => handleNavClick(e, 'contact')}
                  className="group inline-flex items-center gap-2 font-sans font-semibold text-[16px] text-[#E3CFA8] hover:text-[#F4E8D8] transition-colors"
                >
                  <span>Book a free 15-min call</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-[5px]"
                  >
                    →
                  </span>
                </a>
              </div>
            </div>

            {/* Column 2: Explore Site Sections */}
            <div>
              <p className="type-label mb-4">EXPLORE</p>
              <nav
                aria-label="Footer Navigation"
                className="grid grid-cols-2 gap-y-2.5 gap-x-6"
              >
                {FOOTER_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.targetId)}
                    className={linkClasses}
                  >
                    <span>{link.label}</span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#C4A47C] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  </a>
                ))}
              </nav>
            </div>

            {/* Column 3: Direct Contact */}
            <div>
              <p className="type-label mb-4">GET IN TOUCH</p>
              <div className="flex flex-col gap-3">
                <a
                  href="mailto:hello@hediazadeh.com"
                  className={linkClasses}
                >
                  <span>hello@hediazadeh.com</span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#C4A47C] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </a>

                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('contact');
                  }}
                  className={linkClasses}
                >
                  <span>LinkedIn · @hediazadeh</span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#C4A47C] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </a>

                <p className="font-sans text-[15px] leading-[1.5] text-[#F4E8D8]/80 pt-1">
                  Replies within 24 hours <span aria-hidden="true">·</span> UK
                  &amp; Global
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Return Bar */}
          <div className="pt-5 pb-4 sm:pb-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <p className="font-sans text-[15px] leading-[1.5] text-[#F4E8D8]/85">
              Hedia Zadeh. All rights reserved. &copy; 2026
            </p>

            <span className="font-sans text-[13px] font-semibold uppercase tracking-[0.1em] text-[#C4A47C]">
              Psychology-led LinkedIn Strategy
            </span>
          </div>
        </motion.div>

        {/* Full-Width Uncropped Architectural Footer Wordmark */}
        <div
          aria-hidden="true"
          className="relative z-10 w-full overflow-hidden select-none pointer-events-none pt-5 sm:pt-7 pb-5 sm:pb-7"
        >
          <p className="w-full text-center font-heading font-extrabold tracking-[-0.04em] leading-[1.02] text-[#F4E8D8]/[0.12] whitespace-nowrap text-[clamp(40px,13.4vw,200px)]">
            Hedia Zadeh
          </p>
        </div>
      </footer>

      {/* Fixed Back to Top Circular Button */}
      <motion.button
        type="button"
        aria-label="Back to top"
        aria-hidden={!showBackToTop}
        onClick={handleBackToTop}
        initial={false}
        animate={{
          opacity: showBackToTop ? 1 : 0,
          y: showBackToTop ? 0 : 12,
        }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: EASE_OUT }}
        style={{ pointerEvents: showBackToTop ? 'auto' : 'none' }}
        tabIndex={showBackToTop ? 0 : -1}
        className="fixed bottom-6 right-6 z-40 w-[46px] h-[46px] rounded-full border border-[#C4A47C]/70 bg-[#451931]/90 backdrop-blur-md text-[#F4E8D8] flex items-center justify-center font-heading font-bold text-[18px] leading-none shadow-[0_12px_30px_rgba(20,5,13,0.55)] transition-colors duration-200 hover:bg-[#F4E8D8] hover:text-[#451931] cursor-pointer"
      >
        ↑
      </motion.button>
    </>
  );
};
