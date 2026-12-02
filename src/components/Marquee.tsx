const ITEMS = [
  'Rénovation',
  'Maçonnerie',
  'Plans 3D',
  'Permis de construire',
  'Cuisines sur mesure',
  'Pierre du Quercy',
];

/** Bandeau défilant en serif italique, entre l'accueil et la suite. */
export function Marquee() {
  return (
    <div
      className="overflow-hidden bg-obsidian text-alabaster py-8 sm:py-10 border-y border-hairline-light"
      aria-label={ITEMS.join(', ')}
    >
      <div className="marquee flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden="true">
            {ITEMS.map((item) => (
              <span key={`${copy}-${item}`} className="flex items-center">
                <span className="px-8 sm:px-12 font-serif italic font-light text-4xl sm:text-6xl whitespace-nowrap">
                  {item}
                </span>
                <span className="h-2 w-2 rotate-45 bg-brass" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
