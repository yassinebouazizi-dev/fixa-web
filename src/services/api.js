// src/services/api.js
import { localBackend } from './localBackend.js';

const API_BASE = '/api';

export const api = {
  // Auth
  async login(loginInput, motDePasse) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: loginInput, motDePasse })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    // GitHub Pages / Offline fallback
    return localBackend.login(loginInput, motDePasse);
  },

  async register(data) {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.register(data);
  },

  async updateUser(id, updates) {
    try {
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.updateUser(id, updates);
  },

  // Services
  async getServices(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.categorie) params.append('categorie', filters.categorie);
      if (filters.zone) params.append('zone', filters.zone);
      if (filters.search) params.append('search', filters.search);
      if (filters.fournisseurId) params.append('fournisseurId', filters.fournisseurId);

      const res = await fetch(`${API_BASE}/services?${params.toString()}`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.getServices(filters);
  },

  async createService(data) {
    try {
      const res = await fetch(`${API_BASE}/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.createService(data);
  },

  async deleteService(id) {
    try {
      const res = await fetch(`${API_BASE}/services/${id}`, { method: 'DELETE' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.deleteService(id);
  },

  // Appointments (Rendez-vous)
  async getAppointments(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.clientId) params.append('clientId', filters.clientId);
      if (filters.fournisseurId) params.append('fournisseurId', filters.fournisseurId);

      const res = await fetch(`${API_BASE}/appointments?${params.toString()}`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.getAppointments(filters);
  },

  async createAppointment(data) {
    try {
      const res = await fetch(`${API_BASE}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.createAppointment(data);
  },

  async updateAppointmentStatus(id, statut, reason = "") {
    try {
      const res = await fetch(`${API_BASE}/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut, reason })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.updateAppointmentStatus(id, statut, reason);
  },

  async modifyAppointment(id, date, heure) {
    try {
      const res = await fetch(`${API_BASE}/appointments/${id}/modify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, heure })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.modifyAppointment(id, date, heure);
  },

  // Reviews (Avis)
  async getReviews(fournisseurId = null) {
    try {
      const url = fournisseurId ? `${API_BASE}/reviews?fournisseurId=${fournisseurId}` : `${API_BASE}/reviews`;
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.getReviews(fournisseurId);
  },

  async createReview(data) {
    try {
      const res = await fetch(`${API_BASE}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.createReview(data);
  },

  // Subscriptions & Payments
  async getSubscription(providerId) {
    try {
      const res = await fetch(`${API_BASE}/subscriptions/${providerId}`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.getSubscription(providerId);
  },

  async renewSubscription(providerId, formule, montant, moyenPaiement) {
    try {
      const res = await fetch(`${API_BASE}/subscriptions/renew`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId, formule, montant, moyenPaiement })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.renewSubscription(providerId, formule, montant, moyenPaiement);
  },

  // Admin
  async getAdminProviders() {
    try {
      const res = await fetch(`${API_BASE}/admin/providers`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.getAdminProviders();
  },

  async validateProvider(id) {
    try {
      const res = await fetch(`${API_BASE}/admin/providers/${id}/validate`, { method: 'PATCH' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.validateProvider(id);
  },

  async refuseProvider(id) {
    try {
      const res = await fetch(`${API_BASE}/admin/providers/${id}/refuse`, { method: 'PATCH' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.refuseProvider(id);
  },

  async getAdminStats() {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.getAdminStats();
  },

  // Notifications
  async getNotifications(userId) {
    try {
      const res = await fetch(`${API_BASE}/notifications/${userId}`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.getNotifications(userId);
  },

  async markNotificationRead(id) {
    try {
      const res = await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PATCH' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.markNotificationRead(id);
  },

  // ChatBot (US12)
  async queryChatbot(message) {
    try {
      const res = await fetch(`${API_BASE}/chatbot/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localBackend.queryChatbot(message);
  }
};
