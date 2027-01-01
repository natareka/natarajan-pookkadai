import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Download } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ settings, onOpenInstall }) {
  const { lang, t } = useLanguage();
  const branches = settings?.branches || [];

  return (
    <footer className="bg-gradient-to-br from-rose-950 via-[#4a0a1a] to-amber-950 text-amber-50 border-t-4 border-amber-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-3 gap-8">
        {/* Brand */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-shiva-family.jpg"
              alt="Shiva Family Logo"
              className="w-14 h-14 rounded-full border-2 border-amber-300 object-cover blink-logo"
            />
            <div>
              <div className="font-tamil font-extrabold text-2xl blink-title">நடராஜன் பூக்கடை</div>
              <div className="text-xs text-amber-200">{t.brandSub}</div>
            </div>
          </div>
          <p className="text-xs text-amber-100/85 leading-relaxed">
            {lang === 'ta'
              ? '16 வயதில் டீக்கடையில் தொடங்கி 35 வயதில் 4 பூக்கடைகளுக்கு உரிமையாளரான திரு. நடராஜன் அவர்களின் 55 ஆண்டு பாரம்பரிய பூக்கடை.'
              : '55 years of fresh floral tradition built by Shri. Natarajan from humble beginnings into 4 thriving branches — proudly carried forward by RajKumar & TamilDeva.'}
          </p>
          <button
            onClick={onOpenInstall}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-400 text-rose-950 font-extrabold text-xs hover:bg-amber-300 transition shadow"
          >
            <Download className="w-4 h-4" />
            {t.nav.installApp} (Android / iOS / Laptop)
          </button>
        </div>

        {/* Quick Links & Contact */}
        <div className="space-y-3">
          <h4 className="font-tamil font-bold text-lg text-amber-300">
            {lang === 'ta' ? 'தொடர்பு & விரைவு இணைப்புகள்' : 'Quick Links & Contact'}
          </h4>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <Link to="/" className="px-3 py-1 rounded-full bg-white/10 hover:bg-amber-400 hover:text-rose-950 transition">{t.nav.home}</Link>
            <Link to="/booking" className="px-3 py-1 rounded-full bg-white/10 hover:bg-amber-400 hover:text-rose-950 transition">{t.nav.booking}</Link>
            <Link to="/about" className="px-3 py-1 rounded-full bg-white/10 hover:bg-amber-400 hover:text-rose-950 transition">{t.nav.about}</Link>
            <Link to="/reviews" className="px-3 py-1 rounded-full bg-white/10 hover:bg-amber-400 hover:text-rose-950 transition">{t.nav.reviews}</Link>
            <Link to="/admin" className="px-3 py-1 rounded-full bg-white/10 hover:bg-amber-400 hover:text-rose-950 transition">{t.nav.admin}</Link>
          </div>
          <div className="space-y-1.5 text-xs pt-2 text-amber-100">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-300" />
              <span>{settings?.ownerPhone || '9876543210'} (RajKumar & TamilDeva)</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-300" />
              <span>{settings?.ownerEmail || 'owner@natarajanpookkadai.in'}</span>
            </div>
          </div>
        </div>

        {/* 4 Branches */}
        <div className="space-y-2.5">
          <h4 className="font-tamil font-bold text-lg text-amber-300">
            {lang === 'ta' ? 'எங்கள் 4 பூக்கடை கிளைகள்' : 'Our 4 Flower Shop Branches'}
          </h4>
          <ul className="space-y-2 text-xs text-amber-100/90">
            {(branches.length > 0 ? branches : [
              { nameEn: 'Branch 1 - Main Flower Bazaar', nameTa: 'கிளை 1 - பிரதான பூக்கடை', phone: '9876543210' },
              { nameEn: 'Branch 2 - Temple Arch Garland Center', nameTa: 'கிளை 2 - கோவில் வாசல் மாலை மையம்', phone: '9876543211' },
              { nameEn: 'Branch 3 - Wedding & Stage Decor Hub', nameTa: 'கிளை 3 - திருமண அலங்கார மையம்', phone: '9876543212' },
              { nameEn: 'Branch 4 - Wholesale Daily Fresh Hub', nameTa: 'கிளை 4 - மொத்த பூ மையம்', phone: '9876543213' },
            ]).map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-300 mt-0.5 shrink-0" />
                <span>
                  <b>{lang === 'ta' ? b.nameTa : b.nameEn}</b> — {b.phone}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-black/35 py-3.5 px-4 text-center text-xs text-amber-200">
        <div>{t.footer.rights}</div>
        <div className="mt-0.5 opacity-85">{t.footer.legacy}</div>
      </div>
    </footer>
  );
}
