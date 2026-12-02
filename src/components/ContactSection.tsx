import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { ARCHITECTURAL_EASE, siteData, type ProjectNature } from '../data/siteData';
import {
  LIMITS,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactPayload,
} from '../lib/contact';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  preferredNature: ProjectNature | null;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
  city: string;
  nature: ProjectNature;
  message: string;
  consent: boolean;
  /** Champ piège anti-robot, invisible pour les visiteurs */
  website: string;
}

type Status = 'idle' | 'sending' | 'success' | 'error';

/** Ordre des champs : le premier en erreur reçoit le focus. */
const FIELD_ORDER: ContactField[] = ['name', 'phone', 'email', 'city', 'nature', 'message', 'consent'];
const FIELD_ID: Record<ContactField, string> = {
  name: 'contact-name',
  phone: 'contact-phone',
  email: 'contact-email',
  city: 'contact-city',
  nature: 'contact-nature',
  message: 'contact-message',
  consent: 'contact-consent',
};

export function ContactSection({ preferredNature }: ContactSectionProps) {
  const { contact, brand } = siteData;

  const emptyForm = (): FormState => ({
    name: '',
    phone: '',
    email: '',
    city: '',
    nature: contact.projectNatures[0],
    message: '',
    consent: false,
    website: '',
  });

  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');
  /** Erreurs affichées en direct seulement après une première tentative d'envoi */
  const [attempted, setAttempted] = useState(false);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    if (preferredNature) {
      setFormData((prev) => ({ ...prev, nature: preferredNature }));
      setStatus('idle');
    }
  }, [preferredNature]);

  // Le formulaire, plus haut, laisse place à une confirmation courte : on la ramène à l'écran
  useEffect(() => {
    if (status !== 'success') return;
    const el = document.getElementById('contact-confirmation');
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 140;
    window.scrollTo({ top, behavior: 'smooth' });
  }, [status]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    const next = { ...formData, [key]: value };
    setFormData(next);
    if (attempted) setErrors(validateContact(next));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    setAttempted(true);

    const found = validateContact(formData);
    setErrors(found);
    const firstError = FIELD_ORDER.find((f) => found[f]);
    if (firstError) {
      document.getElementById(FIELD_ID[firstError])?.focus();
      return;
    }

    const payload: ContactPayload = {
      ...formData,
      elapsedMs: Date.now() - startedAt.current,
    };

    setStatus('sending');
    setServerError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; errors?: ContactErrors };
      if (res.ok && body.ok) {
        setStatus('success');
        return;
      }
      if (body.errors) setErrors(body.errors);
      setServerError(body.error ?? 'Certaines informations sont à corriger.');
      setStatus('error');
    } catch {
      setServerError("Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.");
      setStatus('error');
    }
  };

  const handleReset = () => {
    setFormData(emptyForm());
    setErrors({});
    setAttempted(false);
    setServerError('');
    setStatus('idle');
    startedAt.current = Date.now();
  };

  const inputClass = (field: ContactField) =>
    `w-full rounded-none border-0 border-b bg-transparent py-3.5 font-sans text-[15px] font-light text-ink placeholder:text-taupe/55 transition-colors duration-300 focus:outline-none ${
      errors[field] ? 'border-red-700/70 focus:border-red-700' : 'border-ink/20 focus:border-brass'
    }`;

  const fieldA11y = (field: ContactField) => ({
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `${FIELD_ID[field]}-error` : undefined,
  });

  const ErrorText = ({ field }: { field: ContactField }) =>
    errors[field] ? (
      <p id={`${FIELD_ID[field]}-error`} className="mt-2 font-sans text-[12.5px] font-light text-red-800">
        {errors[field]}
      </p>
    ) : null;

  const sending = status === 'sending';

  return (
    <section id="contact" className="bg-alabaster text-ink">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Panneau sombre : promesse, déroulé et coordonnées (reste visible pendant la saisie) */}
        <aside className="relative overflow-hidden bg-obsidian text-alabaster lg:col-span-5">
          {/* Matière : la pierre scannée de la scène 3D, en filigrane */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-[0.16] grayscale"
            style={{ backgroundImage: 'url(/textures/stone_wall/stone_wall_diff_1k.webp)' }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-obsidian/30 via-obsidian/75 to-obsidian" />

          <div className="relative lg:sticky lg:top-24 px-6 sm:px-10 lg:px-14 xl:px-20 py-16 sm:py-20 lg:py-24">
            <Reveal>
              <p className="label-editorial text-brass">{contact.eyebrow}</p>
              {/* Titre principal de la page Contact (seul endroit où la section est utilisée) */}
              <h1 className="mt-7 font-serif text-5xl sm:text-6xl xl:text-[76px] font-light leading-[1.02] tracking-[-0.01em]">
                {contact.heading}
              </h1>
              <p className="mt-7 max-w-md font-sans text-[15px] sm:text-base font-light leading-[1.85] text-alabaster/70">
                {contact.intro}
              </p>
            </Reveal>

            {/* Comment ça se passe */}
            <Reveal delay={0.1} className="mt-14 lg:mt-16">
              <p className="label-editorial text-alabaster/45">Comment ça se passe</p>
              <ol className="mt-6 border-t border-alabaster/15">
                {contact.steps.map((step, i) => (
                  <li key={step.title} className="grid grid-cols-[3rem_1fr] gap-x-2 py-5 border-b border-alabaster/15">
                    <span className="font-serif text-[22px] font-light italic text-brass leading-none pt-0.5">
                      0{i + 1}
                    </span>
                    <div>
                      <p className="font-serif text-[21px] font-light leading-tight">{step.title}</p>
                      <p className="mt-1.5 font-sans text-[13.5px] font-light leading-[1.7] text-alabaster/60">
                        {step.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>

            {/* Coordonnées */}
            <Reveal delay={0.16} className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <ContactLine label="Téléphone" value={brand.phone} href={`tel:${brand.phone.replace(/\s/g, '')}`} />
              <ContactLine label="Courriel" value={brand.email} href={`mailto:${brand.email}`} />
              <div className="sm:col-span-2">
                <p className="label-editorial text-alabaster/45">Territoire</p>
                <p className="mt-1.5 font-sans text-[14px] font-light text-alabaster/85">{contact.territoryNote}</p>
              </div>
            </Reveal>
          </div>
        </aside>

        {/* Formulaire */}
        <div className="lg:col-span-7 px-6 sm:px-10 lg:px-14 xl:px-20 py-16 sm:py-20 lg:py-24">
          <Reveal delay={0.1} className="max-w-2xl">
            {status !== 'success' && (
              <div className="mb-12 flex flex-wrap items-baseline justify-between gap-3 pb-6 hairline-b">
                <h2 className="font-serif text-3xl sm:text-[38px] font-light leading-tight">Votre projet</h2>
                <p className="font-sans text-[12px] font-light text-taupe/80">* champs obligatoires</p>
              </div>
            )}
            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div
                  id="contact-confirmation"
                  key="confirmation"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.7, ease: ARCHITECTURAL_EASE }}
                  className="py-14 sm:py-16 hairline-t hairline-b"
                  role="status"
                  aria-live="polite"
                >
                  <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-none border border-brass text-brass">
                    <Check className="h-5 w-5" strokeWidth={1.25} />
                  </div>
                  <h3 className="font-serif text-3xl sm:text-4xl font-light text-ink">
                    {contact.confirmationTitle}
                  </h3>
                  <p className="mt-5 max-w-xl font-sans text-[15px] font-light leading-[1.85] text-taupe">
                    {contact.confirmationBody}
                  </p>

                  <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 hairline-t">
                    <div>
                      <dt className="label-editorial text-taupe/70">Interlocuteur</dt>
                      <dd className="mt-1.5 font-sans text-[14px] font-light text-ink">
                        {formData.name}
                      </dd>
                    </div>
                    <div>
                      <dt className="label-editorial text-taupe/70">Commune</dt>
                      <dd className="mt-1.5 font-sans text-[14px] font-light text-ink">
                        {formData.city}
                      </dd>
                    </div>
                    <div>
                      <dt className="label-editorial text-taupe/70">Nature du projet</dt>
                      <dd className="mt-1.5 font-sans text-[14px] font-light text-ink">
                        {formData.nature}
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-10 label-editorial text-ink pb-1.5 border-b border-ink/35 transition-colors duration-300 hover:border-brass hover:text-brass"
                  >
                    {contact.resetLabel}
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: ARCHITECTURAL_EASE }}
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={sending}
                  className="space-y-10"
                >
                  {/* Champ piège anti-robot : hors écran, ignoré par les lecteurs d'écran et la tabulation */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label htmlFor="contact-website">Site web</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) => update('website', e.target.value)}
                    />
                  </div>

                  {/* Nom + Téléphone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                    <div>
                      <label htmlFor="contact-name" className="block label-editorial text-taupe">
                        Nom *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        maxLength={LIMITS.name}
                        autoComplete="name"
                        placeholder="Votre nom complet"
                        value={formData.name}
                        onChange={(e) => update('name', e.target.value)}
                        className={inputClass('name')}
                        {...fieldA11y('name')}
                      />
                      <ErrorText field="name" />
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="block label-editorial text-taupe">
                        Téléphone *
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        required
                        maxLength={LIMITS.phone}
                        autoComplete="tel"
                        placeholder="06 00 00 00 00"
                        value={formData.phone}
                        onChange={(e) => update('phone', e.target.value)}
                        className={inputClass('phone')}
                        {...fieldA11y('phone')}
                      />
                      <ErrorText field="phone" />
                    </div>
                  </div>

                  {/* Email + Commune du bien */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                    <div>
                      <label htmlFor="contact-email" className="block label-editorial text-taupe">
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        required
                        maxLength={LIMITS.email}
                        autoComplete="email"
                        placeholder="nom@domaine.fr"
                        value={formData.email}
                        onChange={(e) => update('email', e.target.value)}
                        className={inputClass('email')}
                        {...fieldA11y('email')}
                      />
                      <ErrorText field="email" />
                    </div>

                    <div>
                      <label htmlFor="contact-city" className="block label-editorial text-taupe">
                        Commune du bien *
                      </label>
                      <input
                        id="contact-city"
                        name="city"
                        type="text"
                        required
                        maxLength={LIMITS.city}
                        autoComplete="address-level2"
                        placeholder="Cahors, Saint-Cirq-Lapopie, Prayssac..."
                        value={formData.city}
                        onChange={(e) => update('city', e.target.value)}
                        className={inputClass('city')}
                        {...fieldA11y('city')}
                      />
                      <ErrorText field="city" />
                    </div>
                  </div>

                  {/* Nature du projet — Sélection minimaliste architecturale */}
                  <fieldset>
                    <legend className="block label-editorial text-taupe mb-5">
                      Nature du projet *
                    </legend>
                    <div
                      id="contact-nature"
                      role="radiogroup"
                      aria-label="Nature du projet"
                      tabIndex={-1}
                      className="flex flex-wrap gap-2.5 focus:outline-none"
                      {...fieldA11y('nature')}
                    >
                      {contact.projectNatures.map((natureOption) => {
                        const isSelected = formData.nature === natureOption;
                        return (
                          <button
                            key={natureOption}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => update('nature', natureOption)}
                            className={`inline-flex items-center gap-2 rounded-none border px-4 py-2.5 font-sans text-[13.5px] font-light transition-colors duration-300 ${
                              isSelected
                                ? 'border-ink bg-ink text-alabaster'
                                : 'border-ink/15 text-taupe hover:border-ink/45 hover:text-ink'
                            }`}
                          >
                            {isSelected && <Check className="h-3.5 w-3.5 text-brass" strokeWidth={1.75} aria-hidden="true" />}
                            {natureOption}
                          </button>
                        );
                      })}
                    </div>
                    <ErrorText field="nature" />
                  </fieldset>

                  {/* Message */}
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <label htmlFor="contact-message" className="block label-editorial text-taupe">
                        Votre projet *
                      </label>
                      <span className="font-sans text-[11px] font-light text-taupe/60" aria-hidden="true">
                        {formData.message.trim().length} / {LIMITS.message}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      maxLength={LIMITS.message}
                      placeholder="Décrivez votre lieu, vos envies architecturales, l'échéance souhaitée ou votre besoin en plans 3D / permis..."
                      value={formData.message}
                      onChange={(e) => update('message', e.target.value)}
                      className={`${inputClass('message')} resize-y min-h-[120px] leading-[1.8]`}
                      {...fieldA11y('message')}
                    />
                    <ErrorText field="message" />
                  </div>

                  {/* Consentement RGPD */}
                  <div>
                    <label htmlFor="contact-consent" className="flex items-start gap-3.5 cursor-pointer">
                      <input
                        id="contact-consent"
                        name="consent"
                        type="checkbox"
                        checked={formData.consent}
                        onChange={(e) => update('consent', e.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 rounded-none accent-[#B8975A]"
                        {...fieldA11y('consent')}
                      />
                      <span className="font-sans text-[13px] font-light leading-[1.7] text-taupe">
                        J'accepte que Rieger Fils utilise ces informations pour me recontacter au sujet de mon
                        projet. Elles ne sont jamais cédées à des tiers et je peux demander leur suppression à
                        tout moment (
                        <Link
                          to="/confidentialite"
                          className="text-ink border-b border-ink/30 transition-colors hover:border-brass hover:text-brass"
                        >
                          politique de confidentialité
                        </Link>
                        ). *
                      </span>
                    </label>
                    <ErrorText field="consent" />
                  </div>

                  {/* Erreur d'envoi : on propose toujours une solution de repli */}
                  {status === 'error' && serverError && (
                    <div role="alert" className="border-l-2 border-red-700/70 pl-5 py-1">
                      <p className="font-sans text-[14px] font-light text-ink">{serverError}</p>
                      <p className="mt-1.5 font-sans text-[13px] font-light text-taupe">
                        Vous pouvez aussi nous joindre directement : {brand.phone} • {brand.email}
                      </p>
                    </div>
                  )}

                  {/* Bouton d'envoi sobre */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <button
                      type="submit"
                      disabled={sending}
                      className="group inline-flex items-center justify-center gap-3.5 rounded-none border border-ink bg-ink px-10 py-4 label-editorial text-alabaster transition-colors duration-300 hover:border-brass hover:bg-brass disabled:cursor-wait disabled:opacity-70 disabled:hover:border-ink disabled:hover:bg-ink"
                    >
                      <span>{sending ? 'Envoi en cours…' : contact.submitLabel}</span>
                      {sending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                      ) : (
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          strokeWidth={1.25}
                        />
                      )}
                    </button>

                    <p className="font-sans text-[12px] font-light text-taupe/75">
                      Réponse confidentielle et personnalisée sous 48h ouvrées.
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Coordonnée cliquable (appel, email) ; simple texte tant que la valeur est un exemple « [ … ] ». */
function ContactLine({ label, value, href }: { label: string; value: string; href: string }) {
  const placeholder = value.startsWith('[');
  return (
    <div>
      <p className="label-editorial text-alabaster/45">{label}</p>
      {placeholder ? (
        <p className="mt-1.5 font-sans text-[15px] font-light text-alabaster/85">{value}</p>
      ) : (
        <a
          href={href}
          className="mt-1.5 inline-block font-sans text-[15px] font-light text-alabaster border-b border-alabaster/25 pb-0.5 transition-colors duration-300 hover:border-brass hover:text-brass"
        >
          {value}
        </a>
      )}
    </div>
  );
}
