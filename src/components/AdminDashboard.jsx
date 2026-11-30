// src/components/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  ShieldCheck, 
  Users, 
  UserCheck, 
  Clock, 
  Calendar, 
  Check, 
  X, 
  Trash2, 
  Wrench,
  AlertCircle
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, provRes, srvRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminProviders(),
        api.getServices()
      ]);
      setStats(statsRes);
      setProviders(provRes);
      setServices(srvRes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // UML Method: Administrateur.validerInscri()
  const handleValidate = async (id, name) => {
    await api.validateProvider(id);
    setActionMessage(`L'inscription du prestataire ${name} a été validée avec succès !`);
    setTimeout(() => setActionMessage(''), 3000);
    fetchAdminData();
  };

  // UML Method: Administrateur.refuserInscri()
  const handleRefuse = async (id, name) => {
    if (window.confirm(`Refuser la demande d'adhésion de ${name} ?`)) {
      await api.refuseProvider(id);
      setActionMessage(`L'inscription de ${name} a été refusée.`);
      setTimeout(() => setActionMessage(''), 3000);
      fetchAdminData();
    }
  };

  const pendingProviders = providers.filter(p => p.statutInscription === 'EN_ATTENTE');
  const activeProviders = providers.filter(p => p.statutInscription === 'VALIDE');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Admin Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Back-Office Administrateur
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Tableau de Bord & Modération Fixa
          </h1>
          <p className="text-xs text-slate-500">
            Validation des professionnels, gestion des rôles et contrôle des services publiés.
          </p>
        </div>
      </div>

      {actionMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-500" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Metrics Cards (US2) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
            <Users className="w-4 h-4 text-slate-400" />
            Utilisateurs totaux
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {stats?.totalUsers || 0}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-500" />
            Inscriptions en attente
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {pendingProviders.length}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-emerald-500" />
            Fournisseurs validés
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {activeProviders.length}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-indigo-500" />
            Rendez-vous réservés
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {stats?.totalAppointments || 0}
          </div>
        </div>
      </div>

      {/* Section 1: Demandes d'inscription en attente (UML: validerInscri(), refuserInscri()) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Demandes d'inscription de Fournisseurs (À valider)
            </h2>
            <p className="text-xs text-slate-500">
              Vérifiez les qualifications et approuvez l'accès pour permettre aux prestataires de recevoir des RDV.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400">
            {pendingProviders.length} en attente
          </span>
        </div>

        {pendingProviders.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">
            Aucune demande d'inscription en attente. Toutes les demandes ont été traitées !
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingProviders.map(p => (
              <div key={p.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{p.nom}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                      {p.domaine}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Téléphone : <strong>{p.telephone}</strong></span>
                    <span>Zone : <strong>{p.zone}</strong></span>
                    <span>Email : {p.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* UML Method: Administrateur.refuserInscri() */}
                  <button
                    onClick={() => handleRefuse(p.id, p.nom)}
                    className="px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 transition flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    Refuser
                  </button>

                  {/* UML Method: Administrateur.validerInscri() */}
                  <button
                    onClick={() => handleValidate(p.id, p.nom)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Valider l'inscription
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Fournisseurs actifs */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-emerald-500" />
          Fournisseurs Validés et Actifs ({activeProviders.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold">
              <tr>
                <th className="p-3 rounded-l-lg">Nom</th>
                <th className="p-3">Domaine</th>
                <th className="p-3">Zone</th>
                <th className="p-3">Téléphone</th>
                <th className="p-3">Note</th>
                <th className="p-3 rounded-r-lg">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {activeProviders.map(p => (
                <tr key={p.id}>
                  <td className="p-3 font-bold">{p.nom}</td>
                  <td className="p-3">{p.domaine}</td>
                  <td className="p-3">{p.zone}</td>
                  <td className="p-3 font-mono">{p.telephone}</td>
                  <td className="p-3 font-semibold text-amber-500">★ {p.noteMoyenne || 5.0}</td>
                  <td className="p-3 text-emerald-600 font-bold">Validé</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
