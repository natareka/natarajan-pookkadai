import { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  LogOut,
  BellRing,
  Mail,
  MessageSquare,
  Trash2,
  RefreshCw,
  Send,
  Plus,
  Star,
  Tag,
  Settings,
  PackageCheck,
  Smartphone,
  ImagePlus,
} from 'lucide-react';
import api, { getMediaUrl } from '../services/api';
import { compressImageFile } from '../utils/compressImage';
import RazorpayUpiModal from '../components/RazorpayUpiModal';
import CirclePhotoFrame from '../components/CirclePhotoFrame';
import { SERVICES_CATALOG } from '../data/tamilNaduDistricts';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'In Progress', 'Delivered', 'Cancelled'];

export default function AdminPage({ onSettingsUpdate, onDataRefresh }) {
  const location = useLocation();
  const [token, setToken] = useState(() => localStorage.getItem('np_admin_token') || '');
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: '' });
  const [loginError, setLoginError] = useState('');
  const [tab, setTab] = useState('orders');

  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({});
  const [statusFilter, setStatusFilter] = useState(() => {
    const sp = new URLSearchParams(window.location.search);
    return sp.get('status') || 'All';
  });
  const [search, setSearch] = useState('');

  // Sync status filter when clicking Navbar "Pending" or "Admin"
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const st = sp.get('status');
    if (st && STATUS_OPTIONS.includes(st)) {
      setTab('orders');
      setStatusFilter(st);
    } else if (location.pathname === '/admin' && !st) {
      setStatusFilter('All');
    }
  }, [location.pathname, location.search]);

  const [notifData, setNotifData] = useState({ logs: [], upcoming: [], config: {} });
  const [reviews, setReviews] = useState([]);
  const [offers, setOffers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [newOffer, setNewOffer] = useState({
    code: '',
    titleEn: '',
    titleTa: '',
    descriptionEn: '',
    descriptionTa: '',
    discountPercent: 10,
    applicableService: 'all',
  });
  const [busyMsg, setBusyMsg] = useState('');
  const [payingOrder, setPayingOrder] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [storageMode, setStorageMode] = useState('mongodb');
  const [galleryForm, setGalleryForm] = useState({
    titleEn: '',
    titleTa: '',
    serviceType: 'marriage_decor',
    priceLabel: '',
  });
  const [galleryFile, setGalleryFile] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState('');
  const [galleryUploading, setGalleryUploading] = useState(false);

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [ordRes, notRes, revRes, offRes, setRes, galRes] = await Promise.all([
        api.get(`/orders?status=${statusFilter}&search=${encodeURIComponent(search)}`),
        api.get('/notifications/logs'),
        api.get('/reviews?all=true'),
        api.get('/offers?all=true'),
        api.get('/settings'),
        api.get('/gallery?all=true'),
      ]);
      setOrders(ordRes.data.orders || []);
      setSummary(ordRes.data.summary || {});
      setNotifData(notRes.data || { logs: [], upcoming: [], config: {} });
      setReviews(revRes.data.reviews || []);
      setOffers(offRes.data.offers || []);
      setSettings(setRes.data.settings || null);
      setGallery(galRes.data.photos || []);
      setStorageMode(galRes.data.storageMode || 'mongodb');
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('np_admin_token');
        setToken('');
      }
    }
  }, [token, statusFilter, search]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const { data } = await api.post('/auth/login', loginForm);
      localStorage.setItem('np_admin_token', data.token);
      setToken(data.token);
    } catch (err) {
      setLoginError(err.response?.data?.error || 'Login failed. Is backend + MongoDB running?');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('np_admin_token');
    setToken('');
  };

  const updateOrderStatus = async (id, status) => {
    const cancelReason =
      status === 'Cancelled' ? window.prompt('Reason for cancelling this order:') || 'Cancelled by admin' : '';
    try {
      await api.patch(`/orders/${id}/status`, { status, cancelReason });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Update failed');
    }
  };

  const deleteOrder = async (id) => {
    if (!window.confirm('Delete this order permanently?')) return;
    await api.delete(`/orders/${id}`);
    loadAll();
  };

  const runRemindersNow = async () => {
    setBusyMsg('Checking 3-day, 2-day & 1-day upcoming orders...');
    try {
      const { data } = await api.post('/notifications/run-reminders');
      const r = data.result;
      setBusyMsg(`Done! Checked ${r.checked} orders | Sent 3d=${r.sentDay3}, 2d=${r.sentDay2}, 1d=${r.sentDay1}`);
      loadAll();
    } catch (err) {
      setBusyMsg('Error: ' + (err.response?.data?.error || err.message));
    }
  };

  const sendTestAlert = async () => {
    setBusyMsg('Sending test Email & SMS alert to shop owner...');
    try {
      const { data } = await api.post('/notifications/test', {});
      const tag = (r) => (!r ? 'n/a' : r.mode === 'simulation' ? 'simulated' : r.ok ? 'SENT ✅' : `FAILED (${r.error || 'check key'})`);
      setBusyMsg(
        `Email: ${tag(data.emailRes)} | Telegram: ${tag(data.telegramRes)} | SMS: ${tag(data.smsRes)}`
      );
      loadAll();
    } catch (err) {
      setBusyMsg('Error: ' + (err.response?.data?.error || err.message));
    }
  };

  const createOffer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/offers', { ...newOffer, isActive: true });
      setNewOffer({
        code: '',
        titleEn: '',
        titleTa: '',
        descriptionEn: '',
        descriptionTa: '',
        discountPercent: 10,
        applicableService: 'all',
      });
      loadAll();
      if (onDataRefresh) onDataRefresh();
    } catch (err) {
      alert(err.response?.data?.error || 'Offer creation failed');
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/settings', {
        ownerEmail: settings.ownerEmail,
        ownerPhone: settings.ownerPhone,
        whatsappNumber: settings.whatsappNumber,
        autoReminderEnabled: settings.autoReminderEnabled,
      });
      setSettings(data.settings);
      if (onSettingsUpdate) onSettingsUpdate(data.settings);
      alert('Owner alert settings saved!');
    } catch (err) {
      alert(err.response?.data?.error || 'Save failed');
    }
  };

  if (!token) {
    return (
      <div className="min-h-[72vh] flex items-center justify-center px-4 py-12">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border-4 border-amber-300 space-y-5"
        >
          <div className="text-center space-y-2">
            <img
              src="/images/logo-shiva-family.jpg"
              alt="Logo"
              className="w-20 h-20 rounded-full mx-auto border-2 border-amber-300 blink-logo object-cover"
            />
            <h1 className="font-tamil font-extrabold text-2xl text-rose-950">
              Admin Panel • நடராஜன் பூக்கடை
            </h1>
            <p className="text-xs text-gray-500">
              Default seed login: <b>admin</b> / <b>natarajan123</b>
            </p>
          </div>
          {loginError && (
            <div className="p-3 rounded-xl bg-rose-100 text-rose-800 text-xs font-bold">
              {loginError}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-rose-950 mb-1">Username</label>
            <input
              required
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border-2 border-amber-200 focus:border-rose-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-rose-950 mb-1">Password</label>
            <input
              required
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border-2 border-amber-200 focus:border-rose-500 outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-700 to-orange-500 text-white font-extrabold shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-5 h-5" />
            Login to Admin Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="festive-gradient text-white rounded-3xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-tamil font-extrabold text-2xl sm:text-3xl">
            நிர்வாகப் பலகை • Admin Control Panel
          </h1>
          <p className="text-xs text-amber-100 mt-0.5">
            Mode: <b className="uppercase">{notifData.config?.mode || 'simulation'}</b> • Auto Cron:{' '}
            <b>{notifData.config?.cronSchedule || '0 8 * * *'} IST</b>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadAll}
            className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-950 text-xs font-bold flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Orders', val: summary.total || 0, cls: 'bg-slate-900 text-white' },
          { label: 'Pending', val: summary.pending || 0, cls: 'bg-amber-100 text-amber-900 border-amber-300' },
          { label: 'Confirmed', val: summary.confirmed || 0, cls: 'bg-blue-100 text-blue-900 border-blue-300' },
          { label: 'Delivered', val: summary.delivered || 0, cls: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
          { label: 'Cancelled', val: summary.cancelled || 0, cls: 'bg-rose-100 text-rose-900 border-rose-300' },
          { label: '3-2-1 Alerts Due', val: summary.upcomingAlerts || 0, cls: 'bg-orange-500 text-white' },
        ].map((k, i) => (
          <div key={i} className={`p-4 rounded-2xl border shadow-sm ${k.cls}`}>
            <div className="text-2xl font-extrabold">{k.val}</div>
            <div className="text-[11px] font-bold opacity-85">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'orders', label: 'Orders', icon: PackageCheck },
          { id: 'automation', label: '3-2-1 SMS & Email Alerts', icon: BellRing },
          { id: 'reviews', label: 'Reviews', icon: Star },
          { id: 'offers', label: 'Offers', icon: Tag },
          { id: 'gallery', label: 'Gallery Photos', icon: ImagePlus },
          { id: 'settings', label: 'Family Photos & Owner Settings', icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition ${
                tab === t.id
                  ? 'bg-rose-700 text-white shadow-lg'
                  : 'bg-white text-rose-950 border-2 border-amber-200 hover:bg-amber-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ORDERS */}
      {tab === 'orders' && (
        <div className="bg-white rounded-3xl shadow-xl border-2 border-amber-200 p-5 space-y-4">
          <div className="flex flex-wrap gap-3 justify-between items-center">
            <div className="flex flex-wrap gap-2">
              {['All', ...STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                    statusFilter === st
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-amber-50 text-gray-700 border-amber-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, name, phone, district..."
              className="px-3.5 py-2 rounded-xl border-2 border-amber-200 text-xs outline-none w-full sm:w-64"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-amber-50 text-rose-950 border-b-2 border-amber-200">
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Service & District</th>
                  <th className="p-3">Event Date</th>
                  <th className="p-3">3-2-1 Alerts</th>
                  <th className="p-3">Amount & Payment</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-orange-50/50">
                    <td className="p-3 font-extrabold text-rose-950">{o.bookingId}</td>
                    <td className="p-3">
                      <div className="font-bold">{o.customerName}</div>
                      <div className="text-gray-500">{o.phone}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-bold">
                        {SERVICES_CATALOG.find((s) => s.key === o.serviceType)?.titleEn || o.serviceType}
                      </div>
                      <div className="text-gray-500">{o.district}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-bold">{new Date(o.eventDate).toLocaleDateString('en-IN')}</div>
                      <div className="text-orange-700 font-semibold">
                        {o.daysUntilEvent >= 0 ? `${o.daysUntilEvent}d left` : 'Past'}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        {[3, 2, 1].map((d) => (
                          <span
                            key={d}
                            className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                              o.remindersSent?.[`day${d}`]
                                ? 'bg-emerald-600 text-white'
                                : 'bg-gray-200 text-gray-500'
                            }`}
                          >
                            {d}d
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-extrabold">₹{o.budgetAmount}</div>
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-bold">
                          {o.paymentMethod === 'RAZORPAY_UPI' ? 'UPI' : 'COD'}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                            o.paymentStatus === 'Paid'
                              ? 'bg-emerald-600 text-white'
                              : o.paymentStatus === 'Failed'
                                ? 'bg-rose-600 text-white'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {o.paymentStatus || 'Pending'}
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <select
                          value={o.status}
                          onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                          className="px-2 py-1 rounded-lg border-2 border-amber-300 font-bold bg-white"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        {o.paymentStatus !== 'Paid' && o.status !== 'Cancelled' && (
                          <button
                            type="button"
                            onClick={() => setPayingOrder(o)}
                            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-[11px] flex items-center gap-1 shadow-sm whitespace-nowrap"
                            title="Pay or Re-Pay pending order via PhonePe / GPay UPI"
                          >
                            <Smartphone className="w-3 h-3" />
                            Pay / Re-Pay
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => deleteOrder(o._id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-400 font-semibold">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: 3-2-1 REMINDER AUTOMATION */}
      {tab === 'automation' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-teal-900 to-emerald-800 text-white rounded-3xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-tamil font-extrabold text-2xl flex items-center gap-2">
                <BellRing className="w-6 h-6 text-amber-300" />
                3-2-1 Day Automated SMS & Email Engine
              </h2>
              <p className="text-xs text-teal-100">
                Mode: <b className="uppercase">{notifData.config?.mode}</b> | Email SMTP:{' '}
                <b>{notifData.config?.emailConfigured ? 'Live ✅' : 'Simulation'}</b> | Telegram Bot:{' '}
                <b>{notifData.config?.telegramConfigured ? 'Live ✅' : 'Not Set'}</b> | SMS:{' '}
                <b>{notifData.config?.smsProvider}</b>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={runRemindersNow}
                className="px-4 py-2.5 rounded-xl bg-amber-400 text-rose-950 font-extrabold text-xs hover:bg-amber-300 shadow"
              >
                ▶ Run 3-2-1 Reminder Check Now
              </button>
              <button
                onClick={sendTestAlert}
                className="px-4 py-2.5 rounded-xl bg-white text-teal-950 font-extrabold text-xs hover:bg-teal-50 shadow flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Test Email, SMS & Telegram
              </button>
            </div>
          </div>

          {busyMsg && (
            <div className="p-3 rounded-xl bg-amber-100 border border-amber-400 text-amber-950 font-bold text-sm">
              {busyMsg}
            </div>
          )}

          {/* Upcoming 10 Days */}
          <div className="bg-white rounded-3xl shadow-lg border-2 border-amber-200 p-5">
            <h3 className="font-bold text-lg text-rose-950 mb-3">
              Upcoming Events (Next 10 Days)
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(notifData.upcoming || []).map((u) => (
                <div key={u._id} className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-rose-950">{u.bookingId}</span>
                    <span className={`px-2 py-0.5 rounded-full font-extrabold ${
                      u.daysUntilEvent <= 1 ? 'bg-rose-600 text-white' : u.daysUntilEvent <= 3 ? 'bg-orange-500 text-white' : 'bg-teal-600 text-white'
                    }`}>
                      {u.daysUntilEvent === 0 ? 'TODAY!' : `${u.daysUntilEvent} day(s) left`}
                    </span>
                  </div>
                  <div className="font-bold">{u.customerName} • {u.district}</div>
                  <div>{new Date(u.eventDate).toLocaleDateString('en-IN')} at {u.eventTime}</div>
                  <div className="flex gap-1.5 pt-1">
                    {[3, 2, 1].map((d) => (
                      <span
                        key={d}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.remindersSent?.[`day${d}`] ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-300 text-gray-500'
                        }`}
                      >
                        {d}-Day {u.remindersSent?.[`day${d}`] ? '✓' : 'Pending'}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {(!notifData.upcoming || notifData.upcoming.length === 0) && (
                <div className="text-sm text-gray-400">No upcoming orders in the next 10 days.</div>
              )}
            </div>
          </div>

          {/* Notification Logs */}
          <div className="bg-white rounded-3xl shadow-lg border-2 border-amber-200 p-5">
            <h3 className="font-bold text-lg text-rose-950 mb-3">
              SMS & Email Delivery Log (Last 100)
            </h3>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-amber-50 sticky top-0">
                  <tr>
                    <th className="p-2.5">Channel</th>
                    <th className="p-2.5">Type</th>
                    <th className="p-2.5">Booking ID</th>
                    <th className="p-2.5">Recipient</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {(notifData.logs || []).map((l) => (
                    <tr key={l._id}>
                      <td className="p-2.5 font-bold uppercase">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${
                          l.channel === 'email'
                            ? 'bg-blue-100 text-blue-800'
                            : l.channel === 'telegram'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {l.channel === 'email' ? <Mail className="w-3 h-3" /> : l.channel === 'telegram' ? <Send className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
                          {l.channel}
                        </span>
                      </td>
                      <td className="p-2.5 font-semibold">{l.type}</td>
                      <td className="p-2.5 font-mono">{l.bookingId}</td>
                      <td className="p-2.5">{l.recipient} ({l.recipientRole})</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          l.status === 'sent' ? 'bg-emerald-600 text-white' : l.status === 'failed' ? 'bg-rose-600 text-white' : 'bg-amber-200 text-amber-900'
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="p-2.5 max-w-xs">
                        <div className="truncate" title={l.message}>{l.message}</div>
                        {l.error && (
                          <div className="text-[10px] text-rose-700 font-bold mt-0.5 break-words">
                            Error: {l.error}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REVIEWS */}
      {tab === 'reviews' && (
        <div className="bg-white rounded-3xl shadow-lg border-2 border-amber-200 p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((r) => (
            <div key={r._id} className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex justify-between items-center">
                <div className="font-bold text-rose-950">{r.customerName} ({r.location})</div>
                <span className="text-amber-600 font-bold text-xs">★ {r.rating}</span>
              </div>
              <p className="text-xs text-gray-700">{r.comment}</p>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={async () => {
                    await api.patch(`/reviews/${r._id}/toggle`);
                    loadAll();
                    if (onDataRefresh) onDataRefresh();
                  }}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                    r.isApproved ? 'bg-emerald-600 text-white' : 'bg-gray-300 text-gray-800'
                  }`}
                >
                  {r.isApproved ? 'Visible' : 'Hidden'}
                </button>
                <button
                  onClick={async () => {
                    await api.delete(`/reviews/${r._id}`);
                    loadAll();
                    if (onDataRefresh) onDataRefresh();
                  }}
                  className="px-3 py-1 rounded-lg text-[11px] font-bold bg-rose-100 text-rose-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: OFFERS */}
      {tab === 'offers' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={createOffer} className="bg-white rounded-3xl shadow-lg border-2 border-amber-200 p-5 space-y-3">
            <h3 className="font-bold text-lg text-rose-950 flex items-center gap-2">
              <Plus className="w-5 h-5 text-orange-600" /> Add New Offer
            </h3>
            <input required placeholder="CODE (e.g. PONGAL25)" value={newOffer.code} onChange={(e) => setNewOffer({ ...newOffer, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs font-bold uppercase" />
            <input required placeholder="Title (English)" value={newOffer.titleEn} onChange={(e) => setNewOffer({ ...newOffer, titleEn: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs" />
            <input required placeholder="Title (Tamil)" value={newOffer.titleTa} onChange={(e) => setNewOffer({ ...newOffer, titleTa: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs" />
            <input required placeholder="Description (English)" value={newOffer.descriptionEn} onChange={(e) => setNewOffer({ ...newOffer, descriptionEn: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs" />
            <input required placeholder="Description (Tamil)" value={newOffer.descriptionTa} onChange={(e) => setNewOffer({ ...newOffer, descriptionTa: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs" />
            <input required type="number" min="1" max="70" placeholder="Discount %" value={newOffer.discountPercent} onChange={(e) => setNewOffer({ ...newOffer, discountPercent: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-700 text-white font-bold text-xs">
              Save Offer
            </button>
          </form>

          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
            {offers.map((of) => (
              <div key={of._id} className="bg-white rounded-2xl p-4 shadow border-2 border-amber-200 space-y-2">
                <div className="flex justify-between">
                  <span className="font-mono font-extrabold text-rose-950">{of.code}</span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-xs font-bold">{of.discountPercent}% OFF</span>
                </div>
                <div className="font-bold text-sm">{of.titleEn} / {of.titleTa}</div>
                <button
                  onClick={async () => {
                    await api.delete(`/offers/${of._id}`);
                    loadAll();
                    if (onDataRefresh) onDataRefresh();
                  }}
                  className="text-xs text-rose-600 font-bold hover:underline"
                >
                  Delete Offer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: GALLERY PHOTO UPLOADER (Cloudinary / Permanent MongoDB!) */}
      {tab === 'gallery' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!galleryFile) {
                  alert('Please select a flower photo to upload!');
                  return;
                }
                setGalleryUploading(true);
                try {
                  const compressed = await compressImageFile(galleryFile, {
                    maxWidth: 1280,
                    maxHeight: 960,
                    quality: 0.82,
                  });
                  const fd = new FormData();
                  fd.append('photo', compressed);
                  fd.append('titleEn', galleryForm.titleEn);
                  fd.append('titleTa', galleryForm.titleTa || galleryForm.titleEn);
                  fd.append('serviceType', galleryForm.serviceType);
                  fd.append('priceLabel', galleryForm.priceLabel);
                  await api.post('/gallery', fd, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                  });
                  setGalleryForm({
                    titleEn: '',
                    titleTa: '',
                    serviceType: 'marriage_decor',
                    priceLabel: '',
                  });
                  setGalleryFile(null);
                  setGalleryPreview('');
                  await loadAll();
                  if (onDataRefresh) onDataRefresh();
                  alert('Flower photo uploaded permanently & added to Multi-Carousel! 🌸');
                } catch (err) {
                  alert(err.response?.data?.error || err.message || 'Upload failed');
                } finally {
                  setGalleryUploading(false);
                }
              }}
              className="bg-white rounded-3xl shadow-lg border-2 border-amber-300 p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-lg text-rose-950 flex items-center gap-2">
                  <ImagePlus className="w-5 h-5 text-orange-600" /> Upload Flower Photo
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                  {storageMode === 'cloudinary' ? 'Cloudinary CDN ✅' : 'Permanent DB ✅'}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Upload real photos straight from your phone! They automatically appear at the front of the
                Home <b>Multi-Carousel</b> and stay saved permanently even after Render restarts.
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setGalleryFile(f);
                  setGalleryPreview(URL.createObjectURL(f));
                }}
                className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-rose-700 file:text-white file:font-bold"
              />

              {galleryPreview && (
                <img
                  src={galleryPreview}
                  alt="Preview"
                  className="w-full h-40 object-cover rounded-2xl border-2 border-amber-200"
                />
              )}

              <input
                required
                placeholder="Title in English (e.g. Madurai Wedding Stage)"
                value={galleryForm.titleEn}
                onChange={(e) => setGalleryForm({ ...galleryForm, titleEn: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border-2 border-amber-200 text-xs outline-none focus:border-orange-500"
              />
              <input
                placeholder="Title in Tamil (e.g. மதுரை திருமண மேடை)"
                value={galleryForm.titleTa}
                onChange={(e) => setGalleryForm({ ...galleryForm, titleTa: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border-2 border-amber-200 text-xs outline-none focus:border-orange-500"
              />
              <select
                value={galleryForm.serviceType}
                onChange={(e) => setGalleryForm({ ...galleryForm, serviceType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border-2 border-amber-200 text-xs bg-white font-semibold"
              >
                {SERVICES_CATALOG.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.titleEn} / {s.titleTa}
                  </option>
                ))}
              </select>
              <input
                placeholder="Price Label (optional, e.g. Starts ₹18,000)"
                value={galleryForm.priceLabel}
                onChange={(e) => setGalleryForm({ ...galleryForm, priceLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border-2 border-amber-200 text-xs outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                disabled={galleryUploading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-700 to-orange-500 text-white font-extrabold text-xs shadow hover:scale-[1.01] transition disabled:opacity-60"
              >
                {galleryUploading ? 'Compressing & Uploading...' : 'Upload to Live Gallery'}
              </button>
            </form>

            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
              {gallery.map((g) => (
                <div
                  key={g._id}
                  className="bg-white rounded-2xl overflow-hidden shadow-md border-2 border-amber-200 flex flex-col"
                >
                  <div className="relative h-44 bg-amber-50">
                    <img
                      src={getMediaUrl(g.imageUrl)}
                      alt={g.titleEn}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold">
                      {g.storageProvider}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="font-bold text-sm text-rose-950">{g.titleEn}</div>
                      {g.titleTa && <div className="text-xs text-gray-600">{g.titleTa}</div>}
                      <div className="text-[11px] text-orange-700 font-semibold mt-0.5">
                        {SERVICES_CATALOG.find((s) => s.key === g.serviceType)?.titleEn || g.serviceType}
                        {g.priceLabel ? ` • ${g.priceLabel}` : ''}
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.patch(`/gallery/${g._id}/toggle`);
                          await loadAll();
                          if (onDataRefresh) onDataRefresh();
                        }}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                          g.isActive ? 'bg-emerald-600 text-white' : 'bg-gray-300 text-gray-800'
                        }`}
                      >
                        {g.isActive ? 'Visible' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm('Delete this gallery photo permanently?')) return;
                          await api.delete(`/gallery/${g._id}`);
                          await loadAll();
                          if (onDataRefresh) onDataRefresh();
                        }}
                        className="px-3 py-1 rounded-lg text-[11px] font-bold bg-rose-100 text-rose-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {gallery.length === 0 && (
                <div className="sm:col-span-2 p-10 rounded-3xl bg-amber-50 border-2 border-dashed border-amber-300 text-center text-sm text-gray-500">
                  No custom gallery photos uploaded yet. Use the form on the left to upload your real flower shop photos — they will appear immediately at the front of the Home Multi-Carousel!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SETTINGS & FAMILY CIRCLE PHOTOS */}
      {tab === 'settings' && settings && (
        <div className="space-y-6">
          <form onSubmit={saveSettings} className="bg-white rounded-3xl shadow-lg border-2 border-amber-200 p-6 space-y-4">
            <h3 className="font-bold text-lg text-rose-950">Owner SMS & Email Alert Recipient</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Owner Email (3-2-1 Alerts)</label>
                <input
                  value={settings.ownerEmail || ''}
                  onChange={(e) => setSettings({ ...settings, ownerEmail: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-amber-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Owner Phone (SMS Alerts)</label>
                <input
                  value={settings.ownerPhone || ''}
                  onChange={(e) => setSettings({ ...settings, ownerPhone: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-amber-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">WhatsApp Number</label>
                <input
                  value={settings.whatsappNumber || ''}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-amber-200 text-sm"
                />
              </div>
            </div>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-teal-700 text-white font-extrabold text-sm">
              Save Owner Contact
            </button>
          </form>

          <div className="bg-white rounded-3xl shadow-lg border-2 border-amber-200 p-6">
            <h3 className="font-bold text-lg text-rose-950 mb-6">
              Upload Circle Format Photos (Natarajan, RajKumar & TamilDeva)
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {(settings.familyMembers || []).map((m) => (
                <div key={m.key} className="text-center space-y-2 p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <CirclePhotoFrame
                    member={m}
                    size="lg"
                    allowUpload={true}
                    uploadLabel={`Upload ${m.nameEn}`}
                    onUploaded={(newSettings) => {
                      setSettings(newSettings);
                      if (onSettingsUpdate) onSettingsUpdate(newSettings);
                    }}
                  />
                  <div className="font-bold text-rose-950">{m.nameEn}</div>
                  <div className="text-xs text-gray-600">{m.roleEn}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Guna-Tours-Style Validated UPI Pay / Re-Pay Modal */}
      {payingOrder && (
        <RazorpayUpiModal
          open={true}
          order={payingOrder}
          initialUpiApp={payingOrder.upiApp || 'PhonePe'}
          initialUpiPhone={payingOrder.phone}
          initialUpiId={payingOrder.upiId || ''}
          onPaid={() => loadAll()}
          onClose={() => {
            setPayingOrder(null);
            loadAll();
          }}
        />
      )}
    </div>
  );
}
