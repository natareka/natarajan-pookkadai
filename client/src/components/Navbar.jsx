import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Download,
  Globe,
  Flower2,
  ShieldCheck,
  CalendarHeart,
  Info,
  Star,
  Home,
  Clock,
  ClipboardList,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar({ onOpenInstall }) {
  const { lang, toggleLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const links = [
    { to: '/', label: t.nav.home, icon: Home },
    { to: '/booking', label: t.nav.booking, icon: CalendarHeart },
    { to: '/pre-booking', label: t.nav.preBooking, icon: ClipboardList },
    { to: '/about', label: t.nav.about, icon: Info },
    { to: '/reviews', label: t.nav.reviews, icon: Star },
    { to: '/admin', label: t.nav.admin, icon: ShieldCheck },
    { to: '/admin?status=Pending', label: t.nav.pending, icon: Clock },
  ];

  const isActive = (path) => {
    if (path === '/admin?status=Pending') {
      return location.pathname === '/admin' && location.search.includes('Pending');
    }
    if (path === '/admin') {
      return location.pathname === '/admin' && !location.search.includes('Pending');
    }
    return location.pathname === path;
  };

  return (
    <header className="sticky top-0 z-50 festive-gradient text-white shadow-xl border-b-4 border-amber-300">
      {/* Top Auspicious Marquee / Strip */}
      <div className="bg-rose-950/75 text-amber-200 text-xs py-1 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2">
        <Flower2 className="w-3.5 h-3.5 text-amber-300 animate-spin" style={{ animationDuration: '9s' }} />
        <span>
          {lang === 'ta'
            ? '🙏 ஓம் நமசிவாய | 55 ஆண்டு பாரம்பரியம் | 4 கிளைகள் | தமிழ்நாடு முழுவதும் டெலிவரி | 3-2-1 நாள் தானியங்கி அலர்ட்'
            : '🙏 Om Namah Shivaya | 55 Years Legacy | 4 Branches | All Over Tamil Nadu | Auto 3-2-1 Day Owner Alerts'}
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-20">
          {/* Blinking Shiva Family Logo + Blinking நடராஜன் பூக்கடை */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-amber-200 bg-rose-950 blink-logo shrink-0">
              <img
                src="/images/logo-shiva-family.jpg"
                alt="Lord Shiva Parvati Ganesha Murugan Family Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="leading-tight">
              <div className="font-tamil font-extrabold text-xl sm:text-2xl tracking-wide blink-title">
                நடராஜன் பூக்கடை
              </div>
              <div className="text-[11px] sm:text-xs text-amber-100 font-semibold flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                {lang === 'ta' ? '55 ஆண்டு நம்பிக்கை • 4 கிளைகள்' : 'Natarajan Pookkadai • 55 Yrs'}
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition ${
                    isActive(item.to)
                      ? 'bg-amber-300 text-rose-950 shadow-md'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Toggle + Mobile App Download */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-amber-200/70 text-xs sm:text-sm font-bold transition shadow"
              title="Switch Tamil / English"
            >
              <Globe className="w-4 h-4 text-amber-200" />
              <span>{lang === 'ta' ? 'English' : 'தமிழ்'}</span>
            </button>

            <button
              onClick={onOpenInstall}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 text-rose-950 font-extrabold text-xs sm:text-sm shadow-lg hover:scale-105 transition"
            >
              <Download className="w-4 h-4" />
              <span>{t.nav.installApp}</span>
            </button>

            <button
              onClick={() => setOpen((o) => !o)}
              className="lg:hidden p-2 rounded-xl bg-white/15 hover:bg-white/25"
              aria-label="Toggle Menu"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden bg-rose-950/95 backdrop-blur border-t border-amber-400/40 px-4 py-4 space-y-2">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition ${
                  isActive(item.to)
                    ? 'bg-amber-300 text-rose-950'
                    : 'text-amber-50 hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => {
              setOpen(false);
              onOpenInstall();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-300 to-orange-400 text-rose-950 font-extrabold text-sm shadow-lg"
          >
            <Download className="w-5 h-5" />
            {t.nav.installApp} (Android / iPhone / Laptop)
          </button>
        </div>
      )}
    </header>
  );
}
