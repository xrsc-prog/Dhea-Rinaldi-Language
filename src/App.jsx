import { useEffect } from 'react';
import { AppProvider, useApp } from './AppContext';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import CoursesPage from './components/CoursesPage';
import FlashcardsPage from './components/FlashcardsPage';
import PhrasesPage from './components/PhrasesPage';
import VideosPage from './components/VideosPage';
import DailyPracticePage from './components/DailyPracticePage';
import BookingModal from './components/BookingModal';
import AdminPanel from './components/AdminPanel';

function AppContent() {
  const { currentTab, adminOpen, setBookingModalOpen, setBookingDurationPreset } = useApp();

  // Hash routing: #/book or #/book?duration=30
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/book')) {
        const match = hash.match(/[?&]duration=(\d+)/);
        const dur = match ? parseInt(match[1], 10) : null;
        setBookingDurationPreset(dur);
        setBookingModalOpen(true);
        // Clean up the hash without triggering another event
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [setBookingModalOpen, setBookingDurationPreset]);

  // Admin panel replaces the whole page
  if (adminOpen) {
    return <AdminPanel />;
  }

  const renderPage = () => {
    switch (currentTab) {
      case 'courses': return <CoursesPage />;
      case 'flashcards': return <FlashcardsPage />;
      case 'phrases': return <PhrasesPage />;
      case 'videos': return <VideosPage />;
      case 'daily': return <DailyPracticePage />;
      default: return <HomePage />;
    }
  };

  return (
    <div style={{ background: '#FAF8F5', minHeight: '100vh' }}>
      <Navbar />
      <main key={currentTab} className="page-enter">{renderPage()}</main>
      <BookingModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
