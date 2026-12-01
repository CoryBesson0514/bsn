# BSN Studio

Node.js 20+ recommandé. Lancer `npm install`, puis `npm run dev` et ouvrir http://localhost:3000. Pour Vercel, importer le dépôt Git, choisir Next.js et déployer. `npm run build` vérifie la compilation.

## Formulaire de contact

Le formulaire envoie les messages à `corybesson14@icloud.com` avec l’API Resend. Configurer ces variables dans `.env.local` en développement et dans les variables d’environnement de l’hébergement :

- `RESEND_API_KEY` : clé API Resend, à garder secrète.
- `CONTACT_FROM_EMAIL` : adresse expéditeur vérifiée dans Resend (par exemple `BSN <contact@votredomaine.fr>`).

L’envoi reste désactivé tant que ces deux variables ne sont pas configurées. Les styles de la page sont dans `app/home.module.css`.
