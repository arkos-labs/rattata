import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { siteData } from '../data/siteData';
import { SplitText } from './SplitText';

/** Grande citation plein cadre sur une photo en parallaxe. */
export function QuoteBand() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-14%', '14%']);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[520px] h-[85vh] items-center justify-center overflow-hidden bg-obsidian text-alabaster"
    >
      <motion.img
        src={siteData.esprit.imageUrl}
        alt=""
        aria-hidden="true"
        style={reduced ? undefined : { y, scale: 1.3 }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-obsidian/60" />
      <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
        <p className="label-editorial text-brass mb-8">Notre geste</p>
        <SplitText
          as="p"
          text="Dessiner le volume, puis le construire."
          className="font-serif italic font-light text-[40px] sm:text-6xl lg:text-[88px] leading-[1.06]"
        />
      </div>
    </section>
  );
}
