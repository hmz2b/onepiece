# Thème Shopify Pose Chérie

Thème Online Store 2.0, sans dépendance. Les dossiers du thème sont à la racine.

## Installer

1. Sur GitHub, choisir la branche, puis **Code > Download ZIP**. Les anciennes images `ezgif-frame-*.jpg` du dépôt sont exclues de l'archive.
2. Dans Shopify : **Boutique en ligne > Thèmes > Ajouter un thème > Importer un fichier ZIP**.
3. Mettre la boutique en français : **Paramètres > Langues**.

## Préparer la boutique

**Pages** (Boutique en ligne > Pages), avec ces adresses et ces modèles :

| Page | Adresse | Modèle |
| --- | --- | --- |
| Guide des tailles | `/pages/guide-des-tailles` | `guide-des-tailles` |
| Questions fréquentes | `/pages/faq` | `faq` |
| Contact | `/pages/contact` | `contact` |

Puis renseigner le lien du guide dans **Paramètres du thème > Produits**.

**Métachamps produit** (Paramètres > Données personnalisées > Produits) :

| Clé | Type | Rôle |
| --- | --- | --- |
| `custom.numero_teinte` | Nombre entier ou texte | Affiche « Nº 07 ». À défaut, l'étiquette `teinte-07` suffit. |
| `custom.couleur_teinte` | Couleur | Pastille en forme d'ongle, et visuel d'attente sans photo |
| `custom.description_courte` | Texte d'une ligne | Ligne sous le nom, sur les cartes |
| `reviews.rating`, `reviews.rating_count` | Créés par l'application d'avis | Étoiles. Rien ne s'affiche sans avis. |

**Variantes** : nommer les options `Longueur` et `Taille`. Le lien « Trouver ma taille » apparaît sur l'option dont le nom contient « taille ».

**Badges** : étiquettes `best-seller` et `nouveau` sur les produits.

**Filtres** : installer Shopify Search & Discovery (gratuit), puis ajouter Forme, Longueur, Finition et Prix.

**Meilleures ventes** : la section affiche tous les produits par défaut. Choisir une collection triée par « Meilleures ventes ».

**Menus** : chaque colonne de l'en-tête et du pied de page accepte un menu Shopify. Sans menu, elle affiche des liens provisoires, qui lancent une recherche ou pointent vers les pages ci-dessus.

**Cookies** : activer la bannière dans Paramètres > Confidentialité des clients. Le lien « Gérer les cookies » ouvre alors ses préférences.

## Avant la mise en ligne

- Remplacer tous les textes entre crochets, y compris les largeurs du guide des tailles.
- N'afficher un prix barré que pour une vraie promotion : en France, la référence est le prix le plus bas des 30 derniers jours.
- « Logos presse » est désactivée. « Photos de clientes » et « Avant / après » restent invisibles tant qu'elles n'ont pas d'image.

## Photos

| Emplacement | Format conseillé |
| --- | --- |
| Diaporama, ordinateur | 2880 x 1620 px, espace libre côté texte |
| Diaporama, mobile | 1125 x 1800 px |
| Produits, catégories, avant / après | rapport 4:5, 1400 x 1750 px |

Des mains plutôt que des visages. Remplir le texte alternatif de chaque photo.

## Vérifier le code

`shopify theme check` (réglage : `.theme-check.yml`).

Police : DM Sans, licence SIL OFL (`LICENSE-DM-Sans.txt`).
