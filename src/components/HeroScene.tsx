import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { HOLD, LOOP, phaseAt } from './heroPhases';

const BRASS = '#B8975A';

/* ───────────── Temps & easing ───────────── */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Début de la vidéo : on ouvre sur la pièce terminée et meublée (travelling vers le salon),
 * puis la boucle enchaîne sur le chantier. La première image est donc toujours le résultat final.
 */
const START_OFFSET = 21;

/**
 * Origine du temps : la première image réellement affichée (après chargement des textures),
 * pour que l'ouverture sur la pièce finie ne soit pas consommée pendant le chargement.
 */
let timeOrigin: number | null = null;

/** Instant courant dans la boucle du chantier. */
const sceneTime = (elapsed: number, animate: boolean) => {
  if (!animate) return HOLD;
  if (timeOrigin === null) timeOrigin = elapsed;
  return (elapsed - timeOrigin + START_OFFSET) % LOOP;
};

/** Démontage rapide en fin de boucle : tout redescend dans le sol avant de recommencer. */
const down = (t: number) => (t > 26 ? 1 - easeInOut(clamp01((t - 26) / 2)) : 1);

/** Avancement 0→1 d'un élément entre `start` et `start + dur`. */
const ramp = (t: number, start: number, dur: number) => easeOut(clamp01((t - start) / dur)) * down(t);

/** Élément présent au départ, qui disparaît entre `start` et `start + dur`, puis revient à la fin de boucle. */
const presentUntil = (t: number, start: number, dur: number) =>
  t > 26 ? easeInOut(clamp01((t - 26) / 2)) : 1 - easeOut(clamp01((t - start) / dur));

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────────── Textures procédurales (aucun fichier externe) ───────────── */

function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Bruit fractal (fBm) raccordable : plusieurs octaves de bruit de valeur lissé.
 * Donne des surfaces minérales crédibles (pierre, enduit, béton) au lieu d'un grain « neige TV ».
 */
function fbmField(w: number, h: number, seed: number, baseFreq = 4, octaves = 6, gain = 0.55): Float32Array {
  const rnd = mulberry32(seed);
  const field = new Float32Array(w * h);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  let amp = 1;
  let total = 0;
  for (let o = 0, fx = baseFreq; o < octaves; o++, fx *= 2) {
    const fy = Math.max(1, Math.round((fx * h) / w));
    const grid = new Float32Array(fx * fy);
    for (let i = 0; i < grid.length; i++) grid[i] = rnd();
    for (let y = 0; y < h; y++) {
      const gy = (y / h) * fy;
      const y0 = Math.floor(gy);
      const ty = smooth(gy - y0);
      const r0 = (y0 % fy) * fx;
      const r1 = ((y0 + 1) % fy) * fx;
      for (let x = 0; x < w; x++) {
        const gx = (x / w) * fx;
        const x0 = Math.floor(gx);
        const tx = smooth(gx - x0);
        const c0 = x0 % fx;
        const c1 = (x0 + 1) % fx;
        const a = grid[r0 + c0] + (grid[r0 + c1] - grid[r0 + c0]) * tx;
        const b = grid[r1 + c0] + (grid[r1 + c1] - grid[r1 + c0]) * tx;
        field[y * w + x] += (a + (b - a) * ty) * amp;
      }
    }
    total += amp;
    amp *= gain;
  }
  for (let i = 0; i < field.length; i++) field[i] /= total;
  return field;
}

