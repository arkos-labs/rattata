import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * En développement local, /api/contact n'existe pas (c'est une fonction Vercel).
 * Ce faux point d'accès répond comme le vrai, SANS envoyer d'email, pour tester le formulaire.
 * Ajoutez ?fail=1 à l'URL de la page pour simuler une panne d'envoi.
 */
function devContactApi(): Plugin {
  return {
    name: 'dev-contact-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/contact', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = '';
        req.on('data', (chunk) => (body += chunk));
        req.on('end', async () => {
          const { validateContact, looksLikeSpam } = await server.ssrLoadModule('/src/lib/contact.ts');
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          try {
            const data = JSON.parse(body);
            if ((req.headers.referer ?? '').includes('fail=1')) {
              res.statusCode = 502;
              res.end(JSON.stringify({ ok: false, error: "L'envoi a échoué (simulation)." }));
              return;
            }
            if (looksLikeSpam(data)) {
              console.log('[dev /api/contact] envoi ignoré (spam détecté)');
              res.end(JSON.stringify({ ok: true }));
              return;
            }
            const errors = validateContact(data);
            if (Object.keys(errors).length) {
              res.statusCode = 422;
              res.end(JSON.stringify({ ok: false, errors }));
              return;
            }
            console.log('[dev /api/contact] demande valide (aucun email envoyé en local) :', data.name, '-', data.city);
            res.end(JSON.stringify({ ok: true }));
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: 'Requête illisible.' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devContactApi()],
});
