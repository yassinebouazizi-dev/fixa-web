// src/components/HomeView.jsx
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Search, 
  MapPin, 
  Star, 
  CheckCircle, 
  Calendar, 
  Phone, 
  Wrench, 
  Zap, 
  Wind, 
  Paintbrush, 
  KeyRound, 
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles
} from 'lucide-react';

const CATEGORIES = [
  { id: 'Toutes', label: 'Toutes catégories', icon: Wrench },
  { id: 'Plomberie', label: 'Plomberie & Sanitaire', icon: Wrench },
  { id: 'Électricité', label: 'Électricité du Bâtiment', icon: Zap },
  { id: 'Climatisation', label: 'Climatisation & Froid', icon: Wind },
  { id: 'Peinture', label: 'Peinture & Décoration', icon: Paintbrush },
  { id: 'Serrurerie', label: 'Serrurerie Express', icon: KeyRound },
];

const ZONES = [
  'Toutes les zones',
  'Grand Tunis',
  'Ariana',
  'Tunis',
  'Ben Arous',
  'La Marsa & Carthage',
  'Sousse & Sahel',
  'Sfax',
  'Bizerte',
  'Nabeul'
];

export default function HomeView({ openBookingModal, openChatbotWithQuery }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Toutes');
  const [selectedZone, setSelectedZone] = useState('Toutes les zones');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchServices = async () => {
    setLoading(true);
    try {
      const data = await api.getServices({
        categorie: selectedCategory === 'Toutes' ? '' : selectedCategory,
        zone: selectedZone === 'Toutes les zones' ? '' : selectedZone,
        search: searchQuery
      });
      setServices(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Error fetching services', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [selectedCategory, selectedZone]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchServices();
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section (Matching "Splash" mockup: "Fixa - Le bon pro au bon moment") */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-14 sm:pb-16 bg-gradient-to-b from-slate-100 to-white dark:from-slate-900 dark:to-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
          {/* Subtle Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/80 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Plateforme n°1 des prestations de services en Tunisie
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight">
              Fixa
            </h1>
            <p className="text-lg sm:text-2xl font-medium text-slate-600 dark:text-slate-300">
              « Le bon pro au bon moment »
            </p>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              Trouvez des artisans et prestataires qualifiés près de chez vous en quelques clics. Réservation immédiate, tarifs transparents en Dinars Tunisiens.
            </p>
          </div>

          {/* Search Bar Form */}
          <form 
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto bg-white dark:bg-slate-900 p-2.5 rounded-2xl shadow-lg border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row gap-2 items-center text-left"
          >
            {/* Service Input */}
            <div className="flex-1 w-full flex items-center gap-2 px-3 py-2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Ex : Réparation fuite d'eau, panne électrique..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Zone Selector */}
            <div className="w-full md:w-56 flex items-center gap-2 px-3 py-2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800">
              <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none cursor-pointer"
              >
                {ZONES.map(z => (
                  <option key={z} value={z} className="dark:bg-slate-900 text-slate-900 dark:text-white">
                    {z}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full md:w-auto px-6 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold text-sm hover:opacity-95 transition shadow-sm shrink-0 flex items-center justify-center gap-2"
            >
              Rechercher
            </button>
          </form>

          {/* AI Chatbot quick trigger pill */}
          <div className="pt-2">
            <button
              onClick={() => openChatbotWithQuery("J'ai une urgence, que me conseillez-vous ?")}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition group"
            >
              <Sparkles className="w-4 h-4 text-amber-500 group-hover:rotate-12 transition-transform" />
              <span>Besoin d'orientation ? Laissez notre <strong>assistant FixaBot</strong> vous guider</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Categories Bar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Explorer par métier
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {services.length} services disponibles
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition border ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Services Grid (US4, US9) */}
        {loading ? (
          <div className="text-center py-20 text-slate-400 text-sm">
            Chargement des services disponibles...
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white">Aucun service trouvé</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Essayez d'élargir votre recherche ou de sélectionner « Toutes les zones » pour voir les professionnels disponibles.
            </p>
            <button
              onClick={() => { setSelectedCategory('Toutes'); setSelectedZone('Toutes les zones'); setSearchQuery(''); }}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 underline"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map(service => (
              <div
                key={service.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between hover:shadow-md transition-shadow group"
              >
                {/* Header: Category & Price */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {service.categorie}
                    </span>
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                        {service.tarif} <span className="text-xs font-normal text-slate-500">DT</span>
                      </div>
                      <span className="text-[10px] text-slate-400">estimation</span>
                    </div>
                  </div>

                  {/* Service Title & Description */}
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                      {service.titre}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>

                {/* Footer: Provider Info & Action */}
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  {/* Provider Name, Rating, Zone */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {service.fournisseurNom}
                      </div>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" title="Prestataire vérifié par Fixa" />
                    </div>
                    <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{service.noteMoyenne || 5.0}</span>
                      <span className="text-slate-400 font-normal">({service.nombreAvis || 0})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{service.zone}</span>
                  </div>

                  {/* Actions: Book / Call */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <a
                      href={`tel:${service.fournisseurTelephone || '+21622789123'}`}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      Appeler
                    </a>
                    <button
                      onClick={() => openBookingModal(service)}
                      className="px-3 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Prendre RDV
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Value Proposition Section */}
        <section className="pt-10 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Prestataires Certifiés</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Chaque fournisseur est vérifié manuellement par notre équipe avant d'être validé sur la plateforme.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Prise de RDV en 1 minute</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Choisissez votre créneau horaire, recevez une confirmation et suivez l'avancement en temps réel.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">Orientation Intelligente</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Exposez votre problème au ChatBot Fixa pour être orienté directement vers le bon professionnel de votre zone.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
