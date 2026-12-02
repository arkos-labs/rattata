import { siteData } from '../data/siteData';
import { Reveal } from './Reveal';
import { SplitText } from './SplitText';

export function MethodSection() {
  const { method } = siteData;

  return (
    <section id="methode" className="bg-[#F1EEE7] text-ink py-28 sm:py-36 lg:py-44">
      <div className="mx-auto max-w-[1520px] px-6 sm:px-10 lg:px-16">
        <Reveal className="text-center">
          <p className="label-editorial text-taupe">{method.eyebrow}</p>
          <SplitText as="h2" text={method.heading} className="mt-8 font-serif text-4xl sm:text-5xl lg:text-[64px] font-light leading-[1.08]" />
        </Reveal>

        {/* Quatre grands chiffres, un titre, une phrase */}
        <div className="mt-20 lg:mt-28 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-16">
          {method.steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.08}>
              <div className="text-center">
                <p className="font-serif text-[88px] lg:text-[104px] font-light leading-none text-brass/70">
                  {step.number}
                </p>
                <div className="mx-auto mt-6 h-px w-10 bg-ink/25" />
                <h3 className="mt-6 font-serif text-[26px] font-light leading-[1.2]">{step.title}</h3>
                <p className="mt-4 mx-auto max-w-[16rem] font-sans text-[14px] font-light leading-[1.8] text-taupe">
                  {step.subtitle}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
