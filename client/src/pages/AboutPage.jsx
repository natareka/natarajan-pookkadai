import { Award, Heart, Store, Sparkles, Clock, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import CirclePhotoFrame from '../components/CirclePhotoFrame';

export default function AboutPage({ settings, onSettingsUpdate }) {
  const { lang, t } = useLanguage();

  const timeline = [
    {
      age: lang === 'ta' ? 'வயது 16' : 'Age 16',
      title: lang === 'ta' ? 'டீக்கடையில் முதல் பணி' : 'Started at a Tea Shop',
      desc:
        lang === 'ta'
          ? 'சிறிய வயதிலேயே குடும்பப் பொறுப்பேற்று ஒரு டீக்கடையில் நேர்மையுடன் கடினமாக உழைத்தார்.'
          : 'Took responsibility early and began working tirelessly at a local tea shop with honesty and discipline.',
      color: 'from-amber-500 to-orange-500',
    },
    {
      age: lang === 'ta' ? 'வயது 18' : 'Age 18',
      title: lang === 'ta' ? 'பூக்கடையில் புதிய பயணம்' : 'Moved to a Flower Shop',
      desc:
        lang === 'ta'
          ? '18 வயதில் பூக்கடையில் பணிக்குச் சேர்ந்து பூ தொடுத்தல், மாலை கட்டுதல் மற்றும் வாடிக்கையாளர் சேவையில் சிறந்து விளங்கினார்.'
          : 'Joined a flower shop at age 18 and mastered garland weaving, fresh flower care, and warm customer service.',
      color: 'from-orange-500 to-rose-600',
    },
    {
      age: lang === 'ta' ? 'திருப்புமுனை' : 'Turning Point',
      title: lang === 'ta' ? 'உரிமையாளர் செய்த மாபெரும் உதவி' : 'Mentor Helped Start Own Shop',
      desc:
        lang === 'ta'
          ? 'அவரது நேர்மையான செயல்களையும் கடின உழைப்பையும் கண்டு மனமகிழ்ந்த உரிமையாளர், தனியாக ஒரு பூக்கடை வைக்க உதவினார்!'
          : 'Impressed by his unwavering honesty and work ethic, his shop owner generously helped him open his very own flower shop!',
      color: 'from-rose-600 to-pink-600',
    },
    {
      age: lang === 'ta' ? 'வயது 35' : 'Age 35',
      title: lang === 'ta' ? 'அதே இடத்தில் 4 பூக்கடைகளின் உரிமையாளர்!' : 'Owner of 4 Flower Shops!',
      desc:
        lang === 'ta'
          ? 'கிடைத்த வாய்ப்பை மிகச் சரியாகப் பயன்படுத்தி இரவும் பகலும் விடாமல் உழைத்து, 35 வயதில் அதே இடத்தில் 4 பூக்கடைகளுக்கு உரிமையாளரானார்!'
          : 'Seizing the opportunity and working tirelessly day and night, by age 35 he became the proud owner of 4 thriving flower shops in the very same locality!',
      color: 'from-teal-600 to-emerald-600',
    },
    {
      age: lang === 'ta' ? '55 ஆண்டுகள்' : '55 Years Legacy',
      title: lang === 'ta' ? 'மகன்கள் ராஜ்குமார் & தமிழ்தேவா வழிநடத்தல்' : 'Carried Forward by Sons',
      desc:
        lang === 'ta'
          ? 'இன்று அந்த 55 ஆண்டு பாரம்பரியத்தையும் 4 கிளைகளையும் அவரது மூத்த மகன் ராஜ்குமார் மற்றும் இரண்டாவது மகன் தமிழ்தேவா சிறப்பாக நடத்தி வருகின்றனர்.'
          : 'Today, this 55-year floral empire across 4 branches is proudly carried forward by his 1st son RajKumar and 2nd son TamilDeva with online booking & all-Tamil-Nadu service.',
      color: 'from-purple-600 to-rose-700',
    },
  ];

  const familyMembers = settings?.familyMembers || [
    {
      key: 'natarajan',
      nameEn: 'Shri. Natarajan',
      nameTa: 'திரு. நடராஜன்',
      roleEn: 'Founder • 55 Years Legacy',
      roleTa: 'நிறுவனர் • 55 ஆண்டு அனுபவம்',
      bioEn:
        'Started at a tea shop at age 16, moved to a flower shop at 18, and built 4 flower shops by age 35 through honesty and tireless day-and-night work.',
      bioTa:
        '16 வயதில் டீக்கடை, 18 வயதில் பூக்கடை, இரவும் பகலும் உழைத்து 35 வயதில் 4 பூக்கடைகளுக்கு உரிமையாளரான மாமனிதர்.',
      photoUrl: '',
    },
    {
      key: 'rajkumar',
      nameEn: 'RajKumar',
      nameTa: 'ராஜ்குமார்',
      roleEn: '1st Son • Managing Partner',
      roleTa: 'மூத்த மகன் • நிர்வாக பங்குதாரர்',
      bioEn: 'Leading grand marriage mandapam decor, temple festivals, and all-Tamil-Nadu deliveries.',
      bioTa: 'திருமண மேடை, கோவில் திருவிழா & தமிழ்நாடு முழுவதும் பூ விநியோக நிர்வாகம்.',
      photoUrl: '',
    },
    {
      key: 'tamildeva',
      nameEn: 'TamilDeva',
      nameTa: 'தமிழ்தேவா',
      roleEn: '2nd Son • Operations & Online Head',
      roleTa: 'இரண்டாவது மகன் • ஆன்லைன் & செயல்பாடுகள்',
      bioEn: 'Managing daily fresh supplies, house warming, first night decor, and digital booking automation.',
      bioTa: 'தினசரி பூ விநியோகம், கிரகப்பிரவேசம், முதல் இரவு அலங்காரம் & ஆன்லைன் புக்கிங் பிரிவு.',
      photoUrl: '',
    },
  ];

  const branches = settings?.branches || [];

  return (
    <div className="pb-16">
      {/* Hero Banner */}
      <section className="festive-gradient text-white py-14 sm:py-20 px-4 text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex justify-center">
            <img
              src="/images/logo-shiva-family.jpg"
              alt="Shiva Family Emblem"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-amber-200 blink-logo object-cover"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/20 text-amber-200 text-xs font-extrabold">
            <Award className="w-4 h-4" />
            {t.about.badge}
          </span>
          <h1 className="font-tamil font-extrabold text-3xl sm:text-5xl leading-tight drop-shadow">
            {t.about.title}
          </h1>
          <p className="text-amber-50/95 text-sm sm:text-lg max-w-2xl mx-auto">
            {t.about.subtitle}
          </p>
        </div>
      </section>

      {/* Family Circular Portraits with Upload Option! */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-10 relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl border-4 border-amber-300 p-6 sm:p-10">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-extrabold mb-2">
              <Heart className="w-3.5 h-3.5 fill-rose-600" />
              {lang === 'ta' ? 'வட்ட வடிவ குடும்பப் படங்கள் (Upload Option)' : 'CIRCLE FORMAT FAMILY PORTRAITS'}
            </span>
            <h2 className="font-tamil font-extrabold text-2xl sm:text-4xl text-rose-950">
              {t.about.familyTitle}
            </h2>
            <p className="text-sm text-gray-600 mt-1">{t.about.familySubtitle}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-start">
            {familyMembers.map((member) => (
              <div
                key={member.key}
                className={`p-6 rounded-3xl text-center space-y-4 border-2 transition ${
                  member.key === 'natarajan'
                    ? 'bg-gradient-to-b from-amber-50 to-orange-50 border-amber-400 shadow-xl'
                    : 'bg-gradient-to-b from-rose-50 to-pink-50 border-rose-200 shadow-lg'
                }`}
              >
                <CirclePhotoFrame
                  member={member}
                  size={member.key === 'natarajan' ? 'xl' : 'lg'}
                  allowUpload={true}
                  uploadLabel={member.photoUrl ? t.about.changePhoto : t.about.uploadPhoto}
                  onUploaded={(newSettings) => {
                    if (onSettingsUpdate && newSettings) onSettingsUpdate(newSettings);
                  }}
                />
                <div>
                  <h3 className="font-tamil font-extrabold text-2xl text-rose-950">
                    {lang === 'ta' ? member.nameTa : member.nameEn}
                  </h3>
                  <div className="inline-block mt-1 px-3 py-0.5 rounded-full bg-rose-600 text-white text-xs font-bold">
                    {lang === 'ta' ? member.roleTa : member.roleEn}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                  {lang === 'ta' ? member.bioTa : member.bioEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 55-Year Hard Work Timeline */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-16">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-extrabold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'ta' ? 'வாழ்க்கைப் பயணத் தடயம்' : '55-YEAR JOURNEY TIMELINE'}
          </span>
          <h2 className="font-tamil font-extrabold text-3xl sm:text-4xl text-rose-950">
            {lang === 'ta' ? 'டீக்கடை → 4 பூக்கடைகளின் அதிபர்' : 'From Tea Shop Helper to 4 Flower Shops'}
          </h2>
        </div>

        <div className="relative space-y-6 before:content-[''] before:absolute before:left-5 sm:before:left-1/2 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-amber-400 before:via-rose-500 before:to-teal-500">
          {timeline.map((item, idx) => (
            <div
              key={idx}
              className={`relative flex flex-col sm:flex-row items-start sm:items-center gap-4 ${
                idx % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'
              }`}
            >
              <div className="pl-14 sm:pl-0 sm:w-1/2 sm:px-6">
                <div className="bg-white rounded-3xl p-5 shadow-lg border-2 border-amber-200 hover:border-orange-400 transition">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white bg-gradient-to-r ${item.color} mb-2`}
                  >
                    {item.age}
                  </span>
                  <h3 className="font-tamil font-extrabold text-xl text-rose-950">{item.title}</h3>
                  <p className="text-sm text-gray-700 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
              <div className={`absolute left-2.5 sm:left-1/2 sm:-translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-br ${item.color} border-4 border-white shadow-lg`} />
              <div className="hidden sm:block sm:w-1/2" />
            </div>
          ))}
        </div>
      </section>

      {/* 4 Branches Showcase */}
      {branches.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
          <div className="text-center mb-8">
            <h2 className="font-tamil font-extrabold text-3xl text-rose-950 flex items-center justify-center gap-2">
              <Store className="w-7 h-7 text-orange-600" />
              {lang === 'ta' ? 'எங்கள் 4 பூக்கடை கிளைகள்' : 'Our 4 Trusted Branches'}
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {branches.map((b, i) => (
              <div
                key={i}
                className="p-5 rounded-3xl bg-white shadow-lg border-2 border-teal-200 space-y-2"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-600 text-white font-extrabold flex items-center justify-center text-sm">
                  #{i + 1}
                </div>
                <h3 className="font-tamil font-bold text-base text-rose-950">
                  {lang === 'ta' ? b.nameTa : b.nameEn}
                </h3>
                <p className="text-xs text-gray-600 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-600 mt-0.5 shrink-0" />
                  {lang === 'ta' ? b.addressTa : b.addressEn}
                </p>
                <div className="text-xs text-teal-800 font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> {b.timings}
                </div>
                <div className="text-xs text-orange-700 font-extrabold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> {b.phone}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
