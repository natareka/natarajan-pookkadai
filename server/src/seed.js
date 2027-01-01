require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const Offer = require('./models/Offer');
const Review = require('./models/Review');
const Order = require('./models/Order');
const ShopSetting = require('./models/ShopSetting');

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

async function seed() {
  const ok = await connectDB();
  if (!ok) {
    process.exit(1);
  }

  // 1. Default Admin
  const username = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'natarajan123';
  const existingAdmin = await Admin.findOne({ username });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(password, 10);
    await Admin.create({
      username,
      passwordHash,
      displayName: 'RajKumar & TamilDeva (Owner)',
      role: 'owner',
    });
    console.log(`✅ Created Admin user -> username: ${username} | password: ${password}`);
  } else {
    console.log(`ℹ️ Admin "${username}" already exists.`);
  }

  // 2. Offers
  const offers = [
    {
      code: 'WEDDING20',
      titleEn: 'Grand Marriage Combo Offer',
      titleTa: 'திருமண சிறப்பு தள்ளுபடி',
      descriptionEn:
        'Book Marriage Stage + Muhurtham Garlands + Car Decoration together and save 20%!',
      descriptionTa:
        'திருமண மேடை + முகூர்த்த மாலை + கார் அலங்காரம் ஒன்றாக முன்பதிவு செய்தால் 20% தள்ளுபடி!',
      discountPercent: 20,
      applicableService: 'marriage_decor',
      badgeColor: 'from-rose-600 to-amber-500',
      validUntil: daysFromNow(90),
    },
    {
      code: 'TEMPLE15',
      titleEn: 'Temple Festival Special',
      titleTa: 'கோவில் திருவிழா சலுகை',
      descriptionEn:
        '15% OFF on bulk temple festival garlands, thoranam & sanctum flower decoration across Tamil Nadu.',
      descriptionTa:
        'தமிழ்நாடு முழுவதும் கோவில் திருவிழா மாலைகள் மற்றும் அலங்காரத்திற்கு 15% சிறப்பு தள்ளுபடி!',
      discountPercent: 15,
      applicableService: 'temple_festival',
      badgeColor: 'from-orange-500 to-yellow-500',
      validUntil: daysFromNow(90),
    },
    {
      code: 'HOUSE12',
      titleEn: 'Grihapravesam Welcome Pack',
      titleTa: 'கிரகப்பிரவேசம் வரவேற்பு ஆஃபர்',
      descriptionEn:
        'Mango leaf thoranam + jasmine door arch + marigold kolam petals with 12% OFF!',
      descriptionTa:
        'மாவிலை தோரணம் + மல்லிகை வாசல் அலங்காரம் + பூ கோலம் தொகுப்பிற்கு 12% தள்ளுபடி!',
      discountPercent: 12,
      applicableService: 'house_warming',
      badgeColor: 'from-emerald-600 to-teal-500',
      validUntil: daysFromNow(90),
    },
    {
      code: 'FIRSTNIGHT10',
      titleEn: 'First Night Dream Floral Pack',
      titleTa: 'முதல் இரவு பூ அலங்கார சலுகை',
      descriptionEn:
        'Fresh jasmine canopy & fragrant red rose petal arrangement with 10% instant savings.',
      descriptionTa:
        'புதிய மல்லிகை சரம் மற்றும் ரோஜா இதழ் படுக்கை அலங்காரத்திற்கு 10% உடனடி தள்ளுபடி!',
      discountPercent: 10,
      applicableService: 'first_night',
      badgeColor: 'from-pink-600 to-purple-600',
      validUntil: daysFromNow(90),
    },
  ];

  for (const offer of offers) {
    await Offer.findOneAndUpdate({ code: offer.code }, offer, { upsert: true, new: true });
  }
  console.log(`✅ Seeded ${offers.length} festive offers.`);

  // 3. Reviews
  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0) {
    await Review.insertMany([
      {
        customerName: 'Senthil Kumar',
        location: 'Madurai',
        serviceType: 'marriage_decor',
        rating: 5,
        comment:
          'Natarajan Pookkadai transformed our daughter’s wedding mandapam into heaven! Fresh jasmine aroma filled the whole hall. On-time delivery before 4 AM!',
        commentTa:
          'எங்கள் மகளின் திருமண மேடையை நடராஜன் பூக்கடை சொர்க்கம் போல் அலங்கரித்தது! அதிகாலை 4 மணிக்கே சரியான நேரத்தில் புதிய பூக்களுடன் டெலிவரி செய்தனர்.',
      },
      {
        customerName: 'Lakshmi Narayanan',
        location: 'Thanjavur',
        serviceType: 'temple_festival',
        rating: 5,
        comment:
          'We booked for our village temple festival 2 weeks ahead. RajKumar personally followed up 3 days before and delivered 200+ fresh garlands seamlessly.',
        commentTa:
          'எங்கள் ஊர் கோவில் திருவிழாவிற்கு முன்பே பதிவு செய்தோம். ராஜ்குமார் அவர்கள் 3 நாட்கள் முன்பே தொடர்பு கொண்டு 200+ புதிய மாலைகளை நேர்த்தியாக வழங்கினார்.',
      },
      {
        customerName: 'Karthik & Priya',
        location: 'Coimbatore',
        serviceType: 'first_night',
        rating: 5,
        comment:
          'TamilDeva’s team did our First Night bed decor and Grihapravesam doorway! Very neat, fragrant, affordable, and zero tension.',
        commentTa:
          'தமிழ்தேவா அவர்களின் குழு எங்கள் கிரகப்பிரவேசம் மற்றும் முதல் இரவு அலங்காரத்தை மிக அழகாகவும், வாசனையுடனும், குறைந்த செலவிலும் செய்தார்கள்.',
      },
      {
        customerName: 'Meenakshi Sundaram',
        location: 'Chennai',
        serviceType: 'daily_flowers',
        rating: 5,
        comment:
          'We remember Shri Natarajan’s honest hard work for decades. Ordering daily morning garlands is so easy now with their new website & mobile app!',
        commentTa:
          'திரு நடராஜன் அவர்களின் நேர்மையும் உழைப்பும் பல வருடங்களாக எங்களுக்குத் தெரியும். இப்போது வெப்சைட் & மொபைல் ஆப் மூலம் தினமும் ஆர்டர் செய்வது மிகவும் எளிது!',
      },
    ]);
    console.log('✅ Seeded customer reviews.');
  }

  // 4. Sample upcoming orders (3 days, 2 days, 1 day ahead!) so user can immediately see 3-2-1 reminder automation!
  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    await Order.insertMany([
      {
        bookingId: 'NP26-300001',
        customerName: 'Murugesan Family',
        phone: '9840111222',
        email: 'murugesan@example.com',
        serviceType: 'marriage_decor',
        packageName: 'Royal Grand Mandapam',
        eventDate: daysFromNow(3),
        eventTime: '05:30 AM',
        district: 'Madurai',
        address: 'Sri Meenakshi Kalyana Mandapam, Anna Nagar',
        quantity: 1,
        budgetAmount: 36000,
        offerCode: 'WEDDING20',
        discountApplied: 9000,
        notes: 'Need extra banana trees & jasmine backdrop',
        status: 'Confirmed',
      },
      {
        bookingId: 'NP26-200002',
        customerName: 'Arulmigu Mariamman Temple Trust',
        phone: '9840333444',
        email: 'temple@example.com',
        serviceType: 'temple_festival',
        packageName: 'Festival Garland Combo (100 Garlands)',
        eventDate: daysFromNow(2),
        eventTime: '04:00 AM',
        district: 'Thanjavur',
        address: 'Main Temple Sannathi Street',
        quantity: 100,
        budgetAmount: 18500,
        offerCode: 'TEMPLE15',
        discountApplied: 3260,
        notes: 'Red lotus & marigold thick maalai required',
        status: 'Confirmed',
      },
      {
        bookingId: 'NP26-100003',
        customerName: 'Vignesh & Divya',
        phone: '9840555666',
        email: 'vignesh@example.com',
        serviceType: 'house_warming',
        packageName: 'Grihapravesam Complete Decor',
        eventDate: daysFromNow(1),
        eventTime: '06:15 AM',
        district: 'Trichy',
        address: 'Plot 24, Kaveri Nagar',
        quantity: 1,
        budgetAmount: 9500,
        notes: 'Include mango leaf thoranam + kolam petals',
        status: 'Pending',
      },
      {
        bookingId: 'NP26-700004',
        customerName: 'Saravanan',
        phone: '9840777888',
        email: 'saravanan@example.com',
        serviceType: 'first_night',
        packageName: 'Jasmine Dream Canopy',
        eventDate: daysFromNow(7),
        eventTime: '06:00 PM',
        district: 'Coimbatore',
        address: 'RS Puram Residency, Suite 204',
        quantity: 1,
        budgetAmount: 4500,
        notes: 'Extra red rose petals heart pattern',
        status: 'Pending',
      },
    ]);
    console.log('✅ Seeded sample upcoming orders (1, 2, 3, and 7 days ahead).');
  }

  // 5. Ensure ShopSettings singleton exists
  await ShopSetting.findOneAndUpdate(
    { singletonKey: 'main' },
    { $setOnInsert: { singletonKey: 'main' } },
    { upsert: true }
  );

  console.log('🎉 Database seed complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
