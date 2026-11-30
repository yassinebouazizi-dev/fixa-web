// src/components/Navbar.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Bell, 
  Sun, 
  Moon, 
  Calendar, 
  Search, 
  ShieldCheck, 
  Briefcase, 
  User, 
  LogOut
} from 'lucide-react';

export default function Navbar({ currentView, setCurrentView, openAuthModal, openNotifModal }) {
  const { user, darkMode, toggleTheme, logout, unreadNotifsCount } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    logout();
    setCurrentView('home'); // Always redirect to the main page on disconnect!
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Name */}
        <div 
          onClick={() => setCurrentView('home')} 
          className="cursor-pointer flex items-center gap-2.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-black text-xl tracking-tight shadow-sm transition group-hover:scale-105">
            F
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">Fixa</span>
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">.tn</span>
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-wide hidden sm:block">
              Le bon pro au bon moment
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <button
            onClick={() => setCurrentView('home')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition ${
              currentView === 'home'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            <Search className="w-4 h-4" />
            Trouver un Pro
          </button>

          {/* Rendez-vous (accessible if logged in, or opens login) */}
          <button
            onClick={() => {
              if (user) {
                setCurrentView('appointments');
              } else {
                openAuthModal('login');
              }
            }}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition relative ${
              currentView === 'appointments'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Mes Rendez-vous
          </button>

          {/* Espace Prestataire (STRICT ACCESS: only if user is fournniseur) */}
          {user?.role === 'fournisseur' && (
            <button
              onClick={() => setCurrentView('provider')}
              className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition ${
                currentView === 'provider'
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Briefcase className="w-4 h-4 text-indigo-500" />
              Espace Prestataire
            </button>
          )}

          {/* Espace Admin (STRICT ACCESS: only if user is admin) */}
          {user?.role === 'admin' && (
            <button
              onClick={() => setCurrentView('admin')}
              className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition ${
                currentView === 'admin'
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Administration
            </button>
          )}
        </nav>

        {/* Right Actions: Dark Mode, Notifications, User Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle Button (Light / Dark) */}
          <button
            onClick={toggleTheme}
            aria-label="Changer de thème"
            title={darkMode ? "Passer en mode clair" : "Passer en mode sombre"}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>

          {/* Notifications Button */}
          {user && (
            <button
              onClick={openNotifModal}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
              )}
            </button>
          )}

          {/* Profile / Auth Button */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setCurrentView('profile')}
                className={`flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border transition ${
                  currentView === 'profile'
                    ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold text-xs flex items-center justify-center shadow-xs">
                  {getInitials(user.nom)}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                    {user.nom}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-none capitalize">
                    {user.role}
                  </div>
                </div>
              </button>

              <button
                onClick={handleLogout}
                title="Déconnexion"
                className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition hidden sm:block"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('login')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium text-sm hover:opacity-90 transition shadow-xs flex items-center gap-1.5"
            >
              <User className="w-4 h-4" />
              Connexion
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
