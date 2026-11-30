// src/components/AuthModal.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Eye, EyeOff, User, Briefcase, Phone, Mail, Lock, AlertCircle, CheckCircle } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', onLoginSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [registerRole, setRegisterRole] = useState('client');

  // Form states
  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+216 ');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('Ariana');
  const [regDomain, setRegDomain] = useState('Plomberie & Sanitaire');
  const [regZone, setRegZone] = useState('Grand Tunis');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginInput, password);
      onLoginSuccess?.(); // Redirect to home page!
      onClose();
    } catch (err) {
      setError(err.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      await register({
        nom: regName,
        email: regEmail,
        telephone: regPhone,
        motDePasse: regPassword,
        role: registerRole,
        adresse: regAddress,
        ville: regCity,
        domaine: regDomain,
        zone: regZone
      });

      if (registerRole === 'fournisseur') {
        setSuccessMsg("Demande envoyée ! Votre compte est en attente de validation par l'administration.");
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        onLoginSuccess?.(); // Redirect to home page!
        onClose();
      }
    } catch (err) {
      setError(err.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tabs: Connexion vs Inscription */}
        <div className="px-6 pt-6 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            onClick={() => { setMode('login'); setError(''); }}
            className={`pb-2.5 text-sm font-bold border-b-2 transition ${
              mode === 'login'
                ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            Connexion (Auth)
          </button>
          <button
            onClick={() => { setMode('register'); setError(''); }}
            className={`pb-2.5 text-sm font-bold border-b-2 transition ${
              mode === 'register'
                ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            Créer un compte (Inscript)
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ================= MODE AUTH / CONNEXION ================= */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Bon Retour !
                </h3>
                <p className="text-xs text-slate-500">
                  Connectez-vous avec votre numéro de téléphone (+216) ou email
                </p>
              </div>

              {/* Tel / Mail Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Téléphone / Email
                </label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 absolute left-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="+216 000000 ou email"
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>
              </div>

              {/* Mot de passe Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mot de passe
                  </label>
                  <button
                    type="button"
                    onClick={() => alert("Un code OTP de réinitialisation a été envoyé par SMS au +216...")}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 absolute left-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition shadow-xs disabled:opacity-50"
              >
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>
            </form>
          )}

          {/* ================= MODE INSCRIPT / INSCRIPTION ================= */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Créez votre compte
                </h3>
                <p className="text-xs text-slate-500">
                  Sélectionnez votre profil :
                </p>
              </div>

              {/* Profile Selector (Client vs Fournisseur) */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setRegisterRole('client')}
                  className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    registerRole === 'client'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Profil : Client
                </button>
                <button
                  type="button"
                  onClick={() => setRegisterRole('fournisseur')}
                  className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    registerRole === 'fournisseur'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  Profil : Fournisseur
                </button>
              </div>

              {/* Common Fields */}
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {registerRole === 'client' ? 'Nom complet' : 'Nom de l\'artisan ou entreprise'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Mohamed Ben Ali"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Téléphone (+216)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="+216 22 000 000"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="contact@exemple.tn"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Client specific */}
                {registerRole === 'client' && (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Adresse (Quartier / Ville)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Cité Ennasr 2, Ariana"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                )}

                {/* Fournisseur specific */}
                {registerRole === 'fournisseur' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        Domaine d'activité
                      </label>
                      <select
                        value={regDomain}
                        onChange={(e) => setRegDomain(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                      >
                        <option value="Plomberie & Sanitaire">Plomberie & Sanitaire</option>
                        <option value="Électricité Générale">Électricité Générale</option>
                        <option value="Climatisation & Froid">Climatisation & Froid</option>
                        <option value="Peinture & Finition">Peinture & Finition</option>
                        <option value="Serrurerie Express">Serrurerie Express</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        Zone d'intervention
                      </label>
                      <select
                        value={regZone}
                        onChange={(e) => setRegZone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                      >
                        <option value="Grand Tunis">Grand Tunis</option>
                        <option value="Ariana">Ariana</option>
                        <option value="Tunis Centre & Banlieues">Tunis Centre & Banlieues</option>
                        <option value="Sousse & Sahel">Sousse & Sahel</option>
                        <option value="Sfax">Sfax</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Minimum 6 caractères"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition shadow-xs disabled:opacity-50"
              >
                {loading ? 'Création...' : (registerRole === 'fournisseur' ? "Soumettre ma demande d'adhésion" : 'Créer mon compte')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
