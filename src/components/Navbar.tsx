import React, { useState, useEffect, useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'motion/react';
import { Menu, X } from 'lucide-react';
import { scrollToSection } from '../utils/smoothScroll';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export interface NavSectionItem {
  label: string;
  href: string;
  targetId: string;
}

export const NAV_ITEMS: NavSectionItem[] = [
  { label: 'Home', href: '#top', targetId: 'top' },
  { label: 'Process', href: '#process', targetId: 'process' },
  { label: 'Proof', href: '#proof', targetId: 'proof' },
  { label: 'Packages', href: '#packages', targetId: 'packages' },
  { label: 'About', href: '#about', targetId: 'about' },
];

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<string | null>('Home');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);
  const interactionLockedRef = useRef(false);

  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothMagX = useSpring(magX, { stiffness: 260, damping: 20 });
  const smoothMagY = useSpring(magY, { stiffness: 260, damping: 20 });

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
  }, []);

  useEffect(() => {
    interactionLockedRef.current =
      mobileMenuOpen || isHovered || isFocusWithin;
    if (interactionLockedRef.current) {
      setIsNavVisible(true);
    }
  }, [mobileMenuOpen, isHovered, isFocusWithin]);

  useEffect(() => {
    const computeActiveSection = (): string | null => {
      if (window.scrollY < 140) {
        return 'Home';
      }

      const viewportAnchor = Math.min(window.innerHeight * 0.36, 280);
      let matched: string | null = 'Home';

      for (const item of NAV_ITEMS) {
        if (item.targetId === 'top') continue;
        const el = document.getElementById(item.targetId);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportAnchor) {
          matched = item.label;
        }
      }

      const faqEl = document.getElementById('faq');
      if (faqEl && faqEl.getBoundingClientRect().top <= viewportAnchor) {
        matched = null;
      }

      return matched;
    };

    lastScrollYRef.current = window.scrollY;
    setIsScrolled(window.scrollY > 40);
    setActiveItem(computeActiveSection());

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const scrolledPastTop = scrollY > 40;
      const delta = Math.abs(scrollY - lastScrollYRef.current);
      lastScrollYRef.current = scrollY;

      setIsScrolled(scrolledPastTop);
      setActiveItem(computeActiveSection());

      if (!scrolledPastTop) {
        if (idleTimerRef.current !== null) {
          window.clearTimeout(idleTimerRef.current);
          idleTimerRef.current = null;
        }
        setIsNavVisible(true);
        return;
      }

      if (delta >= 2 && !interactionLockedRef.current) {
        setIsNavVisible(false);
      }

      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }

      idleTimerRef.current = window.setTimeout(() => {
        setIsNavVisible(true);
        idleTimerRef.current = null;
      }, 240);
    };

    const handleResize = () => {
      setActiveItem(computeActiveSection());
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavSectionItem
  ) => {
    e.preventDefault();
    setActiveItem(item.label);
    setMobileMenuOpen(false);
    scrollToSection(item.targetId);
  };

  const handleContactClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollToSection('contact');
  };

  const handleCtaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || shouldReduceMotion || !ctaWrapRef.current) return;
    const rect = ctaWrapRef.current.getBoundingClientRect();
    const dx =
      ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 6;
    const dy =
      ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 6;
    magX.set(Math.max(-6, Math.min(6, dx)));
    magY.set(Math.max(-6, Math.min(6, dy)));
  };

  const handleCtaMouseLeave = () => {
    magX.set(0);
    magY.set(0);
  };

  const effectivelyVisible =
    isNavVisible || mobileMenuOpen || isHovered || isFocusWithin;

  return (
    <motion.header
      id="main-sticky-navbar"
      initial={false}
      animate={
        effectivelyVisible
          ? { y: 0, opacity: 1 }
          : shouldReduceMotion
          ? { opacity: 0 }
          : { y: '-115%', opacity: 0 }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0.05 }
          : effectivelyVisible
          ? { duration: 0.32, ease: EASE_OUT }
          : { duration: 0.22, ease: EASE_OUT }
      }
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocusWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusWithin(false);
        }
      }}
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-[padding] duration-300 ease-out will-change-transform ${
        isScrolled ? 'pt-[10px] px-3 sm:px-6' : 'pt-0 px-0'
      } ${effectivelyVisible ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      <div
        className={`w-full mx-auto transition-[max-width,height,padding,border-radius,background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out flex items-center justify-between gap-2.5 lg:gap-6 ${
          isScrolled
            ? 'max-w-[1080px] h-[60px] px-[16px] md:px-[20px] lg:px-[28px] rounded-full bg-[#451931]/85 backdrop-blur-[20px] border border-[#F4E8D8]/[0.18] shadow-[0_20px_50px_rgba(69,25,49,0.55),inset_0_1px_0_rgba(244,232,216,0.14)]'
            : 'max-w-[1120px] h-[68px] md:h-[76px] px-[20px] md:px-[28px] lg:px-[48px] bg-transparent border-b border-[#F4E8D8]/[0.08]'
        }`}
      >
        {/* Left: HZ Directed Brand Logo */}
        <a
          href="#top"
          id="brand-wordmark"
          aria-label="HZ Directed — Hedia Zadeh, Back to top"
          onClick={(e) => handleLinkClick(e, NAV_ITEMS[0])}
          className="group inline-flex items-center gap-2.5 shrink-0 rounded-[12px] transition-transform duration-200 ease-out hover:scale-[1.03]"
        >
          <span className="inline-flex items-center justify-center rounded-[10px] bg-[#451931] border border-[#F4E8D8]/30 px-1.5 py-1 shadow-[0_6px_18px_rgba(69,25,49,0.4)] overflow-hidden">
            <svg
              viewBox="46 62 208 176"
              role="img"
              aria-hidden="true"
              className="h-[38px] md:h-[42px] aspect-[208/176] w-auto block"
            >
              <image
                href="/assets/aistudio/hedia-logo_2c34e8f0.png"
                width="300"
                height="300"
              />
            </svg>
          </span>
        </a>

        {/* Desktop Links Pill Rail + Primary CTA (768px and above) */}
        <div className="hidden md:flex items-center gap-2.5 lg:gap-5">
          <nav
            id="desktop-navigation"
            aria-label="Main Navigation"
            className="flex items-center gap-0.5 lg:gap-1 rounded-full bg-[#F4E8D8]/[0.05] border border-[#F4E8D8]/[0.10] p-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeItem === item.label;
              return (
                <a
                  key={item.label}
                  id={`nav-link-${item.label.toLowerCase()}`}
                  href={item.href}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => handleLinkClick(e, item)}
                  className="group relative px-2.5 lg:px-3.5 py-1.5 text-[16px] font-medium text-[#F4E8D8] whitespace-nowrap shrink-0 rounded-full"
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#F4E8D8]/[0.12] border border-[#F4E8D8]/35"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  {!isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-3.5 right-3.5 bottom-1 h-[1.5px] bg-[#F4E8D8]/75 origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <motion.div
            ref={ctaWrapRef}
            onMouseMove={handleCtaMouseMove}
            onMouseLeave={handleCtaMouseLeave}
            style={
              canHoverPointer && !shouldReduceMotion
                ? { x: smoothMagX, y: smoothMagY }
                : undefined
            }
            className="will-change-transform"
          >
            <a
              id="nav-book-call-btn"
              href="#contact"
              onClick={handleContactClick}
              className={`group btn-primary hero-btn-primary shrink-0 !text-[16px] md:!px-[16px] lg:!px-[24px] shadow-[0_8px_24px_rgba(244,232,216,0.14)] ${
                isScrolled ? '!py-[10px]' : '!py-[12px]'
              }`}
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
        </div>

        {/* Mobile Hamburger Toggle (under 768px) */}
        <button
          id="mobile-menu-toggle-btn"
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#F4E8D8] border border-[#F4E8D8]/25 bg-[#F4E8D8]/[0.06] backdrop-blur-md hover:bg-[#F4E8D8]/[0.16] transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Full-Width Dropdown (under 768px) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
            className="md:hidden mx-3 mt-2 rounded-[24px] bg-[#451931]/95 backdrop-blur-[20px] border border-[#F4E8D8]/[0.18] shadow-[0_24px_60px_rgba(69,25,49,0.65)] px-[24px] py-6 flex flex-col gap-4"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeItem === item.label;
                return (
                  <a
                    key={item.label}
                    id={`mobile-nav-${item.label.toLowerCase()}`}
                    href={item.href}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => handleLinkClick(e, item)}
                    className={`px-4 py-3 rounded-[14px] text-[16px] font-medium text-[#F4E8D8] flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[#F4E8D8]/[0.12] border border-[#F4E8D8]/35'
                        : 'hover:bg-[#F4E8D8]/[0.06]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span aria-hidden="true" className="text-[#F4E8D8]">
                        ✦
                      </span>
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#F4E8D8]/[0.12]">
              <a
                id="mobile-book-call-btn"
                href="#contact"
                onClick={handleContactClick}
                className="btn-primary hero-btn-primary w-full justify-center"
              >
                <span>Book a free intro call</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
