import { useEffect, useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getMediaUrl } from '../services/api';
import { HERO_SLIDES, SERVICES_CATALOG } from '../data/tamilNaduDistricts';

export function HeroCarousel({ onBookService, onTrack, onOpenInstall }) {
  const { lang, t } = useLanguage();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[idx];

  return (
    <section className="relative h-[500px] sm:h-[580px] overflow-hidden bg-rose-950">
      {/* Slides */}
      {HERO_SLIDES.map((slide, i) => (
        <div
          key={slide.image}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            i === idx ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
          }`}
          style={{ transition: 'opacity 1s ease, transform 6s ease' }}
        >
          <img
            src={slide.image}
            alt={slide.titleEn}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-rose-950/90 via-rose-950/55 to-amber-950/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-rose-950/90 via-transparent to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 flex flex-col justify-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/25 border border-amber-300/70 backdrop-blur-sm text-amber-200 text-xs sm:text-sm font-bold mb-4">
            <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
            <span>{lang === 'ta' ? current.tagTa : current.tagEn}</span>
          </div>

          <h1 className="font-tamil font-extrabold text-3xl sm:text-5xl text-white leading-tight drop-shadow-lg mb-4">
            {lang === 'ta' ? current.titleTa : current.titleEn}
          </h1>

          <p className="text-amber-50/95 text-sm sm:text-lg font-medium mb-7 leading-relaxed drop-shadow">
            {lang === 'ta' ? current.subTa : current.subEn}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onBookService(current.serviceKey)}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-600 text-white font-extrabold text-sm sm:text-base shadow-2xl hover:scale-105 transition flex items-center gap-2 border border-amber-200"
            >
              <span>{t.hero.bookNow}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={onTrack}
              className="px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 border-2 border-amber-200/80 text-white font-bold text-sm sm:text-base backdrop-blur-sm transition"
            >
              {t.hero.trackOrder}
            </button>

            <button
              onClick={onOpenInstall}
              className="px-5 py-3.5 rounded-2xl bg-teal-600/90 hover:bg-teal-500 border border-teal-200 text-white font-bold text-sm sm:text-base shadow-xl transition"
            >
              📱 {t.hero.downloadApp}
            </button>
          </div>
        </div>
      </div>

      {/* Controls */}
      <button
        onClick={() => setIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/40 hover:bg-amber-500 text-white transition"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={() => setIdx((p) => (p + 1) % HERO_SLIDES.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/40 hover:bg-amber-500 text-white transition"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-2.5 rounded-full transition-all ${
              i === idx ? 'w-9 bg-amber-300 shadow-lg' : 'w-2.5 bg-white/50 hover:bg-white'
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * Multi-card smooth horizontal sliding carousel showcasing ALL flower decoration categories simultaneously!
 */
export function MultiImageCarousel({ galleryPhotos = [], onBookService }) {
  const { lang, t } = useLanguage();
  const scrollRef = useRef(null);
  const [paused, setPaused] = useState(false);

  // Merge newly uploaded Admin Gallery photos RIGHT AT THE FRONT of the carousel!
  const uploadedCards = (galleryPhotos || []).map((g) => {
    const baseSvc = SERVICES_CATALOG.find((s) => s.key === g.serviceType) || SERVICES_CATALOG[0];
    return {
      key: g.serviceType || 'marriage_decor',
      id: g._id,
      image: getMediaUrl(g.imageUrl),
      titleEn: g.titleEn,
      titleTa: g.titleTa || g.titleEn,
      descEn: baseSvc.descEn,
      descTa: baseSvc.descTa,
      tagEn: 'New Work',
      tagTa: 'புதிய வேலை',
      priceLabelEn: g.priceLabel || baseSvc.priceLabelEn,
      priceLabelTa: g.priceLabel || baseSvc.priceLabelTa,
      accent: baseSvc.accent,
    };
  });

  const combined = [...uploadedCards, ...SERVICES_CATALOG];
  const items = combined.length > 0 ? [...combined, ...combined.slice(0, 4)] : SERVICES_CATALOG;

  useEffect(() => {
    if (paused) return;
    const el = scrollRef.current;
    if (!el) return;
    const interval = setInterval(() => {
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 20) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 320, behavior: 'smooth' });
      }
    }, 2800);
    return () => clearInterval(interval);
  }, [paused]);

  const slideBy = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section className="py-14 bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50 border-y-4 border-amber-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-xs mb-2">
              ✨ {lang === 'ta' ? 'மல்டி கரோசல் கேலரி' : 'AUTO-SLIDING MULTI CAROUSEL'}
            </span>
            <h2 className="font-tamil font-extrabold text-3xl sm:text-4xl text-rose-950">
              {t.carousel.multiTitle}
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-1">{t.carousel.multiSubtitle}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => slideBy(-1)}
              className="p-3 rounded-full bg-white shadow-md hover:bg-amber-400 hover:text-rose-950 text-rose-900 border border-amber-200 transition"
              aria-label="Slide Left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => slideBy(1)}
              className="p-3 rounded-full bg-white shadow-md hover:bg-amber-400 hover:text-rose-950 text-rose-900 border border-amber-200 transition"
              aria-label="Slide Right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="flex gap-5 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory"
        >
          {items.map((item, idx) => (
            <div
              key={`${item.key}-${idx}`}
              onClick={() => onBookService(item.key)}
              className="snap-start shrink-0 w-[280px] sm:w-[320px] bg-white rounded-3xl overflow-hidden shadow-xl border-2 border-amber-100 hover:border-rose-400 hover:-translate-y-1.5 transition cursor-pointer group"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.titleEn}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />
                <div
                  className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold text-white bg-gradient-to-r ${item.accent} shadow-lg`}
                >
                  {lang === 'ta' ? item.tagTa : item.tagEn}
                </div>
                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-rose-950/85 text-amber-200 text-xs font-bold">
                  {lang === 'ta' ? item.priceLabelTa : item.priceLabelEn}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-tamil font-bold text-lg text-rose-950">
                  {lang === 'ta' ? item.titleTa : item.titleEn}
                </h3>
                <p className="text-xs text-gray-600 line-clamp-2 mt-1">
                  {lang === 'ta' ? item.descTa : item.descEn}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs font-extrabold text-orange-600">
                  <span>{t.bookBtn}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
