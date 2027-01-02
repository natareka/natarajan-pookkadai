const express = require('express');
const ShopSetting = require('../models/ShopSetting');
const { protectAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadImage } = require('../services/storageService');

const router = express.Router();

const DEFAULT_FAMILY = [
  {
    key: 'natarajan',
    nameEn: 'Shri. Natarajan',
    nameTa: 'திரு. நடராஜன்',
    roleEn: 'Founder • 55 Years Legacy',
    roleTa: 'நிறுவனர் • 55 ஆண்டு அனுபவம்',
    bioEn:
      'Started working at a tea shop at age 16, moved to a flower shop at 18. With pure honesty and tireless day-and-night hard work, his mentor helped him start his own shop. By age 35, he became the proud owner of 4 thriving flower shops in the very same locality!',
    bioTa:
      '16 வயதில் டீக்கடையில் தன் வாழ்க்கையைத் தொடங்கி, 18 வயதில் பூக்கடையில் பணிக்குச் சேர்ந்தார். அவரது நேர்மையும் கடின உழைப்பும் கண்டு வியந்த உரிமையாளர் தனியாக ஒரு பூக்கடை வைக்க உதவினார். இரவும் பகலும் ஓயாமல் உழைத்ததால் 35 வயதில் அதே இடத்தில் 4 பூக்கடைகளுக்கு உரிமையாளரானார்!',
    phone: '9876543210',
    photoUrl: '',
  },
  {
    key: 'rajkumar',
    nameEn: 'RajKumar',
    nameTa: 'ராஜ்குமார்',
    roleEn: '1st Son • Managing Partner',
    roleTa: 'மூத்த மகன் • நிர்வாக பங்குதாரர்',
    bioEn:
      'Carrying forward his father Natarajan’s legacy with grand marriage mandapam decorations, temple festival contracts, and all-over Tamil Nadu logistics.',
    bioTa:
      'தந்தை நடராஜன் அவர்களின் பாரம்பரியத்தைத் தொடர்ந்து திருமண மண்டப அலங்காரம், கோவில் திருவிழா மற்றும் தமிழ்நாடு முழுவதுமான டெலிவரியை சிறப்பாக நிர்வகிக்கிறார்.',
    phone: '9876543211',
    photoUrl: '',
  },
  {
    key: 'tamildeva',
    nameEn: 'TamilDeva',
    nameTa: 'தமிழ்தேவா',
    roleEn: '2nd Son • Operations & Online Head',
    roleTa: 'இரண்டாவது மகன் • செயல்பாடுகள் & ஆன்லைன் பிரிவு',
    bioEn:
      'Modernizing the 4 shops with daily fresh morning supplies, house warming & first night floral artistry, and instant online booking with automated alerts.',
    bioTa:
      '4 கிளைகளின் தினசரி பூ விநியோகம், கிரகப்பிரவேசம், முதல் இரவு அலங்காரம் மற்றும் ஆன்லைன் முன்பதிவு சேவைகளை நவீன தொழில்நுட்பத்துடன் முன்னெடுத்துச் செல்கிறார்.',
    phone: '9876543212',
    photoUrl: '',
  },
];

