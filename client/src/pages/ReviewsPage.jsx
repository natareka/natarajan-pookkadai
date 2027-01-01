import { useState } from 'react';
import { Star, Send, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

export default function ReviewsPage({ reviews, averageRating, onReviewAdded }) {
  const { lang, t } = useLanguage();
  const [form, setForm] = useState({
    customerName: '',
    location: 'Madurai',
    serviceType: 'marriage_decor',
    rating: 5,
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/reviews', form);
      setDone(true);
      setForm({ customerName: '', location: '', serviceType: 'marriage_decor', rating: 5, comment: '' });
      if (onReviewAdded) onReviewAdded();
      setTimeout(() => setDone(false), 4000);
    } catch (err) {
      alert(err.response?.data?.error || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-extrabold text-sm mb-3">
          <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
          <span>{averageRating || 5.0} / 5.0 ({reviews.length} Reviews)</span>
        </div>
        <h1 className="font-tamil font-extrabold text-3xl sm:text-5xl text-rose-950">
          {t.reviews.title}
        </h1>
        <p className="text-gray-600 mt-2 text-sm sm:text-base">{t.reviews.subtitle}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Submit Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 shadow-xl border-2 border-amber-300 space-y-4 sticky top-28"
        >
          <h2 className="font-tamil font-extrabold text-2xl text-rose-950">
            {t.reviews.addTitle}
          </h2>

          {done && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {lang === 'ta' ? 'உங்கள் மதிப்புரைக்கு மிக்க நன்றி!' : 'Thank you for your review!'}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-rose-950 mb-1">
              {lang === 'ta' ? 'உங்கள் பெயர் *' : 'Your Name *'}
            </label>
            <input
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-rose-950 mb-1">
              {lang === 'ta' ? 'ஊர் / மாவட்டம்' : 'City / District'}
            </label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Madurai / Chennai / Coimbatore"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-rose-950 mb-1">
              {lang === 'ta' ? 'பெற்ற சேவை' : 'Service Used'}
            </label>
            <select
              value={form.serviceType}
              onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
            >
              {SERVICES_CATALOG.map((s) => (
                <option key={s.key} value={s.key}>
                  {lang === 'ta' ? s.titleTa : s.titleEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-rose-950 mb-1">
              {lang === 'ta' ? 'மதிப்பீடு (Stars)' : 'Rating'}
            </label>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setForm({ ...form, rating: star })}
                  className="p-1 hover:scale-125 transition"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= form.rating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-rose-950 mb-1">
              {lang === 'ta' ? 'உங்கள் கருத்து *' : 'Your Review *'}
            </label>
            <textarea
              required
              rows={3}
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
              placeholder={lang === 'ta' ? 'பூ அலங்காரம் & டெலிவரி பற்றி எழுதுங்கள்...' : 'Share your experience...'}
              className="w-full px-3.5 py-2 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 text-white font-extrabold shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            {submitting ? '...' : t.reviews.submit}
          </button>
        </form>

        {/* Review Cards */}
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-5">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="p-6 rounded-3xl bg-white shadow-lg border-2 border-amber-100 hover:border-orange-300 transition space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-500" />
                  ))}
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700">
                  {r.location}
                </span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                “{lang === 'ta' && r.commentTa ? r.commentTa : r.comment}”
              </p>
              <div className="pt-2 border-t border-amber-100 flex items-center justify-between">
                <div className="font-bold text-rose-950 text-sm">{r.customerName}</div>
                <div className="text-[11px] text-gray-400">
                  {new Date(r.createdAt).toLocaleDateString('en-IN')}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
