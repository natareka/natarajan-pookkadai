import { useState, useEffect } from 'react';
import { X, Calendar, MapPin, CheckCircle2, BellRing, Tag } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { SERVICES_CATALOG, TAMIL_NADU_DISTRICTS } from '../data/tamilNaduDistricts';

export default function BookingModal({ open, onClose, defaultService, defaultOfferCode, offers = [], onSuccess }) {
  const { lang } = useLanguage();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    serviceType: defaultService || 'marriage_decor',
    packageName: 'Standard Fresh Package',
    eventDate: tomorrow,
    eventTime: '06:00 AM',
    district: 'Madurai',
    address: '',
    quantity: 1,
    offerCode: defaultOfferCode || '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        serviceType: defaultService || prev.serviceType || 'marriage_decor',
        offerCode: defaultOfferCode !== undefined ? defaultOfferCode : prev.offerCode,
      }));
      setCreatedOrder(null);
      setError('');
    }
  }, [open, defaultService, defaultOfferCode]);

  if (!open) return null;

  const selectedService = SERVICES_CATALOG.find((s) => s.key === form.serviceType) || SERVICES_CATALOG[0];
  const baseEstimate = selectedService.price * Math.max(1, Number(form.quantity) || 1);
  const matchedOffer = offers.find(
    (o) => o.code.toUpperCase() === (form.offerCode || '').toUpperCase().trim() && o.isActive
  );
  const discount = matchedOffer ? Math.round((baseEstimate * matchedOffer.discountPercent) / 100) : 0;
  const finalEstimate = Math.max(0, baseEstimate - discount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        ...form,
        budgetAmount: baseEstimate,
      });
      setCreatedOrder(data.order);
      if (onSuccess) onSuccess(data.order);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed. Please check backend connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#fffbf2] rounded-3xl shadow-2xl border-4 border-amber-400 overflow-hidden my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="festive-gradient text-white p-5 sm:p-6 flex items-center justify-between">
          <div>
            <h2 className="font-tamil font-extrabold text-2xl">
              {lang === 'ta' ? '🌸 பூ ஆர்டர் முன்பதிவு' : '🌸 Book Your Flower Order'}
            </h2>
            <p className="text-amber-100 text-xs sm:text-sm">
              {lang === 'ta'
                ? 'தமிழ்நாடு முழுவதும் டெலிவரி • 3, 2, 1 நாள் முன் தானியங்கி SMS/Email அலர்ட்'
                : 'All over Tamil Nadu • Auto 3, 2, 1 day before SMS & Email owner reminders'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {createdOrder ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h3 className="font-tamil font-extrabold text-2xl text-emerald-800">
                {lang === 'ta' ? 'முன்பதிவு வெற்றி பெற்றது! 🎉' : 'Booking Confirmed! 🎉'}
              </h3>
              <div className="inline-block px-5 py-2 rounded-2xl bg-amber-100 border-2 border-amber-400 text-rose-950 font-extrabold text-xl tracking-wider">
                {createdOrder.bookingId}
              </div>
              <p className="text-sm text-gray-700 max-w-md mx-auto">
                {lang === 'ta'
                  ? 'இந்த Booking ID-ஐ குறித்துக்கொள்ளவும். ஆர்டர் நிலையை பார்க்கவும் ரத்து செய்யவும் இது பயன்படும்.'
                  : 'Save this Booking ID to track your Pending/Confirmed status or cancel anytime.'}
              </p>
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-left text-sm space-y-1.5 max-w-md mx-auto">
                <div className="flex items-center gap-2 text-orange-800 font-bold">
                  <BellRing className="w-4 h-4" />
                  {lang === 'ta' ? 'தானியங்கி நினைவூட்டல் இயக்கப்பட்டது:' : 'Automatic Alerts Activated:'}
                </div>
                <p className="text-gray-700 text-xs">
                  • Instant confirmation sent to shop owner & your phone/email.<br />
                  • Auto Email + SMS reminder scheduled for <b>3 days, 2 days & 1 day</b> before{' '}
                  <b>{new Date(createdOrder.eventDate).toLocaleDateString('en-IN')}</b>.
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 text-white font-extrabold shadow-lg hover:scale-105 transition"
              >
                {lang === 'ta' ? 'சரி, மூடவும்' : 'Done'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-sm font-semibold">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    {lang === 'ta' ? 'உங்கள் பெயர் *' : 'Full Name *'}
                  </label>
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder={lang === 'ta' ? 'எ.கா: முருகேசன்' : 'e.g. Murugesan'}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    {lang === 'ta' ? 'மொபைல் எண் (SMS) *' : 'Mobile Number (SMS) *'}
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    {lang === 'ta' ? 'Email (விருப்பமானது)' : 'Email Address (optional)'}
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    {lang === 'ta' ? 'சேவை வகை *' : 'Service Category *'}
                  </label>
                  <select
                    value={form.serviceType}
                    onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white font-semibold"
                  >
                    {SERVICES_CATALOG.map((s) => (
                      <option key={s.key} value={s.key}>
                        {lang === 'ta' ? `${s.titleTa} (${s.priceLabelTa})` : `${s.titleEn} (${s.priceLabelEn})`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-orange-600" />
                    {lang === 'ta' ? 'நிகழ்ச்சி தேதி *' : 'Event Date *'}
                  </label>
                  <input
                    required
                    type="date"
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    {lang === 'ta' ? 'நேரம்' : 'Time'}
                  </label>
                  <input
                    value={form.eventTime}
                    onChange={(e) => setForm({ ...form, eventTime: e.target.value })}
                    placeholder="06:00 AM"
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    {lang === 'ta' ? 'எண்ணிக்கை' : 'Quantity'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-600" />
                    {lang === 'ta' ? 'மாவட்டம் (தமிழ்நாடு) *' : 'District (All TN) *'}
                  </label>
                  <select
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                  >
                    {TAMIL_NADU_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    {lang === 'ta' ? 'ஆஃபர் கூப்பன் கோட்' : 'Offer Coupon Code'}
                  </label>
                  <input
                    value={form.offerCode}
                    onChange={(e) => setForm({ ...form, offerCode: e.target.value.toUpperCase() })}
                    placeholder="WEDDING20 / TEMPLE15"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-emerald-500 outline-none bg-white uppercase font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-rose-950 mb-1">
                  {lang === 'ta' ? 'முழு முகவரி / மண்டபம் *' : 'Full Venue / Delivery Address *'}
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={lang === 'ta' ? 'மண்டபம் / கோவில் / வீட்டு முகவரி...' : 'Hall / Temple / House address...'}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-rose-950 mb-1">
                  {lang === 'ta' ? 'சிறப்பு குறிப்புகள்' : 'Special Floral Requirements'}
                </label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder={lang === 'ta' ? 'எ.கா: கூடுதல் மல்லிகை சரம், சிவப்பு ரோஜா...' : 'e.g. Extra jasmine strings, red lotus...'}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                />
              </div>

              {/* Price Summary */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-100 to-orange-100 border-2 border-amber-300 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-rose-900">
                    {lang === 'ta' ? 'தோராய தொகை (Estimated)' : 'Estimated Total'}
                  </div>
                  <div className="text-2xl font-extrabold text-rose-950">
                    ₹{finalEstimate.toLocaleString('en-IN')}
                    {discount > 0 && (
                      <span className="ml-2 text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                        Saved ₹{discount.toLocaleString('en-IN')} ({matchedOffer.code})
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 text-white font-extrabold shadow-xl hover:scale-105 disabled:opacity-60 transition"
                >
                  {submitting
                    ? lang === 'ta'
                      ? 'பதிவாகிறது...'
                      : 'Booking...'
                    : lang === 'ta'
                      ? 'முன்பதிவு உறுதி செய்க'
                      : 'Confirm Booking'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
