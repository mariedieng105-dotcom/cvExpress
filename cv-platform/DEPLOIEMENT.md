# Checklist de mise en ligne — CVExpress

Objectif : publier `cv-platform` **sans toucher au portfolio existant** (`index.html`, `styles.css`, `netlify.toml`, etc. à la racine de `Projet par défaut`), puis soumettre le site à Google.

## 0. Avant de commencer (important)

Le dossier racine contient déjà le portfolio de Mame Marie Dieng, déployé sur `https://portfolio-mame-marie-dieng.netlify.app/`. **Ne déplace pas** les fichiers de `cv-platform` à la racine et **ne modifie pas** le `netlify.toml` racine : tu créerais un conflit (`publish = "."` servirait les deux sites pêle-mêle).

→ Déploie `cv-platform` comme **site Netlify séparé**, depuis le dossier `cv-platform` (son propre `netlify.toml` est déjà configuré).

## Option retenue : sous-domaine Netlify gratuit (`*.netlify.app`)

Ordre des opérations (le sous-domaine exact n'est connu qu'après le premier déploiement) :

1. Va sur https://app.netlify.com/drop et glisse **le dossier `cv-platform` entier**. Netlify crée le site et donne une URL `https://xxxx-xxxx.netlify.app`.
2. Dans *Site configuration → Site details → Change site name*, choisis un nom lisible, par ex. `cvexpress` → `https://cvexpress.netlify.app` (si déjà pris, essaie `cvfolia`, `cvexpress-cv`, etc.).
3. **Avant de soumettre le sitemap à Google**, remplace le placeholder par ce sous-domaine exact :
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\configurer-domaine.ps1 -Domain "cvexpress.netlify.app"
   ```
4. Redéploie le dossier `cv-platform` (glisser-déposer à nouveau sur le même site, ou `git push` si tu passes par GitHub).
5. Vérifie `https://cvexpress.netlify.app/sitemap.xml` et `robots.txt`, puis soumets le sitemap dans Search Console.

> ⚠️ Tant que `votre-domaine.fr` figure dans les balises `canonical` / `hreflang` / `sitemap.xml`, ne soumets pas le site à Google : les URLs déclarées ne correspondraient pas à l'URL réelle. Le script règle cela en une commande.
>
> Plus tard, quand tu achètes un domaine (`cvfolia.com`, `cvpremier.fr`, …) : *Domain management → Add custom domain* (Netlify redirige automatiquement le `.netlify.app` vers le nouveau domaine), puis relance le script avec le nouveau domaine.

## 1. Choisir le domaine et remplacer le placeholder

Le domaine `votre-domaine.fr` apparaît dans les 19 pages HTML, le `sitemap.xml` et `robots.txt` (canonical, `hreflang`, JSON-LD `BreadcrumbList`, sitemap).

Dès que tu connais ton URL définitive (sous-domaine Netlify ou domaine acheté), exécute depuis `cv-platform` :

```powershell
powershell -ExecutionPolicy Bypass -File .\configurer-domaine.ps1 -Domain "cvexpress.netlify.app"
```

