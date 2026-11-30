// src/components/AppointmentsView.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  CheckCircle, 
  XCircle, 
  Edit3, 
  Star, 
  AlertCircle, 
  Bell,
  MessageSquare
} from 'lucide-react';

export default function AppointmentsView({ openReviewModal }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // 'ALL', 'UPCOMING', 'COMPLETED'
  const [modifyingId, setModifyingId] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  const fetchAppointments = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = user.role === 'fournisseur'
        ? await api.getAppointments({ fournisseurId: user.id })
        : await api.getAppointments({ clientId: user.id });
      setAppointments(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  // UML Method: confirmer()
  const handleConfirm = async (id) => {
    await api.updateAppointmentStatus(id, 'CONFIRME');
    fetchAppointments();
  };

  // UML Method: annuler()
  const handleCancel = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) {
      await api.updateAppointmentStatus(id, 'ANNULE');
      fetchAppointments();
    }
  };

  // Mark as completed
  const handleComplete = async (id) => {
    await api.updateAppointmentStatus(id, 'TERMINE');
    fetchAppointments();
  };

  // UML Method: modifier()
  const handleSaveModify = async (id) => {
    if (!newDate || !newTime) return;
    await api.modifyAppointment(id, newDate, newTime);
    setModifyingId(null);
    fetchAppointments();
  };

  const filteredAppointments = appointments.filter(a => {
    if (filter === 'UPCOMING') return a.statut === 'CONFIRME' || a.statut === 'EN_ATTENTE' || a.statut === 'MODIFIE';
    if (filter === 'COMPLETED') return a.statut === 'TERMINE';
    return true;
  });

  const getStatusBadge = (statut) => {
    switch (statut) {
      case 'CONFIRME':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">Confirmé</span>;
      case 'EN_ATTENTE':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">En attente</span>;
      case 'MODIFIE':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400">Modifié</span>;
      case 'TERMINE':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">Terminé</span>;
      case 'ANNULE':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400">Annulé</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">{statut}</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fadeIn">
      {/* Top Banner (Exact match from whiteboard "Notif" mockup: "Notification aujourd'hui - 3 rdv cette semaine") */}
      <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-200/80 dark:border-amber-900/50 rounded-3xl p-5 flex items-start gap-4 shadow-xs">
        <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Bell className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Notification aujourd'hui
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
          </div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            3 rendez-vous cette semaine
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            N'oubliez pas vos interventions à domicile. Vous recevrez un rappel automatique par notification 2 heures avant chaque rendez-vous.
          </p>
        </div>
      </div>

      {/* Header and Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Mes Rendez-vous
          </h1>
          <p className="text-xs text-slate-500">
            {user?.role === 'fournisseur' ? 'Planning de vos interventions clients' : 'Suivi de vos réservations et demandes'}
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl transition ${filter === 'ALL' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'}`}
          >
            Tous ({appointments.length})
          </button>
          <button
            onClick={() => setFilter('UPCOMING')}
            className={`px-3 py-1.5 rounded-xl transition ${filter === 'UPCOMING' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'}`}
          >
            À venir
          </button>
          <button
            onClick={() => setFilter('COMPLETED')}
            className={`px-3 py-1.5 rounded-xl transition ${filter === 'COMPLETED' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'}`}
          >
            Historique
          </button>
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">
          Chargement de vos rendez-vous...
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 space-y-2">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Aucun rendez-vous trouvé</h3>
          <p className="text-xs text-slate-400">Vous n'avez pas de rendez-vous dans cette section.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map(appt => (
            <div
              key={appt.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 space-y-4 hover:shadow-xs transition"
            >
              {/* Card Header: Service & Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {appt.serviceTitre}
                  </h3>
                  <div className="text-xs text-slate-500">
                    {user?.role === 'fournisseur' ? (
                      <span>Client : <strong>{appt.clientNom}</strong> ({appt.clientTelephone})</span>
                    ) : (
                      <span>Prestataire : <strong>{appt.fournisseurNom}</strong> ({appt.fournisseurTelephone || '+216 22 789 123'})</span>
                    )}
                  </div>
                </div>
                <div>{getStatusBadge(appt.statut)}</div>
              </div>

              {/* Card Details: Date, Time, Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Date : <strong>{appt.date}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Heure : <strong>{appt.heure}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{appt.clientAdresse || 'Tunis'}</span>
                </div>
              </div>

              {appt.notes && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-400 italic">
                  « {appt.notes} »
                </div>
              )}

              {/* In-place Modification Form (modifier()) */}
              {modifyingId === appt.id && (
                <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 space-y-3">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Déplacer ce rendez-vous :
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    />
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setModifyingId(null)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => handleSaveModify(appt.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    >
                      Enregistrer la modification
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons (UML: confirmer(), annuler(), modifier(), Feedback/Avis) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  {/* Provider can confirm incoming appointments */}
                  {user?.role === 'fournisseur' && appt.statut === 'EN_ATTENTE' && (
                    <button
                      onClick={() => handleConfirm(appt.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition flex items-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Confirmer (Prendre en charge)
                    </button>
                  )}

                  {/* Mark as completed */}
                  {(user?.role === 'fournisseur' || user?.role === 'admin') && appt.statut === 'CONFIRME' && (
                    <button
                      onClick={() => handleComplete(appt.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold transition flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Marquer comme Terminé
                    </button>
                  )}

                  {/* Modify Date/Time (UML: modifier()) */}
                  {appt.statut !== 'TERMINE' && appt.statut !== 'ANNULE' && (
                    <button
                      onClick={() => {
                        setModifyingId(appt.id);
                        setNewDate(appt.date);
                        setNewTime(appt.heure);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                      Modifier l'horaire
                    </button>
                  )}

                  {/* Cancel (UML: annuler()) */}
                  {appt.statut !== 'TERMINE' && appt.statut !== 'ANNULE' && (
                    <button
                      onClick={() => handleCancel(appt.id)}
                      className="px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-950/30 transition flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Annuler
                    </button>
                  )}
                </div>

                {/* Client Review button once completed (US10: "En tant que client je veux ajouter un feedback") */}
                {user?.role === 'client' && appt.statut === 'TERMINE' && (
                  <button
                    onClick={() => openReviewModal(appt)}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Star className="w-3.5 h-3.5 fill-white" />
                    Laisser un avis (Feedback)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
