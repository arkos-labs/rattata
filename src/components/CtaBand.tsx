import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

interface CtaBandProps {
  title?: string;
  label?: string;
}

export function CtaBand({
  title = 'Parlons de votre projet.',
  label = 'Nous contacter',
}: CtaBandProps) {
  return (
    <section className="bg-obsidian text-alabaster py-28 sm:py-36">
      <Reveal className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="font-serif text-4xl sm:text-5xl lg:text-[60px] font-light leading-[1.1]">
          {title}
        </h2>
        <Link
          to="/contact"
          className="mt-12 inline-flex items-center justify-center border border-alabaster/70 px-10 py-4 label-editorial text-alabaster transition-colors duration-500 hover:bg-alabaster hover:text-obsidian"
        >
          {label}
        </Link>
      </Reveal>
    </section>
  );
}
