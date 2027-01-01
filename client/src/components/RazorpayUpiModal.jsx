import { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Smartphone, Banknote } from 'lucide-react';
import api from '../services/api';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

function maskPhone(phone = '') {
  const digits = String(phone).replace(/[^\d]/g, '').slice(-10);
  if (digits.length < 4) return `+91-${digits}`;
  return `+91-XXXXXX${digits.slice(-4)}`;
}

function getServiceTitle(key) {
  return SERVICES_CATALOG.find((s) => s.key === key)?.titleEn || key || 'Flower Booking';
}

export function isValidPhone10(p) {
  return /^\d{10}$/.test(String(p || '').replace(/[^\d]/g, '').slice(-10));
}

export function isValidUpiId(v) {
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(String(v || '').trim());
}

/**
 * Reusable Guna-Tours-style Razorpay UPI Checkout Modal (PhonePe & Google Pay ONLY).
 * ZERO Cards, ZERO NetBanking, ZERO "International cards are not supported" errors!
 */
export default function RazorpayUpiModal({
  open,
  order,
  razorpayOrderId: initialOrderId,
  initialUpiApp = 'PhonePe',
  initialUpiPhone = '',
  initialUpiId = '',
  startAtConfirm = false,
  onClose,
  onPaid,
}) {
  const [step, setStep] = useState(startAtConfirm ? 'confirm' : 'input');
  const [selectedMethod, setSelectedMethod] = useState('RAZORPAY_UPI');
  const [upiApp, setUpiApp] = useState(initialUpiApp || 'PhonePe');
  const [upiPhone, setUpiPhone] = useState(
    String(initialUpiPhone || order?.phone || '').replace(/[^\d]/g, '').slice(-10)
  );
  const [upiId, setUpiId] = useState(initialUpiId || order?.upiId || '');
  const [rzpOrderId, setRzpOrderId] = useState(initialOrderId || order?.razorpayOrderId || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedData, setConfirmedData] = useState(null);

  if (!open || !order) return null;

  const cleanDigits = upiPhone.replace(/[^\d]/g, '').slice(-10);
  const phoneOk = /^\d{10}$/.test(cleanDigits);
  const upiOk = isValidUpiId(upiId);
  const missingCount = (phoneOk ? 0 : 1) + (upiOk ? 0 : 1);

  const handleAutoFill = () => {
    const base = phoneOk ? cleanDigits : String(order.phone || '9876543210').replace(/[^\d]/g, '').slice(-10);
    setUpiPhone(base);
    setUpiId(upiApp === 'Google Pay (GPay)' ? `${base}@okaxis` : `${base}@ybl`);
    setError('');
  };

  const handleSwitchToCod = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/payments/switch-cod', { bookingId: order.bookingId });
      setConfirmedData({ order: data.order, logs: data.dispatchLogs || [], isCod: true });
      setStep('confirmed');
      if (onPaid) onPaid(data.order, data.dispatchLogs || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not switch to COD.');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToConfirm = async () => {
    if (missingCount > 0) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/payments/create-razorpay-order', {
        bookingId: order.bookingId,
        upiApp,
        upiId: upiId.trim(),
      });
      setRzpOrderId(data.razorpayOrderId);
      setStep('confirm');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not initialize UPI payment.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalizePayment = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/payments/verify', {
        bookingId: order.bookingId,
        razorpay_order_id: rzpOrderId || order.razorpayOrderId,
        upiApp,
        upiId: upiId.trim(),
      });
      setConfirmedData({ order: data.order, logs: data.dispatchLogs || [] });
      setStep('confirmed');
      if (onPaid) onPaid(data.order, data.dispatchLogs || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Payment verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const amountStr = Number(order.budgetAmount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl bg-white border-4 border-amber-400 my-auto">
        {/* Top Header */}
        <div className="festive-gradient text-white px-5 py-4 flex items-center justify-between">
          <div>
            {step === 'confirmed' ? (
              <>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold tracking-wide mb-1">
                  BOOKING CONFIRMED
                </span>
                <h3 className="font-tamil font-extrabold text-xl">
                  BOOKING {confirmedData?.order?.bookingId || order.bookingId} CONFIRMED
                </h3>
              </>
            ) : (
              <>
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-amber-200 text-[10px] font-extrabold tracking-wider mb-1">
                  <ShieldCheck className="w-3 h-3" /> RAZORPAY SECURE CHECKOUT (UPI ONLY)
                </div>
                <h3 className="font-tamil font-extrabold text-xl">
                  PAY ₹{amountStr} • {order.bookingId}
                </h3>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold">
              {error}
            </div>
          )}

          {/* STEP 1: Choose Payment Method (UPI Pay OR Switch to COD!) + Validated Phone & UPI ID */}
          {step === 'input' && (
            <div className="space-y-4">
              {/* Payment Method Switcher so customer can change between UPI & COD on Re-Pay! */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedMethod('RAZORPAY_UPI')}
                  className={`p-3 rounded-xl border-2 text-xs font-extrabold flex flex-col items-center gap-1 transition ${
                    selectedMethod === 'RAZORPAY_UPI'
                      ? 'bg-rose-950 text-white border-rose-950 shadow'
                      : 'bg-white text-gray-800 border-amber-200 hover:border-rose-400'
                  }`}
                >
                  <Smartphone className="w-5 h-5" />
                  <span>UPI Pay (PhonePe / GPay)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMethod('COD')}
                  className={`p-3 rounded-xl border-2 text-xs font-extrabold flex flex-col items-center gap-1 transition ${
                    selectedMethod === 'COD'
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow'
                      : 'bg-white text-gray-800 border-amber-200 hover:border-emerald-400'
                  }`}
                >
                  <Banknote className="w-5 h-5" />
                  <span>Cash on Delivery (COD)</span>
                </button>
              </div>

              {selectedMethod === 'COD' ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-3 text-center">
                  <div className="font-bold text-sm text-emerald-950">
                    Switch Booking {order.bookingId} to Cash on Delivery (COD)
                  </div>
                  <p className="text-xs text-emerald-800">
                    Pay <b>₹{amountStr}</b> in cash/UPI when your fresh flowers are delivered. Status will immediately update to <b>Confirmed</b>!
                  </p>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSwitchToCod}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg"
                  >
                    {loading ? 'Updating...' : `Confirm COD Booking (₹${amountStr}) →`}
                  </button>
                </div>
              ) : (
              <>
              <div className="grid grid-cols-2 gap-2.5">
                {['PhonePe', 'Google Pay (GPay)'].map((app) => (
                  <button
                    key={app}
                    type="button"
                    onClick={() => {
                      setUpiApp(app);
                      if (upiId && upiId.includes('@')) {
                        const base = upiId.split('@')[0];
                        setUpiId(app === 'Google Pay (GPay)' ? `${base}@okaxis` : `${base}@ybl`);
                      }
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border-2 transition ${
                      upiApp === app
                        ? 'bg-rose-950 text-white border-rose-950 shadow'
                        : 'bg-white text-gray-800 border-amber-200 hover:border-rose-400'
                    }`}
                  >
                    {app}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-rose-950 text-white px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-bold text-amber-100">Payable via {upiApp}</span>
                <span className="text-xl font-extrabold text-amber-300">₹{amountStr}</span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    Registered Phone Number (+91) *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={upiPhone}
                    onChange={(e) => setUpiPhone(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                    placeholder="10-digit PhonePe / GPay mobile"
                    className={`w-full px-3.5 py-2.5 rounded-xl border-2 outline-none text-sm font-semibold ${
                      phoneOk ? 'border-emerald-500 bg-emerald-50/40' : 'border-amber-200 focus:border-rose-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-rose-950 mb-1">
                    UPI ID / VPA *
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value.trim())}
                      placeholder={upiApp === 'Google Pay (GPay)' ? 'e.g. 9876543210@okaxis' : 'e.g. 9876543210@ybl'}
                      className={`flex-1 px-3.5 py-2.5 rounded-xl border-2 outline-none text-sm ${
                        upiOk ? 'border-emerald-500 bg-emerald-50/40' : 'border-amber-200 focus:border-rose-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleAutoFill}
                      className="px-3.5 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-amber-200 text-xs font-extrabold shrink-0"
                    >
                      Auto-Fill
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900 text-white p-3.5 space-y-2">
                {missingCount > 0 && (
                  <div className="text-[11px] text-amber-200 font-semibold">
                    Complete {missingCount} required field(s) accurately to unlock payment.
                  </div>
                )}
                <button
                  type="button"
                  disabled={missingCount > 0 || loading}
                  onClick={handleProceedToConfirm}
                  className={`w-full py-3 rounded-xl font-extrabold text-sm transition ${
                    missingCount > 0 || loading
                      ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-400 to-orange-500 text-rose-950 hover:scale-[1.01] shadow-lg'
                  }`}
                >
                  {loading
                    ? 'Preparing Razorpay UPI...'
                    : `Pay ₹${amountStr} via ${upiApp} (Razorpay) →`}
                </button>
              </div>
              </>
              )}
            </div>
          )}

          {/* STEP 2: Confirm Payment Request (exact Guna-Tours-style screen!) */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-sm text-gray-800">
                <div>
                  <span className="font-bold text-rose-950">Razorpay Order ID:</span>{' '}
                  <span className="font-mono text-xs">{rzpOrderId || order.razorpayOrderId}</span>
                </div>
                <div>
                  <span className="font-bold text-rose-950">Service:</span>{' '}
                  {getServiceTitle(order.serviceType)} • {order.district}
                </div>
                <div>
                  <span className="font-bold text-rose-950">Amount Payable:</span>{' '}
                  <span className="font-extrabold text-rose-900">₹{amountStr}</span>
                </div>
                <div className="pt-2 border-t border-amber-200">
                  <span className="font-bold text-rose-950">UPI App:</span> {upiApp}
                </div>
                <div>
                  <span className="font-bold text-rose-950">Mobile:</span> {maskPhone(upiPhone || order.phone)} •{' '}
                  <span className="font-bold text-rose-950">UPI ID:</span> {upiId}
                </div>

                <div className="mt-3 p-3.5 rounded-xl bg-white border border-amber-300 text-xs text-gray-700 leading-relaxed flex items-start gap-2">
                  <Smartphone className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                  <span>
                    Payment request of <b>₹{amountStr}</b> sent to <b>{upiId}</b>. Click <b>OK</b> below
                    after approving on <b>{upiApp}</b> to finalize via Razorpay.
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleFinalizePayment}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-900 via-rose-800 to-orange-600 text-white font-extrabold text-sm shadow-xl hover:scale-[1.01] transition disabled:opacity-60"
              >
                {loading
                  ? 'Confirming Payment...'
                  : `OK — Confirm & Pay ₹${amountStr} via Razorpay`}
              </button>

              <button
                type="button"
                onClick={() => setStep('input')}
                className="w-full py-2 text-xs font-bold text-gray-500 hover:text-rose-800"
              >
                ← Change UPI App / ID
              </button>
            </div>
          )}

          {/* STEP 3: Booking Confirmed Receipt + Dispatch Log */}
          {step === 'confirmed' && confirmedData && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-sm text-gray-800">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold">
                  <CheckCircle2 className="w-5 h-5" />
                  {confirmedData.isCod
                    ? 'Status: Confirmed (Cash on Delivery - Pay at Delivery)'
                    : `Status: Paid via Razorpay (${confirmedData.order.upiApp || upiApp})`}
                </div>
                <div>
                  <span className="font-bold">Customer:</span> {confirmedData.order.customerName} (+91-{String(confirmedData.order.phone).replace(/[^\d]/g, '').slice(-10)})
                </div>
                <div>
                  <span className="font-bold">Service:</span> {getServiceTitle(confirmedData.order.serviceType)} • {confirmedData.order.district}
                </div>
                <div>
                  <span className="font-bold">Total Amount:</span> <b>₹{amountStr}</b>
                </div>
                {confirmedData.order.razorpayPaymentId && (
                  <div>
                    <span className="font-bold">Razorpay Payment ID:</span>{' '}
                    <span className="font-mono text-xs">{confirmedData.order.razorpayPaymentId}</span>
                  </div>
                )}

                {confirmedData.logs.length > 0 && (
                  <div className="pt-3 border-t border-emerald-200">
                    <div className="font-extrabold text-xs text-rose-950 mb-1.5">
                      Email, Telegram &amp; SMS Dispatch Log:
                    </div>
                    <ul className="space-y-1 text-xs">
                      {confirmedData.logs.map((l) => (
                        <li key={l._id} className="font-medium">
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

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-700 to-orange-500 text-white font-extrabold text-sm shadow-lg"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
