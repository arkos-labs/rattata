import { useLocation } from 'react-router-dom';
import { siteData, type ProjectNature } from '../data/siteData';
import { PageShell } from '../components/PageShell';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { Reveal } from '../components/Reveal';
import { Hero } from '../components/Hero';
import { SavoirFaire } from '../components/SavoirFaire';
import { RenaissanceSection } from '../components/RenaissanceSection';
import { RealisationsGallery } from '../components/RealisationsGallery';
import { MethodSection } from '../components/MethodSection';
import { EspritSection } from '../components/EspritSection';
import { ContactSection } from '../components/ContactSection';
import { Marquee } from '../components/Marquee';
import { QuoteBand } from '../components/QuoteBand';
import { HorizontalGallery } from '../components/HorizontalGallery';

const SITE = 'Rieger Fils';

export function HomePage() {
  return (
    <PageShell
      title={`${SITE}, rénovation, maçonnerie et plans 3D à Cahors (46)`}
      description="Rieger Fils, maison de rénovation à Cahors (Lot). Réhabilitation globale tous corps d'état, maçonnerie de pierre, plans 3D et permis de construire."
    >
      <Hero />
      <Marquee />
      <SavoirFaire showLink />
      <QuoteBand />
      <RenaissanceSection />
      <HorizontalGallery />
      <CtaBand />
    </PageShell>
  );
}

export function SavoirFairePage() {
  const { savoirFaire } = siteData;
  return (
    <PageShell
      title={`Savoir-faire, rénovation et maçonnerie à Cahors | ${SITE}`}
      description="Conception 3D, gros œuvre et finitions : un seul artisan pour rénover une maison de pierre dans le Lot."
    >
      <PageHero
        eyebrow={savoirFaire.eyebrow}
        title={savoirFaire.heading}
        intro={savoirFaire.intro}
      />
      <SavoirFaire showHeading={false} />
      <MethodSection />
      <EspritSection />
      <CtaBand />
    </PageShell>
  );
}

export function RealisationsPage() {
  return (
    <PageShell
      title={`Réalisations, rénovations de maisons en pierre dans le Lot | ${SITE}`}
      description="Une sélection de chantiers de rénovation globale, de gros œuvre et d'intérieurs menés à Cahors et dans le Lot."
    >
      <PageHero
        eyebrow="Réalisations"
        title="Chantiers choisis"
        intro="Rénovations, extensions et intérieurs, dans le Lot et en Quercy."
      />
      <RealisationsGallery />
      <RenaissanceSection />
      <CtaBand />
    </PageShell>
  );
}

export function Conception3DPage() {
  const { studio3D } = siteData.savoirFaire;
  return (
    <PageShell
      title={`Plans 3D et permis de construire à Cahors | ${SITE}`}
      description="Vues 3D, plans techniques et dossiers de permis de construire pour particuliers et cabinets d'architecture, dans le Lot."
    >
      <PageHero
        eyebrow={studio3D.eyebrow}
        title="Plans 3D & permis de construire"
        intro={studio3D.description}
      />

      <section className="bg-alabaster text-ink pb-28 sm:pb-36">
        <div className="mx-auto max-w-[1520px] px-6 sm:px-10 lg:px-16">
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 hairline-t pt-16">
            {studio3D.highlights.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.08} className="text-center">
                <dt className="label-editorial text-taupe">{item.label}</dt>
                <dd className="mt-5 mx-auto max-w-xs font-serif text-[24px] font-light leading-[1.35]">
                  {item.value}
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <RealisationsGallery initialCategory="Plans 3D" showFilters={false} />
      <MethodSection />
      <CtaBand title="Un projet à dessiner ?" />
    </PageShell>
  );
}

export function ContactPage() {
  const location = useLocation();
  const nature = (location.state as { nature?: ProjectNature } | null)?.nature ?? null;

  return (
    <PageShell
      title={`Contact, demande de projet à Cahors | ${SITE}`}
      description="Décrivez votre projet de rénovation, de plans 3D ou de permis de construire. Rieger Fils vous répond personnellement."
    >
      <div className="bg-alabaster pt-20 md:pt-24">
        <ContactSection preferredNature={nature} />
      </div>
    </PageShell>
  );
}
