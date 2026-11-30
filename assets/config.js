/* =====================================================================
   CONFIGURATION DU PETIT-DÉJ SLIDE SESSION
   C'est le SEUL fichier à modifier pour changer le menu, les prix,
   la roulette et ses probabilités. Sur GitHub : ouvrir ce fichier,
   cliquer sur le crayon ✏️, modifier, puis "Commit changes".
   Le site se met à jour tout seul en ~1 minute.
   ===================================================================== */

window.SS_CONFIG = {
  // Adresse qui reçoit les commandes (via FormSubmit, gratuit).
  // Après la 1re commande, FormSubmit t'envoie un mail "Activate Form" :
  // clique dessus une seule fois. Il te donne aussi un code aléatoire
  // que tu peux mettre ici à la place de l'adresse pour la cacher.
  emailCommandes: "baduyyohann@gmail.com",

  // Adresse publique du site (sert au QR code de l'affiche).
  urlSite: "https://walletlyceo.github.io/slide-session-petit-dej/",

  instagram: "https://www.instagram.com/slide.session/",
  instagramPseudo: "@slide.session",

  // Mail du client : false = facultatif, true = obligatoire.
  mailObligatoire: false,
  // Si rempli, le mail doit se terminer par ce domaine (ex. "devinci.fr").
  // "" = n'importe quelle adresse acceptée.
  domaineEcole: "",

  // false = le site affiche "Commandes fermées" et on ne peut plus commander.
  commandesOuvertes: true,

  // false = les prix ne s'affichent pas (si tout est gratuit par exemple).
  afficherPrix: true,
  noteLivraison: "Paiement à la livraison, en espèces ou par Lydia.",

  // Nombre max d'un même article dans une commande.
  quantiteMax: 5,

  // ---------------------------------------------------------------
  // MENU — pour retirer un article épuisé : dispo: false
  // ---------------------------------------------------------------
  // star: true = article mis en avant en grand en haut de la page ("La star du menu")
  // starMenu = id du menu proposé sous la star ("En menu : …")
  // choix = le client choisit une option par ligne avant d'ajouter (ex. menu boisson + dessert)
  menu: [
    {
      categorie: "Le menu Tasty",
      items: [
        {
          id: "menu-tasty",
          nom: "Menu Tasty Crousty",
          desc: "Tasty Crousty + 1 boisson + 1 dessert",
          prix: 6.5,
          dispo: true,
          choix: {
            Boisson: ["Soda", "Energy drink"],
            Dessert: ["Cookie", "Brownie", "Crêpe"],
          },
        },
      ],
    },
    {
      categorie: "À la carte",
      items: [
        { id: "tasty", nom: "Tasty Crousty", desc: "", prix: 5.5, dispo: true, star: true, starMenu: "menu-tasty" },
        { id: "cookie", nom: "Cookie", desc: "", prix: 1.5, dispo: true },
        { id: "brownie", nom: "Brownie", desc: "", prix: 1.5, dispo: true },
        { id: "crepe", nom: "Crêpe", desc: "", prix: 1.5, dispo: true },
        { id: "crepes2", nom: "Les 2 crêpes", desc: "", prix: 2.0, dispo: true },
        { id: "chips", nom: "Chips", desc: "", prix: 0.5, dispo: true },
      ],
    },
    {
      categorie: "Les boissons",
      items: [
        { id: "soda", nom: "Soda", desc: "Précisez votre choix en commentaire", prix: 1.0, dispo: true },
        { id: "energy", nom: "Energy drink", desc: "", prix: 1.5, dispo: true },
      ],
    },
  ],

  // ---------------------------------------------------------------
  // ROULETTE
  // "poids" = chance de tomber sur la case. Si le total fait 100,
  // le poids est directement un pourcentage. Exemple : poids 12 = 12 %,
  // poids 0.01 = 0,01 % = 1 chance sur 10 000.
  // gagnant: false = case perdante (aucun mail n'est envoyé).
  // Les cases s'affichent sur la roue dans cet ordre.
  // ---------------------------------------------------------------
  roulette: {
    unTourParCommande: true,
    lots: [
      { label: "Cookie", poids: 12, gagnant: true },
      { label: "Chips", poids: 14, gagnant: true },
      { label: "Raté", poids: 22, gagnant: false },
      { label: "Brownie", poids: 10, gagnant: true },
      { label: "Soda", poids: 12, gagnant: true },
      { label: "Raté", poids: 23.99, gagnant: false },
      { label: "Crêpe", poids: 6, gagnant: true },
      { label: "Tasty Crousty", poids: 0.01, gagnant: true }, // 0,01 % = 1 chance sur 10 000
    ],
  },
};
