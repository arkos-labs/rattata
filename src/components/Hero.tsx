import { lazy, Suspense, useEffect, useState } from 'react';
import { PHASES } from './heroPhases';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ARCHITECTURAL_EASE, siteData } from '../data/siteData';

// La scène 3D (three.js) est chargée à part pour ne pas alourdir les autres pages
const HeroScene = lazy(() => import('./HeroScene'));

export function Hero() {
  const { hero } = siteData;
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState(0);
  // La 3D (≈ 1,2 Mo de scène, textures et HDRI) n'est chargée que sur ordinateur :
  // sur téléphone et tablette, le hero reste léger et s'affiche tout de suite.
  const [use3D, setUse3D] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const sync = () => setUse3D(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <section
      id="accueil"
      className="relative flex min-h-screen w-full items-end overflow-hidden bg-obsidian text-alabaster"
    >
      {/* Scène 3D temps réel : une villa qui se construit puis tourne lentement */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: ARCHITECTURAL_EASE }}
        className="absolute inset-0"
        role="img"
        aria-label={hero.imageAlt}
      >
        {use3D ? (
          <Suspense fallback={null}>
            <HeroScene reducedMotion={Boolean(reducedMotion)} onPhase={setPhase} />
          </Suspense>
        ) : (
          // Version légère : même ambiance, sans téléchargement
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,#8a8173_0%,#3d3a35_55%,#111_100%)]"
          />
        )}
        {/* Voiles : lisibilité du texte à gauche, fondu vers la suite en bas */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian/70 via-obsidian/20 to-transparent lg:via-obsidian/5" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/30 via-transparent to-obsidian/45" />
      </motion.div>

      {/* Contenu architectural */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-16 pt-36 pb-16 sm:pb-24 lg:pb-28">
        <div className="max-w-4xl">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: ARCHITECTURAL_EASE }}
            className="label-editorial text-alabaster/80 mb-7 sm:mb-9"
          >
            {hero.eyebrow}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.22, ease: ARCHITECTURAL_EASE }}
            className="font-serif text-[44px] sm:text-6xl lg:text-[92px] font-light leading-[1.02] tracking-[-0.015em] text-alabaster"
          >
            {hero.titleBeforeItalic}
            <em className="italic font-light text-alabaster">{hero.titleItalic}</em>
            {hero.titleAfterItalic}
            <span className="block mt-1 sm:mt-2">{hero.titleSecondLine}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.36, ease: ARCHITECTURAL_EASE }}
            className="mt-7 sm:mt-9 max-w-xl font-sans text-[15px] sm:text-base font-light leading-[1.8] text-alabaster/80"
          >
            {hero.subtitle}
          </motion.p>

          {/* CTA principal épuré + lien texte souligné */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.48, ease: ARCHITECTURAL_EASE }}
            className="mt-10 sm:mt-12 flex flex-wrap items-center gap-8 sm:gap-11"
          >
            <Link
              to={hero.primaryCtaHref}
              className="inline-flex items-center justify-center rounded-none border border-alabaster/80 px-9 py-4 label-editorial text-alabaster transition-colors duration-500 hover:bg-alabaster hover:text-obsidian"
            >
              {hero.primaryCta}
            </Link>

            <Link
              to={hero.secondaryCtaHref}
              className="label-editorial text-alabaster/90 pb-1.5 border-b border-alabaster/45 transition-colors duration-300 hover:border-brass hover:text-brass"
            >
              {hero.secondaryCta}
            </Link>
          </motion.div>
        </div>

        {/* Étape du chantier en cours, synchronisée avec la scène 3D */}
        <div
          className="hidden md:block absolute bottom-10 right-28 lg:right-40 text-right"
          aria-live="off"
        >
          <p className="label-editorial text-alabaster/55">
            Étape {String(phase + 1).padStart(2, '0')} / {String(PHASES.length).padStart(2, '0')}
          </p>
          <p className="mt-2 font-serif text-[22px] font-light italic text-alabaster">
            {PHASES[phase].label}
          </p>
          <div className="mt-4 flex justify-end gap-1.5">
            {PHASES.map((p, i) => (
              <span
                key={p.label}
                className={`h-px w-8 transition-colors duration-500 ${
                  i <= phase ? 'bg-brass' : 'bg-alabaster/25'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Repère de défilement minimaliste */}
        <motion.a
          href="#savoir-faire"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.75, ease: ARCHITECTURAL_EASE }}
          aria-label="Défiler vers la section Savoir-faire"
          className="hidden md:flex absolute bottom-10 right-10 lg:right-16 flex-col items-center gap-3 text-alabaster/55 transition-colors duration-300 hover:text-brass"
        >
          <span className="h-10 w-px bg-current opacity-50" />
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.25} />
        </motion.a>
      </div>
    </section>
  );
}

