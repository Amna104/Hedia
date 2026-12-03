import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
  activeLenis = instance;
}

export function getLenisInstance(): Lenis | null {
  return activeLenis;
}

export function lockSmoothScroll() {
  document.documentElement.style.overflow = 'hidden';
  if (activeLenis) {
    activeLenis.stop();
  }
}

export function unlockSmoothScroll() {
  document.documentElement.style.overflow = '';
  if (activeLenis) {
    activeLenis.start();
  }
}

export function getNavOffset(): number {
  const nav = document.getElementById('main-sticky-navbar');
  if (nav) {
    return nav.getBoundingClientRect().height || (window.innerWidth >= 768 ? 72 : 64);
  }
  return window.innerWidth >= 768 ? 72 : 64;
}

export function scrollToSection(targetId: string) {
  const el = document.getElementById(targetId);
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (activeLenis && !prefersReduced) {
    if (targetId === 'top') {
      activeLenis.scrollTo(0, { immediate: false });
    } else if (el) {
      activeLenis.scrollTo(el, { offset: -getNavOffset() });
    }
    window.history.replaceState(null, '', `#${targetId}`);
    return;
  }

  if (targetId === 'top') {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  } else if (el) {
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }
  window.history.replaceState(null, '', `#${targetId}`);
}
