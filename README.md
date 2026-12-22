# Campus Innovation Group (CIG)

Site officiel de **Campus Innovation Group** : présentation du programme universitaire d'innovation au Bénin (phase pilote à l'ENEAM — Université d'Abomey-Calavi), formulaire de candidature multi-étapes sécurisé (`/postuler`), espace partenaires (`/partenaires`) et console d'administration privée (`/admin`).

---

## Stack technique

- **Framework** : Next.js (App Router) + TypeScript + Tailwind CSS
- **Accessibilité & UI** : composants Radix UI + Lucide icons (WCAG AA)
- **Base de données & Auth** : Supabase (PostgreSQL + RLS + Supabase Auth MFA TOTP)
- **Validation & Formulaires** : Zod (client & serveur) + React Hook Form
- **Anti-spam** : Cloudflare Turnstile + champ honeypot
- **Limitation de débit** : Upstash Redis (par IP et par adresse e-mail)
- **E-mails transactionnels** : Resend

---

## 1. Installation locale

```bash
pnpm install
cp .env.example .env.local
```

Renseignez les variables dans `.env.local` (sans jamais committer ce fichier), puis lancez le serveur de développement :

```bash
pnpm dev
```

Commandes utiles :
- `pnpm typecheck` : vérification stricte TypeScript
- `pnpm lint` : analyse ESLint
- `pnpm test` : tests unitaires (validation Zod, date limite, CSV, protection `/admin`)
- `pnpm build` : build de production

---

## 2. Variables d'environnement

Toutes les variables requises sont documentées dans [`.env.example`](.env.example) :

| Variable | Rôle | Côté |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL canonique du site (SEO, sitemap, liens e-mails) | Public |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase (région la plus proche disponible) | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique / publishable Supabase (utilisée uniquement pour Auth `/admin`) | Public |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé secrète serveur contournant RLS | **Serveur uniquement** |
| `ADMIN_EMAIL_ALLOWLIST` | Liste des e-mails autorisés sur `/admin`, séparés par des virgules | **Serveur uniquement** |
| `ADMIN_SESSION_MAX_AGE_SECONDS` | Durée maximale d'une session admin en secondes (défaut `3600`) | **Serveur uniquement** |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Clé site Cloudflare Turnstile | Public |
| `TURNSTILE_SECRET_KEY` | Clé secrète Cloudflare Turnstile | **Serveur uniquement** |
| `UPSTASH_REDIS_REST_URL` | URL REST Upstash Redis | **Serveur uniquement** |
| `UPSTASH_REDIS_REST_TOKEN` | Jeton Upstash Redis | **Serveur uniquement** |
| `RESEND_API_KEY` | Clé API Resend | **Serveur uniquement** |
| `RESEND_FROM_EMAIL` | Adresse expéditrice vérifiée sur votre domaine dans Resend | **Serveur uniquement** |
| `ADMIN_NOTIFICATION_EMAIL` | E-mail recevant une alerte à chaque nouvelle candidature/partenaire | **Serveur uniquement** |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Optionnel : domaine Plausible Analytics sans cookie traceur | Public |

> **Sécurité :** ne préfixez jamais `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY` ou `UPSTASH_REDIS_REST_TOKEN` par `NEXT_PUBLIC_`.

---

## 3. Création des tables Supabase & politiques RLS

1. Créez votre projet Supabase dans la région la plus proche du Bénin disponible (ex. `eu-west-3` Paris ou `eu-central-1` Francfort).
2. Ouvrez **SQL Editor** dans le tableau de bord Supabase.
3. Copiez-collez l'intégralité du fichier [`supabase/schema.sql`](supabase/schema.sql) et exécutez-le.
4. Vérifiez que :
   - Les 4 tables (`applications`, `partner_inquiries`, `admin_audit_logs`, `email_logs`) apparaissent avec **RLS enabled**.
   - Aucune politique `anon` / `authenticated` n'est créée : le navigateur ne peut ni lire ni écrire directement.
   - La contrainte `applications_email_unique` garantit l'unicité sur `lower(trim(email))`.
5. Activez les sauvegardes automatiques (Settings > Database > Backups / Point-in-Time Recovery selon votre plan Supabase) et planifiez un export CSV régulier.

---

## 4. Création du premier administrateur & MFA

1. Dans le tableau de bord Supabase : **Authentication > Sign In / Providers**, vérifiez que l'authentification par **Email** est activée et que **MFA (TOTP)** est activée dans **Authentication > Multi-Factor**.
2. Créez le premier compte dans **Authentication > Users > Add user** (ex. `admin@votre-domaine.org` avec un mot de passe robuste, en cochant *Auto Confirm User*).
3. Ajoutez exactement cette adresse e-mail dans la variable d'environnement `ADMIN_EMAIL_ALLOWLIST` (en local dans `.env.local` et sur Vercel).
4. Rendez-vous sur `https://votre-domaine/admin/login`, connectez-vous : vous serez automatiquement redirigé vers `/admin/mfa` pour scanner le QR code avec votre application TOTP (Google Authenticator, Authy, 1Password, etc.) et activer le second facteur.

---

## 5. Modifier les dates, contacts, prix et mentors

Toute la configuration métier modifiable est centralisée dans [`config/site.ts`](config/site.ts) :
- **Dates** (`siteConfig.dates`) : `applicationDeadlineISO` (clôture automatique côté client et serveur après cette date), `applicationDeadlineLabel`, `selectionResultsLabel`, `participantConfirmationLabel`, `bootcampStartISO`, `bootcampDatesLabel`.
- **Contacts** (`siteConfig.contact`) : `email`, `phones` (appels & liens WhatsApp), `location`.
- **Montant des prix** (`siteConfig.prizes.cashPrizeAmount`) : laisser `null` pour afficher « à confirmer », ou renseigner une chaîne (ex. `"500 000 FCFA"`).
- **Mentors** (`siteConfig.mentors`) : tant que le tableau est vide (`[]`), le site affiche sobrement « Annonce prochaine des mentors ». Ajoutez les mentors confirmés avec leur photo placée dans `public/mentors/`.
- **Partenaires confirmés** (`siteConfig.partners`) : tant que le tableau est vide (`[]`), aucun partenaire n'est inventé.

---

## 6. Déploiement sur Vercel

1. Poussez le dépôt sur GitHub (vérifiez que `.env.local` n'est pas suivi par Git).
2. Importez le projet sur Vercel (`Framework Preset: Next.js`).
3. Renseignez toutes les variables d'environnement de `.env.example` dans **Project Settings > Environment Variables**.
4. Configurez votre domaine personnalisé dans **Settings > Domains** (HTTPS automatique activé par Vercel) et mettez à jour `NEXT_PUBLIC_SITE_URL` avec ce domaine final.
5. Vérifiez les en-têtes de sécurité (`CSP`, `HSTS`, `X-Frame-Options`, etc.) configurés dans [`next.config.ts`](next.config.ts).
