# CVExpress — Prototype fonctionnel (V1)

Site statique sans dépendance : éditeur de CV avec aperçu en direct, score ATS indicatif, et tunnel de paiement **Wave + Lemon Squeezy**.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Outil de création de CV + sections SEO + JSON-LD (SoftwareApplication, FAQPage) |
| `app.js` | État du CV, blocs expériences/formations, aperçu, score ATS, sauvegarde `localStorage` |
| `checkout.html` | Page de paiement (`noindex`) : Wave + carte + preuve de paiement manuelle |
| `checkout.js` | **Configuration des liens de paiement** + enregistrement des demandes Wave |
| `styles.css` | Design system + feuille de style d'impression A4 |
| `modeles/` | Hub + 6 pages « modèle de CV par métier » (FR) + `modele.css` |
| `guides/` | Hub + 4 guides FR (ATS, lettre, erreurs, mots-clés) |
| `en/` | Landing EN + hubs/guides/template EN (`hreflang` FR/EN) |
| `sitemap.xml` | Plan du site (19 URL) avec balises `hreflang` |
| `configurer-domaine.ps1` | Remplace `votre-domaine.fr` dans tout le site en une commande |
| `DEPLOIEMENT.md` | Checklist complète Netlify, variables, Search Console |
| `.netlify/functions/` | `lemon-webhook.mjs` + `check-order.mjs` (V2 automatisée) |
| `supabase-schema.sql` | Table `orders` à créer dans Supabase |
| `netlify.toml` | Configuration Netlify (publish + functions + en-têtes) |
| `robots.txt` | Exclut `/checkout.html` de l'indexation |

## Tester en local

Ouvre `index.html` dans un navigateur (double-clic), ou sers le dossier :

```powershell
npx serve .
```

Parcours complet :
1. Modifie le CV → l'aperçu et le score ATS se mettent à jour en direct.
2. Clique sur **« Télécharger mon CV en PDF »** → `/checkout.html`.
3. **Wave** : le bouton ouvre ton lien `https://pay.wave.com/m/M_sn_1fdc9XL-U9FT/c/sn/` ; dans l'app Wave, le client scanne le QR et **saisit 3 000 FCFA** (ta page est une caisse sans montant pré-rempli).
4. Le client revient sur « J'ai déjà payé » et remplit son e-mail, son numéro et la référence → la demande est enregistrée dans `localStorage` (`cvexpress_orders_v1`) en attente de validation manuelle.
5. **Mode démo** : « Revenir au CV et exporter en PDF » affiche le bouton d'impression / enregistrement PDF pour tester la fin du tunnel.

## Configurer Lemon Squeezy (international)

1. Crée un produit « Pack Complet CVExpress » à **5 €** dans Lemon Squeezy.
2. Copie son URL de paiement (`https://...lemonsqueezy.com/buy/...`).
3. Colle-la dans `checkout.js` : `lemonSqueezyUrl: "..."`.
4. Configure le webhook Lemon Squeezy vers ton endpoint (Netlify Function / Supabase Edge Function) pour débloquer le PDF après `order_created` payé.

> Lemon Squeezy agit comme *Merchant of Record* : TVA, taxes US et facturation internationale sont gérées pour toi. Stripe est une alternative si tu veux gérer la fiscalité toi-même.

## V2 — Déverrouillage automatique du PDF (Lemon Squeezy)

Le code est déjà présent, il ne reste qu'à brancher les services :

1. **Supabase** : exécute `supabase-schema.sql` dans l'éditeur SQL de ton projet.
2. **Netlify** : dans *Site configuration → Environment variables*, ajoute :
   - `LEMON_SQUEEZY_SIGNATURE_SECRET` (copié depuis *Settings → Webhooks* dans Lemon Squeezy)
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (**jamais** côté client)
   - `SITE_URL` (ex. `https://votre-domaine.fr`)
   - Optionnel : `RESEND_API_KEY` + `RESEND_FROM` pour envoyer le lien de déverrouillage par e-mail
