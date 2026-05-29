# 👑 Aura Dine — Luxury Full-Stack Restaurant Booking App

Welcome to **Aura Dine**, an ultra-premium, modern, and aesthetic glassmorphic restaurant reserving suite. It is designed around warm color schemes (dark orange, black, cream, gold, and wood-brown), smooth animations, hovering transitions, glowing buttons, and editorial typography.

This app features a modular full-stack architecture powered by **React 19 + TypeScript on Vite** for the frontend, combined with a **Node.js + Express** custom server backend, connecting to **MongoDB ("database_of_hotel")** with automatic fallback storage and email dispatch powered by **Nodemailer**.

---

## 🎨 Design Philosophy & Theme
- **No Purples or Blues**: Styled strictly in dark oranges, golds, creams, charcoal blacks, and natural wood-browns.
- **Glassmorphic UI**: Floating layers with blurred glass structures (`backdrop-blur-xl`), custom glowing box-shadows, and curated high-resolution photography.
- **Responsive Animations**: Features staggered slide entrances, visual tracking progress, and interactive state triggers.

---

## 📁 Project Structure & Key Files

```bash
/
├── assets/                 # Brand assets
├── database/               # Database management modules
│   ├── data_store/         # Local JSON persistence storage (high-performance fallback)
│   └── db.ts               # Dual-Mode MongoDB / Local JSON fallback controller
├── emails/                 # Email templates
│   └── mailer.ts           # Email dispatcher incorporating Nodemailer & HTML blueprints
├── src/                    # Frontend React 19 visual framework
│   ├── components/         # Modular visual UI components
│   │   ├── AdminDashboard.tsx       # Live control terminal (cancels bookings, updates tables)
│   │   ├── ConfirmationScreen.tsx   # Success confirmation, live tracking status & PDF generation
│   │   ├── Footer.tsx               # Editorial brand footings & information
│   │   ├── Header.tsx               # Floating glassmorphic top navbar
│   │   ├── MenuSection.tsx          # Dynamic food category filter, search & live billing cart
│   │   ├── Reviews.tsx             # Tester testimonials
│   │   └── WelcomeScreen.tsx        # Registration screen (Customer registration)
│   ├── App.tsx             # Main layout, flow director, and hero sections
│   ├── data.ts             # Curated menu database (Starters, Indian flavors, desserts)
│   ├── index.css           # Tailwind system configuration & Space Grotesk/JetBrains Mono fonts
│   ├── main.tsx            # Main client-side entry point
│   └── types.ts            # Shared TypeScript type definitions
├── index.html              # HTML DOM entry template
├── metadata.json           # Application configurations
├── package.json            # Node dependency scripts & configuration definitions
├── server.ts               # Main Express.js backend connecting API endpoints & Vite
├── tsconfig.json           # TypeScript parameters
└── vite.config.ts          # Vite asset rendering parameters
```

---

## 🚀 Key Features Built-In

1. **Step 1: Registration** — Client enters name, phone, and email which registers them immediately inside MongoDB collection `customers`.
2. **Step 2 & 3: Cozy Lounge Grid** — Guests view 10 tables of varying seat sizes (2 to 12 persons) in custom cards showing live availability status. Client selects table, dining date, and timings.
3. **Step 4: Gastronomy Selection** — Search and filter dynamic food menus across 5 gourmet groups (Starters, North Indian, South Indian, Desserts, Drinks) with real-time bill calculations and an animated cart list.
4. **Step 5: Confirmation Success Desk** — Displays reservation invoice bill. Captures order tracking elements (Cooking preparation step simulator) and allows downloading a highly formatted layout **Offline Invoice PDF/HTML file**.
5. **SMTP Mail Dispatcher** — Formulates and sends gorgeous gold-gilded email confirmation tickets to clients immediately upon reserving table using *Nodemailer*.
6. **Master Control Admin Suite** — Master console displaying visual statistics (Sales Revenue, Seats reserved, Accounts created) with live database controls to force override table availability, edit cooking statuses, or delete reservations (unlocks table state back to Available).

---

## ⚙️ Environment Variables Setup

Create a `.env` file at root level using the standard `.env.example` parameters:

```env
# MongoDB Atlas Connection URI
# Leave empty to run the app statefully in local file fallback mode!
MONGODB_URI="mongodb+srv://<user>:<password>@cluster.mongodb.net/database_of_hotel?retryWrites=true&w=majority"

# SMTP Mailer Configurations for Nodemailer
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
EMAIL_SERVICE="gmail"
```

*Note: If no `MONGODB_URI` or `EMAIL_USER` are configured, the application automatically triggers local emulation modes (retaining operational data statefully in `/database/data_store/*.json` and printing beautiful email templates directly to server logs) preventing connection crashes and letting you preview everything immediately in AI Studio.*

---

## 🛠️ Step-by-Step Installation & Run Instructions

### 1. Install Node.js
Ensure you have Node.js (version 18 or superior) installed on your machine.

### 2. Enter workspace and install dependencies
Use standard NPM commands inside your terminal:
```bash
npm install
```

### 3. Run Development Server
Launches the full-stack server under hot reloading mode via `tsx`:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the luxury experience in your web browser!

### 4. Build for Production Deployment
To compile the lightweight static assets and bundle the Express backend into CJS via `esbuild`:
```bash
npm run build
```

### 5. Launch Production Server
Executes the self-contained bundled script instantly:
```bash
npm run start
```
This is fully configured and ready for single-command deploy services on channels like Vercel and Render!

---

## 👑 Created and compiled with professional craftsmanship. Enjoy your culinary journey at Aura Dine!
