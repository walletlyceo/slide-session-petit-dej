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

  // Le mail saisi doit se terminer par ce domaine (ex. prenom.nom@edu.devinci.fr).
  // Mettre "" pour accepter n'importe quelle adresse.
  domaineEcole: "devinci.fr",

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
  menu: [
    {
      categorie: "Formules",
      items: [
        { id: "f-tirefesses", nom: "Formule Tire-fesses", desc: "1 viennoiserie au choix + 1 boisson chaude", prix: 2.0, dispo: true },
        { id: "f-horspiste", nom: "Formule Hors-piste", desc: "2 viennoiseries + 1 jus d'orange + 1 boisson chaude", prix: 4.0, dispo: true },
      ],
    },
    {
      categorie: "Viennoiseries",
      items: [
        { id: "v-croissant", nom: "Croissant", desc: "Pur beurre", prix: 1.0, dispo: true },
        { id: "v-painchoc", nom: "Pain au chocolat", desc: "Pur beurre", prix: 1.0, dispo: true },
        { id: "v-raisins", nom: "Pain aux raisins", desc: "", prix: 1.2, dispo: true },
      ],
    },
    {
      categorie: "Sucré",
      items: [
        { id: "s-pancakes", nom: "Pancakes ×2", desc: "Sirop d'érable", prix: 2.0, dispo: true },
        { id: "s-crepe", nom: "Crêpe Nutella", desc: "", prix: 1.5, dispo: true },
        { id: "s-cookie", nom: "Cookie", desc: "Pépites de chocolat", prix: 1.0, dispo: true },
      ],
    },
    {
      categorie: "Boissons",
      items: [
        { id: "b-cafe", nom: "Café", desc: "Court ou allongé, précisez en commentaire", prix: 1.0, dispo: true },
        { id: "b-choco", nom: "Chocolat chaud", desc: "", prix: 1.5, dispo: true },
        { id: "b-the", nom: "Thé", desc: "", prix: 1.0, dispo: true },
        { id: "b-jus", nom: "Jus d'orange", desc: "", prix: 1.5, dispo: true },
      ],
    },
  ],

  // ---------------------------------------------------------------
  // ROULETTE
  // "poids" = chance de tomber sur la case. Si le total fait 100,
  // le poids est directement un pourcentage. Exemple : poids 12 = 12 %.
  // gagnant: false = case perdante (aucun mail n'est envoyé).
  // Les cases s'affichent sur la roue dans cet ordre.
  // ---------------------------------------------------------------
  roulette: {
    unTourParCommande: true,
    lots: [
      { label: "Croissant", poids: 12, gagnant: true },
      { label: "Café", poids: 12, gagnant: true },
      { label: "Raté", poids: 22, gagnant: false },
      { label: "Pain au choc", poids: 10, gagnant: true },
      { label: "Jus d'orange", poids: 8, gagnant: true },
      { label: "Raté", poids: 23, gagnant: false },
      { label: "Choco chaud", poids: 10, gagnant: true },
      { label: "Formule offerte", poids: 3, gagnant: true },
    ],
  },
};
