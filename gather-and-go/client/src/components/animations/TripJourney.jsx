import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// A vertical route that draws itself as the visitor scrolls
export default function TripJourney({ stops }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const scroll = { trigger: root.current, start: 'top 60%', end: 'bottom 60%', scrub: true };
      gsap.fromTo('.line', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: scroll });
      gsap.fromTo('.marker', { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: scroll });
      gsap.utils.toArray('.stop').forEach((el) =>
        gsap.from(el, {
          x: 40, autoAlpha: 0,
          scrollTrigger: { trigger: el, start: 'top 75%', toggleActions: 'play none none reverse' },
        }));
    });
    return () => mm.revert();
  }, [stops]);

  return (
    <div ref={root} className="relative my-8 pl-10">
      <div className="absolute inset-y-0 left-3 w-1 bg-stone-300" />
      <div className="line absolute inset-y-0 left-3 w-1 origin-top bg-leaf" />
      <div className="marker absolute top-full left-3.5 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun ring-4 ring-white" />
      {stops.map((s, i) => (
        <section key={s._id || i} className="stop min-h-64 pb-10">
          <p className="text-sm text-sun">Stop {i + 1}</p>
          <h3 className="text-xl font-semibold">{s.name}</h3>
          <p className="mb-3">{s.note}</p>
          {s.media && (/\.(mp4|webm)$/i.test(s.media)
            ? <video src={s.media} muted loop playsInline controls preload="metadata" className="max-h-72 rounded-xl" />
            : <img src={s.media} alt={s.name} loading="lazy" onLoad={() => ScrollTrigger.refresh()} className="max-h-72 rounded-xl" />)}
        </section>
      ))}
    </div>
  );
}
