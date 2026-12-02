import { siteData } from '../data/siteData';
import { Reveal } from './Reveal';

export function EspritSection() {
  const { esprit } = siteData;

  return (
    <section
      id="esprit"
      className="bg-alabaster text-ink py-28 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          {/* Colonne photo verticale sobre */}
          <Reveal className="lg:col-span-5">
            <figure>
              <div className="aspect-[3/4] w-full overflow-hidden rounded-none bg-ink/5">
                <img
                  src={esprit.imageUrl}
                  alt={esprit.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <figcaption className="mt-4 pt-4 hairline-t label-editorial text-taupe/80">
                {esprit.imageCaption}
              </figcaption>
            </figure>
          </Reveal>

          {/* Colonne éditoriale à la première personne */}
          <div className="lg:col-span-7 lg:pl-6">
            <Reveal delay={0.1}>
              <p className="label-editorial text-brass mb-6">{esprit.eyebrow}</p>
              <h2 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-light leading-[1.12] text-ink">
                {esprit.heading}
              </h2>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-10 space-y-6 font-sans text-[15px] sm:text-[16px] font-light leading-[1.9] text-ink/80 max-w-2xl">
                {esprit.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.26}>
              <div className="mt-12 pt-8 hairline-t flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 max-w-2xl">
                <p className="font-serif italic text-3xl font-light text-ink">
                  {esprit.signature}
                </p>
                <p className="label-editorial text-taupe">{esprit.signatureRole}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

