import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ARCHITECTURAL_EASE, siteData } from '../data/siteData';
import { PageShell } from '../components/PageShell';
import { PageHero } from '../components/PageHero';

const SITE = 'Rieger Fils';

/* ───────────── Mise en page commune des textes légaux ───────────── */

function LegalArticle({ children }: { children: ReactNode }) {
  return (
    <section className="bg-alabaster text-ink pb-28 sm:pb-36">
      <div className="mx-auto max-w-3xl px-6 sm:px-10">
        <p className="label-editorial text-taupe/70 pb-10 hairline-b">
          Dernière mise à jour : {siteData.legal.updatedAt}
        </p>
        <div className="divide-y divide-ink/10">{children}</div>
      </div>
    </section>
  );
}

function Block({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-[4.5rem_1fr] gap-x-6 gap-y-3 py-12">
      <span className="font-serif text-[22px] font-light italic text-brass leading-none pt-1">{number}</span>
      <div>
        <h2 className="font-serif text-[28px] sm:text-[32px] font-light leading-tight">{title}</h2>
        <div className="mt-5 space-y-4 font-sans text-[15px] font-light leading-[1.9] text-taupe [&_strong]:font-normal [&_strong]:text-ink [&_a]:text-ink [&_a]:border-b [&_a]:border-ink/30 hover:[&_a]:border-brass [&_ul]:space-y-2 [&_li]:pl-5 [&_li]:relative [&_li]:before:content-[''] [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.85em] [&_li]:before:h-px [&_li]:before:w-2.5 [&_li]:before:bg-brass">
          {children}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Mentions légales ───────────── */

export function MentionsLegalesPage() {
  const { legal, brand } = siteData;
  return (
    <PageShell
      title={`Mentions légales | ${SITE}`}
      description="Mentions légales du site Rieger Fils : éditeur, hébergeur, assurance décennale et propriété intellectuelle."
    >
      <PageHero eyebrow="Informations" title="Mentions légales" />
      <LegalArticle>
        <Block number="01" title="Éditeur du site">
          <p>
            <strong>{legal.companyName}</strong>, entreprise artisanale du bâtiment tous corps d'état et de conception
            3D.
          </p>
          <ul>
            <li>Forme juridique : {legal.legalForm}</li>
            <li>Siège social : {legal.address}</li>
            <li>SIRET : {legal.siret}</li>
            <li>Immatriculation : {legal.registration}</li>
            <li>TVA : {legal.vat}</li>
            <li>Téléphone : {brand.phone}</li>
            <li>Email : {brand.email}</li>
          </ul>
          <p>Directeur de la publication : {legal.publicationDirector}.</p>
        </Block>

        <Block number="02" title="Hébergement">
          <p>
            Le site est hébergé par <strong>{legal.host.name}</strong>, {legal.host.address} —{' '}
            <a href={legal.host.site} target="_blank" rel="noopener noreferrer">
              vercel.com
            </a>
            .
          </p>
        </Block>

        <Block number="03" title="Assurance professionnelle">
          <p>
            Conformément à l'article L. 243-2 du Code des assurances, {legal.companyName} est titulaire d'une assurance
            de responsabilité civile décennale.
          </p>
          <ul>
            <li>Assureur : {legal.insurance.insurer}</li>
            <li>N° de contrat : {legal.insurance.contract}</li>
            <li>Couverture géographique : {legal.insurance.coverage}</li>
          </ul>
        </Block>

        <Block number="04" title="Propriété intellectuelle">
          <p>
            Les textes, plans, modélisations 3D, logos et éléments graphiques de ce site sont la propriété de{' '}
            {legal.companyName} ou sont utilisés avec l'autorisation de leurs auteurs. Toute reproduction ou
            représentation, totale ou partielle, sans autorisation écrite préalable est interdite.
          </p>
          <p>Crédits :</p>
          <ul>
            <li>
              Textures de matériaux et éclairage de la scène 3D :{' '}
              <a href="https://polyhaven.com" target="_blank" rel="noopener noreferrer">
                Poly Haven
              </a>{' '}
              (licence CC0).
            </li>
            <li>
              Photographies d'illustration :{' '}
              <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">
                Unsplash
              </a>{' '}
              (licence Unsplash), en attendant les photographies des chantiers.
            </li>
            <li>Typographies Cormorant Garamond et Jost : Google Fonts (licence SIL Open Font).</li>
          </ul>
        </Block>

        <Block number="05" title="Données personnelles">
          <p>
            Les informations transmises par le formulaire de contact servent uniquement à répondre à votre demande. Le
            détail de leur traitement et de vos droits figure dans la{' '}
            <Link to="/confidentialite">politique de confidentialité</Link>.
          </p>
        </Block>

        <Block number="06" title="Médiation de la consommation">
          <p>
            En cas de litige, et après une réclamation écrite restée sans réponse satisfaisante, le client particulier
            peut recourir gratuitement au médiateur de la consommation : [NOM ET COORDONNÉES DU MÉDIATEUR].
          </p>
        </Block>
      </LegalArticle>
    </PageShell>
  );
}

/* ───────────── Politique de confidentialité ───────────── */

export function ConfidentialitePage() {
  const { legal, brand } = siteData;
  return (
    <PageShell
      title={`Politique de confidentialité | ${SITE}`}
      description="Comment Rieger Fils utilise et protège les informations envoyées par le formulaire de contact, et comment exercer vos droits."
    >
      <PageHero
        eyebrow="Vos données"
        title="Politique de confidentialité"
        intro="Ce que nous faisons des informations que vous nous confiez, en clair."
      />
      <LegalArticle>
        <Block number="01" title="Responsable du traitement">
          <p>
            <strong>{legal.companyName}</strong>, {legal.address}. Contact : {brand.email} — {brand.phone}.
          </p>
        </Block>

        <Block number="02" title="Données collectées">
          <p>Uniquement celles que vous saisissez dans le formulaire de contact :</p>
          <ul>
            <li>nom, téléphone et adresse email ;</li>
            <li>commune du bien et nature du projet ;</li>
            <li>la description de votre projet.</li>
          </ul>
          <p>Aucune donnée n'est collectée à votre insu, et aucun compte n'est à créer.</p>
        </Block>

        <Block number="03" title="Pourquoi et sur quelle base">
          <p>
            Ces données servent à vous recontacter, organiser une visite et établir un devis. Leur traitement repose sur
            votre <strong>consentement</strong>, donné en cochant la case du formulaire, et sur les{' '}
            <strong>mesures précontractuelles</strong> prises à votre demande.
          </p>
          <p>Elles ne sont jamais vendues, louées ni utilisées pour de la prospection commerciale.</p>
        </Block>

        <Block number="04" title="Qui y a accès">
          <p>Seul {legal.companyName} lit vos demandes. Deux prestataires techniques interviennent pour l'acheminer :</p>
          <ul>
            <li>
              <strong>Vercel</strong> (hébergement du site, États-Unis) ;
            </li>
            <li>
              <strong>Resend</strong> (envoi du message par email, États-Unis).
            </li>
          </ul>
          <p>
            Ces transferts hors de l'Union européenne sont encadrés par les clauses contractuelles types de la
            Commission européenne et, le cas échéant, par le Data Privacy Framework UE–États-Unis.
          </p>
        </Block>

        <Block number="05" title="Durée de conservation">
          <p>
            Vos données sont conservées <strong>3 ans</strong> à compter de notre dernier échange si aucun contrat n'est
            signé. Si des travaux sont réalisés, elles sont conservées pendant la durée nécessaire au suivi du chantier
            puis aux obligations légales (comptables, garanties décennales).
          </p>
        </Block>

        <Block number="06" title="Vos droits">
          <p>
            Vous pouvez à tout moment demander l'accès à vos données, leur rectification, leur effacement, la limitation
            de leur traitement, leur portabilité, ou vous opposer à leur utilisation, et retirer votre consentement.
          </p>
          <p>
            Il suffit d'écrire à <strong>{brand.email}</strong>. Nous répondons sous un mois au plus.
          </p>
          <p>
            Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la{' '}
            <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">
              CNIL
            </a>
            .
          </p>
        </Block>

        <Block number="07" title="Cookies et mesure d'audience">
          <p>
            Ce site ne dépose <strong>aucun cookie publicitaire ni de mesure d'audience</strong>. Aucun bandeau de
            consentement n'est donc nécessaire.
          </p>
          <p>
            Les polices de caractères sont chargées depuis Google Fonts : à cette occasion, votre adresse IP est
            transmise à Google pour afficher le texte.
          </p>
        </Block>
      </LegalArticle>
    </PageShell>
  );
}

/* ───────────── Page introuvable (404) ───────────── */

export function NotFoundPage() {
  const links = [
    { label: 'Accueil', href: '/' },
    ...siteData.navigation.links,
  ];
  return (
    <PageShell
      title={`Page introuvable | ${SITE}`}
      description="Cette page n'existe pas ou a été déplacée."
    >
      <section className="relative flex min-h-screen items-center overflow-hidden bg-obsidian text-alabaster">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-[0.14] grayscale"
          style={{ backgroundImage: 'url(/textures/stone_wall/stone_wall_diff_1k.webp)' }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-obsidian/40 via-obsidian/70 to-obsidian" />

        <div className="relative mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-16 py-36">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: ARCHITECTURAL_EASE }}
            className="label-editorial text-brass"
          >
            Erreur 404
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: ARCHITECTURAL_EASE }}
            className="mt-8 max-w-3xl font-serif text-5xl sm:text-6xl lg:text-[88px] font-light leading-[1.02]"
          >
            Ce mur n'a pas <em className="italic">de porte</em>.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: ARCHITECTURAL_EASE }}
            className="mt-8 max-w-md font-sans text-[15px] sm:text-base font-light leading-[1.85] text-alabaster/70"
          >
            La page demandée n'existe pas ou a été déplacée. Reprenons par l'entrée principale.
          </motion.p>

          <motion.nav
            aria-label="Pages du site"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: ARCHITECTURAL_EASE }}
            className="mt-14 flex flex-wrap gap-x-10 gap-y-4"
          >
            {links.map((link, i) => (
              <Link
                key={link.href}
                to={link.href}
                className={`label-editorial pb-1.5 border-b transition-colors duration-300 hover:border-brass hover:text-brass ${
                  i === 0 ? 'border-alabaster text-alabaster' : 'border-alabaster/30 text-alabaster/80'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </motion.nav>
        </div>
      </section>
    </PageShell>
  );
}
