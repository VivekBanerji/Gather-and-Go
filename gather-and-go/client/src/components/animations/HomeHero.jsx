import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import munnarImage from '../../images/munnar-golden-hour.png';
import { useFetch } from '../../api';

const DEFAULT_DESTINATIONS = [
  {
    id: 'munnar',
    label: 'Munnar',
    title: 'Munnar',
    subtitle: 'Wake up to rolling tea estates, cool mountain air and roads that disappear into the mist.',
    ctaText: 'Explore Munnar →',
    ctaLink: '/destinations/munnar',
    image: munnarImage,
  },
  {
    id: 'kolukkumalai',
    label: 'Kolukkumalai',
    title: 'Kolukkumalai',
    subtitle: 'Take the rugged mountain route to sunrise views and one of the highest tea-growing regions.',
    ctaText: 'Explore Kolukkumalai →',
    ctaLink: '/destinations/kolukkumalai',
    image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=2400&q=85',
  },
  {
    id: 'vattavada',
    label: 'Vattavada',
    title: 'Vattavada',
    subtitle: 'Discover terraced farms, quiet pine forests and crisp highland mornings away from the crowds.',
    ctaText: 'Explore Vattavada →',
    ctaLink: '/destinations/vattavada',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2400&q=85',
  },
];

const FALLBACK_IMAGE = munnarImage;
const SLIDE_DURATION = 6;

export default function HomeHero() {
  const { data: configuredSlides, error: slidesError } = useFetch('/content/slides');
  const destinations = useMemo(() => configuredSlides?.length
    ? configuredSlides.map((slide) => ({
      id: slide._id,
      label: slide.title,
      title: slide.title,
      subtitle: slide.subtitle,
      ctaText: slide.ctaText,
      ctaLink: slide.ctaLink,
      image: slide.coverImage,
    }))
    : DEFAULT_DESTINATIONS, [configuredSlides]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [failedImages, setFailedImages] = useState([]);
  const progress = useMotionValue(0);
  const manualPauseTimer = useRef(null);
  const swipeStart = useRef(null);
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -72]);
  const activeIndex = selectedIndex % destinations.length;
  const active = destinations[activeIndex];
  const paused = manualPaused;
  const activeImage = failedImages.includes(active.id) ? FALLBACK_IMAGE : active.image;

  const advance = useCallback(() => {
    setSelectedIndex((index) => (index + 1) % destinations.length);
  }, [destinations.length]);

  const chooseStop = useCallback((index) => {
    setSelectedIndex((index + destinations.length) % destinations.length);
    setManualPaused(true);
    window.clearTimeout(manualPauseTimer.current);
    manualPauseTimer.current = window.setTimeout(() => setManualPaused(false), SLIDE_DURATION * 1000);
  }, [destinations.length]);

  const handlePointerDown = (event) => {
    if (event.target.closest('button, a')) return;
    swipeStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event) => {
    if (!swipeStart.current) return;
    const deltaX = event.clientX - swipeStart.current.x;
    const deltaY = event.clientY - swipeStart.current.y;
    swipeStart.current = null;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) return;

    const direction = deltaX < 0 ? 1 : -1;
    chooseStop((activeIndex + direction + destinations.length) % destinations.length);
  };

  useEffect(() => {
    destinations.forEach(({ image }) => {
      const preload = new Image();
      preload.src = image;
    });
  }, [destinations]);

  useEffect(() => () => window.clearTimeout(manualPauseTimer.current), []);

  useEffect(() => {
    progress.set(0);
  }, [activeIndex, progress]);

  useEffect(() => {
    if (paused) return undefined;
    const remaining = Math.max(0, 1 - progress.get());
    const controls = animate(progress, 1, {
      duration: SLIDE_DURATION * remaining,
      ease: 'linear',
      onComplete: advance,
    });
    return () => controls.stop();
  }, [activeIndex, advance, paused, progress]);

  const imageFailed = () => {
    setFailedImages((images) => images.includes(active.id) ? images : [...images, active.id]);
  };

  return (
    <motion.section
      ref={heroRef}
      className="relative isolate h-[100svh] min-h-[88vh] touch-pan-y cursor-grab select-none overflow-hidden bg-forest text-white active:cursor-grabbing"
      style={{ width: '100vw', marginLeft: 'calc(50% - 50vw)', y: heroY }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { swipeStart.current = null; }}
      aria-label="Featured destinations"
    >
      <AnimatePresence initial={false} mode="sync">
        <motion.img
          key={active.id}
          src={activeImage}
          draggable={false}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1 }}
          animate={{ opacity: 1, scale: reduceMotion ? 1 : 1.08 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: reduceMotion ? 0.2 : 0.9, ease: 'easeInOut' },
            scale: { duration: reduceMotion ? 0 : 8, ease: 'linear' },
          }}
          onError={imageFailed}
        />
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/75 via-black/40 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-black/45 to-transparent" />

      <div className="absolute inset-0 flex items-center px-6 pb-20 md:px-16 lg:px-24">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            className="max-w-xl"
            initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(8px)' }}
            transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[11px] font-bold tracking-[0.16em] text-amber-200 uppercase">
              Stop {activeIndex + 1} of {destinations.length}
            </p>
            <h2 className="my-4 font-display text-5xl font-semibold leading-[1.05] md:text-7xl">
              {active.title}
            </h2>
            <p className="mb-7 max-w-lg text-base leading-relaxed text-white/90 md:text-xl">
              {active.subtitle}
            </p>
            <Link to={active.ctaLink} className="btn rounded-full bg-cream px-6 py-3.5 text-forest hover:bg-sand">
              {active.ctaText}
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>

      {slidesError && (
        <p role="status" className="absolute right-5 top-5 rounded-full bg-black/55 px-3 py-1.5 text-xs text-white">
          Showing default slides; saved slides are unavailable.
        </p>
      )}

      <nav aria-label="Featured destinations" className="absolute inset-x-6 bottom-5 grid gap-3 md:inset-x-16 md:bottom-8 md:gap-6 lg:inset-x-24" style={{ gridTemplateColumns: `repeat(${destinations.length}, minmax(0, 1fr))` }}>
        {destinations.map((destination, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={destination.id}
              type="button"
              aria-current={isActive ? 'true' : undefined}
              onClick={() => chooseStop(index)}
              className="group min-w-0 text-left"
            >
              <span className={`mb-2 block truncate text-sm transition md:text-base ${isActive ? 'font-semibold text-white' : 'text-white/65 group-hover:text-white'}`}>
                {destination.label}
              </span>
              <span className="block h-1 overflow-hidden rounded-full bg-white/35">
                {isActive && (
                  <motion.span
                    className="block h-full origin-left rounded-full bg-amber-300"
                    style={{ scaleX: progress }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </nav>
    </motion.section>
  );
}
