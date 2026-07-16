# VoyageAI 🌌 - Production-Ready AI Trip Planner SaaS

VoyageAI is a premium, production-grade AI Trip Planner SaaS built with a sleek, minimal light-theme design system inspired by Airbnb, Linear, Vercel, and Stripe. It is engineered with strict TypeScript, React 19, Next.js 15 App Router, and TanStack React Query.

Unlike template demos, **VoyageAI uses 100% live API feeds with zero mock arrays or hardcoded placeholders**. Every location, hotel recommendation, dining spot, weather forecast, cost breakdown, and map route depends dynamically on the user's travel parameters.

---

## 🌟 Core Product Features

### 1. Interactive 3D Canvas Globe Landing Page
- Canvas-rendered, interactive 3D particle globe spinning at 60 FPS with zero external dependencies.
- Glassmorphic card overlays showcasing featured locations.
- Sleek, modern layouts (Pricing Tables, FAQs, Testimonials, and Features lists).

### 2. Secure Supabase Auth Gateway
- Authenticates users using Supabase browser session management.
- Email/Password credentials and Google OAuth sign-in options.
- Dynamic route guarding using Next.js middleware (redirects unauthorized users back to `/login`).

### 3. Natural Language AI Chat & Auto-Parameter Extraction
- Custom ChatGPT-style streaming chat conversation powered by Gemini 2.5 Flash.
- Automatically parses and extracts parameters (`source`, `destination`, `duration`, `travellers`, `budget`, `season`, `interests`) from conversation logs.
- Sidebar progress checklist showing configuration completion state.
- Glowing trigger action to invoke backend trip generation once parameters are set.

### 4. Live APIs Sourced Enriched Trip View
- **Itinerary Timeline:** Day-by-day vertical activity plans with precise physical coordinate locations.
- **Google Places Hotels:** Sourced in real-time matching the selected budget (Low = hostels/guesthouses, Luxury = 5-star resorts) with ratings, images, addresses, amenities, and website actions.
- **Google Places Restaurants:** Cafes and restaurants filtered by matching budget and coordinates, featuring expanding weekday hours lists.
- **OpenWeather Forecast:** Sourced live showing current temperature, wind speed, humidity, and 5-day daily forecast conditions.

### 5. Custom Google Maps Canvas Rendering
- Dynamic map loading using client-side script deferral.
- Auto-bounds fitting to display all activities, hotels, and cafes.
- Distinct color-coded pins for different activity classes.
- Polyline connecting itinerary stops in sequence to visualize the route path.
- "Locate" button actions on list cards to re-center the map viewport.
- Airbnb-style mobile responsive layout featuring a bottom toggle button to switch between list details and map.

### 6. full CRUD Actions & Public Sharing links
- **Duplicate:** Clones the trip JSON model and saves it as a new plan.
- **Favorite:** Fast toggle favorites mapping.
- **Share:** Toggles a public sharing flag `is_shared`. Returns a guest share URL that bypasses authentication blocks, allowing read-only access to maps, forecasts, and timelines.
- **Delete:** Wipes records securely from PostgreSQL database.

---

## 🛠️ Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, TanStack Query (v5), Lucide Icons, Canvas Confetti.
- **Backend:** Next.js Route Handlers, Node.js.
- **Database & Auth:** Supabase PostgreSQL & Supabase Auth.
- **APIs Sourced:** Google Gemini 2.5, Google Maps JS SDK, Google Places TextSearch & Details API, OpenWeather API.

---

## 🚀 Step-by-Step Installation Guide

### 1. Set Up Supabase Database
1. Go to your [Supabase Dashboard](https://supabase.com) and create a new project.
2. In the left menu, select **SQL Editor** > click **New Query**.
3. Paste the contents of [supabase.sql](file:///Users/aryangarg/Desktop/AI_trip_planner_2/supabase.sql) and click **Run**.
4. Go to **Project Settings** > **API** and copy your `Project URL` and `anon public API key`.

### 2. Map Environment Keys
Create a `.env.local` file in your project root and paste the following fields (reference [.env.example](file:///Users/aryangarg/Desktop/AI_trip_planner_2/.env.example)):

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_public_key

# Google Gemini API Key
GEMINI_API_KEY=AIzaSyYourGeminiApiKey

# Google Maps / Places API Key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyYourGoogleMapsKey

# OpenWeather API Key
OPENWEATHER_API_KEY=your_openweather_api_key
```

### 3. Run Locally
Execute the following commands in your terminal:

```bash
# 1. Install dependencies
npm install

# 2. Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view your application!

---

## 🏗️ Architecture Codebase Map

- `/src/app/page.tsx` — Public landing page.
- `/src/app/login/page.tsx` — Credentials & OAuth login workspace.
- `/src/app/dashboard/page.tsx` — Main user account grid & search filter workspace.
- `/src/app/chat/page.tsx` — AI planning streaming conversational interface.
- `/src/app/trip/[id]/page.tsx` — Main planner dashboard displaying detail tabs & Maps.
- `/src/app/trip/shared/[id]/page.tsx` — Guest shared viewer path.
- `/src/app/api/...` — Backends handling chat stream, coordinates enrichment, and db CRUD.
- `/src/components/Map.tsx` — Google Maps script loader & overlay manager.
- `/src/lib/...` — Initializers for Gemini, Weather, Google Places, and Supabase.
