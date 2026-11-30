// src/App.jsx
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import AppointmentsView from './components/AppointmentsView';
import ProviderDashboard from './components/ProviderDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProfileView from './components/ProfileView';
import AuthModal from './components/AuthModal';
import BookingModal from './components/BookingModal';
import ReviewModal from './components/ReviewModal';
import NotificationsModal from './components/NotificationsModal';
import ChatBot from './components/ChatBot';

function MainContent() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState('home'); // 'home', 'appointments', 'provider', 'admin', 'profile'
  
  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login');
  
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState(null);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedApptForReview, setSelectedApptForReview] = useState(null);

  const [notifModalOpen, setNotifModalOpen] = useState(false);

  // ChatBot state
  const [chatBotOpen, setChatBotOpen] = useState(false);
  const [chatBotQuery, setChatBotQuery] = useState('');

  const openAuthModal = (mode = 'login') => {
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  const openBookingModal = (service) => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    setSelectedServiceForBooking(service);
    setBookingModalOpen(true);
  };

  const openReviewModal = (appointment) => {
    setSelectedApptForReview(appointment);
    setReviewModalOpen(true);
  };

  const openChatbotWithQuery = (query) => {
    setChatBotQuery(query);
    setChatBotOpen(true);
  };

  const handleLoginSuccess = () => {
    setCurrentView('home'); // Always navigate to the home / main page on login!
  };

  const handleLogoutSuccess = () => {
    setCurrentView('home'); // Always navigate to the home / main page on disconnect!
  };

  // Guard views based on user role
  const isViewAllowed = () => {
    if (currentView === 'admin' && user?.role !== 'admin') return false;
    if (currentView === 'provider' && user?.role !== 'fournisseur') return false;
    if (currentView === 'profile' && !user) return false;
    if (currentView === 'appointments' && !user) return false;
    return true;
  };

  const activeView = isViewAllowed() ? currentView : 'home';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <Navbar
        currentView={activeView}
        setCurrentView={setCurrentView}
        openAuthModal={openAuthModal}
        openNotifModal={() => setNotifModalOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            openBookingModal={openBookingModal}
            openChatbotWithQuery={openChatbotWithQuery}
          />
        )}

        {activeView === 'appointments' && (
          <AppointmentsView
            openReviewModal={openReviewModal}
          />
        )}

        {activeView === 'provider' && (
          <ProviderDashboard />
        )}

        {activeView === 'admin' && (
          <AdminDashboard />
        )}

        {activeView === 'profile' && (
          <ProfileView
            onLogout={handleLogoutSuccess}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-10 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="font-black text-lg text-slate-900 dark:text-white">Fixa</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">.tn</span>
            </div>
            <p className="font-medium text-slate-600 dark:text-slate-400">
              « Le bon pro au bon moment » — Plateforme de mise en relation de services locaux en Tunisie (+216)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium">
            <button onClick={() => setCurrentView('home')} className="hover:text-slate-900 dark:hover:text-white">
              Catalogue Services
            </button>
            {user && (
              <button onClick={() => setCurrentView('appointments')} className="hover:text-slate-900 dark:hover:text-white">
                Mes Rendez-vous
              </button>
            )}
            {!user && (
              <button onClick={() => openAuthModal('register')} className="hover:text-slate-900 dark:hover:text-white">
                Devenir Prestataire
              </button>
            )}
            {user && (
              <button onClick={() => setCurrentView('profile')} className="hover:text-slate-900 dark:hover:text-white">
                Mon Profil
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authInitialMode}
        onLoginSuccess={handleLoginSuccess}
      />

      <BookingModal
        service={selectedServiceForBooking}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onSuccess={() => setCurrentView('appointments')}
      />

      <ReviewModal
        appointment={selectedApptForReview}
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        onSuccess={() => setCurrentView('appointments')}
      />

      <NotificationsModal
        isOpen={notifModalOpen}
        onClose={() => setNotifModalOpen(false)}
      />

      {/* ChatBot Floating Assistant (US12) */}
      <ChatBot
        isOpen={chatBotOpen}
        setIsOpen={setChatBotOpen}
        externalQuery={chatBotQuery}
        openBookingModal={openBookingModal}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}
