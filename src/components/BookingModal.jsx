// src/components/BookingModal.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { X, Calendar, Clock, MapPin, CheckCircle, AlertCircle } from 'lucide-react';

export default function BookingModal({ service, isOpen, onClose, onSuccess }) {
  const { user } = useAuth();

  // Get tomorrow's date formatted as YYYY-MM-DD
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [date, setDate] = useState(tomorrowStr);
  const [heure, setHeure] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !service) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("Veuillez vous connecter pour réserver ce rendez-vous.");
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.createAppointment({
        clientId: user.id,
        fournisseurId: service.fournisseurId,
        serviceId: service.id,
        date,
        heure,
        notes
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || "Erreur lors de la réservation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-4">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Réservation de prestation
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Prendre Rendez-vous
          </h2>
        </div>

        {/* Selected Service Card */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {service.titre}
            </h3>
            <span className="text-sm font-black text-slate-900 dark:text-white shrink-0">
              {service.tarif} DT
            </span>
          </div>
          <div className="text-xs text-slate-500">
            Prestataire : <strong>{service.fournisseurNom}</strong>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>{service.zone}</span>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date d'intervention
              </label>
              <input
                type="date"
                required
                min={tomorrowStr}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Créneau horaire
              </label>
              <select
                value={heure}
                onChange={(e) => setHeure(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="09:00">09:00 - Matin</option>
                <option value="10:30">10:30 - Matin</option>
                <option value="12:00">12:00 - Midi</option>
                <option value="14:00">14:00 - Après-midi</option>
                <option value="16:00">16:00 - Fin d'après-midi</option>
                <option value="18:00">18:00 - Soir</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Précisions sur votre besoin (facultatif)
            </label>
            <textarea
              rows={2}
              placeholder="Ex: Porte d'entrée au 2ème étage, fuite sous évier..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-xs hover:opacity-90 transition shadow-xs flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            {loading ? 'Confirmation...' : 'Confirmer ma demande de rendez-vous'}
          </button>
        </form>
      </div>
    </div>
  );
}