(`-ExecutionPolicy Bypass` évite le blocage de l'exécution de scripts sur certains Windows ; le script ne touche que les `.html`, `sitemap.xml` et `robots.txt`.)

Le script remplace `votre-domaine.fr` partout dans les `.html`, `sitemap.xml` et `robots.txt`, puis affiche le nombre de fichiers modifiés. Pour un sous-domaine Netlify gratuit en attendant un domaine payant : `-Domain "mon-projet-cv.netlify.app"`.

À faire aussi :
- [ ] Remplacer « CVExpress » par le nom définitif si tu en changes (dans les titres, le JSON-LD `SoftwareApplication` et le texte des CTA).
- [ ] Créer les pages légales : `confidentialite.html`, `cgu.html`, `mentions-legales.html`, `contact.html` (et mettre à jour le pied de page qui liste ces liens).
- [ ] Ajouter une image de partage `assets/og-image.png` (1200 × 630 px) puis réactiver `<meta property="og:image" ...>` dans `index.html`.

## 2. Déployer sur Netlify

**Option A — Glisser-déposer (le plus rapide, sans Git)**
1. Va sur https://app.netlify.com/drop.
2. Glisse **le dossier `cv-platform` entier** (pas son contenu à la racine du projet, pour éviter tout mélange avec le portfolio).
3. Netlify lit `cv-platform/netlify.toml` : `publish = "."`, `functions = ".netlify/functions"`.
4. Renomme le site (`cvexpress`) pour obtenir une URL propre, puis *Domain management → Add custom domain* uniquement si tu as déjà acheté un domaine.

**Option B — Depuis GitHub (recommandé pour les mises à jour)**
1. Crée un dépôt dédié `cvexpress` et pousse **uniquement le contenu de `cv-platform`** à la racine du dépôt.
2. *Add new site → Import an existing project → GitHub*, sélectionne ce dépôt.
3. Build command : **laisser vide** ; Publish directory : **`.`** (déjà dans `netlify.toml`).
4. Déploie.

> Vérification après déploiement : `https://TON-DOMAINE/modeles/cv/`, `https://TON-DOMAINE/guides/`, `https://TON-DOMAINE/en/`, `https://TON-DOMAINE/sitemap.xml`, `https://TON-DOMAINE/robots.txt`.

## 3. Configurer les variables d'environnement (V2 Lemon Squeezy)

Dans *Site configuration → Environment variables* du **site CVExpress** :

| Variable | Valeur | Obligatoire |
| --- | --- | --- |
| `SUPABASE_URL` | `https://xxxx.supabase.co` | oui |
| `SUPABASE_SERVICE_ROLE_KEY` | clé `service_role` Supabase | oui (serveur uniquement) |
| `LEMON_SQUEEZY_SIGNATURE_SECRET` | secret du webhook | oui |
| `SITE_URL` | `https://TON-DOMAINE` | oui (e-mail de lien) |
| `RESEND_API_KEY` | clé Resend | optionnel |
| `RESEND_FROM` | `CVExpress <paiement@TON-DOMAINE>` | optionnel |

Puis :
1. Exécuter `supabase-schema.sql` dans Supabase.
2. Mettre l'URL du produit « Pack Complet » (5 €) dans `CONFIG.lemonSqueezyUrl` (`checkout.js`) et redéployer.
3. Dans Lemon Squeezy → *Settings → Webhooks* : URL `https://TON-DOMAINE/.netlify/functions/lemon-webhook`, événements **Order created** et **Order refunded**.
4. Tester avec un achat en mode test Lemon Squeezy : le bouton « Exporter en PDF » doit apparaître uniquement après `?order=cvx_...`.

## 4. Google Search Console & indexation

1. https://search.google.com/search-console → *Ajouter une propriété* → Domaine ou Préfixe d'URL (`https://TON-DOMAINE`).
2. Vérifier la propriété (enregistrement DNS TXT ou fichier HTML).
3. *Plan du site* → soumettre `https://TON-DOMAINE/sitemap.xml`.
4. *Inspection d'URL* → demander une indexation pour `/`, `/modeles/cv/`, `/guides/`, `/en/`.
5. Ajouter le tag de vérification Google (ou Plausible / Matomo / GA4) dans le `<head>` des pages si tu veux mesurer le trafic.
6. Vérifier dans *Couverture* que `/checkout.html` reste exclu (`noindex` + `Disallow` dans `robots.txt`).

## 5. Recette de validation avant d'annoncer

- [ ] `index.html` : édition → aperçu en direct → score ATS → bouton « Télécharger mon CV en PDF ».
- [ ] Bouton « Exporter en PDF » **masqué** sans paiement ; visible en `?unlocked=demo`.
- [ ] `checkout.html` : montant « 3 000 FCFA » affiché en évidence, lien Wave exact `https://pay.wave.com/m/M_sn_1fdc9XL-U9FT/c/sn/`.
- [ ] Formulaire « J'ai déjà payé » → enregistre `cvexpress_orders_v1` dans `localStorage`.
- [ ] « Déjà payé ? Récupérer mon export » → redirige vers `index.html?order=...`.
- [ ] Les 6 pages métier FR + 4 guides FR + pages EN s'ouvrent sans erreur console.
- [ ] `hreflang` FR ↔ EN réciproques ; 19 URL dans `sitemap.xml`, toutes existantes.
- [ ] Le portfolio à la racine reste intact et accessible sur son URL Netlify.

## 6. Contenu suivant pour le SEO (après mise en ligne)

- Ajouter `/modeles/lettres/{type}/` (lettre de motivation, lettre de stage, reconversion, candidature spontanée).
- Étendre les modèles CV à 20–40 métiers (contenu métier spécifique, pas seulement le titre).
- Pages `/exemples/` et `/comparatifs/`.
- V2 Wave Business Checkout API pour automatiser le paiement Wave (aujourd'hui validation manuelle).
