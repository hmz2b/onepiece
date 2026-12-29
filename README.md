# Thème Shopify Pose Chérie

Thème Online Store 2.0, sans dépendance. Les dossiers du thème sont à la racine.

## Installer

1. Dans Shopify : **Boutique en ligne > Thèmes > Ajouter un thème > Importer un fichier ZIP**, avec `theme-pose-cherie.zip`.
2. **Produits > Importer**, avec `produits-pose-cherie.csv` : 24 modèles, prix provisoires, stock non suivi.
3. Mettre la boutique en français : **Paramètres > Langues**.

Le ZIP livré contient les photos des modèles (`assets/pose-*`). Elles ne sont pas dans ce dépôt, car elles appartiennent au fournisseur : l'archive téléchargée depuis GitHub n'a donc pas de photos.

## Les photos des modèles

Toutes les images montrent la même main, au même cadrage. Seuls les ongles changent. L'accueil et la fiche produit reposent là-dessus.

- Le thème affiche `pose-xxx.jpg` quand le produit porte l'étiquette `photo-xxx`. Sinon, il prend la photo du produit dans Shopify.
- Avant l'ouverture, ajouter les photos aux produits eux-mêmes : sans cela, le paiement, les e-mails et Google n'ont pas d'image. Première photo : la main entière. Seconde : le gros plan.
- **Animation et teint** : pour les produits qui portent une étiquette `photo-xxx`, le thème utilise ses propres fichiers. `pose-xxx.jpg` est la photo, `-t1`, `-t2`, `-t4` et `-t5` les autres teints de peau, `-n` les ongles seuls, `-o` un ongle détouré. Le réglage **Produits > Mains du thème** coupe le tout et revient aux photos des fiches.
- **Roue de nuancier** et **Comparateur sur la main** : deux sections qui reprennent les produits portant une étiquette `photo-xxx` (24 au plus). On y choisit le modèle de départ. La section **Mur d'ongles** reste disponible dans l'éditeur.
- Un nouveau modèle doit reprendre le même cadrage carré.

**Étiquettes lues par le thème** : `teinte-07` (numéro), `forme-amande`, `forme-ovale`, `forme-carre`, `forme-squoval`, `longueur-tres-courte`, `longueur-courte`, `longueur-moyenne`, `finition-brillant`, etc. Les liens du menu ouvrent `/collections/all/forme-amande` : aucune collection n'est à créer.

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
| `custom.couleur_teinte` | Couleur | Pastille en forme d'ongle, facultative |
| `custom.description_courte` | Texte d'une ligne | Ligne sous le nom, sur les cartes |
| `reviews.rating`, `reviews.rating_count` | Créés par l'application d'avis | Étoiles. Rien ne s'affiche sans avis. |

**Variantes** : un set contient toutes les tailles, il n'y a donc pas d'option à choisir. Si vous en ajoutez, nommer les options `Longueur` et `Taille`. Le lien « Trouver ma taille » apparaît sur l'option dont le nom contient « taille ».

**Badges** : étiquettes `best-seller` et `nouveau` sur les produits.

**Filtres** : installer Shopify Search & Discovery (gratuit), puis ajouter Forme, Longueur, Finition et Prix.

**Meilleures ventes** : la section affiche tous les produits par défaut. Choisir une collection triée par « Meilleures ventes ».

**Menus** : chaque colonne de l'en-tête et du pied de page accepte un menu Shopify. Sans menu, elle affiche des liens provisoires, qui lancent une recherche ou pointent vers les pages ci-dessus.

**Cookies** : activer la bannière dans Paramètres > Confidentialité des clients. Le lien « Gérer les cookies » ouvre alors ses préférences.

## Avant la mise en ligne

- Vérifier les prix du fichier produits et le contenu du kit.
- Remplir les conditions de vente, de livraison et de retour (Paramètres > Politiques) : la fiche produit y renvoie.
- Les sections Bannière promo, Comparaison et Garantie sont masquées : les compléter avant de les afficher.
- Le calculateur du guide des tailles apparaît quand on ajoute des blocs « Taille » avec les largeurs réelles.
- N'afficher un prix barré que pour une vraie promotion : en France, la référence est le prix le plus bas des 30 derniers jours.
- « Logos presse » est désactivée. « Photos de clientes » et « Avant / après » restent invisibles tant qu'elles n'ont pas d'image.

## Photos

| Emplacement | Format conseillé |
| --- | --- |
| Diaporama, ordinateur | 2880 x 1620 px, espace libre côté texte |
| Diaporama, mobile | 1125 x 1800 px |
| Produits, catégories | carré, 1200 x 1200 px au moins |
| Avant / après | rapport 4:5, 1400 x 1750 px |

Des mains plutôt que des visages. Remplir le texte alternatif de chaque photo.

## Vérifier le code

`shopify theme check` (réglage : `.theme-check.yml`).

Police : DM Sans, licence SIL OFL (`LICENSE-DM-Sans.txt`).
