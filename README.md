# ⚡ FeedPulse — AI-Powered Product Feedback Platform

![Next JS](https://img.shields.io/badge/Next-white?style=for-the-badge&logo=next.js&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Google%20Gemini-%238E75B2.svg?style=for-the-badge&logo=google&logoColor=white)

FeedPulse is a full-stack utility designed to help product teams effortlessly collect user feedback and feature requests. By leveraging the power of **Google's Gemini 1.5 AI**, FeedPulse automatically categorizes, prioritizes, and summarizes incoming feedback, giving your team instant clarity on what to build next without the hassle of manual triage.

---

## ✨ Key Features

- **🗣️ Public Feedback Portal:** A clean, minimal, and accessible form for users to submit feedback (Bugs, Feature Requests, Improvements) without needing an account.
- **🤖 Automated AI Analysis:** Every submission is instantly processed by Gemini 1.5 Flash to determine sentiment, extract smart tags, generate a concise summary, and assign a priority score (1-10).
- **🛡️ Protected Admin Dashboard:** Secure view powered by JWT authentication for product managers to review all submissions.
- **🔍 Advanced Filtering & Sorting:** Instantly slice your feedback by category or status (New, In Review, Resolved), and sort by date, priority, or sentiment.
- **📈 Weekly AI Insights:** Generate on-demand AI summaries of the top recurring themes across the last 7 days of feedback.

---

## 📸 Screenshots

| Public Feedback Form | Admin Dashboard |
| --- | --- |
| ![Submit Feedback View](./Feedbackform.png)<br>*Public-facing feedback submission form.* | ![Admin Dashboard](./Dashboard.png)<br>*Protected admin dashboard showing AI-analyzed feedback and priority scores.* |

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js (App Router)
- **Styling:** React, Tailwind CSS 4
- **Language:** TypeScript 

### Backend
- **Runtime & Framework:** Node.js, Express.js
- **Database:** MongoDB & Mongoose
- **AI Integration:** Google AI Studio (Gemini API) using `@google/generative-ai`
- **Authentication:** JWT-based protection, Bcrypt for passwords
- **Language:** TypeScript

---

## 🚀 Quick Start Guide

### 1. Clone the repository
```bash
git clone https://github.com/Dhananajayaweerakoon/feedpulse.git
cd feedpulse
```

### 2. Environment Variables
Create a `.env` file in the `backend` directory. Here is a starting template:

```env
PORT=4000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/feedpulse_db
GEMINI_API_KEY=your_google_gemini_api_key
JWT_SECRET=super_secret_jwt_key
ADMIN_EMAIL=admin@feedpulse.com
ADMIN_PASSWORD=admin123
```
> **Warning**: Never commit your real API keys or database URIs! If you previously pushed them to GitHub, make sure to revoke the keys and rotate the passwords.

### 3. Install Dependencies & Run

You'll need two separate terminal windows for the frontend and backend.

**Backend:**
```bash
cd backend
npm install
npm run dev
```
*The backend will start on `http://localhost:4000`.*

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
*The frontend will start on your local port (e.g., `http://localhost:3000`).*

---

## 📂 Project Structure

```text
feedpulse/
├── backend/                # Node.js + Express API
│   ├── src/                
│   │   ├── controllers/    # Route handlers
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routes
│   │   ├── services/       # AI & Business logic
│   │   └── index.ts        # App entry point
│   └── package.json
├── frontend/               # Next.js Application
│   ├── app/                # Next.js App Router endpoints, Layouts & Pages
│   ├── components/         # Reusable React components
│   └── package.json
└── README.md
```

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page if you want to contribute.

## 📝 License
This project is open-source and available under the ISC License.