import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ARCHITECTURAL_EASE,
  siteData,
  type ProjectCategory,
  type ProjectItem,
  type ProjectNature,
} from '../data/siteData';
import { ProjectModal } from './ProjectModal';
import { Reveal } from './Reveal';

interface RealisationsGalleryProps {
  /** Catégorie affichée au départ */
  initialCategory?: ProjectCategory;
  /** Nombre maximum de projets (aperçu sur l'accueil) */
  limit?: number;
  /** Titre de section + lien vers la page complète (accueil) */
  preview?: boolean;
  /** Barre de filtres */
  showFilters?: boolean;
}

export function RealisationsGallery({
  initialCategory = 'Tout',
  limit,
  preview = false,
  showFilters = true,
}: RealisationsGalleryProps) {
  const { realisations } = siteData;
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>(initialCategory);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const byCategory =
    activeCategory === 'Tout'
      ? realisations.projects
      : realisations.projects.filter((project) => project.category === activeCategory);
  const filteredProjects = limit ? byCategory.slice(0, limit) : byCategory;

  const handleModalInquire = (nature: ProjectNature) => {
    setSelectedProject(null);
    navigate('/contact', { state: { nature } });
  };

  return (
    <section
      id="realisations"
      className={`bg-alabaster text-ink ${
        preview ? 'py-28 sm:py-36 lg:py-44' : 'pb-28 sm:pb-36 lg:pb-44'
      }`}
    >
      <div className="mx-auto max-w-[1520px] px-6 sm:px-10 lg:px-16">
        {preview && (
          <Reveal className="text-center">
            <p className="label-editorial text-taupe">{realisations.eyebrow}</p>
            <h2 className="mt-8 font-serif text-4xl sm:text-5xl lg:text-[64px] font-light leading-[1.08]">
              {realisations.heading}
            </h2>
          </Reveal>
        )}

        {showFilters && !preview && (
          <Reveal>
            <div
              role="tablist"
              aria-label="Filtrer les réalisations par discipline"
              className="flex flex-wrap items-center justify-center gap-x-9 gap-y-3 pb-12 hairline-b"
            >
              {realisations.categories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`label-editorial whitespace-nowrap pb-1.5 transition-colors duration-300 border-b ${
                      isActive
                        ? 'border-brass text-ink'
                        : 'border-transparent text-taupe hover:text-ink'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}

        {/* Grille régulière façon catalogue */}
        <div
          className={`${
            preview ? 'mt-20 lg:mt-28' : 'mt-16 lg:mt-20'
          } grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-16 lg:gap-y-20`}
        >
          {filteredProjects.map((project) => (
            <motion.article
              key={project.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.8, ease: ARCHITECTURAL_EASE }}
            >
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                aria-label={`Découvrir le projet ${project.title} à ${project.location}`}
                className="group block w-full text-left focus-visible:outline-1 focus-visible:outline-brass"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-ink/5">
                  <img
                    src={project.coverImage}
                    alt={project.coverAlt}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-[1200ms] ease-architectural group-hover:scale-[1.04]"
                  />
                </div>
                <div className="mt-6 text-center">
                  <h3 className="font-serif text-[24px] font-light leading-[1.2] text-ink transition-colors duration-300 group-hover:text-brass">
                    {project.title}
                  </h3>
                  <p className="mt-3 label-editorial text-taupe">{project.location}</p>
                </div>
              </button>
            </motion.article>
          ))}
        </div>

        {preview && (
          <div className="mt-20 text-center">
            <Link
              to="/realisations"
              className="label-editorial text-ink pb-1.5 border-b border-ink/35 transition-colors duration-300 hover:border-brass hover:text-brass"
            >
              Toutes les réalisations
            </Link>
          </div>
        )}
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInquireProject={handleModalInquire}
      />
    </section>
  );
}
