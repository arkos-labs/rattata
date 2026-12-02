import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ARCHITECTURAL_EASE, siteData } from '../data/siteData';
import { LogoMark } from './LogoMark';

const MotionLink = motion.create(Link);

export function Header() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 48);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Seul l'accueil a un hero sombre : ailleurs, le header est d'emblée en version claire
  const solid = scrolled || pathname !== '/';

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ease-architectural ${
          solid
            ? 'bg-alabaster/95 text-ink backdrop-blur-md hairline-b'
            : 'bg-gradient-to-b from-obsidian/45 to-transparent text-alabaster'
        }`}
      >
        <div className="mx-auto grid h-20 md:h-24 max-w-[1520px] grid-cols-[1fr_auto_1fr] items-center px-6 sm:px-10 lg:px-16">
          {/* Gauche : navigation (desktop) / menu (mobile) */}
          <div className="flex items-center">
            <nav aria-label="Navigation principale" className="hidden xl:flex items-center gap-10">
              {siteData.navigation.links.slice(0, 3).map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="label-editorial whitespace-nowrap relative py-1 transition-opacity duration-300 hover:opacity-60"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu de navigation"
              aria-expanded={mobileMenuOpen}
              className="inline-flex xl:hidden items-center gap-3 -ml-2 p-2 label-editorial transition-opacity duration-300 hover:opacity-60"
            >
              <Menu className="h-5 w-5" strokeWidth={1.1} />
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>

          {/* Centre : monogramme */}
          <Link
            to="/"
            aria-label="Rieger Fils, retour à l'accueil"
            className="flex items-center gap-3 sm:gap-4 whitespace-nowrap transition-opacity duration-300 hover:opacity-70"
          >
            <LogoMark className="h-9 sm:h-10 md:h-12" />
            <span className="hidden sm:inline font-serif text-[18px] md:text-[24px] font-light uppercase tracking-[0.3em]">
              {siteData.brand.name}
            </span>
          </Link>

          {/* Droite : contact */}
          <div className="flex items-center justify-end gap-8">
            <Link
              to="/contact"
              className="hidden md:inline label-editorial whitespace-nowrap relative py-1 transition-opacity duration-300 hover:opacity-60"
            >
              Contact
            </Link>
            <Link
              to={siteData.navigation.ctaHref}
              className="hidden sm:inline label-editorial whitespace-nowrap pb-1 border-b border-current transition-colors duration-300 hover:text-brass"
            >
              Rendez-vous
            </Link>
          </div>
        </div>
      </header>

      {/* Menu Mobile Plein Écran — Obsidienne */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: ARCHITECTURAL_EASE }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-obsidian text-alabaster px-6 sm:px-10 py-6"
            role="dialog"
            aria-modal="true"
            aria-label="Menu mobile"
          >
            {/* Barre haute du menu */}
            <div className="flex h-12 items-center justify-between hairline-light-b pb-6">
              <Link
                to="/"
                onClick={handleLinkClick}
                className="flex items-center gap-3 font-serif text-[19px] font-light uppercase tracking-[0.28em]"
              >
                <LogoMark className="h-8" />
                {siteData.brand.name}
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fermer le menu"
                className="inline-flex items-center gap-2 label-editorial text-alabaster/80 transition-colors hover:text-brass"
              >
                <span>Fermer</span>
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            {/* Liens plein écran */}
            <nav aria-label="Navigation mobile" className="my-auto flex flex-col">
              {siteData.navigation.links.map((link, index) => (
                <MotionLink
                  key={link.href}
                  to={link.href}
                  onClick={handleLinkClick}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.08 + index * 0.07,
                    ease: ARCHITECTURAL_EASE,
                  }}
                  className="group flex items-baseline justify-between py-6 hairline-light-b"
                >
                  <span className="font-serif text-4xl sm:text-5xl font-light text-alabaster transition-colors duration-300 group-hover:text-brass">
                    {link.label}
                  </span>
                  <span className="label-editorial text-alabaster/40 transition-colors duration-300 group-hover:text-brass">
                    0{index + 1}
                  </span>
                </MotionLink>
              ))}
            </nav>

            {/* Pied de menu mobile */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: ARCHITECTURAL_EASE }}
              className="flex flex-col gap-6 pt-6"
            >
              <Link
                to={siteData.navigation.ctaHref}
                onClick={handleLinkClick}
                className="inline-flex w-full items-center justify-center rounded-none border border-alabaster/35 px-6 py-4 label-editorial text-alabaster transition-colors duration-300 hover:border-brass hover:text-brass"
              >
                {siteData.navigation.ctaLabel}
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-2 label-editorial text-alabaster/45">
                <span>{siteData.brand.territory}</span>
                <span>{siteData.brand.phone}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

