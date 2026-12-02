import { siteData } from '../data/siteData';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { Reveal } from './Reveal';

export function RenaissanceSection() {
  const { renaissance } = siteData;

  return (
    <section
      id="renaissance"
      className="bg-obsidian text-alabaster py-28 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 lg:px-16">
        {/* En-tête contraste galerie d'art */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-14 lg:pb-20">
          <Reveal className="lg:col-span-5">
            <p className="label-editorial text-brass mb-6">{renaissance.eyebrow}</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-[58px] font-light leading-[1.08] text-alabaster">
              {renaissance.title}
              <em className="italic font-light text-alabaster">{renaissance.titleItalic}</em>
            </h2>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7 flex flex-col justify-end lg:pl-8">
            <p className="font-sans text-[15px] sm:text-base font-light leading-[1.85] text-alabaster/72 max-w-2xl">
              {renaissance.subtitle}
            </p>
          </Reveal>
        </div>

        {/* Composant interactif Avant / Après */}
        <Reveal delay={0.15}>
          <BeforeAfterSlider
            beforeImage={renaissance.beforeImageUrl}
            beforeAlt={renaissance.beforeImageAlt}
            beforeLabel={renaissance.beforeLabel}
            afterImage={renaissance.afterImageUrl}
            afterAlt={renaissance.afterImageAlt}
            afterLabel={renaissance.afterLabel}
            initialPosition={48}
          />
          <div className="mt-4 flex items-center justify-between text-alabaster/45">
            <span className="label-editorial">{renaissance.sliderHint}</span>
            <span className="hidden sm:inline label-editorial">← / →</span>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-14 lg:mt-20 mx-auto max-w-4xl text-center font-serif text-[20px] sm:text-[24px] font-light leading-[1.7] text-alabaster/70">
            {renaissance.trades.slice(0, 6).join('  ·  ')}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

