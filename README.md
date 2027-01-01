# Thème Shopify Pose Chérie

Thème Online Store 2.0, sans dépendance. Les dossiers du thème sont à la racine.

## Installer

1. Dans Shopify : **Boutique en ligne > Thèmes > Ajouter un thème > Importer un fichier ZIP**, avec `theme-pose-cherie.zip`.
2. **Produits > Importer**, avec `produits-pose-cherie.csv` : 24 modèles à 19,90 € (prix provisoire), stock non suivi.
3. Mettre la boutique en français : **Paramètres > Langues**.

Le ZIP livré contient les photos des modèles (`assets/pose-*`). Elles ne sont pas dans ce dépôt, car elles appartiennent au fournisseur : l'archive téléchargée depuis GitHub n'a donc pas de photos.

## Les photos des modèles

Chaque modèle est montré sur trois vraies mains (claire, mate, foncée), au même cadrage. L'essayage et la fiche produit reposent là-dessus.

**Les mains.** Elles viennent de trois photos fournies par la marque, retournées et détourées. Les ongles d'origine ont été retirés ; les modèles et les bijoux sont ajoutés par ordinateur. Vérifier que la marque a bien le droit d'utiliser ces photos.

**Vos bagues.** Elles ne sont pas vendues : la cliente met ses bagues de tous les jours sur la main, pour qu'elle ressemble à la sienne. On touche un doigt, ou son rond dans le menu. Le choix se fait seulement dans « Essayer sur votre main » ; les autres mains du site le gardent. Une case permet de le retirer. Fichiers : `pose-j-<bijou>-<or ou argent>-t<1 à 3>.webp`.

- Le thème affiche `pose-xxx-t2.webp` quand le produit porte l'étiquette `photo-xxx`. Sinon, il prend la photo du produit dans Shopify.
- Avant l'ouverture, ajouter les photos aux produits eux-mêmes : sans cela, le paiement, les e-mails et Google n'ont pas d'image. Quatre photos par modèle sont livrées à part : portée, avec bijoux, gros plan, les 32 ongles.
- **Fond** : les images de mains n'ont pas de fond. Il est neutre partout. Le réglage **Produits > Fond de la couleur du modèle** remet une couleur par modèle, notée dans `snippets/catalogue.liquid`.
- **Ligne sous chaque produit** : « 32 ongles, colle et adhésifs inclus », dans **Paramètres du thème > Produits**. À confirmer avec le contenu réel.
- **Avantages** : juste sous la première image (`sections/facts.liquid`). Le prix de 19,90 € y est écrit à la main, comme dans le texte de la première image : à changer aux deux endroits si le prix change.
- **Onglet « Essayez-les »** : dans les raccourcis de l'en-tête, il mène à l'essayage de l'accueil.
- **Bandeau d'essayage** : sous les produits de l'accueil, il descend jusqu'à « Essayer sur votre main ».
- **Essayer sur votre main** : section sur l'accueil (`sections/shade-picker.liquid`) et bouton de la fiche. On fait tourner l'éventail ou on glisse la main ; l'ongle choisi s'envole et se pose. Le menu a trois onglets, au même endroit : **Modèles**, **Forme** et **Vos bagues**. Les bulles changent de main.
- **Trouver ses ongles** : section en bas de l'accueil (`sections/nail-match.liquid`). Quatre questions, trois modèles. Les réponses et leurs points se règlent dans l'éditeur ; ils lisent les étiquettes `envie-`, `forme-` et `longueur-` des produits.
- **Fichiers d'un modèle** : `-t1`, `-t2`, `-t3` la main claire, mate, foncée (fond transparent) ; `-t1-s` la version réduite ; `-t1-n` les ongles sans reflet ; `-t1-r` les reflets, qui suivent la lumière ; `-o` un ongle à plat ; `-b` la main avec bijoux ; `-k` les 32 ongles (une illustration : à remplacer par une photo du vrai contenu). La place des ongles sur chaque main est dans `NAILS`, en haut de `assets/pose.js`. Le réglage **Produits > Mains du thème** coupe le tout et revient aux photos des fiches.
- **Vidéo de la pose** : `pose-film-pose.mp4` et `-m.mp4`, au-dessus des quatre gestes de l'accueil (réglages Photo et Vidéo : `pose`). Créée par IA : à remplacer par une vraie pose dès que possible.
- **Vidéo de « La French »** : `pose-film-tasse.mp4` et `-m.mp4`, dans la bannière de l'accueil (réglages Photo et Vidéo : `tasse`). Créée par IA, muette, avec un bouton pause.
- **Vidéo du bandeau** : `pose-film-accueil.mp4` et `-m.mp4` (téléphone), muettes. Le diaporama accepte aussi votre propre vidéo. Elle ne se charge pas si le visiteur a coupé les animations.
- **Roue de nuancier**, **Comparateur sur la main** et **Contenu de la boîte** ne sont plus sur l'accueil, mais restent dans l'éditeur. Les deux premières sont des sections qui reprennent les produits portant une étiquette `photo-xxx` (24 au plus). On y choisit le modèle de départ. La section **Mur d'ongles** reste disponible dans l'éditeur.
- Un nouveau modèle doit reprendre le même cadrage carré.

**Étiquettes lues par le thème** : `teinte-07` (numéro), `forme-amande`, `forme-ovale`, `forme-carre`, `forme-squoval`, `longueur-tres-courte`, `longueur-courte`, `longueur-moyenne`, `finition-brillant`, etc. Les liens du menu ouvrent `/collections/all/forme-amande` : aucune collection n'est à créer.

## Les fiches produits : textes provisoires

Les 24 descriptions sont dans le CSV. Le reste se modifie dans l'éditeur, modèle **Produit** : points forts, accordéons, « Une pose pour la semaine », « La pose, en quatre gestes », « Tout est dans la boîte » et « Vos questions ». La main, la pose et la boîte montrent toujours le modèle de la fiche.

À confirmer avant d'ouvrir :

- **7 jours de tenue** avec la colle gel : dans les descriptions, les points forts, le bandeau d'accueil, la section de tenue, la boîte et les deux FAQ. À garder seulement si vos essais ou le fournisseur le prouvent.
- Durée des adhésifs (« une soirée ou un week-end »), eau après la pose, méthode de retrait, réutilisation : à aligner sur la notice du kit.
- Contenu de la boîte, tailles, délais et retours.

Pour refaire les descriptions des produits déjà importés, réimporter le CSV en cochant le remplacement des produits existants.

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
