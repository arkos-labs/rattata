import { useEffect, useState } from 'react';

const LOGO_SRC = '/logo/rieger-fils-logo.webp';

interface Monogram {
  url: string;
  ratio: number;
}

let cache: Promise<Monogram> | null = null;

/**
 * Extrait le monogramme « RF » du logo (trait noir sur fond clair) et en fait un masque transparent.
 * Le masque se colore ensuite avec `currentColor` : blanc sur le hero, encre sur le header clair.
 */
function loadMonogram(): Promise<Monogram> {
  if (cache) return cache;
  cache = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      if (!ctx) return reject(new Error('Canvas indisponible'));
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      const bg = data[0];

      // Le monogramme occupe la partie haute (le nom et la signature sont dessous)
      const limitY = Math.round(c.height * 0.625);
      let minX = c.width;
      let minY = limitY;
      let maxX = 0;
      let maxY = 0;
      for (let y = 0; y < limitY; y++) {
        for (let x = 0; x < c.width; x++) {
          if (data[(y * c.width + x) * 4] < 120) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      const pad = 4;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      const w = Math.min(c.width, maxX + pad) - minX + 1;
      const h = Math.min(c.height, maxY + pad) - minY + 1;

      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const octx = out.getContext('2d');
      if (!octx) return reject(new Error('Canvas indisponible'));
      const src = ctx.getImageData(minX, minY, w, h);
      const px = octx.createImageData(w, h);
      for (let i = 0; i < src.data.length; i += 4) {
        const lum = (src.data[i] + src.data[i + 1] + src.data[i + 2]) / 3;
        // Plus le trait est sombre, plus il est opaque ; le fond devient transparent
        px.data[i + 3] = Math.max(0, Math.min(255, ((bg - lum) * 255) / Math.max(1, bg - 20)));
      }
      octx.putImageData(px, 0, 0);
      resolve({ url: out.toDataURL('image/png'), ratio: w / h });
    };
    img.onerror = () => reject(new Error('Logo introuvable'));
    img.src = LOGO_SRC;
  });
  return cache;
}

/** Monogramme Rieger Fils, à la couleur du texte environnant. Hauteur fixée par `className`. */
export function LogoMark({ className = '' }: { className?: string }) {
  const [mono, setMono] = useState<Monogram | null>(null);

  useEffect(() => {
    let alive = true;
    loadMonogram()
      .then((m) => alive && setMono(m))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        aspectRatio: mono ? String(mono.ratio) : '0.52',
        opacity: mono ? 1 : 0,
        transition: 'opacity 400ms ease',
        WebkitMaskImage: mono ? `url(${mono.url})` : undefined,
        maskImage: mono ? `url(${mono.url})` : undefined,
        WebkitMaskSize: '100% 100%',
        maskSize: '100% 100%',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
      }}
    />
  );
}
