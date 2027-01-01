# 🌸 நடராஜன் பூக்கடை (Natarajan Pookkadai)
## End-to-End Developer Implementation Checklist (Node.js + MongoDB First-Time Guide!)

இந்த வழிகாட்டி நீங்கள் **முதல் முறையாக Node.js & MongoDB** பயன்படுத்தி இந்த முழு வெப் + மொபைல் ஆப்பை ரன் செய்யவும், SMS/Email 3-2-1 நாள் ஆட்டோமேஷனை இயக்கவும், இன்டர்நெட்டில் Deploy செய்யவும் உதவும்.

---

## ✅ Phase 1: Laptop Software Setup (முதல் முறை மட்டும்)
- [ ] **Node.js (LTS)** இன்ஸ்டால் செய்திருக்கிறீர்களா? Check: `node -v` and `npm -v` (இந்த கணினியில் ஏற்கனவே **Node v24.15.0** உள்ளது ✅)
- [ ] **VS Code** எடிட்டர் இன்ஸ்டால் செய்து `natarajan-pookkadai` ஃபோல்டரைத் திறக்கவும்.
- [ ] **MongoDB Database** தேர்ந்தெடுக்கவும் (இரண்டில் ஒன்று போதும் — **இலவசம்!**):
  - **Option A (Recommended - Cloud / Easiest):** [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) → Free Account create → Create **M0 Free Cluster** → Database User create (username + password) → Network Access: **Add IP Address `0.0.0.0/0`** → Click **Connect → Drivers → Node.js** → Copy connection string (`mongodb+srv://...`).
  - **Option B (Local):** [MongoDB Community Server](https://www.mongodb.com/try/download/community) + MongoDB Compass இன்ஸ்டால் செய்யவும் (`mongodb://127.0.0.1:27017/natarajan_pookkadai`).

---

## ✅ Phase 2: Backend Setup (Node.js + Express + MongoDB)
- [ ] Terminal 1 திறக்கவும்:
  ```powershell
  cd C:\Users\gurun\.gemini\antigravity\scratch\natarajan-pookkadai\server
  npm install
  ```
- [ ] `server/.env` ஃபைலைத் திறந்து உங்கள் **MongoDB Connection String**-ஐ paste செய்யவும்:
  ```env
  MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/natarajan_pookkadai?retryWrites=true&w=majority
  OWNER_EMAIL=yourshopgmail@gmail.com
  OWNER_PHONE=9876543210
  ```
- [ ] ஆரம்ப டேட்டா (Admin login, Offers, Reviews, **1/2/3/7 நாட்கள் முன் உள்ள Sample Bookings**) சேர்க்க Seed இயக்கவும்:
  ```powershell
  npm run seed
  ```
  - Default Admin Login: **`admin`** / **`natarajan123`** (பிறகு `.env`-ல் மாற்றிக்கொள்ளலாம்!)
- [ ] Backend Server-ஐ தொடங்கவும்:
  ```powershell
  npm run dev
  ```
  - ✅ Verify in browser: `http://localhost:5000/api/health` → `{ "ok": true }` என்று வரும்!

---

## ✅ Phase 3: Frontend Setup (React + Vite + Tailwind + PWA)
- [ ] Terminal 2 திறக்கவும்:
  ```powershell
  cd C:\Users\gurun\.gemini\antigravity\scratch\natarajan-pookkadai\client
  npm install
  npm run dev
  ```
- [ ] Browser-ல் திறக்கவும்: **`http://localhost:5173`**
- [ ] அனைத்து பக்கங்களையும் சோதிக்கவும்:
  - [ ] **Blink Logo & Title:** சிவ குடும்ப லோகோ + **நடராஜன் பூக்கடை** மென்மையாக blink ஆகிறதா?
  - [ ] **Tamil / English toggle:** மேல் வலதுபுற பட்டன் மூலம் தமிழ் ↔ English மாறுகிறதா?
  - [ ] **Multi-Carousel & Services:** Marriage, Temple, House Warming, First Night, Death/Funeral, Car, Daily flowers அனைத்தும் ஸ்லைடு ஆகிறதா?
  - [ ] **About Page:** 16 வயது டீக்கடை → 18 வயது பூக்கடை → 35 வயது 4 கடைகள் வரலாறு + **Natarajan, RajKumar, TamilDeva** வட்ட வடிவ (Circle) photo upload வேலை செய்கிறதா?
  - [ ] **Booking & Track/Cancel:** புதிய ஆர்டர் புக் செய்து Booking ID எடுத்து, Track & Cancel செய்து பார்க்கவும்.
  - [ ] **Customer Reviews:** புதிய 5-star review சேர்த்து பார்க்கவும்.
  - [ ] **Admin Panel (`/admin`):** `admin` / `natarajan123` உள்நுழைந்து Orders, 3-2-1 Alerts, Offers, Reviews, Photos சோதிக்கவும்.

---

## ✅ Phase 4: Real Automated Email & SMS Setup (3, 2, 1 Day Before Alerts)
> **குறிப்பு:** ஆரம்பத்தில் `NOTIFICATION_MODE=simulation` இருக்கும். இதில் **ஒரு ரூபாய் கூட செலவில்லாமல்** அனைத்து SMS & Email-களும் MongoDB log-ல் பதிவாகி Admin Panel-ல் காட்டும்!

### 1. FREE Real Email Setup (Gmail SMTP)
- [ ] Shop Gmail → **Google Account → Security → 2-Step Verification ON** செய்யவும்.
- [ ] தேடவும்: **App Passwords** → புதிய App Password ("Natarajan Pookkadai") create செய்து **16-digit password** copy செய்யவும்.
- [ ] `server/.env`-ல் update செய்யவும்:
  ```env
  NOTIFICATION_MODE=live
  EMAIL_USER=yourshopgmail@gmail.com
  EMAIL_PASS=xxxx xxxx xxxx xxxx
  EMAIL_FROM="நடராஜன் பூக்கடை <yourshopgmail@gmail.com>"
  ```
- [ ] Admin Panel → **3-2-1 SMS & Email Alerts** → **Test Owner Email & SMS** கிளிக் செய்து inbox-ல் மெயில் வருகிறதா என பார்க்கவும்!

### 2. Real SMS Setup (Paid Provider - Choose 1)
- [ ] **Option A — Fast2SMS (India / Tamil Nadu Best):**
  1. [fast2sms.com](https://www.fast2sms.com/) signup + small recharge (typically ₹100–₹500 minimum).
  2. **Dev API → Copy API Key**.
  3. `server/.env`:
     ```env
     NOTIFICATION_MODE=live
     SMS_PROVIDER=fast2sms
     FAST2SMS_API_KEY=your_api_key_here
     ```
  4. For bulk commercial SMS to customers in India, register **DLT Template** on Jio/Airtel/Vodafone DLT portal (required by TRAI).
- [ ] **Option B — Twilio (Alternative):**
  1. [twilio.com](https://www.twilio.com/) signup → copy `ACCOUNT_SID`, `AUTH_TOKEN`, `FROM_NUMBER`.
  2. `server/.env`:
     ```env
     NOTIFICATION_MODE=live
     SMS_PROVIDER=twilio
     TWILIO_ACCOUNT_SID=ACxxxx
     TWILIO_AUTH_TOKEN=xxxx
     TWILIO_FROM_NUMBER=+1xxxx
     ```

### 3. Automatic 3-2-1 Day Cron Schedule
- [ ] `server/.env`-ல் `REMINDER_CRON=0 8 * * *` (தினமும் காலை **8:00 AM IST** தானாகவே 3, 2, 1 நாள் முன்புள்ள ஆர்டர்களை சரிபார்த்து Email + SMS அனுப்பும்!).
- [ ] Testing-க்கு: Admin Panel-ல் **▶ Run 3-2-1 Reminder Check Now** பட்டன் எப்போது வேண்டுமானாலும் கிளிக் செய்து சோதிக்கலாம்.

---

## ✅ Phase 5: Mobile App + Website Download (Android, iPhone, Laptop)
- [ ] **FREE Instant App (PWA):** வெப்சைட்டை HTTPS-ல் Deploy செய்தவுடன், மேல் வலதுபுறம் உள்ள **“ஆப் பதிவிறக்கம் / Install App”** பட்டன் மூலம் Android, Apple iPhone (Safari → Add to Home Screen), மற்றும் Laptop-ல் உடனடியாக ஆப் போல் இன்ஸ்டால் செய்யலாம்! (**₹0 செலவு**)
- [ ] **Optional Native APK / Play Store / App Store:** `mobile/` (Expo) ஃபோல்டர் தயாராக உள்ளது. `mobile/README.md` பார்த்து APK build செய்யலாம்.

---

## ✅ Phase 6: Go Live (Free Deployment Checklist)
- [ ] Code-ஐ **GitHub** repo-வில் push செய்யவும் (கவனம்: `.env` ஃபைலை push செய்யாதீர்கள்!).
- [ ] **Backend (`server/`):** [Render.com](https://render.com/) அல்லது [Railway.app](https://railway.app/)-ல் Node.js Web Service create செய்து:
  - Root Directory: `server`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Environment Variables: `.env`-ல் உள்ள அனைத்தும் add செய்யவும்.
- [ ] **Frontend (`client/`):** [Vercel.com](https://vercel.com/) அல்லது [Netlify.com](https://www.netlify.com/)-ல் React app deploy செய்து:
  - Root Directory: `client`
  - Environment Variable: `VITE_API_URL=https://your-backend-url.onrender.com`
- [ ] **Domain Name (Optional):** `natarajanpookkadai.in` போன்ற டொமைன் (₹500–₹900/year on GoDaddy / Namecheap / Hostinger) வாங்கி Vercel-ல் connect செய்யவும்.

---

## 💰 Estimated Cost Summary (வெளிப்படையான செலவு விவரம்)
| Item | Free Option | Paid Option (Production) |
|------|-------------|--------------------------|
| Website + PWA Mobile App | ₹0 (Vercel Free) | Custom domain ~₹600–₹900/yr |
| Node.js Backend + Cron | ₹0 (Render Free tier) | Always-on server ~₹500–₹600/mo |
| MongoDB Database | ₹0 (Atlas M0 512MB) | Scale only when huge |
| Automated Emails | ₹0 (Gmail App Password) | Brevo/Resend paid tier if 1000s/day |
| Automated SMS (India) | Simulation Mode ₹0 | Fast2SMS ₹100–₹500 starter pack |
| Play Store / App Store | PWA is ₹0! | Play Store $25 one-time / Apple $99/yr |
