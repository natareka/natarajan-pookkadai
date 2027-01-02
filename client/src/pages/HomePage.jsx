import { Link } from 'react-router-dom';
import {
  BellRing,
  Mail,
  MessageSquare,
  Star,
  Tag,
  MapPin,
  ArrowRight,
  Award,
  Store,
  Users,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { HeroCarousel, MultiImageCarousel } from '../components/MultiCarousel';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

export default function HomePage({ offers, reviews, settings, galleryPhotos = [], onBookService, onTrack, onOpenInstall }) {
  const { lang, t } = useLanguage();

  const stats = [
    { icon: Award, value: t.stats.years, label: t.stats.yearsLabel, color: 'from-rose-600 to-orange-500' },
    { icon: Store, value: t.stats.shops, label: t.stats.shopsLabel, color: 'from-amber-500 to-yellow-500' },
    { icon: MapPin, value: t.stats.districts, label: t.stats.districtsLabel, color: 'from-teal-600 to-emerald-500' },
    { icon: Users, value: t.stats.happy, label: t.stats.happyLabel, color: 'from-pink-600 to-purple-600' },
  ];

  return (
    <div>
      {/* 1. Hero Full-Width Auto Carousel */}
      <HeroCarousel
        onBookService={onBookService}
        onTrack={onTrack}
        onOpenInstall={onOpenInstall}
      />

      {/* 2. Colorful Stats Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-10 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={i}
                className={`p-4 sm:p-5 rounded-3xl bg-gradient-to-br ${s.color} text-white shadow-2xl border-2 border-white/60 flex items-center gap-3`}
              >
                <div className="p-2.5 rounded-2xl bg-white/20 shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-tamil font-extrabold text-xl sm:text-2xl leading-none">{s.value}</div>
                  <div className="text-[11px] sm:text-xs text-amber-50 font-medium mt-1">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Multi-Image Auto-Sliding Carousel */}
      <div className="mt-10">
        <MultiImageCarousel galleryPhotos={galleryPhotos} onBookService={onBookService} />
      </div>

      {/* 4. All Services Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-orange-100 text-orange-800 font-bold text-xs mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'ta' ? 'தமிழ்நாடு முழுவதும் சேவை' : 'ALL OVER TAMIL NADU'}
          </span>
          <h2 className="font-tamil font-extrabold text-3xl sm:text-4xl text-rose-950">
            {t.servicesTitle}
          </h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">{t.servicesSubtitle}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICES_CATALOG.map((svc) => (
            <div
              key={svc.key}
              className="bg-white rounded-3xl overflow-hidden shadow-lg border-2 border-amber-100 hover:border-orange-400 hover:shadow-2xl hover:-translate-y-1 transition flex flex-col group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={svc.image}
                  alt={svc.titleEn}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />
                <span
                  className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-extrabold text-white bg-gradient-to-r ${svc.accent} shadow`}
                >
                  {lang === 'ta' ? svc.tagTa : svc.tagEn}
                </span>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-tamil font-extrabold text-lg text-rose-950">
                  {lang === 'ta' ? svc.titleTa : svc.titleEn}
                </h3>
                <p className="text-xs text-gray-600 mt-1.5 flex-1 leading-relaxed">
                  {lang === 'ta' ? svc.descTa : svc.descEn}
                </p>
                <div className="mt-4 pt-3 border-t border-amber-100 flex items-center justify-between gap-2">
                  <span className="font-extrabold text-sm text-rose-800">
                    {lang === 'ta' ? svc.priceLabelTa : svc.priceLabelEn}
                  </span>
                  <button
                    onClick={() => onBookService(svc.key)}
                    className={`px-3.5 py-2 rounded-xl bg-gradient-to-r ${svc.accent} text-white font-bold text-xs shadow hover:scale-105 transition`}
                  >
                    {t.bookBtn}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Best Offers & Festive Combos */}
      <section className="py-16 bg-gradient-to-r from-rose-900 via-orange-700 to-amber-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/20 text-amber-200 font-bold text-xs mb-2">
              <Tag className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'சிறப்பு தள்ளுபடிகள்' : 'LIMITED FESTIVE DEALS'}
            </span>
            <h2 className="font-tamil font-extrabold text-3xl sm:text-4xl">{t.offersTitle}</h2>
            <p className="text-amber-100 mt-2 text-sm sm:text-base">{t.offersSubtitle}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(offers.length > 0 ? offers : [
              {
                code: 'WEDDING20',
                titleTa: 'திருமண சிறப்பு தள்ளுபடி',
                titleEn: 'Grand Marriage Combo Offer',
                descriptionTa: 'திருமண மேடை + முகூர்த்த மாலை + கார் அலங்காரத்திற்கு 20% தள்ளுபடி!',
                descriptionEn: 'Save 20% on Marriage Stage + Garlands + Car Decor combo!',
                discountPercent: 20,
                applicableService: 'marriage_decor',
              },
              {
                code: 'TEMPLE15',
                titleTa: 'கோவில் திருவிழா சலுகை',
                titleEn: 'Temple Festival Special',
                descriptionTa: 'கோவில் திருவிழா மொத்த மாலைகளுக்கு 15% சிறப்பு தள்ளுபடி!',
                descriptionEn: '15% OFF on bulk temple festival garlands across Tamil Nadu.',
                discountPercent: 15,
                applicableService: 'temple_festival',
              },
              {
                code: 'HOUSE12',
                titleTa: 'கிரகப்பிரவேசம் வரவேற்பு ஆஃபர்',
                titleEn: 'Grihapravesam Pack',
                descriptionTa: 'மாவிலை தோரணம் + மல்லிகை வாசல் அலங்காரம் 12% தள்ளுபடி!',
                descriptionEn: 'Mango leaf thoranam + jasmine arch + kolam petals 12% OFF!',
                discountPercent: 12,
                applicableService: 'house_warming',
              },
              {
                code: 'FIRSTNIGHT10',
                titleTa: 'முதல் இரவு பூ அலங்கார சலுகை',
                titleEn: 'First Night Dream Pack',
                descriptionTa: 'மல்லிகை சரம் & ரோஜா இதழ் அலங்காரத்திற்கு 10% தள்ளுபடி!',
                descriptionEn: '10% instant savings on fresh jasmine & rose canopy decor.',
                discountPercent: 10,
                applicableService: 'first_night',
              },
            ]).map((offer) => (
              <div
                key={offer.code}
                className="bg-white text-gray-900 rounded-3xl p-5 shadow-2xl border-2 border-amber-300 flex flex-col justify-between hover:-translate-y-1 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-extrabold">
                      {offer.discountPercent}% OFF
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-dashed border-amber-500 text-rose-950 font-mono text-xs font-extrabold">
                      {offer.code}
                    </span>
                  </div>
                  <h3 className="font-tamil font-extrabold text-lg text-rose-950">
                    {lang === 'ta' ? offer.titleTa : offer.titleEn}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                    {lang === 'ta' ? offer.descriptionTa : offer.descriptionEn}
                  </p>
                </div>
                <button
                  onClick={() => onBookService(offer.applicableService === 'all' ? 'marriage_decor' : offer.applicableService, offer.code)}
                  className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-600 text-white font-extrabold text-xs shadow hover:scale-105 transition"
                >
                  {t.applyOffer}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Automated 3-2-1 Day Owner Reminder Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl bg-gradient-to-br from-teal-900 via-emerald-800 to-teal-950 text-white p-7 sm:p-10 shadow-2xl border-4 border-amber-300">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-rose-950 text-xs font-extrabold">
                <BellRing className="w-4 h-4 animate-bounce" />
                {t.automationBanner.badge}
              </span>
              <h2 className="font-tamil font-extrabold text-2xl sm:text-4xl leading-snug">
                {t.automationBanner.title}
              </h2>
              <p className="text-teal-50/90 text-sm sm:text-base leading-relaxed">
                {t.automationBanner.desc}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 text-sm font-bold">
                  <Mail className="w-4 h-4 text-amber-300" />
                  Nodemailer Email
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 text-sm font-bold">
                  <MessageSquare className="w-4 h-4 text-amber-300" />
                  Fast2SMS / Twilio SMS
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3.5">
              {[
                { label: t.automationBanner.d3, sub: 'Email + SMS → Owner', color: 'from-amber-400 to-orange-500' },
                { label: t.automationBanner.d2, sub: 'Flower Prep Alert', color: 'from-orange-500 to-rose-500' },
                { label: t.automationBanner.d1, sub: 'Urgent Final Check', color: 'from-rose-500 to-pink-600' },
                { label: t.automationBanner.d0, sub: '100% Fresh & On-Time', color: 'from-emerald-400 to-teal-500' },
              ].map((step, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-2xl bg-gradient-to-br ${step.color} shadow-xl border border-white/40 text-center`}
                >
                  <CheckCircle2 className="w-7 h-7 mx-auto mb-1.5 text-white" />
                  <div className="font-tamil font-extrabold text-base sm:text-lg">{step.label}</div>
                  <div className="text-[11px] text-white/95 font-medium mt-0.5">{step.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Owner Story Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="rounded-3xl bg-gradient-to-r from-amber-100 via-orange-50 to-rose-100 border-2 border-amber-300 p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="flex items-center gap-5">
            <img
              src="/images/logo-shiva-family.jpg"
              alt="Shiva Family"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover blink-logo border-2 border-amber-300 shrink-0"
            />
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
                {lang === 'ta' ? '55 ஆண்டுகளின் வரலாறு' : '55 YEARS INSPIRING STORY'}
              </span>
              <h3 className="font-tamil font-extrabold text-2xl sm:text-3xl text-rose-950 mt-1">
                {lang === 'ta'
                  ? 'திரு. நடராஜன் → ராஜ்குமார் & தமிழ்தேவா'
                  : 'Shri. Natarajan → RajKumar & TamilDeva'}
              </h3>
              <p className="text-sm text-gray-700 mt-1 max-w-xl">
                {lang === 'ta'
                  ? '16 வயதில் டீக்கடைப் பணியில் தொடங்கி, 18 வயதில் பூக்கடையில் உழைத்து, 35 வயதில் 4 பூக்கடைகளுக்கு உரிமையாளரான வெற்றிக் கதையைப் படியுங்கள்!'
                  : 'From a tea shop at age 16 to owning 4 thriving flower shops by age 35 — read our founder’s story & see family portraits.'}
              </p>
            </div>
          </div>
          <Link
            to="/about"
            className="shrink-0 px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-700 to-orange-600 text-white font-extrabold shadow-lg hover:scale-105 transition flex items-center gap-2"
          >
            {t.nav.about}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 8. Customer Reviews Preview */}
      <section className="py-14 bg-white border-t-2 border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-tamil font-extrabold text-3xl text-rose-950">{t.reviews.title}</h2>
              <p className="text-sm text-gray-600">{t.reviews.subtitle}</p>
            </div>
            <Link
              to="/reviews"
              className="text-sm font-extrabold text-orange-600 hover:text-rose-700 flex items-center gap-1"
            >
              {lang === 'ta' ? 'அனைத்து மதிப்புரைகள் & எழுதுக' : 'View All & Write Review'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(reviews.slice(0, 4)).map((r) => (
              <div
                key={r._id}
                className="p-5 rounded-3xl bg-gradient-to-br from-amber-50 to-rose-50 border-2 border-amber-200 shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500 mb-2">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed italic">
                    “{lang === 'ta' && r.commentTa ? r.commentTa : r.comment}”
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-amber-200">
                  <div className="font-bold text-sm text-rose-950">{r.customerName}</div>
                  <div className="text-[11px] text-orange-700 font-semibold">{r.location}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
