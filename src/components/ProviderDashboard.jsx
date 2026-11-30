// src/components/ProviderDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Briefcase, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Clock, 
  CreditCard, 
  RefreshCw, 
  Calendar,
  AlertTriangle,
  Receipt
} from 'lucide-react';

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Service Form Modal state (UML: gererService())
  const [showAddService, setShowAddService] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTarif, setNewTarif] = useState('45');
  const [newCategory, setNewCategory] = useState(user?.domaine?.split('&')[0]?.trim() || 'Plomberie');

  // Renew Subscription Modal state (UML: Abonnement.renouveler())
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState('Mensuel Pro (49 DT)');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('Flouci (Dinar Tunisien)');
  const [renewing, setRenewing] = useState(false);

  const fetchProviderData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [srvList, subRes] = await Promise.all([
        api.getServices({ fournisseurId: user.id }),
        api.getSubscription(user.id)
      ]);
      setServices(Array.isArray(srvList) ? srvList : []);
      setSubscriptionData(subRes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviderData();
  }, [user]);

  // UML: gererService() -> Ajouter un service
  const handleCreateService = async (e) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;
    await api.createService({
      fournisseurId: user.id,
      titre: newTitle,
      description: newDesc,
      tarif: parseFloat(newTarif) || 45,
      categorie: newCategory,
      zone: user.zone || 'Grand Tunis'
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddService(false);
    fetchProviderData();
  };

  // UML: gererService() -> Supprimer un service
  const handleDeleteService = async (id) => {
    if (window.confirm("Supprimer ce service ?")) {
      await api.deleteService(id);
      fetchProviderData();
    }
  };

  // UML: Abonnement.renouveler() & Paiement
  const handleRenewSubscription = async (e) => {
    e.preventDefault();
    setRenewing(true);
    const amount = selectedFormula.includes('129') ? 129.0 : 49.0;
    try {
      await api.renewSubscription(
        user.id,
        selectedFormula.split('(')[0].trim(),
        amount,
        selectedPaymentMethod
      );
      setShowRenewModal(false);
      fetchProviderData();
    } catch (e) {
      console.error(e);
    } finally {
      setRenewing(false);
    }
  };

  const isApproved = user?.statutInscription === 'VALIDE';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Provider Header with Status */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Espace Fournisseur : {user?.nom}
            </h1>
            {isApproved ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                Validé par l'Admin
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Demande en attente de validation
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Domaine : <strong>{user?.domaine || 'Non renseigné'}</strong> | Zone : <strong>{user?.zone || 'Grand Tunis'}</strong>
          </p>
        </div>

        <button
          onClick={() => setShowAddService(true)}
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-xs hover:opacity-90 transition flex items-center gap-2 shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          Ajouter un Service
        </button>
      </div>

      {/* Subscription Card (UML: Abonnement & Paiement) */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white">
                Abonnement Fixa Pro
              </span>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              {subscriptionData?.subscription?.formule || 'Formule Mensuelle Pro'}
            </h2>
            <div className="text-xs text-slate-300 space-y-1">
              <div>
                Période de validité : Du <strong>{subscriptionData?.subscription?.dateDebut || '2026-11-01'}</strong> au <strong>{subscriptionData?.subscription?.dateFin || '2026-12-01'}</strong>
              </div>
              <div className="text-emerald-300 font-semibold">
                Statut : {subscriptionData?.subscription?.statut || 'ACTIF'}
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowRenewModal(true)}
            className="px-5 py-3 rounded-2xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition shadow-sm flex items-center justify-center gap-2 shrink-0"
          >
            <RefreshCw className="w-4 h-4 text-emerald-600" />
            Renouveler mon abonnement
          </button>
        </div>
      </div>

      {/* Services List (UML: Fournisseur.gererService()) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Mes Services Publiés ({services.length})
          </h2>
          <span className="text-xs text-slate-500">
            Visibles par les clients recherchant dans votre zone
          </span>
        </div>

        {services.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-2">
            <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Aucun service créé</h3>
            <p className="text-xs text-slate-500">Cliquez sur « Ajouter un Service » pour exposer vos prestations.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map(srv => (
              <div
                key={srv.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4 shadow-2xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {srv.categorie}
                    </span>
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {srv.tarif} DT
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {srv.titre}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {srv.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">{srv.zone}</span>
                  <button
                    onClick={() => handleDeleteService(srv.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
                    title="Supprimer ce service"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment History Table (UML: Paiement) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <Receipt className="w-4 h-4 text-slate-400" />
          Historique des Paiements d'Abonnement
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500">
              <tr>
                <th className="p-2.5 rounded-l-lg">ID Paiement</th>
                <th className="p-2.5">Date</th>
                <th className="p-2.5">Moyen de paiement</th>
                <th className="p-2.5">Montant</th>
                <th className="p-2.5 rounded-r-lg">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {(subscriptionData?.payments || []).map(p => (
                <tr key={p.id}>
                  <td className="p-2.5 font-mono">{p.id}</td>
                  <td className="p-2.5">{new Date(p.date).toLocaleDateString('fr-TN')}</td>
                  <td className="p-2.5">{p.moyenPaiement}</td>
                  <td className="p-2.5 font-bold">{p.montant} DT</td>
                  <td className="p-2.5 text-emerald-600 font-semibold">{p.statut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Service Form */}
      {showAddService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Publier un nouveau service
            </h3>
            <form onSubmit={handleCreateService} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Titre du service
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Réparation chauffe-eau à gaz"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Description de la prestation
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Détaillez le travail effectué..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tarif indicatif (DT)
                  </label>
                  <input
                    type="number"
                    required
                    value={newTarif}
                    onChange={(e) => setNewTarif(e.target.value)}
                    className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Catégorie
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="Plomberie">Plomberie</option>
                    <option value="Électricité">Électricité</option>
                    <option value="Climatisation">Climatisation</option>
                    <option value="Peinture">Peinture</option>
                    <option value="Serrurerie">Serrurerie</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddService(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-xs"
                >
                  Créer et publier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Renew Subscription (UML: renouveler() + Paiement) */}
      {showRenewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Renouveler mon Abonnement Fixa Pro
            </h3>
            <form onSubmit={handleRenewSubscription} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Choisir la formule :
                </label>
                <div className="space-y-2">
                  <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="formula"
                        checked={selectedFormula.includes('49')}
                        onChange={() => setSelectedFormula('Mensuel Pro (49 DT)')}
                      />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Formule Mensuelle Pro</span>
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">49 DT / mois</span>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="formula"
                        checked={selectedFormula.includes('129')}
                        onChange={() => setSelectedFormula('Trimestriel Pro (129 DT)')}
                      />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Formule Trimestrielle Pro</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">129 DT (-15%)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Mode de règlement tunisien :
                </label>
                <select
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                >
                  <option value="Flouci (Dinar Tunisien)">Flouci (Application mobile)</option>
                  <option value="Konnect (+216)">Konnect (Carte Bancaire / e-Dinar)</option>
                  <option value="ClickToPay (GPG Tunisie)">ClickToPay (Monétique Tunisie)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRenewModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  disabled={renewing}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-xs shadow-xs"
                >
                  {renewing ? 'Paiement en cours...' : 'Valider le paiement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
