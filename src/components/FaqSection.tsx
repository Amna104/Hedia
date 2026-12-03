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
import hediaAvatar from '../images/hedia.webp';
import { useActiveViewport } from '../hooks/useActiveViewport';
import { SplitReveal } from './SplitReveal';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface FaqItemDef {
  number: string;
  question: string;
  answer: React.ReactNode;
}

const FAQ_ITEMS: FaqItemDef[] = [
  {
    number: '01',
    question: 'Do I have to be on LinkedIn every day?',
    answer:
      'No. Nobody buys from one post and nobody buys because you posted 30 days straight. We build a rhythm you can actually keep, and consistency beats volume every time.',
  },
  {
    number: '02',
    question: "What if I don't know what to post about?",
    answer:
      "That's the most common thing I hear and it's never true. You know plenty. You've just never been asked the right questions, which is what the first call is for.",
  },
  {
    number: '03',
    question: 'Do you write the posts or do I?',
    answer:
      "Depends on the package. Foundations gives you a plan and the skills to post yourself. The Partnership is ghostwritten - it's your ideas and stories, written in your voice.",
  },
  {
    number: '04',
    question: 'How long does it take?',
    answer:
      'The Intensive is one 60-minute call, and your deck lands within 3 days. Foundations is a 60-minute positioning call, then a 30-minute strategy call within 5 days. Your plan lands within 2 weeks, and we check in at day 30. The Partnership has a 3-month minimum.',
  },
  {
    number: '05',
    question: 'What happens on the free call?',
    answer:
      "For 15 minutes we get to chat to see where you're currently at. I'll tell you which package best suits you, and I'll say if none of them do (no fluff, promise!)",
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

  const buttonId = `faq-question-${item.number}`;
  const panelId = `faq-answer-${item.number}`;
  const isHighlighted = isOpen || isHovered;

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
      className="problem-reveal-safety flex flex-col"
    >
      {/* Question Prompt Bubble (Right-Biased Cream Chat Prompt) */}
      <div
        ref={surfaceRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative w-full sm:w-[92%] sm:ml-auto rounded-[20px] sm:rounded-[24px] rounded-tr-[6px] sm:rounded-tr-[6px] bg-[#F4E8D8] text-[#451931] border transition-[border-color,box-shadow] duration-300 overflow-hidden ${
          isHighlighted
            ? 'border-[#F4E8D8] shadow-[0_24px_56px_rgba(20,5,13,0.42)]'
            : 'border-[#F4E8D8]/50 shadow-[0_12px_32px_rgba(20,5,13,0.28)]'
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

        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="relative z-10 w-full flex items-center justify-between gap-4 sm:gap-6 px-[18px] sm:px-[26px] py-[17px] sm:py-[20px] text-left cursor-pointer focus-visible:outline-offset-[-4px]"
        >
          <div className="flex items-baseline gap-3 sm:gap-3.5 min-w-0">
            <span className="font-sans text-[13px] font-bold tracking-[0.12em] tabular-nums text-[#C4A47C] shrink-0">
              {item.number}
            </span>
            <span className="font-heading font-bold text-[18px] sm:text-[20px] leading-[1.3] tracking-[-0.02em] text-[#451931] text-pretty">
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
      </div>

      {/* Hedia's Live Chat-Style Reply Bubble with Portrait Avatar */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={
              reducedMotion ? false : { height: 0, opacity: 0 }
            }
            animate={{ height: 'auto', opacity: 1 }}
            exit={
              reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.34,
              ease: EASE_OUT,
            }}
            className="overflow-hidden w-full sm:w-[92%] sm:mr-auto"
          >
            <div className="pt-3 pb-1 flex items-start gap-3 sm:gap-4">
              {/* Hedia Circular Portrait Avatar */}
              <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden bg-[#F4E8D8] border-2 border-[#C4A47C]/80 shrink-0 shadow-[0_8px_20px_rgba(20,5,13,0.35)] mt-0.5">
                <img
                  src={hediaAvatar}
                  alt="Hedia Zadeh"
                  width={88}
                  height={88}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_14%] scale-[1.32]"
                />
              </div>

              {/* Reply Chat Bubble */}
              <div className="flex-1 min-w-0 rounded-[20px] sm:rounded-[24px] rounded-tl-[6px] sm:rounded-tl-[6px] bg-[#58223F] border border-[#C4A47C]/35 px-[18px] sm:px-[24px] py-[14px] sm:py-[18px] shadow-[0_14px_34px_rgba(20,5,13,0.3)]">
                <div className="flex items-center gap-2 mb-1.5 font-sans text-[12px] tracking-[0.08em] uppercase">
                  <span className="font-bold text-[#C4A47C]">Hedia Zadeh</span>
                  <span aria-hidden="true" className="text-[#F4E8D8]/40">
                    ·
                  </span>
                  <span className="font-medium text-[#F4E8D8]/65">
                    LinkedIn Strategist
                  </span>
                </div>
                <p className="font-sans font-normal text-[15.5px] sm:text-[17px] leading-[1.6] text-[#F4E8D8]/95 text-pretty">
                  {item.answer}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const FaqSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  const { shouldReduceMotion, hasMountedNear, shouldAnimateLoop } =
    useActiveViewport(sectionRef, false);

  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [forceVisible, setForceVisible] = useState(false);
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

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

      <div className="relative z-10 w-full max-w-[900px] mx-auto px-[20px] sm:px-[32px] md:px-[48px]">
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

        {/* Conversational Q&A Chat Thread */}
        <div className="flex flex-col gap-4 sm:gap-5">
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
