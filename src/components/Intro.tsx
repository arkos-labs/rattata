import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ARCHITECTURAL_EASE } from '../data/siteData';

const NAME = 'RIEGER FILS';

function shouldPlay() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return !sessionStorage.getItem('rf-intro');
}

/** Rideau d'ouverture : le nom s'écrit lettre à lettre, puis le rideau se lève. Une fois par visite. */
export function Intro() {
  const [show, setShow] = useState(shouldPlay);

  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('rf-intro', '1');
      document.body.style.overflow = '';
      setShow(false);
    }, 2700);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = '';
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          exit={{ y: '-100%', transition: { duration: 1.1, ease: ARCHITECTURAL_EASE } }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-obsidian text-alabaster"
        >
          <p
            className="flex font-serif text-[34px] sm:text-[56px] font-light tracking-[0.34em] pl-[0.34em]"
            aria-label="Rieger Fils"
          >
            {NAME.split('').map((letter, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.15 + i * 0.07, ease: ARCHITECTURAL_EASE }}
                className="inline-block"
              >
                {letter === ' ' ? ' ' : letter}
              </motion.span>
            ))}
          </p>
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.1, delay: 1.0, ease: ARCHITECTURAL_EASE }}
            className="mt-8 block h-px w-40 origin-center bg-brass"
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.4 }}
            className="mt-6 label-editorial text-alabaster/60"
          >
            Cahors, Lot
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
