import { Phone, MessageCircle } from 'lucide-react';

export default function FloatingWhatsApp({ phone = '9876543210' }) {
  const clean = String(phone).replace(/[^\d]/g, '').slice(-10);
  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3">
      <a
        href={`tel:+91${clean}`}
        className="w-13 h-13 p-3.5 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-white shadow-2xl hover:scale-110 transition flex items-center justify-center border-2 border-white"
        title="Call Natarajan Pookkadai"
      >
        <Phone className="w-6 h-6" />
      </a>
      <a
        href={`https://wa.me/91${clean}?text=${encodeURIComponent('Vanakkam Natarajan Pookkadai! I want to book fresh flowers.')}`}
        target="_blank"
        rel="noreferrer"
        className="w-13 h-13 p-3.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-2xl hover:scale-110 transition flex items-center justify-center border-2 border-white float-slow"
        title="WhatsApp Booking"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
