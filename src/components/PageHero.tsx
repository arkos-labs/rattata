import { motion } from 'framer-motion';
import { ARCHITECTURAL_EASE } from '../data/siteData';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  intro?: string;
}

/** En-tête commun des pages intérieures : titre centré, très sobre. */
export function PageHero({ eyebrow, title, intro }: PageHeroProps) {
  return (
    <header className="bg-alabaster text-ink pt-44 sm:pt-52 pb-20 sm:pb-28">
      <div className="mx-auto max-w-3xl px-6 sm:px-10 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: ARCHITECTURAL_EASE }}
          className="label-editorial text-taupe"
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: ARCHITECTURAL_EASE }}
          className="mt-8 font-serif text-5xl sm:text-6xl lg:text-[76px] font-light leading-[1.05] tracking-[-0.01em]"
        >
          {title}
        </motion.h1>
        {intro && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: ARCHITECTURAL_EASE }}
            className="mt-8 mx-auto max-w-xl font-sans text-[15px] sm:text-base font-light leading-[1.9] text-taupe"
          >
            {intro}
          </motion.p>
        )}
      </div>
    </header>
  );
}
