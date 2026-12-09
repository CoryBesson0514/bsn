# BSN Studio

Node.js 20+ recommandé. Lancer `npm install`, puis `npm run dev` et ouvrir http://localhost:3000. Pour Vercel, importer le dépôt Git, choisir Next.js et déployer. `npm run build` vérifie la compilation.

## Formulaire de contact

Le formulaire envoie les messages à `corybesson14@icloud.com` avec l’API Resend. Configurer ces variables dans `.env.local` en développement et dans les variables d’environnement de l’hébergement :

- `RESEND_API_KEY` : clé API Resend, à garder secrète.
- `CONTACT_FROM_EMAIL` : adresse expéditeur vérifiée dans Resend (par exemple `BSN <contact@votredomaine.fr>`).

L’envoi reste désactivé tant que ces deux variables ne sont pas configurées. Les styles de la page sont dans `app/home.module.css`.

## Supabase

Les réglages du site, le popup et les analytics utilisent Supabase. Configurer `BSN_DATABASE_SECRET` dans `.env.local` en développement et dans les variables d’environnement de l’hébergement. Utiliser une clé secrète du projet Supabase et ne jamais la partager ni la committer. L’URL du projet est configurée dans `lib/supabase.ts`.
