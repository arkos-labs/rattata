import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { siteData, type ProjectItem, type ProjectNature } from '../data/siteData';
import { ProjectModal } from './ProjectModal';
import { SplitText } from './SplitText';

/** Galerie épinglée : le défilement vertical fait avancer les projets horizontalement. */
export function HorizontalGallery() {
  const { realisations } = siteData;
  const navigate = useNavigate();
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      if (track.current) setShift(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    const images = track.current?.querySelectorAll('img');
    images?.forEach((img) => img.addEventListener('load', measure));
    return () => {
      window.removeEventListener('resize', measure);
      images?.forEach((img) => img.removeEventListener('load', measure));
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -shift]);

  const handleInquire = (nature: ProjectNature) => {
    setSelected(null);
    navigate('/contact', { state: { nature } });
  };

  return (
    <section
      ref={outer}
      id="realisations"
      style={{ height: shift ? `calc(100vh + ${shift}px)` : '100vh' }}
      className="relative bg-alabaster text-ink"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <motion.div
          ref={track}
          style={{ x }}
          className="flex w-max items-center gap-8 lg:gap-14 pl-6 sm:pl-10 lg:pl-16 pr-[12vw] will-change-transform"
        >
          {/* Titre */}
          <div className="w-[82vw] sm:w-[44vw] lg:w-[30vw] shrink-0">
            <p className="label-editorial text-taupe">{realisations.eyebrow}</p>
            <SplitText
              text="Nos chantiers"
              className="mt-8 font-serif text-5xl sm:text-6xl lg:text-[84px] font-light leading-[1.02]"
            />
            <p className="mt-10 label-editorial text-brass">Faites défiler</p>
            <span className="mt-4 block h-px w-24 bg-brass" />
          </div>

          {/* Projets */}
          {realisations.projects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              data-cursor="view"
              onClick={() => setSelected(project)}
              aria-label={`Découvrir le projet ${project.title} à ${project.location}`}
              className={`group w-[74vw] sm:w-[40vw] lg:w-[27vw] shrink-0 text-left ${
                index % 2 === 1 ? 'lg:translate-y-14' : 'lg:-translate-y-6'
              }`}
            >
              <div className="h-[52vh] w-full overflow-hidden bg-ink/5">
                <img
                  src={project.coverImage}
                  alt={project.coverAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1400ms] ease-architectural group-hover:scale-[1.07]"
                />
              </div>
              <div className="mt-6 flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-[26px] font-light leading-[1.2] transition-colors duration-300 group-hover:text-brass">
                  {project.title}
                </h3>
                <span className="label-editorial text-taupe/70 shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <p className="mt-2 label-editorial text-taupe">{project.location}</p>
            </button>
          ))}

          {/* Fin de piste */}
          <Link
            to="/realisations"
            className="group flex h-[52vh] w-[70vw] sm:w-[30vw] lg:w-[22vw] shrink-0 flex-col items-center justify-center border border-ink/20 text-center transition-colors duration-500 hover:bg-obsidian hover:text-alabaster"
          >
            <span className="font-serif text-3xl sm:text-4xl font-light italic">Toutes les réalisations</span>
            <ArrowRight
              className="mt-8 h-6 w-6 transition-transform duration-500 group-hover:translate-x-2"
              strokeWidth={1}
            />
          </Link>
        </motion.div>

        {/* Progression */}
        <div className="absolute inset-x-6 sm:inset-x-10 lg:inset-x-16 bottom-8 h-px bg-ink/15">
          <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-brass" />
        </div>
      </div>

      <ProjectModal
        project={selected}
        onClose={() => setSelected(null)}
        onInquireProject={handleInquire}
      />
    </section>
  );
}
