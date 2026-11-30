// server/index.js
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { store } from './data/store.js';
import { detectCategoryAndZone } from './utils/nlp.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, '../dist');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static frontend files from dist
app.use(express.static(DIST_DIR));

// Request logger for easy debugging
app.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.url}`);
  next();
});

// ==================== AUTHENTIFICATION ====================
// US1 (Admin Auth), US8 (Client Auth), US5 (Fournisseur Auth)
app.post('/api/auth/login', (req, res) => {
  const { login, motDePasse } = req.body;
  if (!login || !motDePasse) {
    return res.status(400).json({ error: "Identifiant et mot de passe requis." });
  }

  const user = store.findUserByCredentials(login, motDePasse);
  if (!user) {
    return res.status(401).json({ error: "Numéro de téléphone (+216) / email ou mot de passe incorrect." });
  }

  // If provider, check status
  if (user.role === 'fournisseur' && user.statutInscription === 'REFUSE') {
    return res.status(403).json({ error: "Votre compte prestataire a été refusé par l'administration." });
  }

  res.json({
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
      preferences: user.preferences || { langue: 'fr', theme: 'clair', rappelRdv: true }
    }
  });
});

app.post('/api/auth/register', (req, res) => {
  const { nom, email, telephone, motDePasse, role, adresse, ville, domaine, zone } = req.body;

  if (!nom || !telephone || !motDePasse || !role) {
    return res.status(400).json({ error: "Tous les champs obligatoires doivent être renseignés." });
  }

  // Check if phone or email already exists
  const existing = store.data.users.find(u => 
    u.telephone.replace(/\s+/g, '') === telephone.replace(/\s+/g, '') || 
    (email && u.email.toLowerCase() === email.toLowerCase())
  );
  if (existing) {
    return res.status(409).json({ error: "Un compte avec ce numéro ou cet email existe déjà." });
  }

  const newUser = store.createUser({
    nom,
    email: email || `${telephone.replace(/[^0-9]/g, '')}@fixa.tn`,
    telephone,
    motDePasse,
    role, // 'client' | 'fournisseur'
    adresse: adresse || "",
    ville: ville || "Tunis",
    domaine: domaine || "",
    zone: zone || "Grand Tunis",
    statutInscription: role === 'fournisseur' ? 'EN_ATTENTE' : 'VALIDE',
    noteMoyenne: 0,
    nombreAvis: 0,
    preferences: {
      langue: 'fr',
      theme: 'clair',
      rappelRdv: true
    }
  });

  res.status(201).json({
    message: role === 'fournisseur' 
      ? "Demande d'inscription enregistrée. En attente de validation par l'administrateur." 
      : "Inscription réussie.",
    user: newUser
  });
});

// Update Profile & Preferences (Theme, Language, Reminder)
app.put('/api/users/:id', (req, res) => {
  const updated = store.updateUser(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: "Utilisateur non trouvé" });
  res.json(updated);
});

// ==================== SERVICES ====================
// US4 (Visiteur), US9 (Client), US6 (Fournisseur)
app.get('/api/services', (req, res) => {
  const { categorie, zone, search, fournisseurId } = req.query;
  let services = store.getAllServices();

  if (fournisseurId) {
    services = services.filter(s => s.fournisseurId === fournisseurId);
  }

  if (categorie && categorie !== 'Toutes') {
    services = services.filter(s => s.categorie.toLowerCase() === categorie.toLowerCase());
  }

  if (zone && zone !== 'Toutes') {
    services = services.filter(s => s.zone.toLowerCase().includes(zone.toLowerCase()));
  }

  if (search) {
    const q = search.toLowerCase();
    services = services.filter(s => 
      s.titre.toLowerCase().includes(q) || 
      s.description.toLowerCase().includes(q) ||
      s.fournisseurNom.toLowerCase().includes(q) ||
      s.categorie.toLowerCase().includes(q)
    );
  }

  // Enrich with provider info (rating, review count, phone)
  const enriched = services.map(s => {
    const provider = store.findUserById(s.fournisseurId);
    return {
      ...s,
      fournisseurStatut: provider?.statutInscription || 'VALIDE',
      noteMoyenne: provider?.noteMoyenne || 5.0,
      nombreAvis: provider?.nombreAvis || 0,
      fournisseurTelephone: provider?.telephone || ""
    };
  }).filter(s => s.fournisseurStatut === 'VALIDE');

  res.json(enriched);
});

app.post('/api/services', (req, res) => {
  const { fournisseurId, titre, description, tarif, categorie, zone } = req.body;
  if (!fournisseurId || !titre || !description) {
    return res.status(400).json({ error: "Champs requis manquants." });
  }

  const provider = store.findUserById(fournisseurId);
  if (!provider) return res.status(404).json({ error: "Fournisseur non trouvé" });

  const service = store.createService({
    fournisseurId,
    fournisseurNom: provider.nom,
    titre,
    description,
    tarif: parseFloat(tarif) || 35,
    categorie: categorie || provider.domaine || "Général",
    zone: zone || provider.zone || "Grand Tunis"
  });

  res.status(201).json(service);
});

app.put('/api/services/:id', (req, res) => {
  const updated = store.updateService(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: "Service non trouvé" });
  res.json(updated);
});

app.delete('/api/services/:id', (req, res) => {
  const removed = store.deleteService(req.params.id);
  if (!removed) return res.status(404).json({ error: "Service non trouvé" });
  res.json({ message: "Service supprimé", service: removed });
});

// ==================== RENDEZ-VOUS (APPOINTMENTS) ====================
// US7 (Fournisseur), US11 (Client Suivi), prendreRendezVous(), annuler(), confirmer(), modifier()
app.get('/api/appointments', (req, res) => {
  const { clientId, fournisseurId } = req.query;
  if (clientId) {
    return res.json(store.getAppointmentsByClient(clientId));
  }
  if (fournisseurId) {
    return res.json(store.getAppointmentsByProvider(fournisseurId));
  }
  res.json(store.getAllAppointments());
});

app.post('/api/appointments', (req, res) => {
  const { clientId, fournisseurId, serviceId, date, heure, notes } = req.body;

  if (!clientId || !fournisseurId || !serviceId || !date || !heure) {
    return res.status(400).json({ error: "Tous les champs de réservation sont requis." });
  }

  const client = store.findUserById(clientId);
  const provider = store.findUserById(fournisseurId);
  const service = store.getAllServices().find(s => s.id === serviceId);

  if (!client || !provider || !service) {
    return res.status(404).json({ error: "Client, prestataire ou service inexistant." });
  }

  const appt = store.createAppointment({
    clientId,
    clientNom: client.nom,
    clientTelephone: client.telephone,
    clientAdresse: client.adresse || "Tunis",
    fournisseurId,
    fournisseurNom: provider.nom,
    fournisseurTelephone: provider.telephone,
    serviceId,
    serviceTitre: service.titre,
    tarif: service.tarif,
    date,
    heure,
    notes: notes || ""
  });

  res.status(201).json({ message: "Rendez-vous créé avec succès", appointment: appt });
});

app.patch('/api/appointments/:id/status', (req, res) => {
  const { statut, reason } = req.body;
  if (!statut) return res.status(400).json({ error: "Statut requis." });

  const updated = store.updateAppointmentStatus(req.params.id, statut, reason);
  if (!updated) return res.status(404).json({ error: "Rendez-vous non trouvé" });
  res.json(updated);
});

app.patch('/api/appointments/:id/modify', (req, res) => {
  const { date, heure } = req.body;
  if (!date || !heure) return res.status(400).json({ error: "Nouvelle date et heure requises." });

  const updated = store.modifyAppointment(req.params.id, date, heure);
  if (!updated) return res.status(404).json({ error: "Rendez-vous non trouvé" });
  res.json(updated);
});

// ==================== AVIS / FEEDBACK ====================
// US10 (Client ajouter feedback)
app.get('/api/reviews', (req, res) => {
  const { fournisseurId } = req.query;
  const reviews = store.getAllReviews();
  if (fournisseurId) {
    return res.json(reviews.filter(r => r.fournisseurId === fournisseurId));
  }
  res.json(reviews);
});

app.post('/api/reviews', (req, res) => {
  const { clientId, fournisseurId, rendezVousId, note, commentaire } = req.body;

  if (!clientId || !fournisseurId || !note) {
    return res.status(400).json({ error: "Client, prestataire et note (1-5) requis." });
  }

  const client = store.findUserById(clientId);
  const review = store.createReview({
    clientId,
    clientNom: client ? client.nom : "Client Fixa",
    fournisseurId,
    rendezVousId: rendezVousId || null,
    note: parseInt(note, 10),
    commentaire: commentaire || ""
  });

  res.status(201).json(review);
});

// ==================== ABONNEMENTS & PAIEMENTS ====================
// Fournisseur Abonnement & Paiement (UML)
app.get('/api/subscriptions/:providerId', (req, res) => {
  const sub = store.getSubscriptionByProvider(req.params.providerId);
  const payments = store.data.paiements.filter(p => p.fournisseurId === req.params.providerId);
  res.json({
    subscription: sub || null,
    payments
  });
});

app.post('/api/subscriptions/renew', (req, res) => {
  const { providerId, formule, montant, moyenPaiement } = req.body;
  if (!providerId) return res.status(400).json({ error: "ID prestataire requis." });

  const result = store.renewSubscription(
    providerId, 
    formule || 'Mensuel Pro', 
    montant || 49.0, 
    moyenPaiement || 'Flouci (Dinar Tunisien)'
  );

  res.json({
    message: "Abonnement renouvelé et paiement validé avec succès !",
    ...result
  });
});

// ==================== ADMINISTRATION ====================
// US2 & US3 (Admin Gérer comptes, rôles, services), validerInscri(), refuserInscri()
app.get('/api/admin/providers', (req, res) => {
  const providers = store.getAllProviders();
  res.json(providers);
});

app.patch('/api/admin/providers/:id/validate', (req, res) => {
  const updated = store.validateProvider(req.params.id);
  if (!updated) return res.status(404).json({ error: "Prestataire non trouvé" });
  res.json({ message: "Inscription validée avec succès !", provider: updated });
});

app.patch('/api/admin/providers/:id/refuse', (req, res) => {
  const updated = store.refuseProvider(req.params.id);
  if (!updated) return res.status(404).json({ error: "Prestataire non trouvé" });
  res.json({ message: "Inscription refusée.", provider: updated });
});

app.get('/api/admin/stats', (req, res) => {
  const totalUsers = store.data.users.length;
  const totalClients = store.data.users.filter(u => u.role === 'client').length;
  const totalProviders = store.data.users.filter(u => u.role === 'fournisseur').length;
  const pendingProviders = store.data.users.filter(u => u.role === 'fournisseur' && u.statutInscription === 'EN_ATTENTE').length;
  const totalServices = store.data.services.length;
  const totalAppointments = store.data.rendezVous.length;
  const activeSubs = store.data.abonnements.filter(a => a.statut === 'ACTIF').length;

  res.json({
    totalUsers,
    totalClients,
    totalProviders,
    pendingProviders,
    totalServices,
    totalAppointments,
    activeSubs
  });
});

// ==================== NOTIFICATIONS ====================
app.get('/api/notifications/:userId', (req, res) => {
  res.json(store.getNotificationsByUser(req.params.userId));
});

app.patch('/api/notifications/:id/read', (req, res) => {
  const updated = store.markNotificationAsRead(req.params.id);
  res.json(updated || { success: true });
});

// ==================== CHATBOT ORIENTATION INTELLIGENTE ====================
// US12 : "En tant que client, je veux être orienté par Chatbot vers les services appropriés"
app.post('/api/chatbot/query', (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Message requis." });

  const query = message.toLowerCase();
  const { detectedCategory, detectedZone } = detectCategoryAndZone(message);

  // Find matching services and providers
  let matchedServices = store.getAllServices();
  if (detectedCategory) {
    matchedServices = matchedServices.filter(s => s.categorie.toLowerCase() === detectedCategory.toLowerCase());
  }
  if (detectedZone) {
    matchedServices = matchedServices.filter(s => s.zone.toLowerCase().includes(detectedZone.toLowerCase()));
  }

  // If no zone match but category matched, keep category match
  if (matchedServices.length === 0 && detectedCategory) {
    matchedServices = store.getAllServices().filter(s => s.categorie.toLowerCase() === detectedCategory.toLowerCase());
  }

  // Formulate friendly, human-sounding response
  let replyText = "";
  if (detectedCategory) {
    replyText = `J'ai bien compris votre demande pour un besoin en **${detectedCategory}**`;
    if (detectedZone) {
      replyText += ` dans la région de **${detectedZone}**`;
    }
    replyText += `. Voici les professionnels qualifiés et disponibles sur Fixa pour intervenir :`;
  } else if (query.includes('bonjour') || query.includes('salut') || query.includes('aslema') || query.includes('salam')) {
    replyText = "Bonjour et bienvenue sur **Fixa** ! Je suis votre conseiller virtuel. Décrivez-moi votre besoin (par exemple : *« J'ai une panne d'électricité à Tunis »* ou *« J'ai une fuite d'eau à l'Ariana »*), et je vous orienterai immédiatement vers le bon professionnel.";
  } else if (query.includes('prix') || query.includes('tarif') || query.includes('combien')) {
    replyText = "Sur Fixa, chaque artisan affiche son tarif en toute transparence (en Dinars Tunisiens). Vous pouvez consulter le détail et réserver sans frais cachés.";
  } else {
    replyText = "Je peux vous aider à trouver rapidement un artisan de confiance. De quel type d'intervention avez-vous besoin ? (Électricité, Plomberie, Climatisation, Peinture, Serrurerie...).";
  }

  res.json({
    reply: replyText,
    category: detectedCategory,
    zone: detectedZone,
    recommendations: matchedServices.slice(0, 3)
  });
});

// SPA fallback: any non-API GET request serves index.html
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.url.startsWith('/api')) {
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  }
  next();
});

app.listen(PORT, () => {
  console.log(`[Fixa Backend] Server running at http://localhost:${PORT}`);
});