function noiseTexture(base: number, amp: number, seed: number, pits = 0) {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const rnd = mulberry32(seed + 1000);
    const field = fbmField(w, h, seed, 4, 7, 0.56);
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      // Contraste fractal + une pointe de grain fin pour la micro-rugosité
      const v = base + (field[i] - 0.5) * amp * 2.2 + (rnd() - 0.5) * amp * 0.18;
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v * 0.985;
      img.data[i * 4 + 2] = v * 0.96;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    for (let k = 0; k < pits * 2; k++) {
      ctx.fillStyle = `rgba(40,30,20,${0.1 + rnd() * 0.22})`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, 0.5 + rnd() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Chêne : veines ondulées déformées par du bruit, rayons médullaires et nœuds discrets. */
function woodTexture() {
  return canvasTexture(1024, 256, (ctx, w, h) => {
    const rnd = mulberry32(9);
    const warp = fbmField(w, h, 19, 3, 5, 0.5);
    const fine = fbmField(w, h, 29, 32, 3, 0.6);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const ring = Math.sin(((y / h) * 22 + warp[i] * 7) * Math.PI);
        const grain = Math.pow(0.5 + 0.5 * ring, 3);
        const v = 238 - grain * 52 - (fine[i] - 0.5) * 26;
        img.data[i * 4] = v;
        img.data[i * 4 + 1] = v * 0.97;
        img.data[i * 4 + 2] = v * 0.93;
        img.data[i * 4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    for (let k = 0; k < 4; k++) {
      const cx = rnd() * w;
      const cy = rnd() * h;
      const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 7 + rnd() * 6);
      g.addColorStop(0, 'rgba(60,38,18,0.45)');
      g.addColorStop(1, 'rgba(60,38,18,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  });
}

function normalFromCanvas(tex: THREE.CanvasTexture, strength: number): THREE.CanvasTexture {
  const src = tex.image as HTMLCanvasElement;
  const w = src.width;
  const h = src.height;
  const data = src.getContext('2d')!.getImageData(0, 0, w, h).data;
  const lum = (x: number, y: number) => {
    const i = (((y + h) % h) * w + ((x + w) % w)) * 4;
    return (data[i] + data[i + 1] + data[i + 2]) / 765;
  };
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const octx = out.getContext('2d')!;
  const img = octx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (lum(x + 1, y) - lum(x - 1, y)) * strength;
      const dy = (lum(x, y + 1) - lum(x, y - 1)) * strength;
      const len = Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * w + x) * 4;
      img.data[i] = (-dx / len * 0.5 + 0.5) * 255;
      img.data[i + 1] = (dy / len * 0.5 + 0.5) * 255;
      img.data[i + 2] = (1 / len * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  const normal = new THREE.CanvasTexture(out);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.colorSpace = THREE.NoColorSpace;
  normal.repeat.copy(tex.repeat);
  normal.anisotropy = 4;
  return normal;
}

/** Tissu bouclé : petites boucles de fil claires et sombres. */
function boucleTexture() {
  const tex = canvasTexture(256, 256, (ctx, w, h) => {
    const rnd = mulberry32(31);
    ctx.fillStyle = 'rgb(222,222,222)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const r = 2 + rnd() * 3.5;
      const a = rnd() * Math.PI * 2;
      ctx.strokeStyle =
        rnd() > 0.45
          ? `rgba(255,255,255,${0.35 + rnd() * 0.4})`
          : `rgba(110,100,88,${0.18 + rnd() * 0.25})`;
      ctx.lineWidth = 1.2 + rnd() * 1.3;
      ctx.beginPath();
      ctx.arc(x, y, r, a, a + Math.PI * (1 + rnd() * 0.8));
      ctx.stroke();
    }
  });
  tex.repeat.set(4, 4);
  return tex;
}

/** Lin tissé : trame fine et petits nœuds. */
function linenTexture() {
  const tex = canvasTexture(256, 256, (ctx, w, h) => {
    const rnd = mulberry32(41);
    ctx.fillStyle = 'rgb(232,232,232)';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      ctx.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.07})`;
      ctx.fillRect(x, 0, 1, h);
    }
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = `rgba(255,255,255,${0.04 + rnd() * 0.08})`;
      ctx.fillRect(0, y, w, 1);
    }
    for (let k = 0; k < 160; k++) {
      ctx.fillStyle = `rgba(80,70,55,${0.05 + rnd() * 0.08})`;
      ctx.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 26, 1);
    }
  });
  tex.repeat.set(5, 5);
  return tex;
}

/** Marbre blanc veiné. */
function marbleTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const rnd = mulberry32(51);
    ctx.fillStyle = 'rgb(244,242,238)';
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 5; k++) {
      const g = ctx.createRadialGradient(rnd() * w, rnd() * h, 10, rnd() * w, rnd() * h, 200);
      g.addColorStop(0, 'rgba(200,198,194,0.35)');
      g.addColorStop(1, 'rgba(200,198,194,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    for (let k = 0; k < 16; k++) {
      let x = rnd() * w;
      let y = rnd() < 0.5 ? 0 : rnd() * h;
      ctx.strokeStyle = `rgba(${70 + rnd() * 30},${74 + rnd() * 30},${84 + rnd() * 30},${0.18 + rnd() * 0.4})`;
      ctx.lineWidth = 0.5 + rnd() * 2.2;
      ctx.shadowColor = 'rgba(90,94,104,0.35)';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let step = 0; step < 30; step++) {
        x += (rnd() - 0.35) * 38;
        y += 8 + rnd() * 26;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  });
}

/** Tableau abstrait : arches terracotta, sauge et anthracite. */
function artTexture() {
  const tex = canvasTexture(256, 192, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d6';
    ctx.fillRect(0, 0, w, h);
    const arch = (x: number, y: number, r: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, Math.PI, 0);
      ctx.lineTo(x + r, h);
      ctx.lineTo(x - r, h);
      ctx.closePath();
      ctx.fill();
    };
    arch(70, 110, 52, '#b8694a');
    arch(150, 130, 40, '#8d9a7b');
    arch(205, 100, 30, '#2f2b27');
    ctx.fillStyle = '#d9c7a6';
    ctx.beginPath();
    ctx.arc(180, 45, 20, 0, Math.PI * 2);
    ctx.fill();
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

interface Textures {
  plaster: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  boucle: THREE.CanvasTexture;
  boucleNormal: THREE.CanvasTexture;
  linen: THREE.CanvasTexture;
  linenNormal: THREE.CanvasTexture;
  marble: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  art: THREE.CanvasTexture;
}

/* ───────────── Textures scannées (Poly Haven, CC0) ───────────── */

/** Matières photographiées : couleur, relief (normal map OpenGL) et rugosité. `meters` = surface réelle couverte. */
const SCANS = {
  stone: { slug: 'stone_wall', meters: 1.6, base: 226, contrast: 1.15 },
  plaster: { slug: 'white_plaster_02', meters: 2, base: 240, contrast: 0.9 },
  concrete: { slug: 'concrete_floor_worn_001', meters: 2.2, base: 222, contrast: 1.1 },
  wood: { slug: 'oak_veneer_01', meters: 1.2, base: 236, contrast: 1.1 },
} as const;
type ScanKey = keyof typeof SCANS;
const SCAN_KEYS = Object.keys(SCANS) as ScanKey[];
const scanUrl = (k: ScanKey, map: 'diff' | 'nor_gl' | 'rough') =>
  `/textures/${SCANS[k].slug}/${SCANS[k].slug}_${map}_1k.webp`;
/** Ordre : pour chaque matière, couleur puis relief puis rugosité. */
const SCAN_URLS = SCAN_KEYS.flatMap((k) => [scanUrl(k, 'diff'), scanUrl(k, 'nor_gl'), scanUrl(k, 'rough')]);

interface ScanSet {
  normal: THREE.Texture;
  rough: THREE.Texture;
  meters: number;
}

/** Relie une texture de couleur à son relief et sa rugosité scannés. */
const scanRegistry = new WeakMap<THREE.Texture, ScanSet>();
let scanColor: Partial<Record<ScanKey, THREE.CanvasTexture>> = {};

/**
 * Convertit la photo en niveaux de gris recentrés : la scène garde ses teintes (qui évoluent
 * pendant le chantier), mais chaque surface hérite du vrai détail de la matière scannée.
 */
function luminanceTexture(image: HTMLImageElement, base: number, contrast: number): THREE.CanvasTexture {
  const w = image.width;
  const h = image.height;
  return canvasTexture(w, h, (ctx) => {
    ctx.drawImage(image, 0, 0);
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
    const mean = sum / (w * h);
    for (let i = 0; i < d.length; i += 4) {
      const lum = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
      const v = Math.min(255, Math.max(0, base + (lum - mean) * contrast));
      d[i] = v;
      d[i + 1] = v * 0.99;
      d[i + 2] = v * 0.97;
    }
    ctx.putImageData(img, 0, 0);
  });
}

/** Enregistre les scans chargés ; à appeler avant le premier getTextures(). */
function registerScans(loaded: THREE.Texture[]) {
  if (scanColor.stone) return;
  const next: typeof scanColor = {};
  SCAN_KEYS.forEach((k, i) => {
    const [diff, normal, rough] = loaded.slice(i * 3, i * 3 + 3);
    const color = luminanceTexture(diff.image as HTMLImageElement, SCANS[k].base, SCANS[k].contrast);
    for (const t of [normal, rough]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.NoColorSpace;
      t.anisotropy = 8;
    }
    color.anisotropy = 8;
    scanRegistry.set(color, { normal, rough, meters: SCANS[k].meters });
    next[k] = color;
  });
  scanColor = next;
  textureCache = null;
}

/**
 * Propriétés de matériau pour une surface de `w` × `h` mètres : vraie couleur, relief et rugosité
 * à l'échelle réelle si la matière est scannée, sinon relief procédural (bumpMap).
 */
function usePbr(map: THREE.Texture | undefined, w: number, h: number, bump: number) {
  return useMemo(() => {
    if (!map) return {};
    const scan = scanRegistry.get(map);
    if (!scan) return { map, bumpMap: map, bumpScale: bump };
    const tile = (t: THREE.Texture) => {
      const c = t.clone();
      c.repeat.set(Math.max(w, 0.05) / scan.meters, Math.max(h, 0.05) / scan.meters);
      return c;
    };
    const k = Math.min(1.6, 0.55 + bump * 0.45);
    return {
      map: tile(map),
      normalMap: tile(scan.normal),
      normalScale: new THREE.Vector2(k, k),
      roughnessMap: tile(scan.rough),
    };
  }, [map, w, h, bump]);
}

let textureCache: Textures | null = null;
function getTextures(): Textures {
  if (!textureCache) {
    const boucle = boucleTexture();
    const linen = linenTexture();
    textureCache = {
      plaster: scanColor.plaster ?? noiseTexture(238, 18, 1),
      stone: scanColor.stone ?? noiseTexture(226, 46, 3, 260),
      concrete: scanColor.concrete ?? noiseTexture(224, 34, 2, 120),
      wood: scanColor.wood ?? woodTexture(),
      boucle,
      boucleNormal: normalFromCanvas(boucle, 3),
      linen,
      linenNormal: normalFromCanvas(linen, 2),
      marble: marbleTexture(),
      leatherBump: noiseTexture(215, 30, 7, 500),
      art: artTexture(),
    };
  }
  return textureCache;
}

/* ───────────── Volume générique ───────────── */

type Mode = 'rise' | 'drop' | 'fade' | 'spread';

interface BlockProps {
  /** Centre de la face basse */
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  start: number;
  dur: number;
  animate: boolean;
  mode?: Mode;
  drop?: number;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  emissive?: string;
  emissiveBase?: number;
  edgeOpacity?: number;
  cast?: boolean;
  clearcoat?: number;
  map?: THREE.Texture;
  /** Teinte finale (peinture) atteinte entre colorStart et colorStart + colorDur */
  colorTo?: string;
  colorStart?: number;
  colorDur?: number;
}

function Block({
  position,
  size,
  color,
  start,
  dur,
  animate,
  mode = 'rise',
  drop = 4,
  roughness = 0.9,
  metalness = 0,
  opacity = 1,
  emissive = '#000000',
  emissiveBase = 0,
  edgeOpacity = 0,
  cast = true,
  clearcoat = 0,
  map,
  colorTo,
  colorStart = 0,
  colorDur = 1,
}: BlockProps) {
  const anim = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshPhysicalMaterial>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(...size), [size]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);
  const from = useMemo(() => new THREE.Color(color), [color]);
  const to = useMemo(() => new THREE.Color(colorTo ?? color), [colorTo, color]);
  const pbr = usePbr(map, Math.max(size[0], size[2]), size[1], 0.6);

  useFrame(({ clock }) => {
    const g = anim.current;
    if (!g) return;
    const t = sceneTime(clock.elapsedTime, animate);
    const build = easeOut(clamp01((t - start) / dur));
    const p = build * down(t);
    g.visible = p > 0.002;
    if (mode === 'rise') g.scale.set(1, Math.max(p, 0.0001), 1);
    else if (mode === 'drop') {
      // Arrive par le haut ; au démontage il s'écrase sur place, il ne remonte pas
      g.position.y = (1 - build) * drop;
      g.scale.setScalar(Math.max(down(t), 0.0001));
    } else if (mode === 'spread') g.scale.set(Math.max(p, 0.0001), 1, Math.max(p, 0.0001));
    const m = material.current;
    if (!m) return;
    if (mode === 'fade') {
      m.opacity = p * opacity;
      m.emissiveIntensity = p * emissiveBase;
    }
    if (colorTo) m.color.lerpColors(from, to, easeInOut(clamp01((t - colorStart) / colorDur)));
  });

  return (
    <group position={position}>
      <group ref={anim}>
        <group position={[0, size[1] / 2, 0]}>
          <mesh geometry={geometry} castShadow={cast} receiveShadow>
            <meshPhysicalMaterial
              ref={material}
              clearcoat={clearcoat}
              clearcoatRoughness={0.2}
              color={color}
              {...pbr}
              roughness={roughness}
              metalness={metalness}
              emissive={emissive}
              emissiveIntensity={mode === 'fade' ? 0 : emissiveBase}
              transparent={mode === 'fade'}
              opacity={mode === 'fade' ? 0 : opacity}
            />
          </mesh>
          {edgeOpacity > 0 && mode !== 'fade' && (
            <lineSegments geometry={edges}>
              <lineBasicMaterial color={BRASS} transparent opacity={edgeOpacity} />
            </lineSegments>
          )}
        </group>
      </group>
    </group>
  );
}

/* ───────────── Mur dont la teinte évolue avec le chantier ───────────── */

interface ColorKey {
  t: number;
  color: string;
}

const WALL_KEYS: ColorKey[] = [
  { t: 0, color: '#8a8173' },
  { t: 8, color: '#8a8173' },
  { t: 10, color: '#bdbab3' },
  { t: 15.4, color: '#bdbab3' },
  { t: 17.4, color: '#f3eee4' },
  { t: 26, color: '#f3eee4' },
  { t: 28, color: '#8a8173' },
];

const CEIL_KEYS: ColorKey[] = [
  { t: 0, color: '#7d7468' },
  { t: 10.5, color: '#7d7468' },
  { t: 13, color: '#f6f2ea' },
  { t: 26, color: '#f6f2ea' },
  { t: 28, color: '#7d7468' },
];

/** Mur dont la teinte suit le chantier (état figé en fin de chantier si animation réduite). */
function TimedWallPiece(props: {
  position: [number, number, number];
  size: [number, number, number];
  keys: ColorKey[];
  animate: boolean;
  map?: THREE.Texture;
}) {
  const { animate, keys, ...rest } = props;
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const colors = useMemo(() => keys.map((k) => new THREE.Color(k.color)), [keys]);
  const pbr = usePbr(rest.map, Math.max(rest.size[0], rest.size[2]), rest.size[1] > 0.5 ? rest.size[1] : rest.size[2], 0.5);

  useFrame(({ clock }) => {
    const m = material.current;
    if (!m) return;
    const t = sceneTime(clock.elapsedTime, animate);
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    const a = keys[i];
    const b = keys[i + 1];
    m.color.lerpColors(colors[i], colors[i + 1], easeInOut(clamp01((t - a.t) / (b.t - a.t))));
  });

  return (
    <mesh position={rest.position} castShadow receiveShadow>
      <boxGeometry args={rest.size} />
      <meshStandardMaterial
        ref={material}
        color={keys[0].color}
        {...pbr}
        roughness={0.95}
      />
    </mesh>
  );
}

/* ───────────── Éléments posés pièce par pièce (pierre, parquet) ───────────── */

interface Piece {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  start: number;
  color: THREE.Color;
}

/** Parement en pierre du mur du fond, posé rang par rang. */
function buildStoneWall(): Piece[] {
  const rnd = mulberry32(11);
  const out: Piece[] = [];
  const L = 0.6;
  const H = 0.3;
  const Y0 = 0.12;
  for (let c = 0; c < 10; c++) {
    let x = -4.5 - (c % 2) * (L / 2);
    while (x < 4.5) {
      const a = Math.max(x, -4.5);
      const b = Math.min(x + L, 4.5);
      if (b - a > 0.1) {
        const color = new THREE.Color().setHSL(0.095 + rnd() * 0.02, 0.2 + rnd() * 0.12, 0.66 + rnd() * 0.14);
        out.push({
          x: (a + b) / 2,
          y: Y0 + c * H + H / 2,
          z: -2.86,
          sx: b - a - 0.02,
          sy: H - 0.02,
          sz: 0.24,
          start: 3.2 + c * 0.3 + rnd() * 0.2,
          color,
        });
      }
      x += L;
    }
  }
  return out;
}

/** Lames de parquet posées du fond vers l'avant. */
function buildParquet(): Piece[] {
  const rnd = mulberry32(5);
  const out: Piece[] = [];
  const W = 0.17;
  const rows = Math.round(6 / W);
  for (let r = 0; r < rows; r++) {
    let x = -4.5 - rnd() * 1.2;
    while (x < 4.5) {
      const len = 1.5;
      const a = Math.max(x, -4.5);
      const b = Math.min(x + len, 4.5);
      if (b - a > 0.15) {
        const color = new THREE.Color().setHSL(0.085 + rnd() * 0.012, 0.42 + rnd() * 0.1, 0.5 + rnd() * 0.12);
        out.push({
          x: (a + b) / 2,
          y: 0.132,
          z: -3 + r * W + W / 2,
          sx: b - a - 0.012,
          sy: 0.024,
          sz: W - 0.008,
          start: 14 + r * 0.1 + rnd() * 0.25,
          color,
        });
      }
      x += len;
    }
  }
  return out;
}

function Pieces({
  pieces,
  animate,
  dropHeight,
  dur,
  roughness = 0.9,
  map,
  bump = 1,
  tile = [1, 1],
}: {
  pieces: Piece[];
  animate: boolean;
  dropHeight: number;
  dur: number;
  roughness?: number;
  map?: THREE.Texture;
  bump?: number;
  /** Taille réelle (m) d'une pièce, pour caler la matière scannée à l'échelle */
  tile?: [number, number];
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pbr = usePbr(map, tile[0], tile[1], bump);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    pieces.forEach((p, i) => m.setColorAt(i, p.color));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [pieces]);

  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const t = sceneTime(clock.elapsedTime, animate);
    const g = down(t);
    pieces.forEach((b, i) => {
      const build = easeOut(clamp01((t - b.start) / dur));
      const s = Math.max(build * g, 0.0001);
      dummy.position.set(b.x, b.y + (1 - build) * dropHeight, b.z);
      dummy.scale.set(b.sx * s, b.sy * s, b.sz * s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, pieces.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={roughness} {...pbr} />
    </instancedMesh>
  );
}

/* ───────────── Traits qui se dessinent (relevé, électricité, plomberie) ───────────── */

function segmentsGeometry(points: number[][]): THREE.BufferGeometry {
  const flat: number[] = [];
  points.forEach((p) => flat.push(...p));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(flat), 3));
  return g;
}

function DrawnLines({
  geometry,
  color,
  start,
  dur,
  vanishStart,
  vanishDur = 1,
  animate,
  opacity = 0.95,
}: {
  geometry: THREE.BufferGeometry;
  color: string;
  start: number;
  dur: number;
  vanishStart?: number;
  vanishDur?: number;
  animate: boolean;
  opacity?: number;
}) {
  const line = useRef<THREE.LineSegments>(null);
  const total = (geometry.getAttribute('position').count / 2) | 0;

  useFrame(({ clock }) => {
    const l = line.current;
    if (!l) return;
    const t = sceneTime(clock.elapsedTime, animate);
    let p = ramp(t, start, dur);
    if (vanishStart !== undefined) p *= 1 - easeOut(clamp01((t - vanishStart) / vanishDur));
    l.visible = p > 0.001;
    geometry.setDrawRange(0, Math.floor(p * total) * 2);
  });

  return (
    <lineSegments ref={line} geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  );
}

function useSurveyGeometry() {
  return useMemo(() => {
    const pts: number[][] = [];
    const seg = (a: number[], b: number[]) => pts.push(a, b);
    seg([-4.5, 0.02, -3], [4.5, 0.02, -3]);
    seg([4.5, 0.02, -3], [4.5, 0.02, 3]);
    seg([4.5, 0.02, 3], [-4.5, 0.02, 3]);
    seg([-4.5, 0.02, 3], [-4.5, 0.02, -3]);
    for (let x = -3; x <= 3; x += 1.5) seg([x, 0.02, -3], [x, 0.02, 3]);
    for (let z = -1.5; z <= 1.5; z += 1.5) seg([-4.5, 0.02, z], [4.5, 0.02, z]);
    seg([-4, 0, -2.95], [-4, 3.2, -2.95]);
    [1.1, 2.1, 3.0].forEach((y) => seg([-4.5, y, -2.95], [4.5, y, -2.95]));
    return segmentsGeometry(pts);
  }, []);
}

function useElectricGeometry() {
  return useMemo(() => {
    const pts: number[][] = [];
    const seg = (a: number[], b: number[]) => pts.push(a, b);
    const x = -4.4;
    seg([x, 1.1, -2.8], [x, 1.1, 2.8]);
    seg([x, 2.6, -2.8], [x, 2.6, 2.8]);
    seg([x, 0.2, -2.4], [x, 2.6, -2.4]);
    seg([x, 1.1, -0.6], [x, 2.6, -0.6]);
    seg([x, 0.2, 1.2], [x, 1.1, 1.2]);
    seg([x, 0.2, 2.5], [x, 2.6, 2.5]);
    return segmentsGeometry(pts);
  }, []);
}

/** Plomberie sur le mur du fond, de part et d'autre (la paroi de droite porte les fenêtres). */
function usePlumbingGeometry(copper: boolean) {
  return useMemo(() => {
    const pts: number[][] = [];
    const seg = (a: number[], b: number[]) => pts.push(a, b);
    const z = -2.7;
    const y = copper ? 0.85 : 0.7;
    seg([-4.4, y, z], [4.4, y, z]);
    const drops = copper ? [-3.4, 0.8, 3.2] : [-2.6, 1.9];
    drops.forEach((x) => seg([x, y, z], [x, copper ? 2.4 : 1.6, z]));
    return segmentsGeometry(pts);
  }, [copper]);
}

/* ───────────── Matériel de chantier ───────────── */

/** Échelle, seaux de peinture et pile de plaques de plâtre, évacués avant la décoration. */
function SiteProps({ animate }: { animate: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const bind = (i: number) => (el: THREE.Group | null) => {
    refs.current[i] = el;
  };

  useFrame(({ clock }) => {
    const t = sceneTime(clock.elapsedTime, animate);
    const p = presentUntil(t, 17, 1.6);
    refs.current.forEach((g) => {
      if (!g) return;
      g.visible = p > 0.002;
      // Chaque objet rétrécit autour de son propre pied, pas autour de l'origine de la pièce
      g.scale.setScalar(Math.max(p, 0.0001));
    });
  });

  const buckets = [
    { x: 1.4, z: -1.6, c: '#ece8df' },
    { x: 1.85, z: -1.3, c: '#b8453c' },
    { x: 1.55, z: -1.05, c: '#2f5d8a' },
  ];

  return (
    <>
      {/* Échelle appuyée au mur de gauche */}
      <group ref={bind(0)} position={[-3.95, 0.04, 2.3]} rotation={[0, 0, 0.24]}>
        {[-0.2, 0.2].map((z) => (
          <mesh key={z} position={[0, 1.1, z]} castShadow>
            <boxGeometry args={[0.045, 2.2, 0.045]} />
            <meshStandardMaterial color="#d6a43a" roughness={0.5} metalness={0.4} />
          </mesh>
        ))}
        {[0.35, 0.75, 1.15, 1.55, 1.95].map((y) => (
          <mesh key={y} position={[0, y, 0]} castShadow>
            <boxGeometry args={[0.04, 0.035, 0.4]} />
            <meshStandardMaterial color="#d6a43a" roughness={0.5} metalness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Seaux */}
      {buckets.map((bk, i) => (
        <group key={bk.c} ref={bind(1 + i)} position={[bk.x, 0, bk.z]}>
          <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.17, 0.14, 0.34, 20]} />
            <meshStandardMaterial color={bk.c} roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Plaques de plâtre empilées */}
      <group ref={bind(4)} position={[3.1, 0, -2.2]}>
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.3, 1.2]} />
          <meshStandardMaterial color="#d3d0c8" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.31, 0]} receiveShadow>
          <boxGeometry args={[2.42, 0.02, 1.22]} />
          <meshStandardMaterial color="#8b6a3f" roughness={0.9} />
        </mesh>
      </group>
    </>
  );
}

/* ───────────── Fenêtres et extérieur ───────────── */

const WINDOW_Z: [number, number][] = [
  [-2.4, -0.6],
  [0.6, 2.4],
];
const WINDOW_Y0 = 0.5;
const WINDOW_Y1 = 2.6;

interface WallBox {
  z0: number;
  z1: number;
  y0: number;
  y1: number;
}

function rightWallBoxes(): WallBox[] {
  const boxes: WallBox[] = [
    { z0: -3.15, z1: -2.4, y0: -0.3, y1: 3.3 },
    { z0: -0.6, z1: 0.6, y0: -0.3, y1: 3.3 },
    { z0: 2.4, z1: 3.15, y0: -0.3, y1: 3.3 },
  ];
  WINDOW_Z.forEach(([z0, z1]) => {
    boxes.push({ z0, z1, y0: -0.3, y1: WINDOW_Y0 });
    boxes.push({ z0, z1, y0: WINDOW_Y1, y1: 3.3 });
  });
  return boxes;
}

function WindowFrame({ z0, z1 }: { z0: number; z1: number }) {
  const w = z1 - z0;
  const h = WINDOW_Y1 - WINDOW_Y0;
  const cz = (z0 + z1) / 2;
  const cy = (WINDOW_Y0 + WINDOW_Y1) / 2;
  const frame = '#1d1c1b';
  const t = 0.05;
  return (
    <group position={[4.47, 0, cz]}>
      <mesh position={[0, WINDOW_Y0 + t / 2, 0]} castShadow>
        <boxGeometry args={[0.06, t, w]} />
        <meshStandardMaterial color={frame} roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, WINDOW_Y1 - t / 2, 0]} castShadow>
        <boxGeometry args={[0.06, t, w]} />
        <meshStandardMaterial color={frame} roughness={0.4} metalness={0.5} />
      </mesh>
      {[-w / 2 + t / 2, w / 2 - t / 2, 0].map((z) => (
        <mesh key={z} position={[0, cy, z]} castShadow>
          <boxGeometry args={[0.06, h, t]} />
          <meshStandardMaterial color={frame} roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, cy, 0]}>
        <boxGeometry args={[0.02, h - t * 2, w - t * 2]} />
        <meshStandardMaterial color="#eaf3fa" transparent opacity={0.08} roughness={0.05} metalness={0.2} />
      </mesh>
    </group>
  );
}

/** Pelouse vue de près : brins d'herbe fins, tons variés, feuillage dense. */
function grassTexture() {
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    const rnd = mulberry32(61);
    ctx.fillStyle = '#4c7a33';
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 40; k++) {
      ctx.fillStyle = `rgba(${20 + rnd() * 30},${60 + rnd() * 40},${15 + rnd() * 20},${0.1 + rnd() * 0.15})`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, 20 + rnd() * 70, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 14000; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const len = 5 + rnd() * 13;
      const ang = -Math.PI / 2 + (rnd() - 0.5) * 1.1;
      ctx.strokeStyle = `hsl(${78 + rnd() * 38},${42 + rnd() * 26}%,${22 + rnd() * 30}%)`;
      ctx.lineWidth = 0.7 + rnd() * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
  });
  tex.repeat.set(18, 18);
  return tex;
}

/** Ciel de fin de matinée avec quelques nuages. */
function skyTexture() {
  const tex = canvasTexture(1024, 512, (ctx, w, h) => {
    const rnd = mulberry32(71);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6fa8e0');
    g.addColorStop(0.55, '#a9cdee');
    g.addColorStop(1, '#e8f2fa');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let c = 0; c < 9; c++) {
      const cx = rnd() * w;
      const cy = 90 + rnd() * 230;
      for (let p = 0; p < 12; p++) {
        const r = 24 + rnd() * 46;
        const grad = ctx.createRadialGradient(cx + (rnd() - 0.5) * 150, cy + (rnd() - 0.5) * 26, 2, cx + (rnd() - 0.5) * 150, cy, r);
        grad.addColorStop(0, 'rgba(255,255,255,0.8)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    }
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

const LAWN_Y = -0.25;
const BLADES = 10000;

/** Vraie pelouse : sol texturé + milliers de brins en 3D qui ondulent au vent. */
function Lawn() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const grass = useMemo(grassTexture, []);
  const uTime = useMemo(() => ({ value: 0 }), []);
  const blade = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.035, 0.36, 1, 3);
    g.translate(0, 0.18, 0);
    return g;
  }, []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rnd = mulberry32(77);
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    let i = 0;
    while (i < BLADES) {
      const x = 4.9 + rnd() * 12;
      const z = -9 + rnd() * 18;
      // Plus dense près de la maison, plus clairsemé au loin (la texture prend le relais)
      if (rnd() > 1 - (x - 4.9) / 14) continue;
      d.position.set(x, LAWN_Y, z);
      d.rotation.set((rnd() - 0.5) * 0.3, rnd() * Math.PI, (rnd() - 0.5) * 0.3);
      d.scale.set(1, 0.7 + rnd() * 0.9, 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      c.setHSL(0.22 + rnd() * 0.07, 0.45 + rnd() * 0.25, 0.3 + rnd() * 0.2);
      m.setColorAt(i, c);
      i++;
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    uTime.value = clock.elapsedTime;
  });

  const onBeforeCompile = (shader: { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string }) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying float vH;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vH = uv.y;
        vec2 ph = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz;
        transformed.x += sin(uTime * 1.7 + ph.x * 1.3 + ph.y * 0.9) * 0.07 * uv.y * uv.y;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.35, 1.0, vH);');
  };

  return (
    <group>
      <mesh position={[34, LAWN_Y - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 80]} />
        <meshStandardMaterial map={grass} color="#8fb070" roughness={1} />
      </mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, BLADES]} frustumCulled={false}>
        <primitive object={blade} attach="geometry" />
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.85} onBeforeCompile={onBeforeCompile} />
      </instancedMesh>
    </group>
  );
}

/** Jardin vu à travers les fenêtres : pelouse, haie, arbres et ciel. */
function Outside() {
  const sky = useMemo(skyTexture, []);
  const hedge = useMemo(() => {
    const rnd = mulberry32(91);
    return Array.from({ length: 12 }, (_, i) => ({
      z: -12 + i * 2.2 + (rnd() - 0.5) * 0.6,
      r: 1.1 + rnd() * 0.6,
      shade: 0.2 + rnd() * 0.08,
    }));
  }, []);

  return (
    <group>
      <mesh position={[45, 20, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[160, 70]} />
        <meshBasicMaterial map={sky} toneMapped={false} />
      </mesh>

      <Lawn />

      {/* Haie */}
      {hedge.map((b, i) => (
        <mesh key={i} position={[17, LAWN_Y + b.r * 0.7, b.z]} castShadow={false}>
          <icosahedronGeometry args={[b.r, 2]} />
          <meshStandardMaterial color={new THREE.Color().setHSL(0.27, 0.45, b.shade)} roughness={1} />
        </mesh>
      ))}

      {/* Deux grands arbres */}
      {[
        { x: 11.5, z: -6.5, h: 5.6 },
        { x: 13, z: 5.5, h: 6.4 },
      ].map((tr, i) => (
        <group key={i} position={[tr.x, LAWN_Y, tr.z]}>
          <mesh position={[0, tr.h * 0.3, 0]}>
            <cylinderGeometry args={[0.16, 0.26, tr.h * 0.6, 10]} />
            <meshStandardMaterial color="#4a3a2c" roughness={1} />
          </mesh>
          {[
            [0, tr.h * 0.72, 0, 1.9],
            [0.9, tr.h * 0.62, 0.5, 1.4],
            [-0.8, tr.h * 0.66, -0.4, 1.5],
          ].map(([cx, cy, cz, r], k) => (
            <mesh key={k} position={[cx, cy, cz]}>
              <icosahedronGeometry args={[r, 2]} />
              <meshStandardMaterial color="#4f7d36" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ───────────── Lumières ───────────── */

/** Soleil par les fenêtres de droite : blanc au début, doré en fin de chantier. */
function Sun({ animate }: { animate: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const { scene, size } = useThree();
  const shadowRes = size.width >= 768 ? 4096 : 2048;
  const white = useMemo(() => new THREE.Color('#fff3e0'), []);
  const gold = useMemo(() => new THREE.Color('#ffc78a'), []);

  useFrame(({ clock }) => {
    const t = sceneTime(clock.elapsedTime, animate);
    const k = easeInOut(clamp01((t - 19) / 5)) * (t > 26 ? 1 - easeInOut(clamp01((t - 26) / 2)) : 1);
    if (light.current) {
      light.current.intensity = THREE.MathUtils.lerp(3.6, 2.4, k);
      light.current.color.lerpColors(white, gold, k);
    }
    scene.environmentIntensity = THREE.MathUtils.lerp(0.95, 0.6, k);
  });

  return (
    <directionalLight
      ref={light}
      position={[12, 9, 4]}
      castShadow
      key={shadowRes}
      shadow-mapSize={[shadowRes, shadowRes]}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={9}
      shadow-camera-bottom={-9}
      shadow-camera-near={1}
      shadow-camera-far={40}
      shadow-bias={-0.0003}
      shadow-normalBias={0.02}
    />
  );
}

/** Éclairage d'ambiance procédural (aucun fichier HDR à télécharger). */
function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    // Repli immédiat (procédural) le temps que le HDRI réel se charge
    const fallback = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = fallback;
    let hdri: THREE.Texture | null = null;
    let cancelled = false;

    new RGBELoader().load(
      '/hdri/kloofendal_2k.hdr',
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        hdri = pmrem.fromEquirectangular(tex).texture;
        tex.dispose();
        scene.environment = hdri;
        // Aligne le ciel du HDRI avec le soleil qui entre par les fenêtres de droite
        scene.environmentRotation.set(0, Math.PI * 0.5, 0);
        scene.userData.hdriLoaded = true;
        fallback.dispose();
      },
      undefined,
      (err) => console.warn('HDRI non chargé, éclairage procédural conservé', err),
    );

    return () => {
      cancelled = true;
      scene.environment = null;
      hdri?.dispose();
      fallback.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function WarmLights({ animate }: { animate: boolean }) {
  const pendant = useRef<THREE.PointLight>(null);
  const sconceA = useRef<THREE.PointLight>(null);
  const sconceB = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = sceneTime(clock.elapsedTime, animate);
    const warm = ramp(t, 19, 3.5);
    if (pendant.current) pendant.current.intensity = 5 * warm;
    if (sconceA.current) sconceA.current.intensity = 3.5 * warm;
    if (sconceB.current) sconceB.current.intensity = 3.5 * warm;
  });
  return (
    <>
      <pointLight ref={pendant} position={[-1.8, 2.0, 0.2]} distance={8} color="#ffb45a" intensity={0} />
      <pointLight ref={sconceA} position={[-2.6, 1.9, -2.5]} distance={7} color="#ffb45a" intensity={0} />
      <pointLight ref={sconceB} position={[2.6, 1.9, -2.5]} distance={7} color="#ffb45a" intensity={0} />
    </>
  );
}

function Pendant({ z, start, animate }: { z: number; start: number; animate: boolean }) {
  const root = useRef<THREE.Group>(null);
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const t = sceneTime(clock.elapsedTime, animate);
    const p = ramp(t, start, 1.2);
    if (root.current) {
      root.current.visible = p > 0.002;
      root.current.scale.setScalar(Math.max(p, 0.0001));
    }
    if (shade.current) shade.current.emissiveIntensity = 1.4 * ramp(t, 19.5, 3);
  });
  return (
    <group ref={root} position={[-1.8, 3.1, z]}>
      <mesh position={[0, -0.55, 0]}>
        <boxGeometry args={[0.012, 1.1, 0.012]} />
        <meshBasicMaterial color="#1b1a18" />
      </mesh>
      <mesh position={[0, -1.18, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.24, 0.26, 24, 1, true]} />
        <meshStandardMaterial
          ref={shade}
          color="#efdcb8"
          emissive="#ffb45a"
          emissiveIntensity={0}
          side={THREE.DoubleSide}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

/* ───────────── Caméra : visite de chantier depuis l'entrée de la pièce ───────────── */

function CameraRig({ animate, onPhase }: { animate: boolean; onPhase?: (i: number) => void }) {
  const { camera, pointer, size } = useThree();
  const smooth = useRef({ x: 0, y: 0 });
  const lastPhase = useRef(-1);
  const portrait = size.width / size.height < 0.9;

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = portrait ? 84 : 64;
    // Décale la pièce vers la droite sur grand écran (texte à gauche) ou vers le haut en portrait
    const shiftX = size.width >= 1024 ? -size.width * 0.12 : 0;
    const shiftY = portrait ? size.height * 0.16 : 0;
    cam.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height);
    cam.updateProjectionMatrix();
    return () => cam.clearViewOffset();
  }, [camera, portrait, size.width, size.height]);

  useFrame(({ clock }) => {
    const t = sceneTime(clock.elapsedTime, animate);
    smooth.current.x += (pointer.x - smooth.current.x) * 0.04;
    smooth.current.y += (pointer.y - smooth.current.y) * 0.04;

    const w = (Math.PI * 2) / LOOP;
    const sway = Math.sin(w * (t - 4));
    // Mouvement périodique : la boucle se referme sans à-coup
    // Travelling d'approche vers le salon quand le mobilier est posé (nul au début et à la fin de la boucle)
    const finale =
      easeInOut(clamp01((t - 21.5) / 2.5)) * (1 - easeInOut(clamp01((t - 25.5) / 2)));
    camera.position.set(
      THREE.MathUtils.lerp(sway * 1.8, 0.9, finale),
      THREE.MathUtils.lerp(1.55 + 0.1 * Math.sin(w * (t - 9)), 1.35, finale),
      THREE.MathUtils.lerp(4.4 + 0.6 * Math.sin(w * (t - 10)), 2.4, finale),
    );
    camera.lookAt(
      THREE.MathUtils.lerp(-sway * 3.4, 2.1, finale) + smooth.current.x * 0.6,
      THREE.MathUtils.lerp(1.35, 0.85, finale) + smooth.current.y * 0.25,
      THREE.MathUtils.lerp(-3, -1.8, finale),
    );

    const phase = phaseAt(t);
    if (phase !== lastPhase.current) {
      lastPhase.current = phase;
      onPhase?.(phase);
    }
  });

  return null;
}

/* ───────────── Mobilier : matériaux physiques (tissu satiné, cuir, marbre, laiton, noyer) ───────────── */

type Vec3 = [number, number, number];

function useFurnitureMaterials() {
  return useMemo(() => {
    const t = getTextures();
    const sheen = new THREE.Color('#ffffff');
    const fabric = (color: string) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 1,
        map: t.boucle,
        normalMap: t.boucleNormal,
        normalScale: new THREE.Vector2(1.1, 1.1),
        sheen: 1,
        sheenColor: sheen,
        sheenRoughness: 0.85,
      });
    const linen = (color: string) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.95,
        map: t.linen,
        normalMap: t.linenNormal,
        normalScale: new THREE.Vector2(0.7, 0.7),
        sheen: 0.7,
        sheenColor: sheen,
        sheenRoughness: 0.7,
      });
    return {
      sofa: fabric('#dcd3c3'),
      armchair: fabric('#cdbca0'),
      terracotta: linen('#b8694a'),
      green: linen('#667553'),
      cream: linen('#ece4d5'),
      leather: new THREE.MeshPhysicalMaterial({
        color: '#8f5b37',
        roughness: 0.5,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
        bumpMap: t.leatherBump,
        bumpScale: 0.5,
      }),
      brass: new THREE.MeshStandardMaterial({ color: '#c9a24e', metalness: 1, roughness: 0.27 }),
      black: new THREE.MeshStandardMaterial({ color: '#1d1d1e', metalness: 0.7, roughness: 0.4 }),
      walnut: new THREE.MeshPhysicalMaterial({
        color: '#7d5535',
        map: t.wood,
        bumpMap: t.wood,
        bumpScale: 0.4,
        roughness: 0.45,
        clearcoat: 0.3,
        clearcoatRoughness: 0.35,
      }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: '#efe9de', roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
      straw: new THREE.MeshStandardMaterial({ color: '#cdb985', roughness: 0.9 }),
      art: new THREE.MeshStandardMaterial({ map: t.art, roughness: 0.9 }),
    };
  }, []);
}
type FurnitureMaterials = ReturnType<typeof useFurnitureMaterials>;

/** Boîte aux arêtes arrondies : indispensable pour des coussins crédibles. */
function RBox({
  size,
  radius = 0.05,
  segments = 5,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  material,
}: {
  size: Vec3;
  radius?: number;
  segments?: number;
  position?: Vec3;
  rotation?: Vec3;
  material: THREE.Material;
}) {
  const [w, h, d] = size;
  const geometry = useMemo(
    () => new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, Math.min(w, h, d) / 2 - 0.001)),
    [w, h, d, radius, segments],
  );
  return <mesh geometry={geometry} material={material} position={position} rotation={rotation} castShadow receiveShadow />;
}

/** Arc de cercle épaissi, avec chanfrein rond : dossier « tonneau » des fauteuils et des tabourets. */
function sectorGeometry(R: number, r: number, half: number, depth: number, bevel: number) {
  const c = -Math.PI / 2;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, R, c - half, c + half, false);
  shape.absarc(0, 0, r, c + half, c - half, true);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 36,
  });
}

/** Apparition d'un meuble : il descend se poser, avec un léger grossissement. */
function Appear({
  start,
  dur = 1.3,
  drop = 1.4,
  grow = false,
  animate,
  position,
  rotationY = 0,
  children,
}: {
  start: number;
  dur?: number;
  drop?: number;
  grow?: boolean;
  animate: boolean;
  position: Vec3;
  rotationY?: number;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const t = sceneTime(clock.elapsedTime, animate);
    const build = easeOut(clamp01((t - start) / dur));
    const dn = down(t);
    g.visible = build * dn > 0.002;
    g.position.y = position[1] + (1 - build) * drop;
    g.scale.setScalar(Math.max(dn, 0.0001) * (grow ? 0.9 + 0.1 * build : 1));
  });
  return (
    <group ref={group} position={position} rotation={[0, rotationY, 0]}>
      {children}
    </group>
  );
}

/** Canapé trois places en bouclé : socle noyer, pieds laiton, assises et dossiers rembourrés, coussins en lin. */
function Sofa({ m }: { m: FurnitureMaterials }) {
  return (
    <group>
      {[
        [-1.12, -0.36],
        [1.12, -0.36],
        [-1.12, 0.36],
        [1.12, 0.36],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.05, z]} material={m.brass} castShadow>
          <cylinderGeometry args={[0.03, 0.018, 0.1, 20]} />
        </mesh>
      ))}
      <RBox size={[2.5, 0.14, 0.92]} radius={0.04} position={[0, 0.17, 0]} material={m.walnut} />

      {[-0.77, 0, 0.77].map((x) => (
        <RBox key={`s${x}`} size={[0.75, 0.2, 0.8]} radius={0.085} segments={8} position={[x, 0.34, -0.05]} material={m.sofa} />
      ))}
      <RBox size={[2.38, 0.64, 0.18]} radius={0.07} position={[0, 0.56, 0.42]} material={m.sofa} />
      {[-0.77, 0, 0.77].map((x) => (
        <RBox
          key={`b${x}`}
          size={[0.75, 0.46, 0.22]}
          radius={0.095}
          segments={8}
          position={[x, 0.66, 0.29]}
          rotation={[0.16, 0, 0]}
          material={m.sofa}
        />
      ))}
      {[-1.2, 1.2].map((x) => (
        <RBox key={`a${x}`} size={[0.2, 0.54, 0.98]} radius={0.095} segments={8} position={[x, 0.51, 0.02]} material={m.sofa} />
      ))}

      <RBox size={[0.46, 0.44, 0.14]} radius={0.13} segments={8} position={[-0.8, 0.7, 0.08]} rotation={[0.24, 0.3, 0.1]} material={m.terracotta} />
      <RBox size={[0.46, 0.44, 0.14]} radius={0.13} segments={8} position={[0.82, 0.68, 0.1]} rotation={[0.22, -0.35, -0.1]} material={m.green} />
      <RBox size={[0.56, 0.3, 0.13]} radius={0.12} segments={8} position={[0.1, 0.62, 0.13]} rotation={[0.2, 0.05, 0.02]} material={m.cream} />
    </group>
  );
}

/** Fauteuil tonneau en bouclé : dossier enveloppant, assise rembourrée, pieds laiton fuselés. */
function Armchair({ m }: { m: FurnitureMaterials }) {
  const back = useMemo(() => sectorGeometry(0.4, 0.31, 1.95, 0.4, 0.045), []);
  return (
    <group>
      {[
        [-0.27, -0.27],
        [0.27, -0.27],
        [-0.27, 0.27],
        [0.27, 0.27],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.08, z]} material={m.brass} castShadow>
          <cylinderGeometry args={[0.026, 0.017, 0.16, 16]} />
        </mesh>
      ))}
      <RBox size={[0.7, 0.16, 0.7]} radius={0.06} position={[0, 0.24, 0]} material={m.armchair} />
      <RBox size={[0.6, 0.14, 0.56]} radius={0.065} segments={7} position={[0, 0.4, -0.06]} material={m.armchair} />
      <mesh geometry={back} material={m.armchair} position={[0, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow />
    </group>
  );
}

/** Tabouret de comptoir : assise cuir, petit dossier, pieds noirs évasés, repose-pieds laiton. */
function Stool({ m }: { m: FurnitureMaterials }) {
  const back = useMemo(() => sectorGeometry(0.205, 0.17, 0.62, 0.12, 0.012), []);
  return (
    <group>
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], i) => (
        <mesh
          key={i}
          position={[sx * 0.17, 0.31, sz * 0.17]}
          rotation={[sz > 0 ? -0.1 : 0.1, 0, sx > 0 ? 0.1 : -0.1]}
          material={m.black}
          castShadow
        >
          <cylinderGeometry args={[0.013, 0.011, 0.64, 12]} />
        </mesh>
      ))}
      <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass} castShadow>
        <torusGeometry args={[0.18, 0.01, 12, 48]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={m.black} castShadow>
        <cylinderGeometry args={[0.195, 0.195, 0.03, 40]} />
      </mesh>
      <mesh position={[0, 0.665, 0]} material={m.leather} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.205, 0.06, 40]} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.7, 0.17]} material={m.black} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.16, 10]} />
        </mesh>
      ))}
      <mesh geometry={back} material={m.leather} position={[0, 0.76, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow />
    </group>
  );
}

function CoffeeTable({ m }: { m: FurnitureMaterials }) {
  const vase = useMemo(() => {
    const profile = [
      [0.001, 0],
      [0.05, 0],
      [0.078, 0.04],
      [0.088, 0.12],
      [0.062, 0.21],
      [0.034, 0.27],
      [0.04, 0.31],
      [0.046, 0.32],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(profile, 40);
  }, []);
  return (
    <group>
      {[
        [-0.42, -0.24],
        [0.42, -0.24],
        [-0.42, 0.24],
        [0.42, 0.24],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.17, z]} material={m.walnut} castShadow>
          <cylinderGeometry args={[0.022, 0.016, 0.34, 16]} />
        </mesh>
      ))}
      <RBox size={[0.86, 0.02, 0.46]} radius={0.008} position={[0, 0.12, 0]} material={m.walnut} />
      <RBox size={[1.0, 0.04, 0.6]} radius={0.016} position={[0, 0.36, 0]} material={m.walnut} />
      <RBox size={[0.32, 0.035, 0.24]} radius={0.008} position={[-0.22, 0.4, 0.02]} rotation={[0, 0.2, 0]} material={m.cream} />
      <RBox size={[0.27, 0.03, 0.2]} radius={0.008} position={[-0.22, 0.4375, 0.02]} rotation={[0, -0.12, 0]} material={m.terracotta} />
      <mesh geometry={vase} material={m.ceramic} position={[0.24, 0.38, 0.04]} castShadow receiveShadow />
      {[
        [0, 0.02, 0.1, -0.05],
        [0.03, 0.0, -0.12, 0.07],
        [-0.02, 0.03, 0.05, -0.14],
        [0.015, -0.025, -0.2, -0.02],
        [-0.03, -0.015, 0.2, 0.1],
      ].map(([dx, dz, rz, rx], i) => (
        <mesh
          key={i}
          position={[0.24 + dx, 0.38 + 0.31 + 0.2, 0.04 + dz]}
          rotation={[rx, 0, rz]}
          material={m.straw}
          castShadow
        >
          <cylinderGeometry args={[0.004, 0.004, 0.46, 6]} />
        </mesh>
      ))}
    </group>
  );
}

function FloorLamp({ m, animate }: { m: FurnitureMaterials; animate: boolean }) {
  const shade = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f2e6d0',
        emissive: '#ffb45a',
        emissiveIntensity: 0,
        side: THREE.DoubleSide,
        roughness: 0.8,
      }),
    [],
  );
  useFrame(({ clock }) => {
    const t = sceneTime(clock.elapsedTime, animate);
    shade.emissiveIntensity = 1.3 * ramp(t, 22.8, 2);
  });
  return (
    <group>
      <mesh position={[0, 0.01, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.15, 0.16, 0.02, 40]} />
      </mesh>
      <mesh position={[0, 0.78, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.011, 0.011, 1.56, 12]} />
      </mesh>
      <mesh position={[0, 1.66, 0]} material={shade} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.3, 40, 1, true]} />
      </mesh>
    </group>
  );
}

function Artwork({ m }: { m: FurnitureMaterials }) {
  return (
    <group>
      <RBox size={[1.0, 0.74, 0.04]} radius={0.01} material={m.black} />
      <mesh position={[0, 0, 0.022]} material={m.art}>
        <planeGeometry args={[0.9, 0.64]} />
      </mesh>
    </group>
  );
}

/** Séjour : tapis, canapé, deux fauteuils, table basse, lampadaire et tableau. */
function LivingRoom({ animate }: { animate: boolean }) {
  const m = useFurnitureMaterials();
  const tex = useMemo(getTextures, []);
  return (
    <>
      <Block
        position={[2.05, 0.136, -1.0]}
        size={[3.6, 0.016, 2.5]}
        color="#d6c8ad"
        start={21.5}
        dur={1}
        animate={animate}
        mode="fade"
        roughness={1}
        map={tex.boucle}
      />
      <Appear start={22} animate={animate} position={[2.05, 0.152, -2.05]} rotationY={Math.PI}>
        <Sofa m={m} />
      </Appear>
      <Appear start={22.5} animate={animate} position={[0.3, 0.152, -0.85]} rotationY={-Math.PI / 2}>
        <Armchair m={m} />
      </Appear>
      <Appear start={22.7} animate={animate} position={[3.8, 0.152, -0.85]} rotationY={Math.PI / 2}>
        <Armchair m={m} />
      </Appear>
      <Appear start={22.3} animate={animate} position={[2.05, 0.152, -0.85]}>
        <CoffeeTable m={m} />
      </Appear>
      <Appear start={23} drop={0.8} animate={animate} position={[3.75, 0.152, -2.45]}>
        <FloorLamp m={m} animate={animate} />
      </Appear>
      <Appear start={22.6} drop={0} grow animate={animate} position={[2.05, 1.7, -2.7]}>
        <Artwork m={m} />
      </Appear>
    </>
  );
}

/** Trois tabourets de comptoir alignés devant l'îlot. */
function CounterStools({ animate }: { animate: boolean }) {
  const m = useFurnitureMaterials();
  return (
    <>
      {[-0.9, 0.2, 1.3].map((z, i) => (
        <Appear key={z} start={21.3 + i * 0.3} dur={1} drop={0.9} animate={animate} position={[-0.85, 0.136, z]} rotationY={Math.PI / 2}>
          <Stool m={m} />
        </Appear>
      ))}
    </>
  );
}

/* ───────────── La pièce en chantier ───────────── */

/** Volume fixe (mur, dalle) habillé d'une matière scannée à l'échelle réelle. */
function Slab({
  position,
  size,
  uv,
  color,
  map,
  bump,
  cast = true,
}: {
  position: Vec3;
  size: Vec3;
  uv: [number, number];
  color: string;
  map: THREE.Texture;
  bump: number;
  cast?: boolean;
}) {
  const pbr = usePbr(map, uv[0], uv[1], bump);
  return (
    <mesh position={position} receiveShadow castShadow={cast}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} {...pbr} roughness={1} />
    </mesh>
  );
}

/** Charge les matières scannées (la scène attend qu'elles soient prêtes) puis monte la pièce. */
function ScannedRoom({ animate }: { animate: boolean }) {
  const loaded = useLoader(THREE.TextureLoader, SCAN_URLS);
  useMemo(() => registerScans(loaded), [loaded]);
  return <Room animate={animate} />;
}

const OAK = '#b08a58';
const STONE_TOP = '#ece6da';

function Room({ animate }: { animate: boolean }) {
  const tex = useMemo(getTextures, []);
  const survey = useSurveyGeometry();
  const electric = useElectricGeometry();
  const copper = usePlumbingGeometry(true);
  const blue = usePlumbingGeometry(false);
  const stoneWall = useMemo(buildStoneWall, []);
  const parquet = useMemo(buildParquet, []);
  const rightBoxes = useMemo(rightWallBoxes, []);

  return (
    <group>
      {/* Gros œuvre existant */}
      <Slab position={[0, 1.5, -3.15]} size={[10.2, 3.6, 0.3]} uv={[10.2, 3.6]} color="#8a8173" map={tex.stone} bump={1.5} />
      <Slab position={[-4.65, 1.5, 0]} size={[0.3, 3.6, 6.3]} uv={[6.3, 3.6]} color="#8a8173" map={tex.stone} bump={1.5} />
      <Slab position={[0, -0.15, 0]} size={[9, 0.3, 6]} uv={[9, 6]} color="#8d887e" map={tex.concrete} bump={1.2} cast={false} />

      {/* Mur de droite avec ses deux fenêtres : vieille pierre, plaques, puis peinture */}
      {rightBoxes.map((b, i) => (
        <TimedWallPiece
          key={i}
          position={[4.65, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2]}
          size={[0.3, b.y1 - b.y0, b.z1 - b.z0]}
          keys={WALL_KEYS}
          animate={animate}
          map={tex.plaster}
        />
      ))}
      {WINDOW_Z.map(([z0, z1]) => (
        <WindowFrame key={z0} z0={z0} z1={z1} />
      ))}

      {/* Plafond : vieux plancher puis plâtre blanc */}
      <TimedWallPiece
        position={[0, 3.25, 0]}
        size={[9, 0.1, 6]}
        keys={CEIL_KEYS}
        animate={animate}
        map={tex.plaster}
      />

      {/* 1. Relevé et dépose */}
      <DrawnLines geometry={survey} color={BRASS} start={0.3} dur={2.2} vanishStart={3} vanishDur={1.5} animate={animate} />
      <SiteProps animate={animate} />

      {/* 2. Maçonnerie : parement pierre du mur du fond, chape au sol */}
      <Pieces pieces={stoneWall} animate={animate} dropHeight={0.7} dur={0.45} roughness={0.95} map={tex.stone} bump={1.6} tile={[0.6, 0.3]} />
      <Block position={[0, 0, 0]} size={[9, 0.12, 6]} color="#aaa59c" start={5} dur={2} animate={animate} map={tex.concrete} />

      {/* 3. Plâtrerie : plaques sur le mur de gauche, solives au plafond */}
      {Array.from({ length: 6 }, (_, i) => (
        <Block
          key={`pl${i}`}
          position={[-4.47, 0.12, -2.5 + i]}
          size={[0.06, 3.1, 0.98]}
          color="#bdbab3"
          colorTo="#f3eee4"
          colorStart={15}
          colorDur={2}
          start={7 + i * 0.45}
          dur={0.9}
          animate={animate}
          roughness={0.95}
          map={tex.plaster}
        />
      ))}
      {[-2.4, -1.2, 0, 1.2, 2.4].map((z, i) => (
        <Block
          key={`b${i}`}
          position={[0, 2.99, z]}
          size={[9.0, 0.22, 0.16]}
          color="#7a5a38"
          start={8.5 + i * 0.3}
          dur={0.8}
          animate={animate}
          mode="drop"
          drop={1.6}
          map={tex.wood}
          roughness={0.7}
        />
      ))}

      {/* 4. Électricité & plomberie */}
      <DrawnLines geometry={electric} color="#e88a1a" start={10.6} dur={2.6} vanishStart={14.4} vanishDur={1} animate={animate} />
      <DrawnLines geometry={copper} color="#c9763f" start={11.2} dur={2.4} vanishStart={14.6} vanishDur={1} animate={animate} />
      <DrawnLines geometry={blue} color="#3b8fd0" start={11.6} dur={2.2} vanishStart={14.8} vanishDur={1} animate={animate} />

      {/* 5. Parquet posé lame à lame, plinthes blanches */}
      <Pieces pieces={parquet} animate={animate} dropHeight={0.18} dur={0.35} roughness={0.5} map={tex.wood} bump={0.5} tile={[1.5, 0.17]} />
      <Block position={[-4.44, 0.136, 0]} size={[0.03, 0.11, 6]} color="#f6f2ea" start={16.5} dur={1} animate={animate} />
      <Block position={[4.44, 0.136, 0]} size={[0.03, 0.11, 6]} color="#f6f2ea" start={16.7} dur={1} animate={animate} />

      {/* 6. Cuisine sur mesure le long du mur gauche */}
      {[-2.3, -1.35, -0.4, 0.55].map((z, i) => (
        <Block key={`c${i}`} position={[-4.12, 0.136, z]} size={[0.65, 0.88, 0.93]} color={OAK} start={18.2 + i * 0.5} dur={1} animate={animate} roughness={0.6} map={tex.wood} />
      ))}
      <Block position={[-4.12, 0.136, 1.55]} size={[0.65, 2.5, 0.93]} color={OAK} start={20.2} dur={1.2} animate={animate} roughness={0.6} map={tex.wood} />
      <Block position={[-4.1, 1.016, -0.9]} size={[0.72, 0.04, 3.9]} color={STONE_TOP} start={20.8} dur={1} animate={animate} mode="drop" drop={1.4} roughness={0.3} map={tex.marble} clearcoat={0.7} />

      {/* Îlot central */}
      <Block position={[-1.8, 0.136, 0.2]} size={[1.0, 0.88, 2.8]} color={OAK} start={19.3} dur={1.3} animate={animate} roughness={0.6} map={tex.wood} />
      <Block position={[-1.8, 1.016, 0.2]} size={[1.18, 0.05, 3.0]} color={STONE_TOP} start={20.6} dur={1} animate={animate} mode="drop" drop={1.4} roughness={0.3} map={tex.marble} clearcoat={0.7} />
      <CounterStools animate={animate} />
      {[-0.9, 0.2, 1.3].map((z, i) => (
        <Pendant key={`p${i}`} z={z} start={21 + i * 0.3} animate={animate} />
      ))}

      {/* Salon : tapis, canapé, fauteuils, table basse, lampadaire, tableau */}
      <LivingRoom animate={animate} />

      {/* Appliques sur le mur de pierre */}
      {[-2.6, 2.6].map((x, i) => (
        <Block
          key={`ap${i}`}
          position={[x, 1.75, -2.7]}
          size={[0.16, 0.3, 0.08]}
          color="#f1dcb8"
          emissive="#ffb45a"
          emissiveBase={1.4}
          start={21.5 + i * 0.3}
          dur={1.2}
          animate={animate}
          mode="fade"
          cast={false}
        />
      ))}

      <WarmLights animate={animate} />
      <Sun animate={animate} />
      <Outside />
    </group>
  );
}

/* ───────────── Post-traitement « photo » ───────────── */

/** Finition optique : légère aberration chromatique, vignettage d'objectif et grain argentique. */
const FinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.24 },
    uGrain: { value: 0.03 },
    uAberration: { value: 0.0015 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uAberration;
    varying vec2 vUv;

    float hash(vec2 p) {
      p = fract(p * vec2(443.897, 441.423));
      p += dot(p, p.yx + 19.19);
      return fract((p.x + p.y) * p.x);
    }

    void main() {
      vec2 d = vUv - 0.5;
      float r2 = dot(d, d);
      vec2 shift = d * uAberration * (1.0 + r2 * 4.0);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv - shift).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv + shift).b;

      col *= 1.0 - uVignette * smoothstep(0.08, 0.55, r2);

      float n = hash(vUv * 1024.0 + fract(uTime * 7.31) * 113.0) - 0.5;
      // Grain plus visible dans les tons moyens, comme sur un capteur réel
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col += n * uGrain * (1.0 - abs(lum - 0.5) * 1.2);

      gl_FragColor = vec4(col, 1.0);
    }`,
};

/**
 * Chaîne de rendu : scène HDR → occlusion ambiante (GTAO) → halo des lampes (bloom)
 * → tone mapping ACES (OutputPass) → finition optique. Anti-crénelage MSAA 4x sur les cibles.
 * En qualité « basse » (mobile), l'occlusion ambiante est désactivée.
 */
function PostFX({ high }: { high: boolean }) {
  const { gl, scene, camera, size } = useThree();

  const { composer, gtao, bloom, finish } = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      samples: high ? 4 : 2,
    });
    const composer = new EffectComposer(gl, target);
    composer.addPass(new RenderPass(scene, camera));

    let gtao: GTAOPass | null = null;
    if (high) {
      gtao = new GTAOPass(scene, camera, 1, 1);
      gtao.blendIntensity = 1;
      gtao.updateGtaoMaterial({
        radius: 0.55,
        distanceExponent: 1.6,
        thickness: 1.2,
        scale: 1.25,
        samples: 16,
        distanceFallOff: 1,
        screenSpaceRadius: false,
      });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      composer.addPass(gtao);
    }

    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.6, 0.9);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    const finish = new ShaderPass(FinishShader);
    composer.addPass(finish);
    return { composer, gtao, bloom, finish };
  }, [gl, scene, camera, high]);

  useEffect(() => {
    const pr = gl.getPixelRatio();
    composer.setPixelRatio(pr);
    composer.setSize(size.width, size.height);
    gtao?.setSize(size.width * pr, size.height * pr);
    bloom.setSize(size.width * pr, size.height * pr);
  }, [composer, gtao, bloom, gl, size.width, size.height]);

  useEffect(() => () => composer.dispose(), [composer]);

  // Priorité 1 : on prend la main sur le rendu de react-three-fiber
  useFrame((_, delta) => {
    finish.uniforms.uTime.value += delta;
    composer.render(delta);
  }, 1);

  return null;
}

