# 🏛️ Balochistan Citizen Complaint & Civic Governance Portal

A modern, full-stack **MERN (MongoDB, Express, React, Node.js)** civic management platform engineered for citizens and municipal authorities across **Balochistan, Pakistan**. The portal enables citizens to report local civic issues (roads, sanitation, water, electricity), provide photo/video evidence, upvote grievances, and rate resolution quality, while equipping municipal officers with dynamic priority triaging, AI-powered operational briefings, and CSV analytics exports.

---

## 🚀 Tech Stack

### Frontend
- **React 18** + **Vite**
- **Tailwind CSS v3** (Custom badges, responsive layouts, shimmer skeletons)
- **Axios** (Centralized API client with JWT interceptors & error extractor)
- **React Router v6** (Protected and role-based route guards)

### Backend
- **Node.js** & **Express** (ES Modules, RESTful APIs, centralized error handler)
- **MongoDB** & **Mongoose** (Relational schemas, aggregations, indexing)
- **Authentication**: `jsonwebtoken` (JWT) + `bcryptjs` (10 salt rounds)
- **File Uploads**: `multer` (Images $\le 5$ MB, Videos $\le 20$ MB)
- **AI Operational Intelligence**: `@anthropic-ai/sdk` (Claude Sonnet 4.6 with fallback engine)
- **Data Export**: `json2csv` (Filtered CSV stream generation)

---

## ✨ Key Features

1. **Role-Based Authentication**:
   - Secure sign-up and login for **Citizens** and **Municipal Officers**.
   - Stateless JWT tokens stored in `localStorage` and attached via Axios request interceptors.

2. **Balochistan Geographic Coverage & Smart Autocomplete**:
   - Native support for all **32 Balochistan cities & towns** (Quetta, Gwadar, Turbat, Khuzdar, Chaman, Hub, Sibi, etc.).
   - City-aware autocomplete for major roads and neighbourhoods (e.g. Sariab Road, Jinnah Road, Samungli Road, Zarghoon Road, Marine Drive).

3. **Rich Photo & Video Evidence Upload**:
   - Upload photos (JPG, PNG, WEBP $\le 5$ MB) or video clips (MP4, WEBM, MOV $\le 20$ MB).
   - In-browser preview with file validation and non-autoplay video playback.

4. **Real-Time Duplicate Complaint Detection**:
   - Automatically queries active issues matching `city + category + area` as the citizen types to reduce duplicate reporting and promote upvoting.

5. **Community Upvotes & Dynamic Priority Scoring**:
   - Citizens can upvote unresolved community grievances.
   - Dynamic algorithm: $\text{Priority Score} = (\text{Upvotes} \times 2) + \text{Days Since Created}$.
   - Priority levels: **Low** ($< 5$), **Medium** ($5\text{–}15$), **High** ($16\text{–}30$), **Critical** ($> 30$). Always computed dynamically without stale database persistence.

6. **Municipal Officer Workflow & Review Console**:
   - Dedicated Officer Dashboard with status workflow (`Pending` $\rightarrow$ `In Progress` $\rightarrow$ `Resolved`).
   - Official municipal remarks and inspection notes attached directly to complaints.

7. **Citizen Feedback & Satisfaction Rating**:
   - Resolved complaints automatically prompt the original citizen for verified feedback (1 to 5 star rating + comments).

8. **Live Municipal Analytics & Hotspot Mapping**:
   - Officer metrics: *Total Complaints*, *New Today*, *Overdue (> 3 Days)*, and *Average Citizen Satisfaction*.
   - Top 3 grievance categories and Top 3 hotspot locations by city and area.

9. **AI Operational Briefing**:
   - Generates an executive 3–5 sentence briefing using **Claude AI** for municipal officers.
   - Built-in deterministic fallback engine generates briefings when offline or without an API key.

10. **Filtered CSV Export**:
    - Generates downloadable CSV reports respecting active search, city, area, priority, and category filters.

11. **Global Toast Notifications & Responsive Mobile UI**:
    - Context-based notifications for authentication, updates, uploads, and upvotes.
    - Responsive mobile layout converting table registries into stacked cards on mobile screens.

---