3. **Lemon Squeezy** : *Settings → Webhooks → Add webhook*
   - URL : `https://votre-domaine.fr/.netlify/functions/lemon-webhook`
   - Événements : **Order created**, **Order refunded**
   - Signing secret : le même que `LEMON_SQUEEZY_SIGNATURE_SECRET`
4. **Checkout** : le bouton ajoute automatiquement `checkout_data[custom][order_id]` à l'URL Lemon Squeezy ; le webhook reçoit cet identifiant dans `meta.custom_data` et enregistre la commande payée dans `orders`.
5. **Côté client** : après paiement, le client reçoit le lien `index.html?order=cvx_...` par e-mail (ou le saisit dans « Déjà payé ? Récupérer mon export »). `app.js` appelle `/.netlify/functions/check-order` et n'affiche le bouton **« Exporter en PDF »** que si la commande est payée. Un remboursement repasse `paid = false` et retire l'accès.

> Le bouton d'export reste masqué tant qu'aucun paiement n'est confirmé. Pour tester sans payer, utilise le lien « Mode démo » de `/checkout.html`. En local (`file://`), la vérification n'est pas disponible : déploie sur Netlify pour tester le parcours réel en mode test Lemon Squeezy.

## Pages SEO déjà générées (19 URL)

- Hub FR : `modeles/cv/index.html` + 6 métiers : `developpeur-web`, `infirmier`, `commercial`, `comptable`, `enseignant`, `sans-experience`
- Hub FR guides : `guides/index.html` + 4 guides : `comment-rediger-un-cv-ats`, `lettre-de-motivation`, `erreurs-cv-a-eviter`, `mots-cles-cv`
- Version EN : `en/index.html`, `en/modeles/cv/` + `software-developer`, `en/guides/` + `ats-friendly-resume` / `cover-letter`
- Chaque page a un titre et une meta uniques, du contenu spécifique, un JSON-LD valide (`BreadcrumbList`, `FAQPage` ou `HowTo`), un maillage interne et des liens `hreflang` FR ↔ EN réciproques.
- `sitemap.xml` (XML valide, 19 URL) et `robots.txt` sont prêts à être soumis dans Google Search Console.

→ Voir `DEPLOIEMENT.md` pour la mise en ligne étape par étape (sans toucher au portfolio racine).

Pour passer à 40 métiers, duplique une page en remplaçant le contenu métier (pas seulement le titre) et ajoute l'URL au `sitemap.xml` — ou régénère le tout plus tard avec un petit script de build si tu installes Node.

## Passer au paiement Wave automatisé (V2)

- Ouvrir un compte **Wave Business** et activer la **Checkout API**.
- Côté serveur : créer une session de paiement avec `montant = 3 000 FCFA` + référence de commande unique.
- Recevoir le **webhook** de confirmation signé → déverrouiller le PDF et envoyer le lien par e-mail (idempotence obligatoire).
- À ce stade, supprimer le formulaire manuel et le bandeau « Prototype V1 ».

## Avant la mise en ligne

- Remplacer `votre-domaine.fr` avec `powershell -ExecutionPolicy Bypass -File .\configurer-domaine.ps1 -Domain "votre-domaine.fr"` (voir `DEPLOIEMENT.md`).
- Remplacer « CVExpress » par le nom définitif de la marque si besoin.
- Ajouter les vraies pages : confidentialité, CGU, mentions légales, contact.
- Ajouter une image `assets/og-image.png` (1200 × 630) et réactiver la balise `og:image`.
- Compléter le plan SEO : `/modeles/lettres/{type}/`, `/exemples/`, `/comparatifs/` et plus de métiers.
- Brancher Search Console, Bing Webmaster Tools et un outil d'analytics.
- Déployer `cv-platform` comme **site Netlify séparé** (ne pas écraser le portfolio à la racine).

## Limites du prototype

- Le CV reste dans le navigateur de l'utilisateur (`localStorage`) : pas de compte, pas de synchronisation multi-appareils.
- Le score ATS est indicatif et calculé côté client.
- Le déverrouillage **Lemon Squeezy** est prêt côté code (V2) mais nécessite tes clés et ton produit pour être actif ; le **Wave**, lui, reste en validation manuelle (V1) tant que Wave Business API n'est pas branchée.
