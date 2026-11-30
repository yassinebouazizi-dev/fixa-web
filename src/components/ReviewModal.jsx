// src/components/ReviewModal.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { X, Star, CheckCircle, AlertCircle } from 'lucide-react';

export default function ReviewModal({ appointment, isOpen, onClose, onSuccess }) {
  const { user } = useAuth();
  const [note, setNote] = useState(5);
  const [hoveredNote, setHoveredNote] = useState(0);
  const [commentaire, setCommentaire] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !appointment) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.createReview({
        clientId: user?.id,
        fournisseurId: appointment.fournisseurId,
        rendezVousId: appointment.id,
        note,
        commentaire
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || "Erreur lors de l'enregistrement de l'avis");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
            Retour d'expérience (Feedback)
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Laisser un avis sur la prestation
          </h2>
          <p className="text-xs text-slate-500">
            Intervention : <strong>{appointment.serviceTitre}</strong> par <strong>{appointment.fournisseurNom}</strong>
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Star Rating Picker (1 to 5) */}
          <div className="text-center space-y-2 py-2 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Note globale
            </div>
            <div className="flex items-center justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onMouseEnter={() => setHoveredNote(star)}
                  onMouseLeave={() => setHoveredNote(0)}
                  onClick={() => setNote(star)}
                  className="p-1 transition transform hover:scale-110"
                >
                  <Star
                    className={`w-7 h-7 ${
                      (hoveredNote || note) >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="text-xs font-bold text-amber-500">
              {note} sur 5 étoiles
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Votre commentaire
            </label>
            <textarea
              rows={3}
              required
              placeholder="Ponctualité, qualité du travail, propreté, respect des tarifs..."
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-xs hover:opacity-90 transition shadow-xs flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4" />
            {loading ? 'Publication...' : 'Publier mon avis'}
          </button>
        </form>
      </div>
    </div>
  );
}
