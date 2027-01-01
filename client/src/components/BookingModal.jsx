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
import { launchRazorpayPayment } from '../services/payment';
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
    upiApp: 'Google Pay (GPay)',
    upiId: '',
    upiPhone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [simModalData, setSimModalData] = useState(null);
  const [simApp, setSimApp] = useState('Google Pay (GPay)');

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        serviceType: defaultService || prev.serviceType || 'marriage_decor',
        offerCode: defaultOfferCode !== undefined ? defaultOfferCode : prev.offerCode,
      }));
      setCreatedOrder(null);
      setSimModalData(null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        ...form,
        budgetAmount: baseEstimate,
      });
      const order = data.order;

      // Cash on Delivery finishes immediately
      if (form.paymentMethod === 'COD') {
        setCreatedOrder(order);
        if (onSuccess) onSuccess(order);
        return;
      }

      // Online Payment via Razorpay (UPI: GPay, PhonePe)
      await launchRazorpayPayment(order.bookingId, {
        upiApp: form.upiApp,
        upiId: form.upiId,
        upiPhone: form.upiPhone || form.phone,
        onSuccess: (paidOrder) => {
          setCreatedOrder(paidOrder);
          if (onSuccess) onSuccess(paidOrder);
        },
        onCancel: () => {
          setCreatedOrder(order);
        },
        onSimulation: (simData) => {
          setSimModalData({ ...simData, order });
        },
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

  const confirmSimulatedPayment = async () => {
    if (!simModalData) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/payments/verify', {
        bookingId: simModalData.bookingId,
        razorpay_order_id: simModalData.razorpayOrderId,
        razorpay_payment_id: `pay_sim_${Date.now()}`,
        simulated: true,
      });
      setSimModalData(null);
      setCreatedOrder(data.order);
      if (onSuccess) onSuccess(data.order);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not confirm test payment');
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
                ? 'UPI (GPay / PhonePe) • Razorpay • Cash on Delivery'
                : 'UPI (GPay / PhonePe) • Razorpay • Cash on Delivery'}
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
          {/* Test / Simulation UPI Modal (shown ONLY until Razorpay live keys are added) */}
          {simModalData ? (
            <div className="py-4 space-y-4 text-center">
              <div className="inline-block px-3 py-1 rounded-full bg-amber-100 border border-amber-400 text-amber-900 text-xs font-extrabold">
                TEST / DEMO PAYMENT MODE (Add Razorpay keys in Render for real money)
              </div>
              <h3 className="font-tamil font-extrabold text-2xl text-rose-950">
                Pay ₹{simModalData.order.budgetAmount.toLocaleString('en-IN')} via UPI
              </h3>
              <p className="text-xs text-gray-600">
                Booking ID: <b>{simModalData.bookingId}</b> • Choose UPI App to simulate:
              </p>
              <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
                {['Google Pay (GPay)', 'PhonePe', 'Paytm UPI'].map((app) => (
                  <button
                    key={app}
                    type="button"
                    onClick={() => setSimApp(app)}
                    className={`p-3 rounded-xl border-2 text-xs font-extrabold transition ${
                      simApp === app
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow'
                        : 'border-gray-200 bg-white text-gray-700'
                    }`}
                  >
                    {app}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={confirmSimulatedPayment}
                  className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-lg text-sm"
                >
                  {submitting ? 'Verifying...' : `✅ Simulate Paid via ${simApp}`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimModalData(null);
                    setCreatedOrder(simModalData.order);
                  }}
                  className="px-5 py-3 rounded-2xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-sm"
                >
                  Pay Later
                </button>
              </div>
            </div>
          ) : createdOrder ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h3 className="font-tamil font-extrabold text-2xl text-emerald-800">
                {createdOrder.paymentStatus === 'Paid'
                  ? lang === 'ta'
                    ? 'பணம் & முன்பதிவு வெற்றி! 🎉'
                    : 'Payment & Booking Confirmed! 🎉'
                  : lang === 'ta'
                    ? 'முன்பதிவு வெற்றி பெற்றது! 🎉'
                    : 'Booking Received! 🎉'}
              </h3>
              <div className="inline-block px-5 py-2 rounded-2xl bg-amber-100 border-2 border-amber-400 text-rose-950 font-extrabold text-xl tracking-wider">
                {createdOrder.bookingId}
              </div>

              <div className="flex flex-wrap justify-center gap-2 text-xs font-extrabold">
                <span className="px-3 py-1 rounded-full bg-white border border-gray-300 text-gray-800">
                  Method:{' '}
                  {createdOrder.paymentMethod === 'COD'
                    ? 'Cash on Delivery (COD)'
                    : 'UPI / Razorpay'}
                </span>
                <span
                  className={`px-3 py-1 rounded-full ${
                    createdOrder.paymentStatus === 'Paid'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-200 text-amber-950'
                  }`}
                >
                  Payment: {createdOrder.paymentStatus || 'Pending'}
                </span>
              </div>

              {createdOrder.razorpayPaymentId && (
                <p className="text-xs text-gray-500 font-mono">
                  Payment Ref: {createdOrder.razorpayPaymentId}
                </p>
              )}

              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-left text-sm space-y-1.5 max-w-md mx-auto">
                <div className="flex items-center gap-2 text-orange-800 font-bold">
                  <BellRing className="w-4 h-4" />
                  {lang === 'ta' ? 'தானியங்கி நினைவூட்டல் இயக்கப்பட்டது:' : 'Automatic Alerts Activated:'}
                </div>
                <p className="text-gray-700 text-xs">
                  • Instant confirmation sent to shop owner &amp; your phone/email.<br />
                  • Auto Email + SMS reminder scheduled for <b>3 days, 2 days &amp; 1 day</b> before{' '}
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

              {/* Payment Method Selector: Razorpay UPI (PhonePe / GPay) + COD */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-rose-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  {lang === 'ta' ? 'கட்டணம் செலுத்தும் முறை *' : 'Choose Payment Method *'}
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'RAZORPAY_UPI' })}
                    className={`p-3.5 rounded-2xl border-2 text-left transition flex items-start gap-3 ${
                      form.paymentMethod === 'RAZORPAY_UPI'
                        ? 'border-rose-600 bg-rose-50 shadow-md'
                        : 'border-amber-200 bg-white hover:border-amber-400'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-rose-950">
                        {lang === 'ta' ? 'UPI (GPay / PhonePe)' : 'UPI (GPay / PhonePe)'}
                      </div>
                      <div className="text-[11px] text-gray-600 mt-0.5">
                        {lang === 'ta'
                          ? 'Google Pay / PhonePe மூலம் உடனடி பணம்'
                          : 'Instant payment via Google Pay or PhonePe'}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                          GPay
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold">
                          PhonePe
                        </span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: 'COD' })}
                    className={`p-3.5 rounded-2xl border-2 text-left transition flex items-start gap-3 ${
                      form.paymentMethod === 'COD'
                        ? 'border-emerald-600 bg-emerald-50 shadow-md'
                        : 'border-amber-200 bg-white hover:border-amber-400'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-emerald-600 text-white shrink-0">
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-emerald-950">
                        {lang === 'ta' ? 'நேரில் பணம் (COD)' : 'Cash on Delivery (COD)'}
                      </div>
                      <div className="text-[11px] text-gray-600 mt-0.5">
                        {lang === 'ta'
                          ? 'பூ டெலிவரியின் போது பணம் செலுத்தலாம்'
                          : 'Pay cash / UPI when fresh flowers arrive'}
                      </div>
                    </div>
                  </button>
                </div>

                {/* Interactive UPI App & Phone/UPI ID Input Panel */}
                {form.paymentMethod === 'RAZORPAY_UPI' && (
                  <div className="p-4 rounded-2xl bg-purple-50/80 border-2 border-purple-200 space-y-3">
                    <div className="text-xs font-extrabold text-purple-950">
                      {lang === 'ta'
                        ? 'உங்கள் UPI ஆப்பை தேர்ந்தெடுக்கவும் & எண் / UPI ID உள்ளிடவும்:'
                        : 'Select your UPI App & enter Mobile Number / UPI ID:'}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {['Google Pay (GPay)', 'PhonePe'].map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setForm({ ...form, upiApp: app })}
                          className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border-2 transition ${
                            form.upiApp === app
                              ? app.includes('GPay')
                                ? 'bg-blue-600 text-white border-blue-700 shadow'
                                : 'bg-purple-700 text-white border-purple-800 shadow'
                              : 'bg-white text-gray-800 border-purple-200 hover:border-purple-400'
                          }`}
                        >
                          {app === 'Google Pay (GPay)' ? '💙 Google Pay (GPay)' : '💜 PhonePe'}
                        </button>
                      ))}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-purple-950 mb-1">
                          {lang === 'ta'
                            ? `${form.upiApp} மொபைல் எண்`
                            : `${form.upiApp} Mobile Number`}
                        </label>
                        <input
                          type="tel"
                          value={form.upiPhone || form.phone}
                          onChange={(e) => setForm({ ...form, upiPhone: e.target.value })}
                          placeholder="9876543210"
                          className="w-full px-3 py-2 rounded-xl border-2 border-purple-200 focus:border-purple-600 outline-none bg-white text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-purple-950 mb-1">
                          {lang === 'ta' ? 'UPI ID (விருப்பமானது)' : 'UPI ID (optional)'}
                        </label>
                        <input
                          value={form.upiId}
                          onChange={(e) => setForm({ ...form, upiId: e.target.value.trim() })}
                          placeholder={
                            form.upiApp.includes('GPay')
                              ? 'yourname@okaxis'
                              : '9876543210@ybl'
                          }
                          className="w-full px-3 py-2 rounded-xl border-2 border-purple-200 focus:border-purple-600 outline-none bg-white text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}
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
                      ? 'செயல்படுகிறது...'
                      : 'Processing...'
                    : form.paymentMethod === 'RAZORPAY_UPI'
                      ? lang === 'ta'
                        ? `UPI மூலம் ₹${finalEstimate.toLocaleString('en-IN')} செலுத்துக`
                        : `Pay ₹${finalEstimate.toLocaleString('en-IN')} (UPI/GPay)`
                      : lang === 'ta'
                        ? 'COD முன்பதிவு உறுதி செய்க'
                        : 'Confirm COD Booking'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
