# HackMate AI — Hackathon Finder + Team Builder + Preparation Agent

HackMate AI is a comprehensive platform designed to empower students in their hackathon journey. It leverages Machine Learning for personalized recommendations and AI Agents for strategic preparation.

## 🚀 Key Features

- **AI-Powered Recommendations**: Suggests hackathons based on your skills, interests, and experience level.
- **Smart Team Builder**: Matches you with teammates who have complementary skills to ensure a balanced team.
- **AI Preparation Agent**: Generates a 7-day personalized roadmap, project ideas, and tech stack recommendations for any hackathon.
- **Modern Dashboard**: Track your participation, upcoming deadlines, and match accuracy.
- **Real-time Collaboration**: Built-in team management and request system.

## 🛠️ Tech Stack

- **Frontend**: React.js, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend/Database**: Firebase (Authentication & Firestore).
- **AI/ML**: Google Gemini AI (Agent), Custom TF-IDF similarity logic (ML).

## 📦 Project Structure

```text
src/
├── components/       # Reusable UI components & Layout
├── context/          # Theme and Global State
├── data/             # Mock data for seeding
├── hooks/            # Custom hooks (Auth, Firestore)
├── lib/              # Utilities (cn, formatting)
├── pages/            # Main application pages
├── services/         # ML and Agent logic
└── firebase.ts       # Firebase initialization
```

## 🚦 Getting Started

1. **Environment Variables**: Ensure `GEMINI_API_KEY` is set in your environment.
2. **Installation**: `npm install`
3. **Run**: `npm run dev`
4. **Login**: Use Google Login to access the dashboard. The database will auto-seed with sample hackathons on first load.

## 🧠 ML & Agent Logic

- **Hackathon Matcher**: Uses a weighted similarity score based on skill overlap (50%), domain interest (30%), and description similarity (20%).
- **Teammate Matcher**: Prioritizes users with complementary skills (skills you don't have) to maximize team versatility.
- **AI Agent**: Uses Gemini 3 Flash to analyze hackathon themes and user skills to generate a structured preparation plan.

---
*Developed as a BCA Major Project.*