/** Qualité « haute » sur ordinateur, allégée sur mobile ou petite machine. */
function useHighQuality() {
  return useMemo(() => {
    if (typeof window === 'undefined') return true;
    const small = window.matchMedia('(max-width: 767px)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const cores = navigator.hardwareConcurrency ?? 8;
    return !(small || (coarse && cores <= 6) || cores <= 4);
  }, []);
}

interface HeroSceneProps {
  reducedMotion?: boolean;
  onPhase?: (index: number) => void;
}

export default function HeroScene({ reducedMotion = false, onPhase }: HeroSceneProps) {
  const animate = !reducedMotion;
  const high = useHighQuality();
  // Repart de l'ouverture à chaque retour sur la page d'accueil
  useEffect(() => {
    timeOrigin = null;
    return () => {
      timeOrigin = null;
    };
  }, []);
  return (
    <Canvas
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      frameloop={animate ? 'always' : 'demand'}
      camera={{ position: [0, 1.55, 4.4], fov: 64, near: 0.05, far: 120 }}
      gl={{
        // L'anti-crénelage est fait en MSAA dans la chaîne de post-traitement
        antialias: false,
        powerPreference: 'high-performance',
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.45,
      }}
    >
      <color attach="background" args={['#d8d2c6']} />
      <hemisphereLight args={['#dfe9f5', '#8a7a66', 0.5]} />
      <Environment />
      <ScannedRoom animate={animate} />
      <CameraRig animate={animate} onPhase={onPhase} />
      <PostFX high={high} />
    </Canvas>
  );
}
