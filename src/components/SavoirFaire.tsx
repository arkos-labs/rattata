import { Link } from 'react-router-dom';
import { siteData } from '../data/siteData';
import { Reveal } from './Reveal';
import { ParallaxImage } from './ParallaxImage';
import { SplitText } from './SplitText';

interface SavoirFaireProps {
  /** Titre de section (accueil) ; masqué sur la page dédiée qui a son propre en-tête */
  showHeading?: boolean;
  /** Lien vers la page dédiée (accueil) */
  showLink?: boolean;
}

// Une image par métier, dans l'ordre de siteData.savoirFaire.items
const PANEL_IMAGES = [
  'https://images.unsplash.com/photo-1721244653727-02424b850233?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1783315943625-6c00dc4b265b?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1765371515325-b6611765dfad?auto=format&fit=crop&w=1200&q=85',
];

export function SavoirFaire({ showHeading = true, showLink = false }: SavoirFaireProps) {
  const { savoirFaire } = siteData;

  return (
    <section
      id="savoir-faire"
      className={`bg-alabaster text-ink ${
        showHeading ? 'py-28 sm:py-36 lg:py-44' : 'pb-28 sm:pb-36 lg:pb-44'
      }`}
    >
      <div className="mx-auto max-w-[1520px] px-6 sm:px-10 lg:px-16">
        {showHeading && (
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="label-editorial text-taupe">{savoirFaire.eyebrow}</p>
            <SplitText as="h2" text={savoirFaire.heading} className="mt-8 font-serif text-4xl sm:text-5xl lg:text-[64px] font-light leading-[1.08] text-ink" />
            <p className="mt-8 mx-auto max-w-md font-sans text-[15px] font-light leading-[1.9] text-taupe">
              {savoirFaire.intro}
            </p>
          </Reveal>
        )}

        <div
          className={`${
            showHeading ? 'mt-20 lg:mt-28' : ''
          } grid grid-cols-1 md:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-16`}
        >
          {savoirFaire.items.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.1}>
              <article className={'group ' + (index === 1 ? 'md:mt-24' : index === 2 ? 'md:mt-10' : '')}>
                <ParallaxImage src={PANEL_IMAGES[index]} className="aspect-[3/4] bg-ink/5" />
                <div className="mt-7 text-center">
                  <p className="label-editorial text-brass">{item.number}</p>
                  <h3 className="mt-4 font-serif text-[26px] lg:text-[30px] font-light leading-[1.2] text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-4 mx-auto max-w-xs font-sans text-[14px] font-light leading-[1.8] text-taupe">
                    {item.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {showLink && (
          <div className="mt-20 text-center">
            <Link
              to="/savoir-faire"
              className="label-editorial text-ink pb-1.5 border-b border-ink/35 transition-colors duration-300 hover:border-brass hover:text-brass"
            >
              Découvrir le savoir-faire
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
