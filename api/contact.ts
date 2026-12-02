/**
 * Fonction serveur Vercel : POST /api/contact
 * Vérifie la demande puis l'envoie par email via Resend (https://resend.com).
 *
 * Variables d'environnement à définir sur Vercel (Project → Settings → Environment Variables) :
 *   RESEND_API_KEY      clé API Resend
 *   CONTACT_TO_EMAIL    adresse qui reçoit les demandes (celle de Rieger Fils)
 *   CONTACT_FROM_EMAIL  expéditeur vérifié chez Resend, ex. "Site Rieger Fils <contact@votre-domaine.fr>"
 */
import { LIMITS, looksLikeSpam, validateContact, type ContactPayload } from '../src/lib/contact';

declare const process: { env: Record<string, string | undefined> };

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const clip = (s: unknown, max: number) => String(s ?? '').trim().slice(0, max);

export async function POST(request: Request): Promise<Response> {
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return json(415, { ok: false, error: 'Format de requête invalide.' });
  }

  let raw: Partial<ContactPayload>;
  try {
    const text = await request.text();
    if (text.length > 20_000) return json(413, { ok: false, error: 'Demande trop volumineuse.' });
    raw = JSON.parse(text);
  } catch {
    return json(400, { ok: false, error: 'Requête illisible.' });
  }

  // Robot détecté : on répond « succès » sans rien envoyer, pour ne pas l'aider à s'adapter
  if (looksLikeSpam(raw)) return json(200, { ok: true });

  const errors = validateContact(raw);
  if (Object.keys(errors).length > 0) return json(422, { ok: false, errors });

  const data = {
    name: clip(raw.name, LIMITS.name),
    phone: clip(raw.phone, LIMITS.phone),
    email: clip(raw.email, LIMITS.email),
    city: clip(raw.city, LIMITS.city),
    nature: clip(raw.nature, 60),
    message: clip(raw.message, LIMITS.message),
  };

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error('Formulaire de contact : RESEND_API_KEY, CONTACT_TO_EMAIL ou CONTACT_FROM_EMAIL manquant.');
    return json(503, { ok: false, error: "L'envoi n'est pas encore configuré." });
  }

  const rows = [
    ['Nom', data.name],
    ['Téléphone', data.phone],
    ['Email', data.email],
    ['Commune du bien', data.city],
    ['Nature du projet', data.nature],
  ];
  const html = `
    <div style="font-family:Georgia,serif;color:#111;max-width:620px">
      <h2 style="font-weight:400">Nouvelle demande de projet</h2>
      <table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 16px 6px 0;color:#777">${k}</td><td style="padding:6px 0">${escapeHtml(v)}</td></tr>`,
          )
          .join('')}
      </table>
      <h3 style="font-weight:400;margin-top:24px">Projet</h3>
      <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.7;white-space:pre-wrap">${escapeHtml(data.message)}</p>
    </div>`;
  const text = `${rows.map(([k, v]) => `${k} : ${v}`).join('\n')}\n\nProjet :\n${data.message}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: data.email,
        subject: `Demande de projet — ${data.nature} — ${data.city} (${data.name})`,
        html,
        text,
      }),
    });
    if (!res.ok) {
      console.error('Resend a refusé l’envoi', res.status, await res.text());
      return json(502, { ok: false, error: "L'envoi a échoué. Merci de réessayer ou de nous appeler." });
    }
  } catch (err) {
    console.error('Erreur réseau vers Resend', err);
    return json(502, { ok: false, error: "L'envoi a échoué. Merci de réessayer ou de nous appeler." });
  }

  return json(200, { ok: true });
}
