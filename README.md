# Thème Shopify Pose Chérie

Thème Online Store 2.0, sans dépendance. Les dossiers du thème sont à la racine.

## Installer

1. Dans Shopify : **Boutique en ligne > Thèmes > Ajouter un thème > Importer un fichier ZIP**, avec `theme-pose-cherie.zip`.
2. **Produits > Importer**, avec `produits-pose-cherie.csv` : 24 modèles à 19,90 € (prix provisoire), stock non suivi.
3. Mettre la boutique en français : **Paramètres > Langues**.

Le ZIP livré contient les photos des modèles (`assets/pose-*`). Elles ne sont pas dans ce dépôt, car elles appartiennent au fournisseur : l'archive téléchargée depuis GitHub n'a donc pas de photos.

## Les photos des modèles

Toutes les images montrent la même main, au même cadrage. Seuls les ongles, le teint et les bijoux changent. L'essayage et la fiche produit reposent là-dessus.

**La main.** Elle vient de la photo fournie par la marque, retournée et détourée. Les ongles d'origine ont été retirés ; les modèles, les autres teints et une partie des bijoux sont ajoutés par ordinateur. Vérifier que la marque a bien le droit d'utiliser cette photo.

**Bijoux.** Ils servent à l'essayage, sur l'accueil et la fiche, et ne sont pas vendus. Chaque section a une case pour les retirer. Fichiers : `pose-j-<bijou>-<or ou argent>.webp`.

- Le thème affiche `pose-xxx.jpg` quand le produit porte l'étiquette `photo-xxx`. Sinon, il prend la photo du produit dans Shopify.
- Avant l'ouverture, ajouter les photos aux produits eux-mêmes : sans cela, le paiement, les e-mails et Google n'ont pas d'image. Quatre photos par modèle sont livrées à part : portée, avec bijoux, gros plan, les 32 ongles.
- **Fond de couleur** : la main est découpée par `-a` (grandes images) et `-m` (cartes), et posée sur la couleur du modèle, notée dans `snippets/catalogue.liquid`.
- **Essayer sur ma main** : bouton de la fiche produit. Il ouvre l'essayage en grand : modèles, teint, bijoux. Sur téléphone, glisser la main change de modèle.
- **Trouver ses ongles** : section en bas de l'accueil (`sections/nail-match.liquid`). Quatre questions, trois modèles. Les réponses et leurs points se règlent dans l'éditeur ; ils lisent les étiquettes `envie-`, `forme-` et `longueur-` des produits.
- **Animation et teint** : pour les produits qui portent une étiquette `photo-xxx`, le thème utilise ses propres fichiers. `pose-xxx.jpg` est la photo, `-t1`, `-t2`, `-t4` et `-t5` les autres teints de peau, `-n` les ongles seuls, `-o` un ongle détouré, `-d` le gros plan, `-b` la main avec bijoux sur fond coloré, `-h` la main sans fond, `-k` les 32 ongles à plat (une illustration : à remplacer par une photo du vrai contenu). Le réglage **Produits > Mains du thème** coupe le tout et revient aux photos des fiches.
- **Roue de nuancier**, **Comparateur sur la main** et **Contenu de la boîte** ne sont plus sur l'accueil, mais restent dans l'éditeur. Les deux premières sont des sections qui reprennent les produits portant une étiquette `photo-xxx` (24 au plus). On y choisit le modèle de départ. La section **Mur d'ongles** reste disponible dans l'éditeur.
- Un nouveau modèle doit reprendre le même cadrage carré.

**Étiquettes lues par le thème** : `teinte-07` (numéro), `forme-amande`, `forme-ovale`, `forme-carre`, `forme-squoval`, `longueur-tres-courte`, `longueur-courte`, `longueur-moyenne`, `finition-brillant`, etc. Les liens du menu ouvrent `/collections/all/forme-amande` : aucune collection n'est à créer.

## Les lots : à régler avant d'ouvrir

Le thème affiche les remises, Shopify les applique. Sans les réglages ci-dessous, le client verrait -30 % et paierait le plein tarif.

1. **Réductions > Créer une réduction > Montant sur les produits**, méthode **Automatique**. En créer trois, sur tous les produits : quantité minimale 3 à 15 %, 4 à 20 %, 6 à 30 %.
2. **Paramètres > Expédition** : un tarif gratuit à partir de 49 €.
3. Passer une commande test avec 3, 4 et 6 sets.

Les pourcentages et le seuil affichés se changent dans **Paramètres du thème > Lots** et **Panier**. La page « Composer un lot » n'est pas à créer : c'est `/collections/all?view=lot` (modèle `collection.lot`, 48 produits au plus). Si les remises ne sont pas prêtes, décocher « Afficher les remises de lot », puis retirer les pourcentages de la barre d'annonce et du diaporama.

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

**Nos sets** : les onglets Unis, French et Effets se remplissent avec les étiquettes `finition-xxx`.

**Menus** : chaque colonne de l'en-tête et du pied de page accepte un menu Shopify. Sans menu, elle affiche des liens provisoires, qui lancent une recherche ou pointent vers les pages ci-dessus.

**Cookies** : activer la bannière dans Paramètres > Confidentialité des clients. Le lien « Gérer les cookies » ouvre alors ses préférences.

## Avant la mise en ligne

- Vérifier les prix du fichier produits et le contenu du kit.
- Remplir les conditions de vente, de livraison et de retour (Paramètres > Politiques) : la fiche produit y renvoie.
- « 14 jours pour changer d'avis », « Livraison offerte » et « Paiement sécurisé » doivent correspondre à vos conditions réelles.
- Le calculateur du guide des tailles apparaît quand on ajoute des blocs « Taille » avec les largeurs réelles.
- N'afficher un prix barré que pour une vraie promotion : en France, la référence est le prix le plus bas des 30 derniers jours.
- « Logos presse » est désactivée. « Photos de clientes » et « Avant / après » restent invisibles tant qu'elles n'ont pas d'image.

## Photos

| Emplacement | Format conseillé |
| --- | --- |
| Diaporama, ordinateur | 2880 x 1620 px, espace libre à gauche. Sans photo, le thème montre des ongles détourés |
| Diaporama, mobile | 1125 x 1800 px |
| Produits, catégories | carré, 1200 x 1200 px au moins |
| Avant / après | rapport 4:5, 1400 x 1750 px |

Des mains plutôt que des visages. Remplir le texte alternatif de chaque photo.

## Vérifier le code

`shopify theme check` (réglage : `.theme-check.yml`).

Polices : Gloock et DM Sans, licence SIL OFL (`LICENSE-Gloock.txt`, `LICENSE-DM-Sans.txt`).

## Photos de campagne

Six mises en scène créées par IA (mannequins inventées), livrées dans le ZIP et ignorées par git : `assets/pose-pub-<nom>.jpg` (large) et `-m.jpg` (cadrage serré, mobile). Noms : `accueil`, `french`, `chrome`, `cafe`, `amies`, `gestes`. Elles servent d'ambiance sur l'accueil, jamais de photo produit ni d'avis client. La mention « Photos de mise en scène créées par IA » est en pied de page : gardez-la tant que ces photos sont affichées.
