import React, { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { GlobalMotionChrome } from './components/GlobalMotionChrome';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { setLenisInstance } from './utils/smoothScroll';

const loadProblemSection = () =>
  import('./components/ProblemSection').then((m) => ({
    default: m.ProblemSection,
  }));
const loadProcessSection = () =>
  import('./components/ProcessSection').then((m) => ({
    default: m.ProcessSection,
  }));
const loadProofSection = () =>
  import('./components/ProofSection').then((m) => ({
    default: m.ProofSection,
  }));
const loadPackagesSection = () =>
  import('./components/PackagesSection').then((m) => ({
    default: m.PackagesSection,
  }));
const loadAboutSection = () =>
  import('./components/AboutSection').then((m) => ({
    default: m.AboutSection,
  }));
const loadFaqSection = () =>
  import('./components/FaqSection').then((m) => ({ default: m.FaqSection }));
const loadFinalCtaSection = () =>
  import('./components/FinalCtaSection').then((m) => ({
    default: m.FinalCtaSection,
  }));
const loadNewsletterSection = () =>
  import('./components/NewsletterSection').then((m) => ({
    default: m.NewsletterSection,
  }));
const loadFooter = () =>
  import('./components/Footer').then((m) => ({ default: m.Footer }));

const ProblemSection = lazy(loadProblemSection);
const ProcessSection = lazy(loadProcessSection);
const ProofSection = lazy(loadProofSection);
const PackagesSection = lazy(loadPackagesSection);
const AboutSection = lazy(loadAboutSection);
const FaqSection = lazy(loadFaqSection);
const FinalCtaSection = lazy(loadFinalCtaSection);
const NewsletterSection = lazy(loadNewsletterSection);
const Footer = lazy(loadFooter);

const SectionFallback: React.FC<{ id?: string; bg: string; minH: string }> = ({
  id,
  bg,
  minH,
}) => (
  <div
    id={id}
    aria-hidden="true"
    style={{ backgroundColor: bg, minHeight: minH }}
    className="w-full"
  />
);

export default function App() {
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;
    const ogImageUrl = `${origin}/og-image.jpg`;

    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.href = canonicalUrl;

    const ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlMeta) ogUrlMeta.content = canonicalUrl;

    const ogImageMeta = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    if (ogImageMeta) ogImageMeta.content = ogImageUrl;

    const twitterImageMeta = document.querySelector<HTMLMetaElement>('meta[name="twitter:image"]');
    if (twitterImageMeta) twitterImageMeta.content = ogImageUrl;

    const idlePrefetch = window.setTimeout(() => {
      void Promise.all([
        loadProblemSection(),
        loadProcessSection(),
        loadProofSection(),
        loadPackagesSection(),
        loadAboutSection(),
        loadFaqSection(),
        loadFinalCtaSection(),
        loadNewsletterSection(),
        loadFooter(),
      ]);
    }, 600);

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isDesktopFinePointer =
      window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 1024;

    if (prefersReduced || !isDesktopFinePointer) {
      setLenisInstance(null);
      return () => window.clearTimeout(idlePrefetch);
    }

    let rafId = 0;
    let destroyed = false;
    let lenisCleanup: (() => void) | null = null;

    void import('lenis').then(({ default: Lenis }) => {
      if (destroyed) return;

      const lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        syncTouch: false,
      });

      setLenisInstance(lenis);

      const raf = (time: number) => {
        if (destroyed) return;
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);

      lenisCleanup = () => {
        window.cancelAnimationFrame(rafId);
        lenis.destroy();
        setLenisInstance(null);
      };
    });

    return () => {
      destroyed = true;
      window.clearTimeout(idlePrefetch);
      lenisCleanup?.();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-[#451931] text-[#F4E8D8] flex flex-col antialiased selection:bg-[#F4E8D8] selection:text-[#451931] font-sans overflow-x-clip">
        <GlobalMotionChrome />
        <Navbar />
        <main className="w-full flex-1">
          <HeroSection heroReady={true} />
          <Suspense fallback={<SectionFallback id="problem" bg="#F4E8D8" minH="900px" />}>
            <ProblemSection />
          </Suspense>
          <Suspense fallback={<SectionFallback id="process" bg="#451931" minH="820px" />}>
            <ProcessSection />
          </Suspense>
          <Suspense fallback={<SectionFallback id="proof" bg="#F4E8D8" minH="960px" />}>
            <ProofSection />
          </Suspense>
          <Suspense fallback={<SectionFallback id="packages" bg="#451931" minH="880px" />}>
            <PackagesSection />
          </Suspense>
          <Suspense fallback={<SectionFallback id="about" bg="#F4E8D8" minH="720px" />}>
            <AboutSection />
          </Suspense>
          <Suspense fallback={<SectionFallback id="faq" bg="#451931" minH="640px" />}>
            <FaqSection />
          </Suspense>
          <Suspense fallback={<SectionFallback id="contact" bg="#451931" minH="640px" />}>
            <FinalCtaSection />
          </Suspense>
          <Suspense fallback={<SectionFallback id="newsletter" bg="#F4E8D8" minH="620px" />}>
            <NewsletterSection />
          </Suspense>
        </main>
        <Suspense fallback={<SectionFallback bg="#451931" minH="320px" />}>
          <Footer />
        </Suspense>
      </div>
    </MotionConfig>
  );
}
