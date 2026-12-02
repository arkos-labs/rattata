import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ARCHITECTURAL_EASE, siteData } from '../data/siteData';

/** Lien d'appel ou d'email ; simple texte tant que la valeur est un exemple « [ … ] ». */
function ContactLink({ value, href, className }: { value: string; href: string; className: string }) {
  if (value.startsWith('[')) return <p className={className}>{value}</p>;
  return (
    <a href={href} className={`${className} transition-colors duration-300 hover:text-brass`}>
      {value}
    </a>
  );
}

export function Footer() {
  const { brand, navigation, legal } = siteData;

  return (
    <footer className="bg-[#F1EEE7] text-ink">
      <div className="mx-auto max-w-[1520px] px-6 sm:px-10 lg:px-16 pt-24 sm:pt-32 pb-10">
        {/* Signature : nom centré, une seule fois, en pleine largeur */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1, ease: ARCHITECTURAL_EASE }}
          className="text-center"
        >
          <Link
            to="/"
            className="font-serif text-[15vw] sm:text-[11vw] lg:text-[9.5vw] font-light uppercase leading-none tracking-[0.04em] transition-colors duration-500 hover:text-brass"
          >
            {brand.name}
          </Link>
          <p className="mt-6 label-editorial text-taupe">{brand.city}</p>
        </motion.div>

        {/* Trois colonnes : navigation, contact, adresse */}
        <div className="mt-20 sm:mt-28 grid grid-cols-1 md:grid-cols-3 gap-14 md:gap-10 hairline-t pt-14">
          <nav aria-label="Liens de pied de page" className="flex flex-col gap-4">
            <p className="label-editorial text-brass mb-2">Navigation</p>
            {navigation.links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="font-serif text-[22px] font-light transition-colors duration-300 hover:text-brass"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-4">
            <p className="label-editorial text-brass mb-2">Contact</p>
            <ContactLink
              value={brand.phone}
              href={`tel:${brand.phone.replace(/\s/g, '')}`}
              className="font-serif text-[22px] font-light"
            />
            <ContactLink
              value={brand.email}
              href={`mailto:${brand.email}`}
              className="font-serif text-[22px] font-light break-all"
            />
            <Link
              to={navigation.ctaHref}
              className="mt-4 inline-flex w-max items-center border-b border-ink/40 pb-1.5 label-editorial transition-colors duration-300 hover:border-brass hover:text-brass"
            >
              {navigation.ctaLabel}
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            <p className="label-editorial text-brass mb-2">Territoire</p>
            <p className="font-sans text-[15px] font-light leading-[1.9] text-taupe">
              Cahors, vallée du Lot et Quercy (46).
            </p>
            <p className="font-sans text-[13px] font-light text-taupe/80">
              SIRET {legal.siret} · Assurance décennale {legal.insurance.insurer}
            </p>
          </div>
        </div>

        {/* Barre du bas */}
        <div className="mt-20 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-6 hairline-t pt-8">
          <p className="label-editorial text-taupe/80">
            © {new Date().getFullYear()} {brand.shortName}
          </p>
          <nav aria-label="Informations légales" className="flex flex-wrap gap-x-8 gap-y-3">
            <Link to="/mentions-legales" className="label-editorial text-taupe transition-colors duration-300 hover:text-brass">
              Mentions légales
            </Link>
            <Link to="/confidentialite" className="label-editorial text-taupe transition-colors duration-300 hover:text-brass">
              Confidentialité
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
