import { useState } from 'react';
import { Search, XCircle, Clock, CheckCircle2, Truck, AlertCircle, BellRing, Smartphone } from 'lucide-react';
import api from '../services/api';
import { launchRazorpayPayment } from '../services/payment';
import { useLanguage } from '../context/LanguageContext';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

const STATUS_BADGE = {
  Pending: { cls: 'bg-amber-100 text-amber-900 border-amber-400', icon: Clock },
  Confirmed: { cls: 'bg-blue-100 text-blue-900 border-blue-400', icon: CheckCircle2 },
  'In Progress': { cls: 'bg-purple-100 text-purple-900 border-purple-400', icon: Truck },
  Delivered: { cls: 'bg-emerald-100 text-emerald-900 border-emerald-400', icon: CheckCircle2 },
  Cancelled: { cls: 'bg-rose-100 text-rose-900 border-rose-400', icon: XCircle },
};

export default function OrderTracker() {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/orders/track?query=${encodeURIComponent(query.trim())}`);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not search orders.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (order) => {
    const phone = window.prompt(
      lang === 'ta'
        ? `ஆர்டர் ${order.bookingId}-ஐ ரத்து செய்ய பதிவு செய்த மொபைல் எண்ணை உள்ளிடவும்:`
        : `Enter the registered mobile number to cancel ${order.bookingId}:`
    );
    if (!phone) return;
    const reason =
      window.prompt(
        lang === 'ta' ? 'ரத்து செய்வதற்கான காரணம் (விருப்பமானது):' : 'Reason for cancellation (optional):'
      ) || 'Cancelled by customer';
    try {
      await api.patch(`/orders/cancel-by-customer/${order.bookingId}`, { phone, reason });
      alert(lang === 'ta' ? 'ஆர்டர் ரத்து செய்யப்பட்டது!' : 'Order cancelled successfully!');
      handleSearch();
    } catch (err) {
      alert(err.response?.data?.error || 'Cancellation failed');
    }
  };

  const getServiceTitle = (key) => {
    const found = SERVICES_CATALOG.find((s) => s.key === key);
    if (!found) return key;
    return lang === 'ta' ? found.titleTa : found.titleEn;
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border-2 border-amber-200 p-6 sm:p-8">
      <h3 className="font-tamil font-extrabold text-2xl sm:text-3xl text-rose-950">
        {t.track.title}
      </h3>
      <p className="text-sm text-gray-600 mt-1 mb-5">{t.track.subtitle}</p>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.track.placeholder}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border-2 border-amber-300 focus:border-rose-500 outline-none font-semibold"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-7 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 text-white font-extrabold shadow-lg hover:scale-105 transition"
        >
          {loading ? '...' : t.track.search}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {orders !== null && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-8 text-gray-500 font-medium">
              {lang === 'ta'
                ? 'இந்த எண் / Booking ID-க்கு ஆர்டர்கள் எதுவும் கிடைக்கவில்லை.'
                : 'No bookings found for that ID or phone number.'}
            </div>
          ) : (
            orders.map((order) => {
              const badge = STATUS_BADGE[order.status] || STATUS_BADGE.Pending;
              const Icon = badge.icon;
              return (
                <div
                  key={order._id}
                  className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-lg text-rose-950">{order.bookingId}</span>
                      <span className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-extrabold border ${badge.cls}`}>
                        <Icon className="w-3.5 h-3.5" />
                        {order.status}
                      </span>
                      {order.daysUntilEvent >= 0 && order.daysUntilEvent <= 3 && order.status !== 'Cancelled' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-600 text-white animate-pulse">
                          <BellRing className="w-3 h-3" />
                          {order.daysUntilEvent === 0
                            ? 'Today!'
                            : `${order.daysUntilEvent} day(s) left`}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-gray-800">
                      {getServiceTitle(order.serviceType)} • {order.district}
                    </div>
                    <div className="text-xs text-gray-600">
                      {order.customerName} | Event:{' '}
                      <b>{new Date(order.eventDate).toLocaleDateString('en-IN')}</b> ({order.eventTime}) | Amount:{' '}
                      <b>₹{order.budgetAmount}</b>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-gray-300 text-gray-700">
                        {order.paymentMethod === 'RAZORPAY_UPI' ? 'UPI / Razorpay' : 'COD'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          order.paymentStatus === 'Paid'
                            ? 'bg-emerald-600 text-white'
                            : order.paymentStatus === 'Failed'
                              ? 'bg-rose-600 text-white'
                              : 'bg-amber-200 text-amber-900'
                        }`}
                      >
                        Payment: {order.paymentStatus || 'Pending'}
                      </span>
                      {order.razorpayPaymentId && (
                        <span className="text-[10px] text-gray-500 font-mono">
                          Ref: {order.razorpayPaymentId}
                        </span>
                      )}
                    </div>
                    {order.cancelReason && (
                      <div className="text-xs text-rose-700 font-semibold">
                        Reason: {order.cancelReason}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 self-start md:self-center">
                    {order.paymentStatus !== 'Paid' &&
                      ['Pending', 'Confirmed'].includes(order.status) && (
                        <button
                          onClick={async () => {
                            try {
                              await launchRazorpayPayment(order.bookingId, {
                                onSuccess: () => {
                                  alert('Payment verified successfully! ✅');
                                  handleSearch();
                                },
                                onSimulation: async (simData) => {
                                  if (
                                    window.confirm(
                                      `Razorpay keys not set yet. Simulate UPI/GPay payment of ₹${order.budgetAmount} for ${order.bookingId}?`
                                    )
                                  ) {
                                    await api.post('/payments/verify', {
                                      bookingId: simData.bookingId,
                                      razorpay_order_id: simData.razorpayOrderId,
                                      razorpay_payment_id: `pay_sim_${Date.now()}`,
                                      simulated: true,
                                    });
                                    handleSearch();
                                  }
                                },
                              });
                            } catch (err) {
                              alert(err.response?.data?.error || err.message);
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow"
                        >
                          <Smartphone className="w-4 h-4" />
                          {lang === 'ta' ? 'UPI செலுத்துக' : 'Pay Now (UPI)'}
                        </button>
                      )}
                    {['Pending', 'Confirmed'].includes(order.status) && (
                      <button
                        onClick={() => handleCancel(order)}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow"
                      >
                        <XCircle className="w-4 h-4" />
                        {t.track.cancelBtn}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
