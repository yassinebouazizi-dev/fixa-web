// src/services/api.js

const API_BASE = '/api';

export const api = {
  // Auth
  async login(login, motDePasse) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, motDePasse })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Échec de connexion');
    }
    return res.json();
  },

  async register(data) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Échec de l'inscription");
    }
    return res.json();
  },

  async updateUser(id, updates) {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return res.json();
  },

  // Services
  async getServices(filters = {}) {
    const params = new URLSearchParams();
    if (filters.categorie) params.append('categorie', filters.categorie);
    if (filters.zone) params.append('zone', filters.zone);
    if (filters.search) params.append('search', filters.search);
    if (filters.fournisseurId) params.append('fournisseurId', filters.fournisseurId);

    const res = await fetch(`${API_BASE}/services?${params.toString()}`);
    return res.json();
  },

  async createService(data) {
    const res = await fetch(`${API_BASE}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteService(id) {
    const res = await fetch(`${API_BASE}/services/${id}`, {
      method: 'DELETE'
    });
    return res.json();
  },

  // Appointments (Rendez-vous)
  async getAppointments(filters = {}) {
    const params = new URLSearchParams();
    if (filters.clientId) params.append('clientId', filters.clientId);
    if (filters.fournisseurId) params.append('fournisseurId', filters.fournisseurId);

    const res = await fetch(`${API_BASE}/appointments?${params.toString()}`);
    return res.json();
  },

  async createAppointment(data) {
    const res = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erreur lors de la réservation');
    }
    return res.json();
  },

  async updateAppointmentStatus(id, statut, reason = "") {
    const res = await fetch(`${API_BASE}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut, reason })
    });
    return res.json();
  },

  async modifyAppointment(id, date, heure) {
    const res = await fetch(`${API_BASE}/appointments/${id}/modify`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, heure })
    });
    return res.json();
  },

  // Reviews (Avis)
  async getReviews(fournisseurId = null) {
    const url = fournisseurId ? `${API_BASE}/reviews?fournisseurId=${fournisseurId}` : `${API_BASE}/reviews`;
    const res = await fetch(url);
    return res.json();
  },

  async createReview(data) {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Subscriptions & Payments
  async getSubscription(providerId) {
    const res = await fetch(`${API_BASE}/subscriptions/${providerId}`);
    return res.json();
  },

  async renewSubscription(providerId, formule, montant, moyenPaiement) {
    const res = await fetch(`${API_BASE}/subscriptions/renew`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId, formule, montant, moyenPaiement })
    });
    return res.json();
  },

  // Admin
  async getAdminProviders() {
    const res = await fetch(`${API_BASE}/admin/providers`);
    return res.json();
  },

  async validateProvider(id) {
    const res = await fetch(`${API_BASE}/admin/providers/${id}/validate`, {
      method: 'PATCH'
    });
    return res.json();
  },

  async refuseProvider(id) {
    const res = await fetch(`${API_BASE}/admin/providers/${id}/refuse`, {
      method: 'PATCH'
    });
    return res.json();
  },

  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`);
    return res.json();
  },

  // Notifications
  async getNotifications(userId) {
    const res = await fetch(`${API_BASE}/notifications/${userId}`);
    return res.json();
  },

  async markNotificationRead(id) {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PATCH'
    });
    return res.json();
  },

  // ChatBot (US12)
  async queryChatbot(message) {
    const res = await fetch(`${API_BASE}/chatbot/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    return res.json();
  }
};
