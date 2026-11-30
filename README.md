# Petit-dÃ©j Slide Session

Site de commande en ligne du petit-dÃ©jeuner de l'asso Slide Session : menu, panier, commande livrÃ©e en salle, roulette Ã  gagner. 100 % gratuit (GitHub Pages + FormSubmit), aucun paiement en ligne.

- Site : https://walletlyceo.github.io/slide-session-petit-dej/
- Affiche A3 : https://walletlyceo.github.io/slide-session-petit-dej/affiche.html (bouton Â« Imprimer en A3 Â») ou `affiche-A3.pdf`

## Pages

| Page | RÃ´le |
| --- | --- |
| `index.html` | Menu, panier, formulaire (prÃ©nom, tÃ©lÃ©phone, mail de l'Ã©cole, salle) |
| `merci.html` | Confirmation : Â« Votre commande sera prÃªte et livrÃ©e Ã  vous le plus vite possible Â» |
| `roulette.html` | Roulette, dÃ©bloquÃ©e aprÃ¨s le clic sur le bouton Instagram, un tour par commande |
| `affiche.html` | Affiche A3 avec QR code stylisÃ© vers le site |

## Tout se rÃ¨gle dans `assets/config.js`

Sur GitHub : ouvrir `assets/config.js`, cliquer sur le crayon, modifier, puis **Commit changes**. Le site se met Ã  jour en ~1 minute.

- **Menu et prix** : la liste `menu`. Article Ã©puisÃ© â†’ `dispo: false`.
- **Fermer les commandes** : `commandesOuvertes: false`.
- **ProbabilitÃ©s de la roulette** : `roulette.lots`, champ `poids`. Si le total fait 100, chaque poids est un pourcentage (`poids: 12` = 12 %).
- **Adresse qui reÃ§oit les commandes** : `emailCommandes`.

## RÃ©ception des commandes

Chaque commande arrive par mail (via [FormSubmit](https://formsubmit.co), gratuit et sans compte) avec le nÂ° de commande, la salle, le prÃ©nom, le tÃ©lÃ©phone, les articles et le total Ã  encaisser. Les gains de la roulette arrivent aussi par mail avec le nÂ° de commande.

La toute premiÃ¨re fois, FormSubmit envoie un mail **Â« Activate Form Â»** : cliquer une fois sur le lien. Sans Ã§a, aucune commande n'est transmise.

## Limites connues

- L'abonnement Instagram ne peut pas Ãªtre vÃ©rifiÃ© : le bouton ouvre Instagram puis dÃ©bloque la roulette.
- Â« Un tour par commande Â» est mÃ©morisÃ© dans le navigateur du client : quelqu'un de motivÃ© peut rejouer en vidant ses donnÃ©es. Chaque gain arrive par mail avec son nÂ° de commande : un gain sans commande correspondante n'est pas Ã  livrer.

