# FeedPulse — AI-Powered Product Feedback Platform

FeedPulse is a full-stack internal tool that collects product feedback and uses Google Gemini AI to automatically categorise, prioritise, and summarise submissions — giving product teams instant clarity on what to build next.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB, Mongoose |
| AI | Google Gemini 1.5 Flash |
| Auth | JWT (JSON Web Tokens) |

## Screenshots

<!-- Add screenshots after running locally -->

## How to Run Locally

### Prerequisites
- Node.js v18+
- MongoDB running locally (or MongoDB Atlas URI)
- Google Gemini API key (free at aistudio.google.com)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/feedpulse.git
cd feedpulse
```

### 2. Set up the backend
```bash
cd backend
npm install
cp .env.example .env   # then fill in your values
npm run dev
```

### 3. Set up the frontend
```bash
cd ../frontend
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev
```

### 4. Open in browser
- Feedback form: http://localhost:3000
- Admin dashboard: http://localhost:3000/dashboard
- Admin login: use the email/password from your `.env`

## Environment Variables

### backend/.env
```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/feedpulse
GEMINI_API_KEY=your_key_here
JWT_SECRET=your_secret_here
ADMIN_EMAIL=admin@feedpulse.com
ADMIN_PASSWORD=your_password_here
```

### frontend/.env.local
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## What I Would Build Next

- Real user authentication so multiple admins can log in separately
- Email notifications to the submitter when their feedback status changes
- A Kanban board view (New → In Review → Resolved) as an alternative to the table
- Data visualisation dashboard showing feedback trends over time
- Webhook support so the team can get Slack/Discord notifications for high-priority feedback