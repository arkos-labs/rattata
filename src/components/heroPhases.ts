/** Chronologie du chantier intérieur en 3D (secondes). Partagée par la scène et l'indicateur d'étapes. */
export const LOOP = 28;
/** Instant affiché quand l'animation est désactivée : la pièce est terminée. */
export const HOLD = 24;

export const PHASES = [
  { label: 'Relevé & dépose', from: 0 },
  { label: 'Maçonnerie & chape', from: 3 },
  { label: 'Plâtrerie', from: 7 },
  { label: 'Électricité & plomberie', from: 10.5 },
  { label: 'Sols & peintures', from: 14 },
  { label: 'Cuisine & finitions', from: 18 },
  { label: 'Remise des clés', from: 23 },
] as const;

export function phaseAt(t: number): number {
  let index = 0;
  PHASES.forEach((phase, i) => {
    if (t >= phase.from) index = i;
  });
  return index;
}
