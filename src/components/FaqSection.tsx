import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface FaqItemDef {
  number: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItemDef[] = [
  {
    number: '01',
    question: 'Do I have to be on LinkedIn every day?',
    answer: '',
  },
  {
    number: '02',
    question: "What if I don't know what to post about?",
    answer: '',
  },
  {
    number: '03',
    question: 'Do you write the posts or do I?',
    answer: '',
  },
  {
    number: '04',
    question: 'How long does it take?',
    answer: '',
  },
  {
    number: '05',
    question: 'What happens on the free call?',
    answer: '',
  },
];

interface FaqQuestionCardProps {
  item: FaqItemDef;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
  canHoverPointer: boolean;
  reducedMotion: boolean;
  forceVisible: boolean;
}

const FaqQuestionCard: React.FC<FaqQuestionCardProps> = ({
  item,
  index,
  isOpen,
  onToggle,
  canHoverPointer,
  reducedMotion,
  forceVisible,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.2 });
  const visible = reducedMotion || isInView || forceVisible;
  const [isHovered, setIsHovered] = useState(false);

  const rawSpotX = useMotionValue(0);
  const rawSpotY = useMotionValue(0);
  const spotX = useSpring(rawSpotX, { stiffness: 240, damping: 28 });
  const spotY = useSpring(rawSpotY, { stiffness: 240, damping: 28 });
  const spotTranslateX = useTransform(spotX, (v) => v - 220);
  const spotTranslateY = useTransform(spotY, (v) => v - 220);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || reducedMotion || !surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    rawSpotX.set(e.clientX - rect.left);
    rawSpotY.set(e.clientY - rect.top);
    if (!isHovered) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const hasAnswer = item.answer.trim().length > 0;
  const buttonId = `faq-question-${item.number}`;
  const panelId = `faq-answer-${item.number}`;
  const isHighlighted = (hasAnswer && isOpen) || isHovered;

  return (
    <motion.div
      ref={cardRef}
      initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
      animate={
        visible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 24, scale: 0.98 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.65,
        delay: reducedMotion ? 0 : index * 0.07,
        ease: EASE_OUT,
      }}
      className="problem-reveal-safety"
    >
      <div
        ref={surfaceRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative rounded-[20px] sm:rounded-[24px] bg-[#F4E8D8] text-[#451931] border transition-[border-color,box-shadow] duration-300 overflow-hidden ${
          isHighlighted
            ? 'border-[#F4E8D8] shadow-[0_24px_56px_rgba(69,25,49,0.45)]'
            : 'border-[#F4E8D8]/45 shadow-[0_12px_32px_rgba(69,25,49,0.28)]'
        }`}
      >
        {/* Subtle cursor spotlight */}
        {canHoverPointer && !reducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(69,25,49,0.08)_0%,transparent_65%)]"
            style={{ x: spotTranslateX, y: spotTranslateY }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
        )}

        {hasAnswer ? (
          <>
            <button
              id={buttonId}
              type="button"
              onClick={onToggle}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="relative z-10 w-full flex items-center justify-between gap-4 sm:gap-6 px-[18px] sm:px-[28px] py-[18px] sm:py-[22px] text-left cursor-pointer focus-visible:outline-offset-[-4px]"
            >
              <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                <span
                  className={`font-sans text-[13px] font-bold uppercase tracking-[0.12em] shrink-0 mt-[3px] sm:mt-0 px-2.5 py-1 rounded-full border transition-colors duration-200 ${
                    isOpen
                      ? 'bg-[#451931] text-[#F4E8D8] border-[#451931]'
                      : 'bg-[#451931]/[0.06] text-[#451931]/80 border-[#451931]/25'
                  }`}
                >
                  {item.number}
                </span>
                <span className="font-heading font-bold text-[18px] sm:text-[21px] leading-[1.3] tracking-[-0.02em] text-[#451931]">
                  {item.question}
                </span>
              </div>

              <span
                aria-hidden="true"
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center border transition-colors duration-300 ${
                  isOpen
                    ? 'bg-[#451931] text-[#F4E8D8] border-[#451931]'
                    : 'bg-[#451931]/[0.07] text-[#451931] border-[#451931]/15'
                }`}
              >
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.28, ease: EASE_OUT }}
                  className="flex items-center justify-center"
                >
                  <ChevronDown className="w-5 h-5" />
                </motion.span>
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={
                    reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.34,
                    ease: EASE_OUT,
                  }}
                  className="overflow-hidden"
                >
                  <div className="px-[18px] sm:px-[28px] pb-[20px] sm:pb-[24px] pt-1 border-t border-[#451931]/10">
                    <p className="font-sans font-normal text-[16px] sm:text-[18px] leading-[1.6] text-[#451931]/90 text-pretty">
                      {item.answer}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <div className="relative z-10 w-full flex items-start sm:items-center gap-3 sm:gap-4 px-[18px] sm:px-[28px] py-[18px] sm:py-[22px]">
            <span className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] shrink-0 mt-[3px] sm:mt-0 px-2.5 py-1 rounded-full bg-[#451931]/[0.06] text-[#451931]/80 border border-[#451931]/25">
              {item.number}
            </span>
            <p className="font-heading font-bold text-[18px] sm:text-[21px] leading-[1.3] tracking-[-0.02em] text-[#451931] text-pretty">
              {item.question}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const FaqSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [openIndices, setOpenIndices] = useState<number[]>([]);

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 1500);
    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const toggleIndex = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative w-full overflow-visible bg-[#451931] text-[#F4E8D8] pt-[clamp(48px,5.5vw,68px)] pb-[clamp(48px,5.5vw,68px)]"
    >
      {/* Seamless 64px top curving SVG wave in plum overlapping cream AboutSection */}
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

      {/* Ambient Depth Layer: 2 blurred blobs + radial dotted grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {hasMountedNear && (
          <>
            <motion.div
              className={`absolute -top-[10%] -right-[10%] w-[440px] h-[440px] md:w-[600px] md:h-[600px] rounded-full bg-[#F4E8D8]/[0.07] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, -44, 24, 0],
                      y: [0, 32, -20, 0],
                    }
                  : undefined
              }
              transition={{
                duration: 29,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            />

            <motion.div
              className={`absolute -bottom-[14%] -left-[10%] w-[460px] h-[460px] md:w-[620px] md:h-[620px] rounded-full bg-[#F4E8D8]/[0.05] blur-[80px] md:blur-[130px] ${
                shouldAnimateLoop ? 'will-change-transform' : ''
              }`}
              animate={
                shouldAnimateLoop
                  ? {
                      x: [0, 48, -22, 0],
                      y: [0, -28, 22, 0],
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

        <div className="dotted-grid-cream absolute inset-0" />
      </div>

      <div className="relative z-10 w-full max-w-[960px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]">
        {/* Header Block */}
        <div className="text-center mb-[24px] sm:mb-[32px]">
          <p className="type-label">FREQUENTLY ASKED</p>

          <SplitReveal
            as="h2"
            label="FAQ:"
            className="type-h2 text-[#F4E8D8] mt-3"
            lines={[
              <>
                FAQ
                <span className="text-[#C4A47C]">:</span>
              </>,
            ]}
          />
        </div>

        {/* Question Cards Stack (shows questions only when no answer text is provided) */}
        <div className="flex flex-col gap-3.5 sm:gap-4">
          {FAQ_ITEMS.map((item, idx) => (
            <FaqQuestionCard
              key={item.number}
              item={item}
              index={idx}
              isOpen={openIndices.includes(idx)}
              onToggle={() => toggleIndex(idx)}
              canHoverPointer={canHoverPointer}
              reducedMotion={shouldReduceMotion}
              forceVisible={forceVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
