// src/components/ProfileView.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Moon, 
  Sun, 
  Check, 
  Save, 
  LogOut
} from 'lucide-react';

export default function ProfileView({ onLogout }) {
  const { user, darkMode, toggleTheme, updateProfile, logout } = useAuth();

  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [email, setEmail] = useState('');
  const [adresse, setAdresse] = useState('');
  const [rappelRdv, setRappelRdv] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync profile fields with current logged-in user!
  useEffect(() => {
    if (user) {
      setNom(user.nom || '');
      setTelephone(user.telephone || '');
      setEmail(user.email || '');
      setAdresse(user.adresse || '');
      setRappelRdv(user.preferences?.rappelRdv ?? true);
    }
  }, [user]);

  // Initials of current logged in user
  const initials = nom
    ? nom.split(/\s+/).filter(Boolean).map(p => p[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile({
      nom,
      telephone,
      email,
      adresse,
      preferences: {
        ...user?.preferences,
        theme: darkMode ? 'sombre' : 'clair',
        rappelRdv
      }
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleDisconnect = () => {
    logout();
    onLogout?.(); // Redirect to home page!
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <p className="text-slate-500">Veuillez vous connecter pour accéder à votre profil.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Profile Header (Matching current user) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left transition-colors">
        <div className="w-20 h-20 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-black text-2xl flex items-center justify-center shadow-md ring-4 ring-slate-100 dark:ring-slate-800 shrink-0">
          {initials}
        </div>

        <div className="space-y-1 flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {nom || user.nom}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {user.role}
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
            <Phone className="w-3.5 h-3.5" />
            {telephone || user.telephone}
          </p>
          <p className="text-xs text-slate-400">
            {email || user.email}
          </p>
        </div>

        <button
          onClick={handleDisconnect}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          Déconnexion
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
          <Check className="w-5 h-5 text-emerald-500" />
          Modifications enregistrées avec succès !
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Mon Compte */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 transition-colors">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-slate-500" />
            Mon compte
          </h2>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Nom et prénom
              </label>
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Numéro de téléphone
                </label>
                <input
                  type="text"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Adresse email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Adresse principale (Ariana, Tunis, etc.)
              </label>
              <input
                type="text"
                value={adresse}
                onChange={(e) => setAdresse(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Préférences (Theme & Rappel de RDV) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 transition-colors">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Préférences de l'application
          </h2>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 space-y-3">
            {/* Thème clair / sombre */}
            <div className="pt-2 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Thème visuel (Clair / Sombre)
                </div>
                <div className="text-[11px] text-slate-500">
                  Mode actuellement actif : <strong className="text-slate-700 dark:text-slate-300">{darkMode ? 'Sombre' : 'Clair'}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-400 transition"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
                {darkMode ? 'Mode Sombre' : 'Mode Clair'}
              </button>
            </div>

            {/* Rappel de rdv */}
            <div className="pt-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Rappel de rendez-vous
                </div>
                <div className="text-[11px] text-slate-500">
                  Recevoir des notifications et alertes SMS pour chaque RDV
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={rappelRdv}
                  onChange={(e) => setRappelRdv(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900 dark:peer-checked:bg-white dark:after:bg-slate-900"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3.5 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition shadow-sm flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          Enregistrer mes préférences
        </button>
      </form>
    </div>
  );
}
