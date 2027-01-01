import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  XCircle,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
  BellRing,
  Smartphone,
  PhoneCall,
  Lock,
} from 'lucide-react';
import api from '../services/api';
import RazorpayUpiModal from './RazorpayUpiModal';
import { useLanguage } from '../context/LanguageContext';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

const STATUS_BADGE = {
  Pending: { cls: 'bg-amber-100 text-amber-900 border-amber-400', icon: Clock },
  Confirmed: { cls: 'bg-blue-100 text-blue-900 border-blue-400', icon: CheckCircle2 },
  'In Progress': { cls: 'bg-purple-100 text-purple-900 border-purple-400', icon: Truck },
  Delivered: { cls: 'bg-emerald-100 text-emerald-900 border-emerald-400', icon: CheckCircle2 },
  Cancelled: { cls: 'bg-rose-100 text-rose-900 border-rose-400', icon: XCircle },
};

export default function OrderTracker({ ownerPhone = '9876543210', showCategoryTabs = true }) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState(() => localStorage.getItem('np_last_phone') || '');
  const [orders, setOrders] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all' | 'prebooking' | 'daily'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [payingOrder, setPayingOrder] = useState(null);
  const [cancelReceipt, setCancelReceipt] = useState(null); // { order, logs }

  const cleanOwnerPhone = String(ownerPhone).replace(/[^\d]/g, '').slice(-10);

  const runSearch = useCallback(async (searchText) => {
    const q = String(searchText || '').trim();
    if (!q) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/orders/track?query=${encodeURIComponent(q)}`);
      setOrders(data.orders || []);
      localStorage.setItem('np_last_phone', q);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not search orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-load returning customer's orders if phone is saved
  useEffect(() => {
    const saved = localStorage.getItem('np_last_phone');
    if (saved) runSearch(saved);
  }, [runSearch]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    runSearch(query);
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
      const { data } = await api.patch(`/orders/cancel-by-customer/${order.bookingId}`, {
        phone,
        reason,
      });
      setCancelReceipt({ order: data.order, logs: data.dispatchLogs || [] });
      runSearch(query);
    } catch (err) {
      alert(err.response?.data?.error || 'Cancellation failed');
    }
  };

  const getServiceTitle = (key) => {
    const found = SERVICES_CATALOG.find((s) => s.key === key);
    if (!found) return key;
    return lang === 'ta' ? found.titleTa : found.titleEn;
  };

  const filteredOrders =
    orders === null
      ? null
      : orders.filter((o) => {
          if (categoryFilter === 'all') return true;
          const cat = o.orderCategory || (o.serviceType === 'daily_flowers' ? 'daily' : 'prebooking');
          return cat === categoryFilter;
        });

  return (
    <div className="bg-white rounded-3xl shadow-xl border-2 border-amber-200 p-6 sm:p-8 space-y-5">
      <div>
        <h3 className="font-tamil font-extrabold text-2xl sm:text-3xl text-rose-950">
          {t.track.title}
        </h3>
        <p className="text-sm text-gray-600 mt-1">{t.track.subtitle}</p>
      </div>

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

      {/* Category Filter Tabs: All / Pre-Booking / Daily Orders */}
      {showCategoryTabs && (
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', labelEn: 'All Orders', labelTa: 'அனைத்து ஆர்டர்கள்' },
            { id: 'prebooking', labelEn: 'Pre-Booking Orders (2-Day Cancel)', labelTa: 'முன்பதிவு ஆர்டர்கள் (2 நாள் விதி)' },
            { id: 'daily', labelEn: 'Daily / Regular Orders (1-Hr Cancel)', labelTa: 'தினசரி ஆர்டர்கள் (1 மணி விதி)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold border-2 transition ${
                categoryFilter === tab.id
                  ? 'bg-rose-950 text-amber-200 border-rose-950 shadow'
                  : 'bg-amber-50 text-rose-950 border-amber-200 hover:border-orange-400'
              }`}
            >
              {lang === 'ta' ? tab.labelTa : tab.labelEn}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Cancel Confirmation + Live Dispatch Log */}
      {cancelReceipt && (
        <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="font-extrabold text-sm text-rose-900">
              ❌ Order {cancelReceipt.order.bookingId} Cancelled — Alerts Sent!
            </div>
            <button
              onClick={() => setCancelReceipt(null)}
              className="text-rose-700 font-bold underline"
            >
              Dismiss
            </button>
          </div>
          {cancelReceipt.logs.length > 0 && (
            <ul className="space-y-1 text-gray-800">
              {cancelReceipt.logs.map((l) => (
                <li key={l._id}>
                  • <b className="uppercase">{l.channel}</b> → {l.recipient} ({l.recipientRole}){' '}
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
          )}
        </div>
      )}

      {filteredOrders !== null && (
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-500 font-medium">
              {lang === 'ta'
                ? 'இந்த எண் / பிரிவுக்கு ஆர்டர்கள் எதுவும் கிடைக்கவில்லை.'
                : 'No orders found for this search / category.'}
            </div>
          ) : (
            filteredOrders.map((order) => {
              const badge = STATUS_BADGE[order.status] || STATUS_BADGE.Pending;
              const Icon = badge.icon;
              const isDaily =
                order.orderCategory === 'daily' || order.serviceType === 'daily_flowers';
              const policy = order.cancellationPolicy || {
                canCancelOnline: !['Delivered', 'Cancelled'].includes(order.status),
                ruleEn: isDaily
                  ? 'Daily order: Cancel anytime until 1 hour before delivery.'
                  : 'Pre-booking: Cancel online until 2 days before event date.',
                ruleTa: isDaily
                  ? 'தினசரி ஆர்டர்: 1 மணி நேரம் முன்பு வரை ரத்து செய்யலாம்.'
                  : 'முன்பதிவு: 2 நாட்கள் முன்பு வரை ஆன்லைனில் ரத்து செய்யலாம்.',
              };

              return (
                <div
                  key={order._id}
                  className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-lg text-rose-950">{order.bookingId}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-extrabold border ${badge.cls}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {order.status}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            isDaily
                              ? 'bg-teal-100 text-teal-900'
                              : 'bg-purple-100 text-purple-900'
                          }`}
                        >
                          {isDaily
                            ? lang === 'ta'
                              ? 'தினசரி ஆர்டர்'
                              : 'Daily / Regular'
                            : lang === 'ta'
                              ? 'முன்பதிவு ஆர்டர்'
                              : 'Pre-Booking'}
                        </span>
                        {order.daysUntilEvent >= 0 &&
                          order.daysUntilEvent <= 3 &&
                          order.status !== 'Cancelled' && (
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
                        <b>{new Date(order.eventDate).toLocaleDateString('en-IN')}</b> ({order.eventTime}) |
                        Amount: <b>₹{order.budgetAmount}</b>
                      </div>
                      <div className="text-xs text-gray-500">Venue: {order.address}</div>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-gray-300 text-gray-700">
                          {order.paymentMethod === 'RAZORPAY_UPI'
                            ? `UPI (${order.upiApp || 'GPay/PhonePe'})`
                            : 'COD'}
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

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 self-start md:self-center">
                      {order.paymentStatus !== 'Paid' &&
                        ['Pending', 'Confirmed'].includes(order.status) && (
                          <button
                            onClick={() => setPayingOrder(order)}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow"
                          >
                            <Smartphone className="w-4 h-4" />
                            {lang === 'ta' ? 'பணம் / மாற்றம்' : 'Pay / Re-Pay'}
                          </button>
                        )}

                      {!['Delivered', 'Cancelled'].includes(order.status) &&
                        (policy.canCancelOnline ? (
                          <button
                            onClick={() => handleCancel(order)}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow"
                          >
                            <XCircle className="w-4 h-4" />
                            {t.track.cancelBtn}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="px-4 py-2 rounded-xl bg-gray-300 text-gray-600 text-xs font-extrabold flex items-center gap-1.5 cursor-not-allowed"
                            title={policy.ruleEn}
                          >
                            <Lock className="w-3.5 h-3.5" />
                            {lang === 'ta' ? 'ரத்து மூடப்பட்டது' : 'Cancel Disabled'}
                          </button>
                        ))}
                    </div>
                  </div>

                  {/* Policy Info Strip */}
                  {!['Delivered', 'Cancelled'].includes(order.status) && (
                    <div
                      className={`p-3 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 border ${
                        policy.canCancelOnline
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-300 text-rose-900'
                      }`}
                    >
                      <span>{lang === 'ta' ? policy.ruleTa : policy.ruleEn}</span>
                      {!policy.canCancelOnline && (
                        <a
                          href={`tel:+91${cleanOwnerPhone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-700 text-white font-extrabold text-[11px] shrink-0"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          {lang === 'ta'
                            ? `உரிமையாளரை அழைக்க (${cleanOwnerPhone})`
                            : `Call Owner (${cleanOwnerPhone})`}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {payingOrder && (
        <RazorpayUpiModal
          open={true}
          order={payingOrder}
          initialUpiApp={payingOrder.upiApp || 'PhonePe'}
          initialUpiPhone={payingOrder.phone}
          initialUpiId={payingOrder.upiId || ''}
          onPaid={() => runSearch(query)}
          onClose={() => {
            setPayingOrder(null);
            runSearch(query);
          }}
        />
      )}
    </div>
  );
}
