import { CalendarHeart, BellRing, CalendarClock, Flower2, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import OrderTracker from '../components/OrderTracker';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

export default function BookingPage({ settings, onBookService }) {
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

      {/* Combined Pre-Booking & Daily Order Policy Cards */}
      <div className="space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-5 rounded-3xl bg-gradient-to-br from-rose-50 to-amber-50 border-2 border-rose-300 shadow flex items-start gap-3">
            <CalendarClock className="w-7 h-7 text-rose-700 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm">
              <h3 className="font-tamil font-extrabold text-base text-rose-950">
                {lang === 'ta'
                  ? 'முன்பதிவு ஆர்டர் ரத்து விதி (2 நாட்கள் முன்)'
                  : 'Pre-Booking Order Cancellation Policy'}
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {lang === 'ta'
                  ? 'திருமணம், கோவில், கிரகப்பிரவேசம், முதல் இரவு போன்ற முன்பதிவுகளை டெலிவரி தேதிக்கு 2 நாட்கள் முன்பு வரை ஆன்லைனில் இலவசமாக ரத்து செய்யலாம். அதன் பிறகு ரத்து பட்டன் நிறுத்தப்படும். 2 நாட்களுக்குள் போனில் உரிமையாளரை தொடர்பு கொண்டு ரத்து செய்தால், பூ தயாரிப்பு செலவுக்காக 50% (பாதி தொகை) மட்டுமே திருப்பித் தரப்படும்.'
                  : 'You can cancel online freely until 2 days before your booked delivery date. After that, the Cancel button is disabled. If you call the shop owner to cancel within 2 days, only 50% (half amount) can be refunded to compensate for flower preparation expenses.'}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-gradient-to-br from-teal-50 to-emerald-50 border-2 border-teal-300 shadow flex items-start gap-3">
            <Flower2 className="w-7 h-7 text-teal-700 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm">
              <h3 className="font-tamil font-extrabold text-base text-teal-950">
                {lang === 'ta'
                  ? 'தினசரி / வழக்கமான ஆர்டர் விதி (1 மணி நேரம் முன்)'
                  : 'Daily / Regular Order Cancellation Policy'}
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {lang === 'ta'
                  ? 'தினசரி பூ ஆர்டர்களை டெலிவரி நேரத்திற்கு 1 மணி நேரம் முன்பு வரை எப்போது வேண்டுமானாலும் ஆன்லைனில் ரத்து செய்யலாம். ரத்து செய்தவுடன் கடை உரிமையாளருக்கும் வாடிக்கையாளருக்கும் Email & SMS உடனடியாக செல்லும்.'
                  : 'Daily / regular flower orders can be cancelled anytime online until 1 hour before delivery. Instant confirmation emails & SMS are sent to both the shop owner and the customer.'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick New Pre-Booking / Daily Buttons */}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => onBookService('marriage_decor')}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-700 to-orange-500 text-white font-extrabold text-sm shadow-lg hover:scale-105 transition"
          >
            + {lang === 'ta' ? 'புதிய முன்பதிவு (Pre-Book)' : 'New Pre-Booking Order'}
          </button>
          <button
            onClick={() => onBookService('daily_flowers')}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-extrabold text-sm shadow-lg hover:scale-105 transition"
          >
            + {lang === 'ta' ? 'தினசரி பூ ஆர்டர்' : 'New Daily / Regular Order'}
          </button>
        </div>
      </div>

      {/* Track, Pay/Re-Pay & Cancel Section (All / Pre-Booking / Daily tabs) */}
      <div id="tracker">
        <OrderTracker ownerPhone={settings?.ownerPhone || '9876543210'} showCategoryTabs={true} />
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-5 flex items-start gap-3 text-sm text-amber-950">
          <BellRing className="w-6 h-6 text-orange-600 shrink-0 mt-0.5" />
          <div>
            <b>{lang === 'ta' ? 'முக்கிய தகவல்:' : 'Smart Advance Reminder Promise:'}</b>{' '}
            {lang === 'ta'
              ? 'நீங்கள் முன்பதிவு செய்ததும், நிகழ்ச்சிக்கு 3 நாட்கள், 2 நாட்கள் மற்றும் 1 நாள் முன்பே எங்கள் உரிமையாளருக்கு (ராஜ்குமார் & தமிழ்தேவா) Email மற்றும் SMS அலர்ட் தானியங்கியாகச் செல்லும்.'
              : 'For every advance booking, our system automatically sends Email + SMS alerts to the shop owners (RajKumar & TamilDeva) 3 days, 2 days, and 1 day before your event date.'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
          <span>
            {lang === 'ta'
              ? 'புக்கிங், பணம் செலுத்துதல், Re-Pay, ரத்து & டெலிவரி ஆகிய அனைத்து நிலைகளிலும் கடை உரிமையாளருக்கும் வாடிக்கையாளருக்கும் தானியங்கி Email, SMS & Telegram அறிவிப்பு அனுப்பப்படும்!'
              : 'Every booking, payment, Re-Pay, cancellation, and delivery sends automated Email & SMS notifications to both the shop owner and the customer (plus instant Telegram alert to the owner)!'}
          </span>
        </div>
      </div>
    </div>
  );
}
