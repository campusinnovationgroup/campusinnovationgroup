# Règles permanentes — Campus Innovation Group

## Projet
Site vitrine + formulaire de candidature intégré + espace admin. Next.js (App Router) + TypeScript + Tailwind, Supabase, Vercel. Langue : français.

## Marque
Violet #6F42B8, violet clair #8257C5, violet foncé #2A1650, or #B8862D (rare), blanc, gris clair #F6F4FA. Logo : « C » avec personnage-flèche. Aucun curseur personnalisé, aucun emoji.

## Contenu (interdits)
- Aucun nom de fondateur sur le site (ni « Mario », « Mitchoagan », « Dahlia », « Adjibi »). Seuls les référents académiques peuvent être cités : Dr Mebounou Crescent, Dr Chabi Taba Wahabou Kassim.
- Aucune mention d'argent : prix en argent, montant, FCFA, bourse, dotation, cash.
- Aucune promesse non confirmée, aucun chiffre ou témoignage inventé.
- Ne jamais citer publiquement : PNIUD, PIIU, CIG Ventures, prise de participation ou modèle de revenus.
- Textes courts : phrases de 3 à 10 mots, page d'accueil ≤ 300 mots visibles.

## Structure de l'accueil
Accueil = 4 sections maximum (#hero avec bannière défilante dessous, #programme, #bootcamp avec récompenses et domaines inclus, #rejoindre). Mentors et entreprises ne sont jamais sur l'accueil.
- Pages dédiées : /programme, /histoire, /mentors, /partenaires, /faq, /postuler, /suite/[token] (noindex, no-store, Referrer-Policy: no-referrer).
- Formulaire en deux temps : /postuler (court ~4 min, drapeaux wants_bootcamp et wants_fellow ; ?profil=fellow pour Fellows) puis /suite/[token] après sélection.
- Espace /admin : bouton « Retenir » (confirmation obligatoire, max 50 en groupé, Renvoyer ≤ 3, Annuler sélection), journal email_log et table application_followups (token_hash SHA-256).
- E-mails : EMAIL_MODE=log par défaut en dev/test (console uniquement) ; envois réels uniquement si EMAIL_MODE=live ET NODE_ENV=production. Expéditeur lu dans EMAIL_FROM (domaine vérifié Resend).
- La FAQ n'est PAS sur l'accueil : panneau ouvert depuis le menu + page /faq.
- Menu d'en-tête : Programme · Bootcamp · Notre histoire · Mentors · Partenaires · FAQ · Postuler.
- Pied de page : simples liens texte (sans boutons ronds ni accordéons), mentions légales et confidentialité toujours en liens texte.
- Bannière défilante : CSS pur, boucle infinie, sans pause, texte : « Accord Direction ENEAM ◆ Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim ◆ Phase pilote ENEAM (Université d'Abomey-Calavi) ». Statique seulement en mode « animations réduites ».
- Dates lues dans config/site.ts (UTC+1) : bootcamp du 25 au 27 février 2027, candidatures jusqu'au 17 février 2027, sélection au plus tard le 19 février 2027, confirmation avant le 22 février 2027.

## Mobile
Page d'accueil ≤ 4 200 px de haut à 390 x 844 px, y compris en mode « animations réduites ». Un seul élément visible à la fois pour les listes (rotateurs, onglets, carrousels). Tout le contenu reste dans le HTML. Aucun défilement horizontal de la page.

## Animations
Niveaux : Max / Lite / Réduit. Transform et opacity uniquement. Respect de prefers-reduced-motion et du bouton « Réduire les animations ». Le mode réduit ne doit jamais allonger la page.

## Sécurité (non négociable)
RLS Supabase sur toutes les tables, écritures serveur uniquement, validation Zod stricte côté serveur, Turnstile, limitation de débit, admin avec MFA et liste blanche, CSP stricte sans unsafe-eval, aucun secret côté client.

## Méthode de travail
1. Une seule tâche à la fois. Ne modifie QUE ce qui est demandé.
2. Avant de modifier : dis en 3 lignes ce que tu vas toucher. Fais un commit git (« avant : <tâche> ») pour pouvoir revenir en arrière.
3. Après : prouve que ça marche (test, capture, commande avec résultat). Si tu ne peux pas le prouver, dis-le clairement au lieu de dire « c'est fait ».
4. Si quelque chose ne marche pas, copie l'erreur exacte, trouve la cause, corrige la cause (pas un contournement), puis reteste.
5. Ne change jamais le design, les textes ou la sécurité sans qu'on te l'ait demandé.
6. À la fin : liste des fichiers modifiés + « Rien d'autre n'a été modifié ».

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
