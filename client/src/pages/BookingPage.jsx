import { CalendarHeart, BellRing } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import OrderTracker from '../components/OrderTracker';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

export default function BookingPage({ onBookService }) {
  const { lang } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-extrabold mb-2">
          <CalendarHeart className="w-4 h-4" />
          {lang === 'ta' ? 'ஆன்லைன் முன்பதிவு & ஆர்டர் நிலை' : 'ONLINE BOOKING & STATUS'}
        </span>
        <h1 className="font-tamil font-extrabold text-3xl sm:text-5xl text-rose-950">
          {lang === 'ta' ? 'பூ ஆர்டர் முன்பதிவு & டிராக்கிங்' : 'Book Flowers & Track Your Order'}
        </h1>
        <p className="text-gray-600 text-sm sm:text-base mt-2">
          {lang === 'ta'
            ? 'தினசரி பூக்கள், திருமணம், கோவில் திருவிழா, கிரகப்பிரவேசம், முதல் இரவு, இறுதி அஞ்சலி — தமிழ்நாடு முழுவதும்!'
            : 'Book any occasion across all 38 districts of Tamil Nadu with automatic 3-2-1 day owner alerts.'}
        </p>
      </div>

      {/* Quick Select Service Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {SERVICES_CATALOG.map((svc) => (
          <button
            key={svc.key}
            onClick={() => onBookService(svc.key)}
            className="text-left bg-white rounded-3xl overflow-hidden shadow-lg border-2 border-amber-200 hover:border-rose-500 hover:-translate-y-1 transition group"
          >
            <div className="h-36 overflow-hidden relative">
              <img src={svc.image} alt={svc.titleEn} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <span className={`absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${svc.accent}`}>
                {lang === 'ta' ? svc.priceLabelTa : svc.priceLabelEn}
              </span>
            </div>
            <div className="p-4">
              <div className="font-tamil font-extrabold text-rose-950 text-base">
                {lang === 'ta' ? svc.titleTa : svc.titleEn}
              </div>
              <div className="text-xs text-orange-600 font-bold mt-1">
                {lang === 'ta' ? 'முன்பதிவு செய்ய கிளிக் →' : 'Tap to Book →'}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Track & Cancel Section */}
      <div id="tracker">
        <OrderTracker />
      </div>

      <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-5 flex items-start gap-3 text-sm text-amber-950">
        <BellRing className="w-6 h-6 text-orange-600 shrink-0 mt-0.5" />
        <div>
          <b>{lang === 'ta' ? 'முக்கிய தகவல்:' : 'Smart Advance Reminder Promise:'}</b>{' '}
          {lang === 'ta'
            ? 'நீங்கள் முன்பதிவு செய்ததும், நிகழ்ச்சிக்கு 3 நாட்கள், 2 நாட்கள் மற்றும் 1 நாள் முன்பே எங்கள் உரிமையாளருக்கு (ராஜ்குமார் & தமிழ்தேவா) Email மற்றும் SMS அலர்ட் தானியங்கியாகச் செல்லும்.'
            : 'For every advance booking, our system automatically sends Email + SMS alerts to the shop owners (RajKumar & TamilDeva) 3 days, 2 days, and 1 day before your event date.'}
        </div>
      </div>
    </div>
  );
}
