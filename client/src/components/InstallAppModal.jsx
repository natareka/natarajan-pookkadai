import { X, Smartphone, Laptop, Apple, Download, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function InstallAppModal({ open, onClose, deferredPrompt, onInstallClick }) {
  const { lang } = useLanguage();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-amber-400">
        <div className="festive-gradient text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-shiva-family.jpg"
              alt="Logo"
              className="w-12 h-12 rounded-full border-2 border-amber-200 blink-logo object-cover"
            />
            <div>
              <h3 className="font-tamil font-extrabold text-xl sm:text-2xl">
                {lang === 'ta' ? 'நடராஜன் பூக்கடை மொபைல் ஆப்' : 'Download Natarajan Pookkadai App'}
              </h3>
              <p className="text-xs text-amber-100">
                {lang === 'ta'
                  ? 'Android • Apple iPhone • Laptop / Desktop — அனைத்திலும் இலவசமாக இன்ஸ்டால்!'
                  : 'Install cleanly on Android • Apple iPhone • Laptop / Desktop!'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/20 hover:bg-white/30">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {deferredPrompt && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-bold text-emerald-900">
                    {lang === 'ta' ? 'உங்கள் சாதனம் நேரடி இன்ஸ்டாலுக்கு தயார்!' : 'Ready for One-Tap Install!'}
                  </div>
                  <div className="text-xs text-emerald-700">
                    {lang === 'ta' ? 'கீழே உள்ள பட்டனை கிளிக் செய்து ஆப்பை நிறுவவும்.' : 'Tap the button to add the app to your Home Screen.'}
                  </div>
                </div>
              </div>
              <button
                onClick={onInstallClick}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center gap-2 shadow-lg shrink-0"
              >
                <Download className="w-4 h-4" />
                {lang === 'ta' ? 'இப்போது நிறுவுக' : 'Install Now'}
              </button>
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-4">
            {/* Android */}
            <div className="p-4 rounded-2xl bg-gradient-to-b from-green-50 to-emerald-50 border-2 border-emerald-200 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-emerald-900">Android Mobile</h4>
              <ol className="text-xs text-gray-700 space-y-1.5 list-decimal pl-4">
                <li>{lang === 'ta' ? 'Chrome-ல் இந்த வெப்சைட்டை திறக்கவும்' : 'Open this site in Chrome'}</li>
                <li>{lang === 'ta' ? 'மேல் வலதுபுறம் ⋮ மெனு கிளிக் செய்யவும்' : 'Tap the ⋮ menu at top-right'}</li>
                <li><b>“Install App”</b> / <b>“Add to Home Screen”</b></li>
              </ol>
            </div>

            {/* Apple iPhone */}
            <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-50 to-gray-100 border-2 border-gray-300 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center">
                <Apple className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-gray-900">Apple iPhone / iPad</h4>
              <ol className="text-xs text-gray-700 space-y-1.5 list-decimal pl-4">
                <li>{lang === 'ta' ? 'Safari பிரவுசரில் திறக்கவும்' : 'Open this site in Safari'}</li>
                <li>{lang === 'ta' ? 'கீழே உள்ள Share (↑) ஐகான் அழுத்தவும்' : 'Tap the Share (↑) icon'}</li>
                <li><b>“Add to Home Screen”</b> → Add</li>
              </ol>
            </div>

            {/* Laptop / Desktop */}
            <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-50 to-orange-50 border-2 border-amber-200 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center">
                <Laptop className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-orange-950">Laptop / Desktop</h4>
              <ol className="text-xs text-gray-700 space-y-1.5 list-decimal pl-4">
                <li>{lang === 'ta' ? 'Chrome அல்லது Edge-ல் திறக்கவும்' : 'Open in Chrome or Edge'}</li>
                <li>{lang === 'ta' ? 'Address Bar-ல் உள்ள Install (⊕) ஐகான் கிளிக்' : 'Click the Install icon (⊕) in URL bar'}</li>
                <li><b>“Install”</b> → Desktop Shortcut ready!</li>
              </ol>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 leading-relaxed">
            <b>💡 {lang === 'ta' ? 'Native Android APK / iOS App Store விருப்பமா?' : 'Need a Play Store APK / App Store IPA too?'}</b>{' '}
            {lang === 'ta'
              ? 'இந்த ப்ராஜெக்ட்டில் தனி `mobile/` (React Native Expo) ஃபோல்டரும் கொடுக்கப்பட்டுள்ளது! Developer Checklist-ல் உள்ள படிகளைப் பின்பற்றி APK & IPA பில்ட் செய்யலாம்.'
              : 'We also included a ready `mobile/` (React Native Expo) folder connected to the exact same Node.js + MongoDB backend so you can build an Android APK & iOS app anytime!'}
          </div>
        </div>
      </div>
    </div>
  );
}