## 📦 Quick Start & Local Setup

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (Local instance running at `mongodb://localhost:27017` or a MongoDB Atlas URI)
- **npm** (or yarn/pnpm)

---

### 2. Backend Setup

```bash
# Navigate to the server folder
cd server

# Install dependencies
npm install

# Create local environment configuration
cp .env.example .env

# Start backend development server (runs on port 5000)
npm run dev
```

---

### 3. Frontend Setup

```bash
# In a new terminal, navigate to the client folder
cd client

# Install dependencies
npm install

# Create local environment configuration
cp .env.example .env

# Start Vite frontend development server (runs on http://localhost:5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Environment Variables

### Server (`server/.env`)

| Variable | Description | Required? | Default |
| :--- | :--- | :--- | :--- |
| `PORT` | Backend server port | Optional | `5000` |
| `MONGODB_URI` | MongoDB connection string | **Required** (prod) | `mongodb://localhost:27017/citizen_complaints` |
| `JWT_SECRET` | Secret key for JWT signing | **Required** (prod) | `dev_jwt_secret_key_123` |
| `CLIENT_URL` | Allowed frontend origin for CORS | **Required** (prod) | `http://localhost:5173` |
| `ANTHROPIC_API_KEY` | Anthropic Claude API Key | Optional | *(Falls back to rule-based engine)* |
| `ANTHROPIC_MODEL` | Anthropic model identifier | Optional | `claude-sonnet-4-6` |
| `NODE_ENV` | Environment mode (`development` / `production`) | Optional | `development` |

### Client (`client/.env`)

| Variable | Description | Required? | Default |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Backend base API URL | Optional in dev | `/api` (Proxied in Vite) |

---

## 🌱 Database Seeding & Demo Accounts

To populate the database with demo accounts and approximately 15 realistic civic complaints across Balochistan:

```bash
cd server
npm run seed
```

> **⚠️ Production Safety Notice:** The seed script deletes and recreates mock collections. If `NODE_ENV=production`, the seed script will safely abort unless `ALLOW_PRODUCTION_SEED=true` is explicitly provided.

### Pre-configured Demo Accounts

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Municipal Officer** | `officer@example.com` | `password123` | Full access to Officer Dashboard, AI Briefing, and CSV Export |
| **Citizen 1** | `citizen1@example.com` | `password123` | Quetta resident with submitted & resolved complaints |
| **Citizen 2** | `citizen2@example.com` | `password123` | Active citizen with upvoted complaints |
| **Citizen 3** | `citizen3@example.com` | `password123` | Citizen with pending grievances in Gwadar & Turbat |

---

## 🏗️ Production Build & Deployment

### Production Build

```bash
# Build frontend for production
cd client
npm run build

# Start backend in production
cd ../server
npm start
```

### Health Check Endpoint
The backend includes a deployment health check route:
- **URL**: `GET /api/health`
- **Response**: `{"status": "ok", "message": "Citizen Complaint Portal API is running", "timestamp": "..."}`

---

## 📁 Project Structure

```
project/
├── client/                     # Frontend Vite + React SPA
│   ├── src/
│   │   ├── api/                # Centralized Axios client (JWT interceptors)
│   │   ├── components/         # Navbar, Footer, Badges, AreaAutocomplete
│   │   ├── constants/          # Balochistan cities and Quetta road directories
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── pages/              # Home, Login, Signup, Dashboard, MyComplaints, etc.
│   │   └── utils/              # Media resolver, error parser
│   └── package.json
│
├── server/                     # Backend Express + Mongoose API
│   ├── controllers/            # Auth, Complaint, and AI controllers
│   ├── middleware/             # protect, officerOnly, citizenOnly, upload, errorHandler
│   ├── models/                 # User and Complaint schemas
│   ├── routes/                 # authRoutes, complaintRoutes, aiRoutes
│   ├── services/               # officerStats aggregation service
│   ├── utils/                  # Dynamic priority engine
│   ├── uploads/                # Local media storage (.gitkeep)
│   ├── seed.js                 # Database seeding script with safety guards
│   ├── index.js                # Server entry point & CORS configuration
│   └── package.json
│
└── README.md                   # Project documentation
```

---

## 📄 License
This project is licensed under the ISC License.
