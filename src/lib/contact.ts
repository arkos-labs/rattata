/**
 * Règles du formulaire de contact, partagées par le navigateur (retour immédiat)
 * et par la fonction serveur /api/contact (contrôle qui fait foi).
 */

export const PROJECT_NATURES = [
  'Rénovation globale / Ruine',
  'Gros œuvre',
  'Intérieur & Cuisine',
  'Plans 3D / Permis',
] as const;

export interface ContactPayload {
  name: string;
  phone: string;
  email: string;
  city: string;
  nature: string;
  message: string;
  consent: boolean;
  /** Champ piège invisible : un humain le laisse vide, un robot le remplit */
  website: string;
  /** Millisecondes passées sur le formulaire avant l'envoi */
  elapsedMs: number;
}

export type ContactField = 'name' | 'phone' | 'email' | 'city' | 'nature' | 'message' | 'consent';
export type ContactErrors = Partial<Record<ContactField, string>>;

export const LIMITS = {
  name: 100,
  phone: 30,
  email: 160,
  city: 100,
  message: 4000,
  messageMin: 20,
} as const;

/** En dessous, l'envoi est trop rapide pour un humain : on le traite comme du spam. */
export const MIN_FILL_MS = 3000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Numéro français (06…, 05…, +33 6…) ou international raisonnable. */
export function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/[\s.\-()]/g, '');
  if (/^(?:\+33|0033|0)[1-9]\d{8}$/.test(digits)) return true;
  return /^\+\d{8,15}$/.test(digits);
}

export function validateContact(p: Partial<ContactPayload>): ContactErrors {
  const errors: ContactErrors = {};
  const name = (p.name ?? '').trim();
  const phone = (p.phone ?? '').trim();
  const email = (p.email ?? '').trim();
  const city = (p.city ?? '').trim();
  const message = (p.message ?? '').trim();

  if (name.length < 2) errors.name = 'Indiquez votre nom.';
  else if (name.length > LIMITS.name) errors.name = 'Nom trop long.';

  if (!phone) errors.phone = 'Indiquez un numéro pour vous rappeler.';
  else if (phone.length > LIMITS.phone || !isValidPhone(phone))
    errors.phone = 'Numéro invalide (ex. 06 12 34 56 78).';

  if (!email) errors.email = 'Indiquez votre adresse email.';
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email))
    errors.email = 'Adresse email invalide.';

  if (city.length < 2) errors.city = 'Indiquez la commune du bien.';
  else if (city.length > LIMITS.city) errors.city = 'Nom de commune trop long.';

  if (!PROJECT_NATURES.includes(p.nature as (typeof PROJECT_NATURES)[number]))
    errors.nature = 'Choisissez la nature du projet.';

  if (message.length < LIMITS.messageMin)
    errors.message = `Décrivez votre projet en quelques phrases (${LIMITS.messageMin} caractères minimum).`;
  else if (message.length > LIMITS.message)
    errors.message = `Message trop long (${LIMITS.message} caractères maximum).`;

  if (p.consent !== true) errors.consent = 'Votre accord est nécessaire pour que nous puissions vous répondre.';

  return errors;
}

/** Vrai si l'envoi ressemble à un robot (champ piège rempli ou formulaire rempli trop vite). */
export function looksLikeSpam(p: Partial<ContactPayload>): boolean {
  return Boolean(p.website && p.website.trim()) || (p.elapsedMs ?? 0) < MIN_FILL_MS;
}
