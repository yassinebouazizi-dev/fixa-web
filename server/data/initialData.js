// server/data/initialData.js
export const initialData = {
  users: [
    {
      id: "usr_admin",
      nom: "Amine Bouazizi",
      email: "admin@fixa.tn",
      telephone: "+216 71 100 200",
      motDePasse: "admin123",
      role: "admin",
      dateCreation: "2026-01-10T08:00:00Z"
    },
    {
      id: "usr_client_1",
      nom: "Rayen Sbai",
      email: "rayen.sbai@gmail.com",
      telephone: "+216 98 456 789",
      motDePasse: "client123",
      role: "client",
      adresse: "Avenue Habib Bourguiba, Ariana",
      ville: "Ariana",
      preferences: {
        langue: "fr",
        theme: "clair",
        rappelRdv: true
      },
      dateCreation: "2026-02-01T10:30:00Z"
    },
    {
      id: "usr_client_2",
      nom: "Yasmine Mansour",
      email: "yasmine.m@gmail.com",
      telephone: "+216 55 321 654",
      motDePasse: "client123",
      role: "client",
      adresse: "Cité Ennasr 2, Tunis",
      ville: "Tunis",
      preferences: {
        langue: "fr",
        theme: "clair",
        rappelRdv: true
      },
      dateCreation: "2026-02-15T14:20:00Z"
    },
    {
      id: "usr_pro_1",
      nom: "Karim Ben Salem",
      email: "karim.plomberie@gmail.com",
      telephone: "+216 22 789 123",
      motDePasse: "pro123",
      role: "fournisseur",
      domaine: "Plomberie & Sanitaire",
      zone: "Ariana & Grand Tunis",
      statutInscription: "VALIDE", // VALIDE, EN_ATTENTE, REFUSE
      noteMoyenne: 4.9,
      nombreAvis: 18,
      tarifHoraire: 35,
      dateCreation: "2026-01-15T09:00:00Z"
    },
    {
      id: "usr_pro_2",
      nom: "Mehdi Trabelsi",
      email: "mehdi.elec@gmail.com",
      telephone: "+216 24 555 888",
      motDePasse: "pro123",
      role: "fournisseur",
      domaine: "Électricité Générale",
      zone: "Tunis & Banlieue Nord",
      statutInscription: "VALIDE",
      noteMoyenne: 4.8,
      nombreAvis: 14,
      tarifHoraire: 40,
      dateCreation: "2026-01-20T11:00:00Z"
    },
    {
      id: "usr_pro_3",
      nom: "Sonia Mejri",
      email: "sonia.deco@gmail.com",
      telephone: "+216 50 112 334",
      motDePasse: "pro123",
      role: "fournisseur",
      domaine: "Peinture & Finition",
      zone: "Grand Tunis",
      statutInscription: "VALIDE",
      noteMoyenne: 4.7,
      nombreAvis: 9,
      tarifHoraire: 30,
      dateCreation: "2026-02-05T15:00:00Z"
    },
    {
      id: "usr_pro_4",
      nom: "Hamza Dridi",
      email: "hamza.clim@gmail.com",
      telephone: "+216 93 444 777",
      motDePasse: "pro123",
      role: "fournisseur",
      domaine: "Climatisation & Froid",
      zone: "Sousse & Monastir",
      statutInscription: "VALIDE",
      noteMoyenne: 5.0,
      nombreAvis: 22,
      tarifHoraire: 45,
      dateCreation: "2026-01-25T13:30:00Z"
    },
    {
      id: "usr_pro_5",
      nom: "Nizar Gharbi",
      email: "nizar.serrurier@gmail.com",
      telephone: "+216 29 999 111",
      motDePasse: "pro123",
      role: "fournisseur",
      domaine: "Serrurerie & Dépannage Express",
      zone: "Ben Arous & Tunis Sud",
      statutInscription: "EN_ATTENTE", // Pending Admin Approval (US2, US5)
      noteMoyenne: 0,
      nombreAvis: 0,
      tarifHoraire: 50,
      dateCreation: "2026-11-28T16:00:00Z"
    }
  ],

  services: [
    {
      id: "srv_1",
      fournisseurId: "usr_pro_1",
      fournisseurNom: "Karim Ben Salem",
      titre: "Réparation de fuites & canalisations d'eau",
      description: "Diagnostic rapide et colmatage de fuites visibles ou encastrées, robinetterie, WC et chauffe-eau.",
      tarif: 45,
      categorie: "Plomberie",
      zone: "Ariana & Grand Tunis"
    },
    {
      id: "srv_2",
      fournisseurId: "usr_pro_1",
      fournisseurNom: "Karim Ben Salem",
      titre: "Installation sanitaire & robinetterie",
      description: "Pose complète de sanitaires, lavabos, receveurs de douche et raccordements lave-linge / lave-vaisselle.",
      tarif: 70,
      categorie: "Plomberie",
      zone: "Ariana & Grand Tunis"
    },
    {
      id: "srv_3",
      fournisseurId: "usr_pro_2",
      fournisseurNom: "Mehdi Trabelsi",
      titre: "Dépannage panne de courant & tableau électrique",
      description: "Recherche de court-circuit, remplacement de disjoncteurs différentiels et remise en conformité de sécurité.",
      tarif: 50,
      categorie: "Électricité",
      zone: "Tunis & Banlieue Nord"
    },
    {
      id: "srv_4",
      fournisseurId: "usr_pro_2",
      fournisseurNom: "Mehdi Trabelsi",
      titre: "Installation prises, luminaires & spots LED",
      description: "Installation propre d'éclairage LED décoratif, prises murales et interrupteurs va-et-vient.",
      tarif: 40,
      categorie: "Électricité",
      zone: "Tunis & Banlieue Nord"
    },
    {
      id: "srv_5",
      fournisseurId: "usr_pro_3",
      fournisseurNom: "Sonia Mejri",
      titre: "Peinture intérieure & enduit de lissage",
      description: "Travaux soignés de peinture satinée ou mate, traitement anti-humidité et ponçage des murs.",
      tarif: 35,
      categorie: "Peinture",
      zone: "Grand Tunis"
    },
    {
      id: "srv_6",
      fournisseurId: "usr_pro_4",
      fournisseurNom: "Hamza Dridi",
      titre: "Entretien, nettoyage & recharge gaz climatiseur",
      description: "Nettoyage en profondeur des filtres, désinfection de l'unité intérieure et recharge en gaz frigorifique R410A/R32.",
      tarif: 65,
      categorie: "Climatisation",
      zone: "Sousse & Monastir"
    }
  ],

  rendezVous: [
    {
      id: "rdv_1",
      clientId: "usr_client_1",
      clientNom: "Rayen Sbai",
      clientTelephone: "+216 98 456 789",
      clientAdresse: "Avenue Habib Bourguiba, Ariana",
      fournisseurId: "usr_pro_1",
      fournisseurNom: "Karim Ben Salem",
      serviceId: "srv_1",
      serviceTitre: "Réparation de fuites & canalisations d'eau",
      date: "2026-12-01",
      heure: "10:30",
      statut: "CONFIRME", // EN_ATTENTE, CONFIRME, MODIFIE, TERMINE, ANNULE
      notes: "Fuite importante sous l'évier de la cuisine.",
      dateCreation: "2026-11-28T09:00:00Z"
    },
    {
      id: "rdv_2",
      clientId: "usr_client_1",
      clientNom: "Rayen Sbai",
      clientTelephone: "+216 98 456 789",
      clientAdresse: "Avenue Habib Bourguiba, Ariana",
      fournisseurId: "usr_pro_2",
      fournisseurNom: "Mehdi Trabelsi",
      serviceId: "srv_4",
      serviceTitre: "Installation prises, luminaires & spots LED",
      date: "2026-12-03",
      heure: "14:00",
      statut: "EN_ATTENTE",
      notes: "Installation de 4 spots LED dans le salon.",
      dateCreation: "2026-11-29T11:15:00Z"
    },
    {
      id: "rdv_3",
      clientId: "usr_client_1",
      clientNom: "Rayen Sbai",
      clientTelephone: "+216 98 456 789",
      clientAdresse: "Avenue Habib Bourguiba, Ariana",
      fournisseurId: "usr_pro_4",
      fournisseurNom: "Hamza Dridi",
      serviceId: "srv_6",
      serviceTitre: "Entretien, nettoyage & recharge gaz climatiseur",
      date: "2026-12-05",
      heure: "16:00",
      statut: "CONFIRME",
      notes: "Révision avant l'hiver.",
      dateCreation: "2026-11-27T17:40:00Z"
    },
    {
      id: "rdv_4",
      clientId: "usr_client_1",
      clientNom: "Rayen Sbai",
      clientTelephone: "+216 98 456 789",
      clientAdresse: "Avenue Habib Bourguiba, Ariana",
      fournisseurId: "usr_pro_3",
      fournisseurNom: "Sonia Mejri",
      serviceId: "srv_5",
      serviceTitre: "Peinture intérieure & enduit de lissage",
      date: "2026-11-20",
      heure: "09:00",
      statut: "TERMINE",
      notes: "Chambre d'amis peinte en blanc cassé.",
      dateCreation: "2026-11-15T12:00:00Z"
    }
  ],

  avis: [
    {
      id: "av_1",
      clientId: "usr_client_1",
      clientNom: "Rayen Sbai",
      fournisseurId: "usr_pro_3",
      rendezVousId: "rdv_4",
      note: 5,
      commentaire: "Excellent travail de Sonia ! Très propre, ponctuelle et professionnelle.",
      date: "2026-11-21T18:00:00Z"
    },
    {
      id: "av_2",
      clientId: "usr_client_2",
      clientNom: "Yasmine Mansour",
      fournisseurId: "usr_pro_1",
      rendezVousId: "rdv_past_1",
      note: 5,
      commentaire: "Karim est venu en 30 minutes réparer une fuite critique. Merci beaucoup !",
      date: "2026-11-25T11:00:00Z"
    }
  ],

  abonnements: [
    {
      id: "abo_1",
      fournisseurId: "usr_pro_1",
      dateDebut: "2026-11-01",
      dateFin: "2026-12-01",
      formule: "Mensuel Pro",
      statut: "ACTIF"
    },
    {
      id: "abo_2",
      fournisseurId: "usr_pro_2",
      dateDebut: "2026-10-15",
      dateFin: "2027-01-15",
      formule: "Trimestriel Pro",
      statut: "ACTIF"
    },
    {
      id: "abo_3",
      fournisseurId: "usr_pro_3",
      dateDebut: "2026-11-10",
      dateFin: "2026-12-10",
      formule: "Mensuel Pro",
      statut: "ACTIF"
    },
    {
      id: "abo_4",
      fournisseurId: "usr_pro_4",
      dateDebut: "2026-06-01",
      dateFin: "2027-06-01",
      formule: "Annuel Gold",
      statut: "ACTIF"
    }
  ],

  paiements: [
    {
      id: "pay_1",
      abonnementId: "abo_1",
      fournisseurId: "usr_pro_1",
      montant: 49.0,
      moyenPaiement: "Flouci (Dinar Tunisien)",
      date: "2026-11-01T09:12:00Z",
      statut: "REUSSI"
    },
    {
      id: "pay_2",
      abonnementId: "abo_2",
      fournisseurId: "usr_pro_2",
      montant: 129.0,
      moyenPaiement: "Konnect (+216)",
      date: "2026-10-15T14:30:00Z",
      statut: "REUSSI"
    }
  ],

  notifications: [
    {
      id: "notif_1",
      userId: "usr_client_1",
      titre: "Rendez-vous confirmé",
      message: "Votre rendez-vous avec Karim Ben Salem est confirmé pour le 01 Déc à 10:30.",
      date: "Aujourd'hui à 09:15",
      lu: false
    },
    {
      id: "notif_2",
      userId: "usr_client_1",
      titre: "Rappel planning",
      message: "Vous avez 3 rendez-vous prévus cette semaine sur Fixa.",
      date: "Aujourd'hui à 08:00",
      lu: false
    },
    {
      id: "notif_3",
      userId: "usr_client_1",
      titre: "Demande en cours",
      message: "Votre demande auprès de Mehdi Trabelsi a été transmise.",
      date: "Hier à 11:15",
      lu: true
    }
  ]
};
