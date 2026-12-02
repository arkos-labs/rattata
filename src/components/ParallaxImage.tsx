import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface ParallaxImageProps {
  src: string;
  alt?: string;
  className?: string;
  /** Amplitude du décalage en % de la hauteur */
  amount?: number;
}

/** Image qui glisse doucement à l'intérieur de son cadre pendant le défilement. */
export function ParallaxImage({ src, alt = '', className = '', amount = 9 }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${amount}%`, `${amount}%`]);

  return (
    <div ref={ref} data-cursor="view" className={`group relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={reduced ? undefined : { y, scale: 1.22 }}
        className="h-full w-full object-cover transition-transform duration-[1400ms] ease-architectural group-hover:scale-[1.3]"
      />
    </div>
  );
}
