// server/data/store.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initialData } from './initialData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'db.json');

class Store {
  constructor() {
    this.data = this.loadData();
  }

  loadData() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Failed to load db.json, falling back to initial data', e);
    }
    this.saveData(initialData);
    return JSON.parse(JSON.stringify(initialData));
  }

  saveData(dataToSave) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save to db.json', e);
    }
  }

  reset() {
    this.data = JSON.parse(JSON.stringify(initialData));
    this.saveData();
    return this.data;
  }

  // --- Users & Auth ---
  findUserByCredentials(login, password) {
    const cleanLogin = login.trim().toLowerCase();
    return this.data.users.find(u => 
      (u.email.toLowerCase() === cleanLogin || u.telephone.replace(/\s+/g, '') === cleanLogin.replace(/\s+/g, '')) &&
      u.motDePasse === password
    );
  }

  findUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  createUser(userData) {
    const newUser = {
      id: `usr_${Date.now()}`,
      dateCreation: new Date().toISOString(),
      ...userData
    };
    this.data.users.push(newUser);
    this.saveData();
    return newUser;
  }

  updateUser(id, updates) {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      this.data.users[idx] = { ...this.data.users[idx], ...updates };
      this.saveData();
      return this.data.users[idx];
    }
    return null;
  }

  // --- Fournisseurs (Admin Approval: US2, US5) ---
  getAllProviders() {
    return this.data.users.filter(u => u.role === 'fournisseur');
  }

  validateProvider(id) {
    const provider = this.updateUser(id, { statutInscription: 'VALIDE' });
    if (provider) {
      // Create subscription automatically if not exists
      const existingAbo = this.data.abonnements.find(a => a.fournisseurId === id);
      if (!existingAbo) {
        const now = new Date();
        const nextMonth = new Date();
        nextMonth.setDate(now.getDate() + 30);
        this.data.abonnements.push({
          id: `abo_${Date.now()}`,
          fournisseurId: id,
          dateDebut: now.toISOString().split('T')[0],
          dateFin: nextMonth.toISOString().split('T')[0],
          formule: "Mensuel Découverte (30 jours)",
          statut: "ACTIF"
        });
        this.saveData();
      }
    }
    return provider;
  }

  refuseProvider(id) {
    return this.updateUser(id, { statutInscription: 'REFUSE' });
  }

  // --- Services (US4, US6, US9) ---
  getAllServices() {
    return this.data.services;
  }

  createService(serviceData) {
    const newService = {
      id: `srv_${Date.now()}`,
      ...serviceData
    };
    this.data.services.push(newService);
    this.saveData();
    return newService;
  }

  updateService(id, updates) {
    const idx = this.data.services.findIndex(s => s.id === id);
    if (idx !== -1) {
      this.data.services[idx] = { ...this.data.services[idx], ...updates };
      this.saveData();
      return this.data.services[idx];
    }
    return null;
  }

  deleteService(id) {
    const idx = this.data.services.findIndex(s => s.id === id);
    if (idx !== -1) {
      const removed = this.data.services.splice(idx, 1)[0];
      this.saveData();
      return removed;
    }
    return null;
  }

  // --- Appointments / Rendez-vous (US7, US11, UML methods) ---
  getAllAppointments() {
    return this.data.rendezVous;
  }

  getAppointmentsByClient(clientId) {
    return this.data.rendezVous.filter(r => r.clientId === clientId);
  }

  getAppointmentsByProvider(providerId) {
    return this.data.rendezVous.filter(r => r.fournisseurId === providerId);
  }

  createAppointment(apptData) {
    const newAppt = {
      id: `rdv_${Date.now()}`,
      statut: 'EN_ATTENTE',
      dateCreation: new Date().toISOString(),
      ...apptData
    };
    this.data.rendezVous.push(newAppt);

    // Create notification for provider
    this.data.notifications.push({
      id: `notif_${Date.now()}`,
      userId: apptData.fournisseurId,
      titre: "Nouvelle demande de rendez-vous",
      message: `${apptData.clientNom} a demandé un RDV pour le ${apptData.date} à ${apptData.heure}.`,
      date: "À l'instant",
      lu: false
    });

    this.saveData();
    return newAppt;
  }

  updateAppointmentStatus(id, newStatus, reason = "") {
    const idx = this.data.rendezVous.findIndex(r => r.id === id);
    if (idx !== -1) {
      const appt = this.data.rendezVous[idx];
      appt.statut = newStatus;
      if (reason) appt.motif = reason;

      // Notify the other party
      const notifyUserId = appt.clientId;
      const statusLabels = {
        'CONFIRME': 'confirmé',
        'ANNULE': 'annulé',
        'MODIFIE': 'modifié',
        'TERMINE': 'marqué comme terminé'
      };

      this.data.notifications.push({
        id: `notif_${Date.now()}`,
        userId: notifyUserId,
        titre: `Rendez-vous ${statusLabels[newStatus] || newStatus}`,
        message: `Votre RDV avec ${appt.fournisseurNom} a été ${statusLabels[newStatus] || newStatus}.`,
        date: "À l'instant",
        lu: false
      });

      this.saveData();
      return appt;
    }
    return null;
  }

  modifyAppointment(id, newDate, newHeure) {
    const idx = this.data.rendezVous.findIndex(r => r.id === id);
    if (idx !== -1) {
      this.data.rendezVous[idx].date = newDate;
      this.data.rendezVous[idx].heure = newHeure;
      this.data.rendezVous[idx].statut = 'MODIFIE';
      this.saveData();
      return this.data.rendezVous[idx];
    }
    return null;
  }

  // --- Avis / Feedback (US10) ---
  getAllReviews() {
    return this.data.avis;
  }

  createReview(reviewData) {
    const newReview = {
      id: `av_${Date.now()}`,
      date: new Date().toISOString(),
      ...reviewData
    };
    this.data.avis.push(newReview);

    // Update provider average rating
    const providerReviews = this.data.avis.filter(a => a.fournisseurId === reviewData.fournisseurId);
    const sum = providerReviews.reduce((acc, curr) => acc + curr.note, 0);
    const avg = Math.round((sum / providerReviews.length) * 10) / 10;
    
    this.updateUser(reviewData.fournisseurId, {
      noteMoyenne: avg,
      nombreAvis: providerReviews.length
    });

    this.saveData();
    return newReview;
  }

  // --- Abonnements & Paiement ---
  getSubscriptionByProvider(providerId) {
    return this.data.abonnements.find(a => a.fournisseurId === providerId);
  }

  renewSubscription(providerId, formule, montant, moyenPaiement = "Flouci (Dinar Tunisien)") {
    const now = new Date();
    const endDate = new Date();
    if (formule === 'Trimestriel') {
      endDate.setDate(now.getDate() + 90);
    } else if (formule === 'Annuel') {
      endDate.setDate(now.getDate() + 365);
    } else {
      endDate.setDate(now.getDate() + 30);
    }

    let abo = this.data.abonnements.find(a => a.fournisseurId === providerId);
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
      this.data.abonnements.push(abo);
    }

    // Record payment
    const payment = {
      id: `pay_${Date.now()}`,
      abonnementId: abo.id,
      fournisseurId: providerId,
      montant,
      moyenPaiement,
      date: new Date().toISOString(),
      statut: 'REUSSI'
    };
    this.data.paiements.push(payment);

    this.saveData();
    return { subscription: abo, payment };
  }

  // --- Notifications ---
  getNotificationsByUser(userId) {
    return this.data.notifications.filter(n => n.userId === userId);
  }

  markNotificationAsRead(id) {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.lu = true;
      this.saveData();
    }
    return notif;
  }
}

export const store = new Store();
