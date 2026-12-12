import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import { EXPO_EASE } from './motionTokens';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left pointer-events-none"
      style={{
        scaleX,
        background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 60%, #93c5fd 100%)',
        boxShadow: '0 0 12px rgba(59, 130, 246, 0.7)',
      }}
    />
  );
}

export function MaskedTextReveal({
  children,
  delay = 0,
  className = '',
  as = 'span',
  immediate = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'span' | 'h1' | 'h2' | 'h3' | 'p';
  immediate?: boolean;
}) {
  const Component = motion[as];
  if (immediate) {
    return (
      <span className={`inline-block overflow-hidden align-bottom ${className}`}>
        <Component
          className="block"
          initial={{ y: '105%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          transition={{ duration: 0.75, delay, ease: EXPO_EASE }}
        >
          {children}
        </Component>
      </span>
    );
  }
  return (
    <span className={`inline-block align-bottom ${className}`}>
      <Component
        className="block"
        initial={{ y: 22, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.7, delay, ease: EXPO_EASE }}
      >
        {children}
      </Component>
    </span>
  );
}

export function EditorialReveal({
  children,
  delay = 0,
  y = 28,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.75, delay, ease: EXPO_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = '',
  stagger = 0.09,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.14 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
  ...props
}: { children: ReactNode; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 24, scale: 0.975 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.7, ease: EXPO_EASE },
        },
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function SectionDividerRule({ className = '' }: { className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent origin-center ${className}`}
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.95, ease: EXPO_EASE }}
    />
  );
}

/**
 * NiceCrate-inspired cursor-following spotlight card.
 * Updates CSS variables directly on the DOM element for zero-rerender 60fps glow tracking.
 */
export function SpotlightCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    el.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`df-spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Scroll-scrubbed perspective frame: rises and flattens smoothly as user scrolls into view.
 */
export function ParallaxShowcaseFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const scale = useTransform(smooth, [0, 1], [0.94, 1]);
  const y = useTransform(smooth, [0, 1], [48, 0]);
  const opacity = useTransform(smooth, [0, 0.35], [0.3, 1]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ scale, y, opacity }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Smooth continuous horizontal ticker for capabilities and cloud stack items.
 */
export function InfiniteMarquee({
  items,
  reverse = false,
  duration = 32,
}: {
  items: Array<{ label: string; tag?: string }>;
  reverse?: boolean;
  duration?: number;
}) {
  const doubled = [...items, ...items];
  return (
    <div className="df-marquee-viewport" aria-label="Platform capabilities ticker">
      <motion.div
        className="df-marquee-track"
        animate={{ x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: 'loop',
            duration,
            ease: 'linear',
          },
        }}
      >
        {doubled.map((item, idx) => (
          <span key={`${item.label}-${idx}`} className="df-marquee-item">
            <span className="df-marquee-dot" aria-hidden="true" />
            <span>{item.label}</span>
            {item.tag && <small>{item.tag}</small>}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export interface AccordionItemData {
  id: string;
  tag: string;
  question: string;
  answer: string;
}

export function SmoothAccordion({ items }: { items: AccordionItemData[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="group">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`accordion-panel-${item.id}`}
              id={`accordion-trigger-${item.id}`}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full py-6 md:py-7 px-1 flex items-center justify-between gap-6 text-left cursor-pointer transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#7ba8ff] focus-visible:outline-offset-4"
            >
              <div className="flex items-baseline gap-4 md:gap-8 min-w-0">
                <span className="font-mono text-[11px] tracking-[0.14em] text-[#7ba8ff] shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#6e7d96] mb-1.5">
                    {item.tag}
                  </span>
                  <span className="block text-base md:text-lg font-medium tracking-tight text-[#f5f7fc] group-hover:text-[#9ec1ff] transition-colors">
                    {item.question}
                  </span>
                </div>
              </div>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ duration: 0.25, ease: EXPO_EASE }}
                className="w-9 h-9 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-[#9aa7bd] group-hover:border-[#7ba8ff]/40 group-hover:text-white shrink-0"
              >
                <FiPlus className="w-4 h-4" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`accordion-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`accordion-trigger-${item.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EXPO_EASE }}
                  className="overflow-hidden"
                >
                  <div className="pb-7 pl-9 md:pl-14 pr-4 md:pr-14 text-sm leading-relaxed text-[#9aa7bd] max-w-3xl">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
