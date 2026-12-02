import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ARCHITECTURAL_EASE, type ProjectItem, type ProjectNature } from '../data/siteData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInquireProject: (nature: ProjectNature) => void;
}

export function ProjectModal({ project, onClose, onInquireProject }: ProjectModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        setActiveImageIndex((prev) => (prev + 1) % project.gallery.length);
      } else if (event.key === 'ArrowLeft') {
        setActiveImageIndex(
          (prev) => (prev - 1 + project.gallery.length) % project.gallery.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: ARCHITECTURAL_EASE }}
          className="fixed inset-0 z-50 overflow-y-auto bg-alabaster text-ink"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          {/* En-tête fixe de la modale */}
          <div className="sticky top-0 z-20 bg-alabaster/95 backdrop-blur-md hairline-b">
            <div className="mx-auto flex h-20 max-w-[1380px] items-center justify-between px-6 sm:px-10 lg:px-16">
              <div className="flex items-center gap-4">
                <span className="label-editorial text-brass">{project.category}</span>
                <span className="hidden sm:inline text-ink/25">—</span>
                <span className="hidden sm:inline label-editorial text-taupe">
                  {project.location}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la fiche réalisation"
                className="inline-flex items-center gap-2.5 label-editorial text-ink transition-colors duration-300 hover:text-brass"
              >
                <span>Fermer</span>
                <X className="h-4 w-4" strokeWidth={1.25} />
              </button>
            </div>
          </div>

          {/* Contenu grand format */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.6, ease: ARCHITECTURAL_EASE }}
            className="mx-auto max-w-[1380px] px-6 sm:px-10 lg:px-16 py-12 sm:py-16 lg:py-20"
          >
            {/* Titre du projet */}
            <div className="mb-10 sm:mb-14">
              <h2
                id="project-modal-title"
                className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.08] text-ink"
              >
                {project.title}
              </h2>
              <p className="mt-4 max-w-2xl font-sans text-[15px] sm:text-base font-light leading-[1.85] text-taupe">
                {project.summary}
              </p>
            </div>

            {/* Photographie grand format + sélecteur minimaliste */}
            <div className="relative">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-none bg-ink/5">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={project.gallery[activeImageIndex]?.url}
                    src={project.gallery[activeImageIndex]?.url}
                    alt={project.gallery[activeImageIndex]?.alt}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.3 }}
                    transition={{ duration: 0.5, ease: ARCHITECTURAL_EASE }}
                    className="h-full w-full object-cover object-center"
                  />
                </AnimatePresence>
              </div>

              {/* Légende et navigation de galerie */}
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 hairline-b">
                <p className="font-sans text-[13px] font-light text-taupe">
                  {project.gallery[activeImageIndex]?.caption}
                </p>

                {project.gallery.length > 1 && (
                  <div className="flex items-center gap-6 shrink-0">
                    <span className="label-editorial text-taupe">
                      0{activeImageIndex + 1} / 0{project.gallery.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIndex(
                            (prev) =>
                              (prev - 1 + project.gallery.length) % project.gallery.length
                          )
                        }
                        aria-label="Photographie précédente"
                        className="flex h-10 w-10 items-center justify-center rounded-none border border-ink/20 text-ink transition-colors duration-300 hover:border-brass hover:text-brass"
                      >
                        <ChevronLeft className="h-4 w-4" strokeWidth={1.25} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIndex(
                            (prev) => (prev + 1) % project.gallery.length
                          )
                        }
                        aria-label="Photographie suivante"
                        className="flex h-10 w-10 items-center justify-center rounded-none border border-ink/20 text-ink transition-colors duration-300 hover:border-brass hover:text-brass"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={1.25} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Fiche technique & corps de métier mobilisés */}
            <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div className="lg:col-span-7">
                <p className="label-editorial text-brass mb-5">Note architecturale</p>
                <p className="font-serif text-2xl sm:text-[28px] font-light leading-[1.45] text-ink">
                  {project.editorialNote}
                </p>

                <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 hairline-t">
                  <div>
                    <dt className="label-editorial text-taupe/75">Commune</dt>
                    <dd className="mt-2 font-sans text-[14px] font-light text-ink">
                      {project.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="label-editorial text-taupe/75">Surface</dt>
                    <dd className="mt-2 font-sans text-[14px] font-light text-ink">
                      {project.surface}
                    </dd>
                  </div>
                  <div>
                    <dt className="label-editorial text-taupe/75">Année</dt>
                    <dd className="mt-2 font-sans text-[14px] font-light text-ink">
                      {project.year}
                    </dd>
                  </div>
                  <div>
                    <dt className="label-editorial text-taupe/75">Discipline</dt>
                    <dd className="mt-2 font-sans text-[14px] font-light text-ink">
                      {project.category}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-ink/12 lg:pl-12">
                <p className="label-editorial text-brass mb-6">
                  Corps de métier mobilisés
                </p>
                <ul className="space-y-4">
                  {project.trades.map((trade, index) => (
                    <li
                      key={trade}
                      className="flex items-baseline gap-4 pb-4 hairline-b font-sans text-[14px] font-light text-ink/90"
                    >
                      <span className="label-editorial text-taupe/70 shrink-0">
                        0{index + 1}
                      </span>
                      <span>{trade}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-10">
                  <button
                    type="button"
                    onClick={() => onInquireProject(project.nature)}
                    className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-none border border-ink bg-ink px-8 py-4 label-editorial text-alabaster transition-colors duration-300 hover:border-brass hover:bg-brass"
                  >
                    <span>Échanger autour d&apos;un projet similaire</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.25}
                    />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