const DEFAULT_BRANCHES = [
  {
    nameEn: 'Branch 1 - Main Flower Bazaar (Founder Shop)',
    nameTa: 'கிளை 1 - பிரதான பூக்கடை (நிறுவனர் கிளை)',
    addressEn: 'No. 12, West Masi Flower Market Road, Main Bus Stand Nearby, Tamil Nadu',
    addressTa: 'எண் 12, மேல மாசி பூ மார்க்கெட் சாலை, பேருந்து நிலையம் அருகில், தமிழ்நாடு',
    phone: '9876543210',
    timings: '4:00 AM - 10:30 PM',
  },
  {
    nameEn: 'Branch 2 - Temple Arch Garland Center',
    nameTa: 'கிளை 2 - கோவில் வாசல் மாலை மையம்',
    addressEn: 'No. 45, Sannathi Street, Near Main Shiva Temple, Tamil Nadu',
    addressTa: 'எண் 45, சன்னதி தெரு, சிவன் கோவில் அருகில், தமிழ்நாடு',
    phone: '9876543211',
    timings: '4:30 AM - 10:00 PM',
  },
  {
    nameEn: 'Branch 3 - Wedding & Stage Decor Hub',
    nameTa: 'கிளை 3 - திருமண & மேடை அலங்கார மையம்',
    addressEn: 'No. 88, Kamarajar Salai, Opp. Marriage Hall Complex, Tamil Nadu',
    addressTa: 'எண் 88, காமராஜர் சாலை, திருமண மண்டபம் எதிரில், தமிழ்நாடு',
    phone: '9876543212',
    timings: '6:00 AM - 9:30 PM',
  },
  {
    nameEn: 'Branch 4 - Wholesale Daily Fresh Hub',
    nameTa: 'கிளை 4 - மொத்த & சில்லறை தினசரி பூ மையம்',
    addressEn: 'No. 104, Market Bypass Road, Wholesale Floral Wing, Tamil Nadu',
    addressTa: 'எண் 104, மார்க்கெட் பைபாஸ் சாலை, மொத்த பூ பிரிவு, தமிழ்நாடு',
    phone: '9876543213',
    timings: '3:30 AM - 9:00 PM',
  },
];

async function getOrCreateSettings() {
  let settings = await ShopSetting.findOne({ singletonKey: 'main' });
  if (!settings) {
    settings = await ShopSetting.create({
      singletonKey: 'main',
      ownerEmail: process.env.OWNER_EMAIL || 'owner@natarajanpookkadai.in',
      ownerPhone: process.env.OWNER_PHONE || '9876543210',
      familyMembers: DEFAULT_FAMILY,
      branches: DEFAULT_BRANCHES,
    });
  } else if (!settings.familyMembers || settings.familyMembers.length === 0) {
    settings.familyMembers = DEFAULT_FAMILY;
    settings.branches = DEFAULT_BRANCHES;
    await settings.save();
  }
  return settings;
}

// GET /api/settings (Public)
router.get('/', async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/settings (Admin)
router.put('/', protectAdmin, async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    const {
      ownerEmail,
      ownerPhone,
      whatsappNumber,
      autoReminderEnabled,
      familyMembers,
      branches,
    } = req.body;
    if (ownerEmail !== undefined) settings.ownerEmail = ownerEmail;
    if (ownerPhone !== undefined) settings.ownerPhone = ownerPhone;
    if (whatsappNumber !== undefined) settings.whatsappNumber = whatsappNumber;
    if (autoReminderEnabled !== undefined) settings.autoReminderEnabled = autoReminderEnabled;
    if (Array.isArray(familyMembers)) settings.familyMembers = familyMembers;
    if (Array.isArray(branches)) settings.branches = branches;
    await settings.save();
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/settings/family-photo/:memberKey (Upload permanent circular portrait photo!)
// Uses Cloudinary CDN when configured, otherwise permanent MongoDB storage (survives Render restarts!)
router.post('/family-photo/:memberKey', upload.memory.single('photo'), async (req, res) => {
  try {
    const memberKey = req.params.memberKey;
    if (!['natarajan', 'rajkumar', 'tamildeva'].includes(memberKey)) {
      return res.status(400).json({ error: 'Invalid family member key' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file' });
    }

    const uploaded = await uploadImage({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      folder: 'natarajan-pookkadai/family',
    });

    const settings = await getOrCreateSettings();
    const photoUrl = uploaded.url;
    const idx = settings.familyMembers.findIndex((m) => m.key === memberKey);
    if (idx >= 0) {
      settings.familyMembers[idx].photoUrl = photoUrl;
      settings.markModified('familyMembers');
      await settings.save();
    }

    res.json({
      message: `Photo uploaded permanently via ${uploaded.provider}!`,
      provider: uploaded.provider,
      photoUrl,
      settings,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
