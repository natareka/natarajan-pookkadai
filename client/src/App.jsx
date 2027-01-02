import { useEffect, useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import api from './services/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import InstallAppModal from './components/InstallAppModal';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import AboutPage from './pages/AboutPage';
import ReviewsPage from './pages/ReviewsPage';
import AdminPage from './pages/AdminPage';

function AppShell() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(5.0);
  const [settings, setSettings] = useState(null);
  const [galleryPhotos, setGalleryPhotos] = useState([]);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [defaultService, setDefaultService] = useState('marriage_decor');
  const [defaultOfferCode, setDefaultOfferCode] = useState('');

  const [installOpen, setInstallOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const loadPublicData = useCallback(async () => {
    try {
      const [offRes, revRes, setRes, galRes] = await Promise.all([
        api.get('/offers'),
        api.get('/reviews'),
        api.get('/settings'),
        api.get('/gallery'),
      ]);
      setOffers(offRes.data.offers || []);
      setReviews(revRes.data.reviews || []);
      setAverageRating(revRes.data.averageRating || 5.0);
      setSettings(setRes.data.settings || null);
      setGalleryPhotos(galRes.data.photos || []);
    } catch {
      // Backend may not be running yet; UI stays gorgeous with built-in catalog fallbacks
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  // Capture PWA Install Prompt (Android Chrome / Desktop Chrome & Edge)
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setInstallOpen(false);
  };

  const openBooking = (serviceKey = 'marriage_decor', offerCode = '') => {
    setDefaultService(serviceKey);
    setDefaultOfferCode(offerCode);
    setBookingOpen(true);
  };

  const goToTrack = () => {
    navigate('/booking');
    setTimeout(() => {
      document.getElementById('tracker')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fffbf2]">
      <Navbar onOpenInstall={() => setInstallOpen(true)} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                offers={offers}
                reviews={reviews}
                settings={settings}
                galleryPhotos={galleryPhotos}
                onBookService={openBooking}
                onTrack={goToTrack}
                onOpenInstall={() => setInstallOpen(true)}
              />
            }
          />
          <Route
            path="/booking"
            element={<BookingPage settings={settings} onBookService={openBooking} />}
          />
          <Route path="/pre-booking" element={<Navigate to="/booking" replace />} />
          <Route
            path="/about"
            element={<AboutPage settings={settings} onSettingsUpdate={setSettings} />}
          />
          <Route
            path="/reviews"
            element={
              <ReviewsPage
                reviews={reviews}
                averageRating={averageRating}
                onReviewAdded={loadPublicData}
              />
            }
          />
          <Route
            path="/admin"
            element={<AdminPage onSettingsUpdate={setSettings} onDataRefresh={loadPublicData} />}
          />
        </Routes>
      </main>

      <Footer settings={settings} onOpenInstall={() => setInstallOpen(true)} />

      <FloatingWhatsApp phone={settings?.whatsappNumber || settings?.ownerPhone || '9876543210'} />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        defaultService={defaultService}
        defaultOfferCode={defaultOfferCode}
        offers={offers}
      />

      <InstallAppModal
        open={installOpen}
        onClose={() => setInstallOpen(false)}
        deferredPrompt={deferredPrompt}
        onInstallClick={handleInstallClick}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </LanguageProvider>
  );
}
