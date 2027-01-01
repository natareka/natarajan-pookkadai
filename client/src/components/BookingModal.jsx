import { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  MapPin,
  CheckCircle2,
  BellRing,
  Tag,
  Smartphone,
  Banknote,
  ShieldCheck,
} from 'lucide-react';
import api from '../services/api';
import RazorpayUpiModal, { isValidUpiId } from './RazorpayUpiModal';
import { useLanguage } from '../context/LanguageContext';
import { SERVICES_CATALOG, TAMIL_NADU_DISTRICTS } from '../data/tamilNaduDistricts';

export default function BookingModal({
  open,
  onClose,
  defaultService,
  defaultOfferCode,
  offers = [],
  onSuccess,
}) {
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
    paymentMethod: 'RAZORPAY_UPI',
    upiApp: 'PhonePe',
    upiPhone: '',
    upiId: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [dispatchLogs, setDispatchLogs] = useState([]);
  const [upiCheckout, setUpiCheckout] = useState(null); // { order, razorpayOrderId }

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        serviceType: defaultService || prev.serviceType || 'marriage_decor',
        offerCode: defaultOfferCode !== undefined ? defaultOfferCode : prev.offerCode,
      }));
      setCreatedOrder(null);
      setDispatchLogs([]);
      setUpiCheckout(null);
      setError('');
    }
  }, [open, defaultService, defaultOfferCode]);

  if (!open) return null;

  const selectedService =
    SERVICES_CATALOG.find((s) => s.key === form.serviceType) || SERVICES_CATALOG[0];
  const baseEstimate = selectedService.price * Math.max(1, Number(form.quantity) || 1);
  const matchedOffer = offers.find(
    (o) => o.code.toUpperCase() === (form.offerCode || '').toUpperCase().trim() && o.isActive
  );
  const discount = matchedOffer
    ? Math.round((baseEstimate * matchedOffer.discountPercent) / 100)
    : 0;
  const finalEstimate = Math.max(0, baseEstimate - discount);
  const finalEstimateStr = finalEstimate.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Strict Guna-Tours-style UPI validation (PhonePe / GPay)
  const effectiveUpiPhone = (form.upiPhone || form.phone || '').replace(/[^\d]/g, '').slice(-10);
  const upiPhoneOk = /^\d{10}$/.test(effectiveUpiPhone);
  const upiIdOk = isValidUpiId(form.upiId);
  const upiMissing =
    form.paymentMethod === 'RAZORPAY_UPI' ? (upiPhoneOk ? 0 : 1) + (upiIdOk ? 0 : 1) : 0;

  const handleAutoFillUpi = () => {
    const basePhone = (form.upiPhone || form.phone || '9876543210').replace(/[^\d]/g, '').slice(-10);
    setForm((prev) => ({
      ...prev,
      upiPhone: basePhone,
      upiId: prev.upiApp === 'Google Pay (GPay)' ? `${basePhone}@okaxis` : `${basePhone}@ybl`,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (upiMissing > 0) {
      setError('Please enter a valid 10-digit PhonePe/GPay phone number and UPI ID (or click Auto-Fill).');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        ...form,
        upiPhone: effectiveUpiPhone,
        budgetAmount: baseEstimate,
      });
      const order = data.order;
      // Save last phone so Pre-Booking page auto-loads customer's orders
      if (order?.phone) {
        localStorage.setItem('np_last_phone', order.phone);
      }

      // Cash on Delivery is IMMEDIATELY Confirmed!
      if (form.paymentMethod === 'COD') {
        setCreatedOrder(order);
        setDispatchLogs(data.dispatchLogs || []);
        if (onSuccess) onSuccess(order);
        return;
      }

      // UPI Pay (PhonePe / GPay) -> create Razorpay order & open validated Guna-style Checkout modal!
      const { data: rzpData } = await api.post('/payments/create-razorpay-order', {
        bookingId: order.bookingId,
        upiApp: form.upiApp,
        upiId: form.upiId.trim(),
      });
      setUpiCheckout({
        order,
        razorpayOrderId: rzpData.razorpayOrderId,
      });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          'Booking failed. Please check backend connection.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Screen 2 & 3 when UPI payment is in progress
  if (upiCheckout) {
    return (
      <RazorpayUpiModal
        open={true}
        order={upiCheckout.order}
        razorpayOrderId={upiCheckout.razorpayOrderId}
        initialUpiApp={form.upiApp}
        initialUpiPhone={effectiveUpiPhone}
        initialUpiId={form.upiId}
        startAtConfirm={true}
        onPaid={(paidOrder, logs) => {
          if (onSuccess) onSuccess(paidOrder);
          setDispatchLogs(logs || []);
        }}
        onClose={() => {
          setUpiCheckout(null);
          onClose();
        }}
      />
    );
  }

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
                ? 'UPI Pay (PhonePe & Google Pay) • Cash on Delivery (COD)'
                : 'UPI Pay (PhonePe & Google Pay) • Cash on Delivery (COD)'}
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
          {/* COD Booking Confirmed Receipt (Screen 3) */}
          {createdOrder ? (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold tracking-wide">
                  BOOKING CONFIRMED
                </span>
                <h3 className="font-tamil font-extrabold text-2xl text-rose-950">
                  BOOKING {createdOrder.bookingId} CONFIRMED
                </h3>
              </div>

              <div className="p-4 rounded-2xl bg-white border-2 border-emerald-200 space-y-2 text-sm text-gray-800">
                <div>
                  <span className="font-bold">Order Status:</span>{' '}
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 text-xs font-extrabold">
                    {createdOrder.status}
                  </span>
                </div>
                <div>
                  <span className="font-bold">Payment:</span>{' '}
                  <b>Cash on Delivery (COD)</b> — Pay cash/UPI when fresh flowers arrive
                </div>
                <div>
                  <span className="font-bold">Customer:</span> {createdOrder.customerName} (+91-{String(createdOrder.phone).replace(/[^\d]/g, '').slice(-10)})
                </div>
                <div>
                  <span className="font-bold">Service &amp; District:</span>{' '}
                  {selectedService.titleEn} • {createdOrder.district}
                </div>
                <div>
                  <span className="font-bold">Event Date:</span>{' '}
                  {new Date(createdOrder.eventDate).toLocaleDateString('en-IN')} at {createdOrder.eventTime}
                </div>
                <div>
                  <span className="font-bold">Total Amount:</span> <b>₹{finalEstimateStr}</b>
                </div>

                {dispatchLogs.length > 0 && (
                  <div className="pt-3 border-t border-emerald-100">
                    <div className="font-extrabold text-xs text-rose-950 mb-1.5">
                      Email, Telegram &amp; SMS Dispatch Log:
                    </div>
                    <ul className="space-y-1 text-xs">
                      {dispatchLogs.map((l) => (
                        <li key={l._id}>
                          • <b className="uppercase">{l.channel}</b> ({l.type}) → {l.recipient}{' '}
                          <span
                            className={`font-extrabold ${
                              l.status === 'sent'
                                ? 'text-emerald-700'
                                : l.status === 'failed'
                                  ? 'text-rose-600'
                                  : 'text-amber-700'
                            }`}
                          >
                            [{l.status}]
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3 text-xs text-orange-900 flex items-center gap-2">
                <BellRing className="w-4 h-4 shrink-0" />
                Auto Email, Telegram &amp; SMS alerts scheduled <b>3, 2 &amp; 1 day</b> before your event!
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 text-white font-extrabold shadow-lg hover:scale-[1.01] transition"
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
                    {lang === 'ta' ? 'மொபைல் எண் (SMS) *' : 'Mobile Number *'}
                  </label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value.replace(/[^\d]/g, '').slice(0, 10) })
                    }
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
                        {lang === 'ta'
                          ? `${s.titleTa} (${s.priceLabelTa})`
                          : `${s.titleEn} (${s.priceLabelEn})`}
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
                  placeholder={
                    lang === 'ta' ? 'மண்டபம் / கோவில் / வீட்டு முகவரி...' : 'Hall / Temple / House address...'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-amber-200 focus:border-orange-500 outline-none bg-white"
                />
              </div>

              {/* SELECT PAYMENT METHOD (VALIDATED RAZORPAY UPI & COD ONLY — NO CARDS / NO NETBANKING!) */}
              <div className="space-y-3 pt-1">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-rose-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  {lang === 'ta'
                    ? 'கட்டணம் செலுத்தும் முறை (UPI & COD மட்டும்)'
                    : 'SELECT PAYMENT METHOD (VALIDATED RAZORPAY UPI & COD)'}
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'RAZORPAY_UPI' })}
                    className={`p-3.5 rounded-2xl border-2 text-center transition flex flex-col items-center gap-1 ${
                      form.paymentMethod === 'RAZORPAY_UPI'
                        ? 'bg-rose-950 text-white border-rose-950 shadow-lg'
                        : 'bg-white text-gray-800 border-amber-200 hover:border-rose-400'
                    }`}
                  >
                    <Smartphone className="w-6 h-6" />
                    <div className="font-extrabold text-sm">UPI Pay</div>
                    <div className={`text-[11px] ${form.paymentMethod === 'RAZORPAY_UPI' ? 'text-amber-200' : 'text-gray-500'}`}>
                      PhonePe • GPay
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'COD' })}
                    className={`p-3.5 rounded-2xl border-2 text-center transition flex flex-col items-center gap-1 ${
                      form.paymentMethod === 'COD'
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-lg'
                        : 'bg-white text-gray-800 border-amber-200 hover:border-emerald-400'
                    }`}
                  >
                    <Banknote className="w-6 h-6" />
                    <div className="font-extrabold text-sm">Cash on Delivery</div>
                    <div className={`text-[11px] ${form.paymentMethod === 'COD' ? 'text-emerald-100' : 'text-gray-500'}`}>
                      Pay at Delivery
                    </div>
                  </button>
                </div>

                {/* Guna-Tours-Style Instant UPI Checkout Panel (PhonePe & GPay ONLY!) */}
                {form.paymentMethod === 'RAZORPAY_UPI' && (
                  <div className="p-4 rounded-2xl bg-white border-2 border-rose-200 space-y-3 shadow-sm">
                    <div className="text-xs text-gray-600">
                      <b>Razorpay Instant UPI Checkout:</b> Select PhonePe or Google Pay (GPay), enter your
                      registered mobile number &amp; UPI ID, verify the payable amount, and click OK to pay via Razorpay.
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {['PhonePe', 'Google Pay (GPay)'].map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              upiApp: app,
                              upiId: prev.upiId.includes('@')
                                ? `${prev.upiId.split('@')[0]}@${app === 'Google Pay (GPay)' ? 'okaxis' : 'ybl'}`
                                : prev.upiId,
                            }))
                          }
                          className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border-2 transition ${
                            form.upiApp === app
                              ? 'bg-rose-950 text-white border-rose-950 shadow'
                              : 'bg-amber-50/40 text-gray-800 border-amber-200 hover:border-rose-400'
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-xl bg-rose-950 text-white px-4 py-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-100">
                        Payable via {form.upiApp}
                      </span>
                      <span className="text-lg font-extrabold text-amber-300">
                        ₹{finalEstimateStr}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-rose-950 mb-1">
                          Registered Phone Number (+91) *
                        </label>
                        <input
                          type="tel"
                          maxLength={10}
                          value={form.upiPhone || form.phone}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              upiPhone: e.target.value.replace(/[^\d]/g, '').slice(0, 10),
                            })
                          }
                          placeholder="10-digit PhonePe / GPay mobile"
                          className={`w-full px-3 py-2 rounded-xl border-2 outline-none text-sm font-semibold ${
                            upiPhoneOk
                              ? 'border-emerald-500 bg-emerald-50/40'
                              : 'border-amber-200 focus:border-rose-500'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-rose-950 mb-1">
                          UPI ID / VPA *
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            value={form.upiId}
                            onChange={(e) => setForm({ ...form, upiId: e.target.value.trim() })}
                            placeholder={
                              form.upiApp === 'Google Pay (GPay)'
                                ? 'e.g. 9876543210@okaxis'
                                : 'e.g. 9876543210@ybl'
                            }
                            className={`flex-1 min-w-0 px-3 py-2 rounded-xl border-2 outline-none text-sm ${
                              upiIdOk
                                ? 'border-emerald-500 bg-emerald-50/40'
                                : 'border-amber-200 focus:border-rose-500'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={handleAutoFillUpi}
                            className="px-3 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-amber-200 text-[11px] font-extrabold shrink-0"
                          >
                            Auto-Fill
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Cancellation Policy Alert Banner (Pre-Booking 2-day + 50% vs Daily 1-hour!) */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-400 text-xs text-amber-950 leading-relaxed flex items-start gap-2.5">
                <BellRing className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                {form.serviceType === 'daily_flowers' ? (
                  <div>
                    <b className="text-rose-800">
                      {lang === 'ta'
                        ? 'தினசரி ஆர்டர் ரத்து விதி:'
                        : 'Daily / Regular Order Cancellation Policy:'}
                    </b>{' '}
                    {lang === 'ta'
                      ? 'டெலிவரிக்கு 1 மணி நேரம் முன்பு வரை எப்போது வேண்டுமானாலும் ஆன்லைனில் ரத்து செய்யலாம். அதன் பிறகு ரத்து பட்டன் நிறுத்தப்படும்.'
                      : 'You can cancel this daily/regular order anytime online until 1 hour before delivery.'}
                  </div>
                ) : (
                  <div>
                    <b className="text-rose-800">
                      {lang === 'ta'
                        ? 'முக்கிய அறிவிப்பு — முன்பதிவு ரத்து விதி:'
                        : 'Important — Pre-Booking Cancellation Alert:'}
                    </b>{' '}
                    {lang === 'ta'
                      ? 'இந்த ஆர்டரை டெலிவரி தேதிக்கு 2 நாட்கள் முன்பு வரை மட்டுமே ஆன்லைனில் ரத்து செய்யலாம்; அதன் பிறகு ரத்து பட்டன் நிறுத்தப்படும். 2 நாட்களுக்குள் தொலைபேசி மூலம் உரிமையாளரை தொடர்பு கொண்டு ரத்து செய்தால், பூ தயாரிப்பு செலவுக்காக பாதி தொகை (50%) மட்டுமே திருப்பித் தரப்படும்.'
                      : 'You can cancel this pre-booking order online until 2 days before your booked delivery date — after that, the Cancel button will be disabled. If you call the shop owner to cancel within 2 days, only 50% (half money) can be refunded to compensate for flower preparation loss.'}
                  </div>
                )}
              </div>

              {/* Submit Bar (Locked until UPI fields are valid!) */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
                {discount > 0 && (
                  <div className="text-xs text-emerald-300 font-bold">
                    🎉 Offer {matchedOffer.code} applied! You saved ₹{discount.toLocaleString('en-IN')}
                  </div>
                )}
                {upiMissing > 0 && (
                  <div className="text-[11px] text-amber-200 font-semibold">
                    Complete {upiMissing} required field(s) accurately to unlock submission (or click Auto-Fill).
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting || upiMissing > 0}
                  className={`w-full py-3.5 rounded-xl font-extrabold text-sm transition ${
                    submitting || upiMissing > 0
                      ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-600 text-white shadow-xl hover:scale-[1.01]'
                  }`}
                >
                  {submitting
                    ? 'Processing...'
                    : form.paymentMethod === 'RAZORPAY_UPI'
                      ? `Pay ₹${finalEstimateStr} via ${form.upiApp} (Razorpay) →`
                      : `Confirm COD Booking (₹${finalEstimateStr}) →`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
