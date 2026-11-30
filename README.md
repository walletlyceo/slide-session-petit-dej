# Petit-déj Slide Session

Site de commande en ligne du petit-déj de l'asso Slide Session (DA « Frozen ») : menu, panier, commande livrée en salle, roulette à gagner. 100 % gratuit (GitHub Pages + FormSubmit), aucun paiement en ligne.

- Site : https://walletlyceo.github.io/slide-session-petit-dej/
- Affiche A3 : https://walletlyceo.github.io/slide-session-petit-dej/affiche.html (bouton « Imprimer en A3 ») ou `affiche-A3.pdf`

## Pages

| Page | Rôle |
| --- | --- |
| `index.html` | Menu, panier, formulaire (prénom, téléphone, mail de l'école, salle) |
| `merci.html` | Confirmation : « Votre commande sera prête et livrée à vous le plus vite possible » |
| `roulette.html` | Roulette, débloquée après le clic sur le bouton Instagram, un tour par commande |
| `affiche.html` | Affiche A3 avec QR code stylisé vers le site |

## Tout se règle dans `assets/config.js`

Sur GitHub : ouvrir `assets/config.js`, cliquer sur le crayon, modifier, puis **Commit changes**. Le site se met à jour en ~1 minute.

- **Menu et prix** : la liste `menu`. Article épuisé → `dispo: false`. L'article mis en avant en grand a `star: true`. Un article avec `choix` (comme le Menu Tasty Crousty : boisson + dessert) ouvre une fenêtre où le client choisit avant d'ajouter ; ses choix apparaissent dans le mail de commande.
- **Fermer les commandes** : `commandesOuvertes: false`.
- **Probabilités de la roulette** : `roulette.lots`, champ `poids`. Si le total fait 100, chaque poids est un pourcentage (`poids: 12` = 12 %).
- **Adresse qui reçoit les commandes** : `emailCommandes`.

## Réception des commandes

Chaque commande arrive par mail (via [FormSubmit](https://formsubmit.co), gratuit et sans compte) avec le n° de commande, la salle, le prénom, le téléphone, les articles et le total à encaisser. Les gains de la roulette arrivent aussi par mail avec le n° de commande.

La toute première fois, FormSubmit envoie un mail **« Activate Form »** : cliquer une fois sur le lien (déjà fait). Sans ça, aucune commande n'est transmise.

## Limites connues

- L'abonnement Instagram ne peut pas être vérifié : le bouton ouvre Instagram puis débloque la roulette.
- « Un tour par commande » est mémorisé dans le navigateur du client : quelqu'un de motivé peut rejouer en vidant ses données. Chaque gain arrive par mail avec son n° de commande : un gain sans commande correspondante n'est pas à livrer.
