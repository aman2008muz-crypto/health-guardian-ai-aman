

# LifeSaver AI – Emergency Health Awareness System

## Overview
A production-ready emergency health awareness web app with AI-powered symptom analysis, risk prediction, hospital finder, and 30+ standout features — built with React, Tailwind CSS, Framer Motion, and Lovable Cloud (Supabase backend + Lovable AI).

## Tech Adaptations
- **Backend**: Supabase Edge Functions (replaces FastAPI/Python)
- **AI/ML**: Lovable AI Gateway (Gemini model) for symptom analysis & risk prediction (replaces spaCy/scikit-learn)
- **Database**: Supabase PostgreSQL (replaces MongoDB)
- **Maps**: Leaflet/OpenStreetMap (free, no API key needed)

---

## Pages & Components

### 1. Landing / Hero Page
- Dark glassmorphism theme with healthcare color scheme (red, blue, white accents)
- Animated hero: "Every Second Can Save a Life" tagline with Framer Motion
- Smart onboarding modal for first-time users
- Quick action buttons: Analyze Symptoms, Find Hospitals, SOS

### 2. Symptom Analysis Dashboard
- **Text input** with real-time autocomplete suggestions from a symptom database
- **Voice input** using Web Speech API
- **Quick symptom buttons** (common symptoms as clickable chips)
- **Symptom severity slider** for each symptom
- Submits to AI edge function → returns risk level + explanation
- **Risk display**: Color-coded (green/yellow/red) with animated alerts
- **AI confidence score** shown alongside prediction
- **AI explanation** of why the risk level was assigned
- **Panic mode**: Full-screen red alert for high-risk results
- **Voice playback** of results using Speech Synthesis API

### 3. Hospital Finder
- Auto-detect user location via browser geolocation
- Leaflet map with hospital markers (using Overpass API for real data)
- Hospital list with distance, directions link
- Filter: hospitals vs clinics vs pharmacies
- Save favorite hospitals (localStorage)
- Location accuracy indicator

### 4. Health Dashboard
- Risk history timeline with animated charts (Recharts)
- Symptom history log
- Risk comparison graph
- Wearable data simulation (heart rate widget with random data)
- Download report as PDF
- Share results via link

### 5. AI Health Chatbot
- Streaming chat powered by Lovable AI edge function
- Medical guidance and health tips
- Markdown-rendered responses

### 6. Emergency Features
- **Floating SOS button** (always visible)
- One-click ambulance call simulation
- Emergency contact saving (localStorage)
- Emergency FAQ section

---

## Edge Functions (Backend)

1. **`analyze-symptoms`** — Receives symptoms, calls Lovable AI to extract structured risk assessment (risk level, explanation, confidence score, recommended actions)
2. **`health-chat`** — Streaming AI chatbot for health guidance
3. **`health-tips`** — Generates daily health tips

## Database Tables
- `symptom_queries` — stores user queries, symptoms, risk predictions, timestamps
- `health_logs` — stores risk history for dashboard

## Additional Features
- Dark/light mode toggle
- Multi-language (English + Hindi) via i18n
- Offline detection warning
- Internet connection indicator
- Loading skeletons throughout
- Retry system for failed requests
- Session storage for guest mode
- Keyboard shortcuts (Ctrl+S for SOS)
- Mobile-first responsive design
- Data privacy disclaimer popup
- Terms & ethics section
- Accessibility mode (large text toggle)
- Tooltip explanations on key elements
- Animated transitions between all views
- PWA meta tags for installability

