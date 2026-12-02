import { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  beforeAlt: string;
  beforeLabel: string;
  afterImage: string;
  afterAlt: string;
  afterLabel: string;
  initialPosition?: number;
}

export function BeforeAfterSlider({
  beforeImage,
  beforeAlt,
  beforeLabel,
  afterImage,
  afterAlt,
  afterLabel,
  initialPosition = 50,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0) return;

    const rawPercentage = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(98, Math.max(2, rawPercentage));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updatePositionFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePositionFromClientX(event.clientX);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 3;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition((prev) => Math.max(2, prev - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition((prev) => Math.min(98, prev + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPosition(2);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(98);
    }
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Comparateur Avant et Après — Renaissance d'une ruine"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] w-full overflow-hidden rounded-none bg-obsidian select-none touch-none cursor-ew-resize"
    >
      {/* Image APRÈS (couche de fond complète) */}
      <img
        src={afterImage}
        alt={afterAlt}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Image AVANT (révélée via clip-path pour zéro déformation et fluidité maximale) */}
      <img
        src={beforeImage}
        alt={beforeAlt}
        draggable={false}
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Léger vignettage supérieur pour la lisibilité des repères typographiques */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-obsidian/55 to-transparent"
        aria-hidden="true"
      />

      {/* Étiquettes discrètes Avant / Après */}
      <div
        style={{ opacity: position > 18 ? 1 : 0 }}
        className="pointer-events-none absolute left-5 sm:left-7 top-5 sm:top-7 transition-opacity duration-300"
      >
        <span className="inline-block border border-alabaster/25 bg-obsidian/55 px-3.5 py-1.5 backdrop-blur-sm label-editorial text-alabaster/90">
          {beforeLabel}
        </span>
      </div>

      <div
        style={{ opacity: position < 82 ? 1 : 0 }}
        className="pointer-events-none absolute right-5 sm:right-7 top-5 sm:top-7 transition-opacity duration-300"
      >
        <span className="inline-block border border-alabaster/25 bg-obsidian/55 px-3.5 py-1.5 backdrop-blur-sm label-editorial text-alabaster/90">
          {afterLabel}
        </span>
      </div>

      {/* Ligne verticale fine de 1px + poignée circulaire minimaliste */}
      <div
        style={{ left: `${position}%` }}
        className="pointer-events-none absolute inset-y-0 -translate-x-1/2 flex flex-col items-center"
        aria-hidden="true"
      >
        <div className="h-full w-px bg-alabaster/85" />
        <div
          className={`absolute top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border bg-obsidian/70 backdrop-blur-sm transition-colors duration-300 ${
            isDragging
              ? 'border-brass text-brass scale-95'
              : 'border-alabaster/80 text-alabaster hover:border-brass'
          }`}
        >
          <MoveHorizontal className="h-4 w-4" strokeWidth={1.25} />
        </div>
      </div>
    </div>
  );
}

