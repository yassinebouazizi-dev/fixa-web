// src/components/NotificationsModal.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { X, Bell, Calendar, CheckCircle2, Clock } from 'lucide-react';

export default function NotificationsModal({ isOpen, onClose }) {
  const { notifications } = useAuth();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-sm h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl p-6 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-600 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Notifications
                </h3>
                <span className="text-[10px] text-slate-400">
                  {notifications.length} notifications enregistrées
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Whiteboard banner reminder */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Notification aujourd'hui
            </div>
            <p className="text-xs text-slate-500">
              « 3 rdv cette semaine » — Pensez à vérifier vos créneaux d'interventions.
            </p>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[65vh] pr-1">
            {notifications.map(n => (
              <div
                key={n.id}
                className={`p-3 rounded-2xl border text-xs space-y-1 transition ${
                  !n.lu
                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    {!n.lu && <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>}
                    {n.titre}
                  </div>
                  <span className="text-[10px] text-slate-400">{n.date}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {n.message}
                </p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          Fermer
        </button>
      </div>
    </div>
  );
}
