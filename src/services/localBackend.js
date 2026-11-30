// src/services/localBackend.js - In-browser fallback for GitHub Pages (when no Node server is running)
import { initialData } from '../../server/data/initialData.js';
import { detectCategoryAndZone } from '../../server/utils/nlp.js';

const STORAGE_KEY = 'fixa_db_store';

function getStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  const fresh = JSON.parse(JSON.stringify(initialData));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
}

export const localBackend = {
  // Auth
  login(loginInput, password) {
    const db = getStore();
    const clean = loginInput.trim().toLowerCase();
    const user = db.users.find(u => 
      (u.email.toLowerCase() === clean || u.telephone.replace(/\s+/g, '') === clean.replace(/\s+/g, '')) &&
      u.motDePasse === password
    );
    if (!user) {
      throw new Error("Numéro de téléphone (+216) / email ou mot de passe incorrect.");
    }
    if (user.role === 'fournisseur' && user.statutInscription === 'REFUSE') {
      throw new Error("Votre compte prestataire a été refusé par l'administration.");
    }
    return {
      message: "Connexion réussie",
      user: {
        id: user.id,
        nom: user.nom,
        email: user.email,
        telephone: user.telephone,
        role: user.role,
        adresse: user.adresse || "",
        ville: user.ville || "",
        domaine: user.domaine || "",
        zone: user.zone || "",
        statutInscription: user.statutInscription || null,
        preferences: user.preferences || { theme: 'clair', rappelRdv: true }
      }
    };
  },

  register(userData) {
    const db = getStore();
    const { nom, email, telephone, motDePasse, role, adresse, ville, domaine, zone } = userData;
    const newUser = {
      id: `usr_${Date.now()}`,
      nom,
      email: email || `${telephone.replace(/[^0-9]/g, '')}@fixa.tn`,
      telephone,
      motDePasse,
      role,
      adresse: adresse || "",
      ville: ville || "Tunis",
      domaine: domaine || "",
      zone: zone || "Grand Tunis",
      statutInscription: role === 'fournisseur' ? 'EN_ATTENTE' : 'VALIDE',
      noteMoyenne: 0,
      nombreAvis: 0,
      preferences: { theme: 'clair', rappelRdv: true },
      dateCreation: new Date().toISOString()
    };
    db.users.push(newUser);
    saveStore(db);
    return { user: newUser };
  },

  updateUser(id, updates) {
    const db = getStore();
    const idx = db.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      db.users[idx] = { ...db.users[idx], ...updates };
      saveStore(db);
      return db.users[idx];
    }
    return null;
  },

  // Services
  getServices(filters = {}) {
    const db = getStore();
    let services = db.services;
    if (filters.fournisseurId) {
      services = services.filter(s => s.fournisseurId === filters.fournisseurId);
    }
    if (filters.categorie && filters.categorie !== 'Toutes') {
      services = services.filter(s => s.categorie.toLowerCase() === filters.categorie.toLowerCase());
    }
    if (filters.zone && filters.zone !== 'Toutes les zones') {
      services = services.filter(s => s.zone.toLowerCase().includes(filters.zone.toLowerCase()));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      services = services.filter(s => 
        s.titre.toLowerCase().includes(q) || 
        s.description.toLowerCase().includes(q) ||
        s.fournisseurNom.toLowerCase().includes(q) ||
        s.categorie.toLowerCase().includes(q)
      );
    }
    return services.map(s => {
      const p = db.users.find(u => u.id === s.fournisseurId);
      return {
        ...s,
        fournisseurStatut: p?.statutInscription || 'VALIDE',
        noteMoyenne: p?.noteMoyenne || 5.0,
        nombreAvis: p?.nombreAvis || 0,
        fournisseurTelephone: p?.telephone || ""
      };
    }).filter(s => s.fournisseurStatut === 'VALIDE');
  },

  createService(data) {
    const db = getStore();
    const p = db.users.find(u => u.id === data.fournisseurId);
    const newService = {
      id: `srv_${Date.now()}`,
      fournisseurId: data.fournisseurId,
      fournisseurNom: p ? p.nom : "Prestataire",
      titre: data.titre,
      description: data.description,
      tarif: parseFloat(data.tarif) || 35,
      categorie: data.categorie || "Général",
      zone: data.zone || "Grand Tunis"
    };
    db.services.push(newService);
    saveStore(db);
    return newService;
  },

  deleteService(id) {
    const db = getStore();
    const idx = db.services.findIndex(s => s.id === id);
    if (idx !== -1) {
      const removed = db.services.splice(idx, 1)[0];
      saveStore(db);
      return removed;
    }
    return null;
  },

  // Appointments
  getAppointments(filters = {}) {
    const db = getStore();
    if (filters.clientId) return db.rendezVous.filter(r => r.clientId === filters.clientId);
    if (filters.fournisseurId) return db.rendezVous.filter(r => r.fournisseurId === filters.fournisseurId);
    return db.rendezVous;
  },

  createAppointment(data) {
    const db = getStore();
    const client = db.users.find(u => u.id === data.clientId);
    const provider = db.users.find(u => u.id === data.fournisseurId);
    const service = db.services.find(s => s.id === data.serviceId);

    const newAppt = {
      id: `rdv_${Date.now()}`,
      clientId: data.clientId,
      clientNom: client ? client.nom : "Client",
      clientTelephone: client ? client.telephone : "+216 000000",
      clientAdresse: client ? client.adresse : "Tunis",
      fournisseurId: data.fournisseurId,
      fournisseurNom: provider ? provider.nom : "Fournisseur",
      fournisseurTelephone: provider ? provider.telephone : "",
      serviceId: data.serviceId,
      serviceTitre: service ? service.titre : "Prestation",
      tarif: service ? service.tarif : 40,
      date: data.date,
      heure: data.heure,
      notes: data.notes || "",
      statut: 'EN_ATTENTE',
      dateCreation: new Date().toISOString()
    };
    db.rendezVous.push(newAppt);
    db.notifications.push({
      id: `notif_${Date.now()}`,
      userId: data.fournisseurId,
      titre: "Nouvelle demande de RDV",
      message: `${newAppt.clientNom} a demandé un RDV pour le ${newAppt.date} à ${newAppt.heure}.`,
      date: "À l'instant",
      lu: false
    });
    saveStore(db);
    return { appointment: newAppt };
  },

  updateAppointmentStatus(id, statut, reason = "") {
    const db = getStore();
    const appt = db.rendezVous.find(r => r.id === id);
    if (appt) {
      appt.statut = statut;
      if (reason) appt.motif = reason;
      saveStore(db);
      return appt;
    }
    return null;
  },

  modifyAppointment(id, date, heure) {
    const db = getStore();
    const appt = db.rendezVous.find(r => r.id === id);
    if (appt) {
      appt.date = date;
      appt.heure = heure;
      appt.statut = 'MODIFIE';
      saveStore(db);
      return appt;
    }
    return null;
  },

  // Reviews
  getReviews(fournisseurId = null) {
    const db = getStore();
    if (fournisseurId) return db.avis.filter(a => a.fournisseurId === fournisseurId);
    return db.avis;
  },

  createReview(data) {
    const db = getStore();
    const client = db.users.find(u => u.id === data.clientId);
    const newRev = {
      id: `av_${Date.now()}`,
      clientId: data.clientId,
      clientNom: client ? client.nom : "Client Fixa",
      fournisseurId: data.fournisseurId,
      rendezVousId: data.rendezVousId || null,
      note: parseInt(data.note, 10),
      commentaire: data.commentaire || "",
      date: new Date().toISOString()
    };
    db.avis.push(newRev);

    // Update avg rating
    const provReviews = db.avis.filter(a => a.fournisseurId === data.fournisseurId);
    const sum = provReviews.reduce((acc, curr) => acc + curr.note, 0);
    const avg = Math.round((sum / provReviews.length) * 10) / 10;
    const p = db.users.find(u => u.id === data.fournisseurId);
    if (p) {
      p.noteMoyenne = avg;
      p.nombreAvis = provReviews.length;
    }
    saveStore(db);
    return newRev;
  },

  // Subscriptions & Payments
  getSubscription(providerId) {
    const db = getStore();
    const sub = db.abonnements.find(a => a.fournisseurId === providerId);
    const payments = db.paiements.filter(p => p.fournisseurId === providerId);
    return { subscription: sub || null, payments };
  },

  renewSubscription(providerId, formule, montant, moyenPaiement = "Flouci (Dinar Tunisien)") {
    const db = getStore();
    const now = new Date();
    const endDate = new Date();
    endDate.setDate(now.getDate() + (formule.includes('Trimestriel') ? 90 : 30));

    let abo = db.abonnements.find(a => a.fournisseurId === providerId);
    if (abo) {
      abo.dateDebut = now.toISOString().split('T')[0];
      abo.dateFin = endDate.toISOString().split('T')[0];
      abo.formule = formule;
      abo.statut = 'ACTIF';
    } else {
      abo = {
        id: `abo_${Date.now()}`,
        fournisseurId: providerId,
        dateDebut: now.toISOString().split('T')[0],
        dateFin: endDate.toISOString().split('T')[0],
        formule,
        statut: 'ACTIF'
      };
      db.abonnements.push(abo);
    }
    const payment = {
      id: `pay_${Date.now()}`,
      abonnementId: abo.id,
      fournisseurId: providerId,
      montant,
      moyenPaiement,
      date: new Date().toISOString(),
      statut: 'REUSSI'
    };
    db.paiements.push(payment);
    saveStore(db);
    return { subscription: abo, payment };
  },

  // Admin
  getAdminProviders() {
    const db = getStore();
    return db.users.filter(u => u.role === 'fournisseur');
  },

  validateProvider(id) {
    const db = getStore();
    const p = db.users.find(u => u.id === id);
    if (p) {
      p.statutInscription = 'VALIDE';
      const now = new Date();
      const nextMonth = new Date();
      nextMonth.setDate(now.getDate() + 30);
      if (!db.abonnements.some(a => a.fournisseurId === id)) {
        db.abonnements.push({
          id: `abo_${Date.now()}`,
          fournisseurId: id,
          dateDebut: now.toISOString().split('T')[0],
          dateFin: nextMonth.toISOString().split('T')[0],
          formule: "Mensuel Découverte (30 jours)",
          statut: "ACTIF"
        });
      }
      saveStore(db);
      return { provider: p };
    }
    return null;
  },

  refuseProvider(id) {
    const db = getStore();
    const p = db.users.find(u => u.id === id);
    if (p) {
      p.statutInscription = 'REFUSE';
      saveStore(db);
      return { provider: p };
    }
    return null;
  },

  getAdminStats() {
    const db = getStore();
    return {
      totalUsers: db.users.length,
      totalClients: db.users.filter(u => u.role === 'client').length,
      totalProviders: db.users.filter(u => u.role === 'fournisseur').length,
      pendingProviders: db.users.filter(u => u.role === 'fournisseur' && u.statutInscription === 'EN_ATTENTE').length,
      totalServices: db.services.length,
      totalAppointments: db.rendezVous.length,
      activeSubs: db.abonnements.filter(a => a.statut === 'ACTIF').length
    };
  },

  // Notifications
  getNotifications(userId) {
    const db = getStore();
    return db.notifications.filter(n => n.userId === userId);
  },

  markNotificationRead(id) {
    const db = getStore();
    const notif = db.notifications.find(n => n.id === id);
    if (notif) {
      notif.lu = true;
      saveStore(db);
    }
    return notif || { success: true };
  },

  // ChatBot (US12)
  queryChatbot(message) {
    const db = getStore();
    const { detectedCategory, detectedZone } = detectCategoryAndZone(message);

    let matchedServices = db.services;
    if (detectedCategory) {
      matchedServices = matchedServices.filter(s => s.categorie.toLowerCase() === detectedCategory.toLowerCase());
    }
    if (detectedZone) {
      matchedServices = matchedServices.filter(s => s.zone.toLowerCase().includes(detectedZone.toLowerCase()));
    }
    if (matchedServices.length === 0 && detectedCategory) {
      matchedServices = db.services.filter(s => s.categorie.toLowerCase() === detectedCategory.toLowerCase());
    }

    let replyText = "";
    if (detectedCategory) {
      replyText = `J'ai bien compris votre demande pour un besoin en **${detectedCategory}**`;
      if (detectedZone) {
        replyText += ` dans la région de **${detectedZone}**`;
      }
      replyText += `. Voici les professionnels qualifiés et disponibles sur Fixa pour intervenir :`;
    } else {
      replyText = "Je peux vous aider à trouver rapidement un artisan de confiance. De quel type d'intervention avez-vous besoin ? (Électricité, Plomberie, Climatisation, Peinture, Serrurerie...).";
    }

    return {
      reply: replyText,
      category: detectedCategory,
      zone: detectedZone,
      recommendations: matchedServices.slice(0, 3)
    };
  }
};
