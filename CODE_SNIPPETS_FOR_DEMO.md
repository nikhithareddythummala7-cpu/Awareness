# CyberShield - Key Code Snippets for Demo Video

Use these snippets to explain important functionality during your demo recording.

---

## 1. FRONTEND: Authentication Context

**File:** `frontend/src/context/AuthContext.jsx`

**What to Show:**
```jsx
import { createContext, useState, useContext, useEffect } from 'react';
import { loginUser } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in (restore session)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setUser(JSON.parse(localStorage.getItem('user')));
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userData.token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

**Narration:** "This is our authentication context that manages global user state. It stores the JWT token and user info in localStorage, allows users to login/logout, and provides authentication data to any component that needs it."

---

## 2. FRONTEND: Role-Based Routing

**File:** `frontend/src/components/RoleBasedRoute.jsx`

**What to Show:**
```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RoleBasedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) return <Navigate to="/login" />;

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
}
```

**Narration:** "Role-based routing ensures only authenticated users with the correct role can access protected pages. If a student tries to access /admin, they're redirected to home."

---

## 3. FRONTEND: API Service Layer

**File:** `frontend/src/services/api.js`

**What to Show:**
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Authentication
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');

// Quiz & Results
export const getQuiz = (slug) => api.get(`/quiz/${slug}`);
export const submitQuizResult = (data) => api.post('/quiz/submit', data);
export const getMyResults = () => api.get('/quiz/my-results');

// Badges
export const getStudentBadges = () => api.get('/badges');

// Chat
export const sendChatMessage = (message) => 
  api.post('/chat/message', { message });
```

**Narration:** "The API service layer abstracts all HTTP calls. The interceptor automatically adds the JWT token to every request. This keeps the service consistent and secure."

---

## 4. BACKEND: Express Server Setup

**File:** `backend/server.js`

**What to Show:**
```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');
const badgeRoutes = require('./routes/badgeRoutes');
const chatRoutes = require('./routes/chatRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();
const app = express();

// CORS with credentials
const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173'];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error('CORS not allowed'));
  },
  credentials: true,
}));

app.use(express.json());

// Health endpoint
app.get('/api/health', (req, res) => 
  res.json({ status: 'CyberShield API running' })
);

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/chat', chatRoutes);

// Global error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`)
  );
});
```

**Narration:** "Express server setup with CORS allowing our frontend domains, middleware for parsing JSON, route registration for all features, and a global error handler."

---

## 5. BACKEND: Authentication Middleware

**File:** `backend/middleware/authMiddleware.js`

**What to Show:**
```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // Extract token from header
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authMiddleware;
```

**Narration:** "This middleware verifies JWT tokens on protected routes. It extracts the token from the Authorization header, verifies it's valid, and attaches the authenticated user to the request object."

---

## 6. BACKEND: Quiz Submission Handler

**File:** `backend/controllers/quizController.js`

**What to Show:**
```javascript
const Result = require('../models/Result');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const submitQuiz = async (req, res) => {
  try {
    const { moduleSlug, score, answers } = req.body;

    // Get quiz to calculate total questions
    const quiz = await Quiz.findOne({ slug: moduleSlug });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Calculate percentage
    const totalQuestions = quiz.questions.length;
    const percentage = Math.round((score / totalQuestions) * 100);

    // Save result to database
    const result = await Result.create({
      userId: req.user._id,
      moduleSlug,
      score,
      percentage,
      answers,
      completedAt: new Date(),
    });

    // If passed (70%+), mark module as completed
    if (percentage >= 70) {
      await User.findByIdAndUpdate(
        req.user._id,
        { $addToSet: { completedModules: moduleSlug } }
      );

      // Award badge based on module
      const badgeMap = {
        'phishing': 'phishing-detective',
        'malware': 'malware-defender',
        'password': 'password-master',
      };

      if (badgeMap[moduleSlug]) {
        await User.findByIdAndUpdate(
          req.user._id,
          { $addToSet: { badges: badgeMap[moduleSlug] } }
        );
      }
    }

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { submitQuiz };
```

**Narration:** "When a student submits a quiz, we: verify the quiz exists, calculate the percentage score, save the result, mark the module as completed if they pass (70%+), and automatically award the relevant badge."

---

## 7. BACKEND: Badge System

**File:** `backend/controllers/badgeController.js`

**What to Show:**
```javascript
const Badge = require('../models/Badge');
const User = require('../models/User');

// Get all badges with user's earned status
const getUserBadges = async (req, res) => {
  try {
    // Get all available badges
    const badges = await Badge.find().sort('name');

    // Get user and their earned badges
    const user = await User.findById(req.user._id).lean();
    const earned = user.badges || [];

    // Enrich badges with earned status
    const enriched = badges.map((badge) => ({
      ...badge.toObject(),
      earned: earned.includes(badge.slug),
    }));

    res.json({
      badges: enriched,
      earnedCount: earned.length,
      challengePoints: user.challengePoints || 0,
      challengeStreak: user.challengeStreak || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create badge (admin only)
const createBadge = async (req, res) => {
  try {
    const { name, slug, icon, description, criteria } = req.body;

    // Prevent duplicate slugs
    const exists = await Badge.findOne({ slug });
    if (exists) {
      return res.status(400).json({ message: 'Badge slug already exists' });
    }

    const badge = await Badge.create({
      name,
      slug,
      icon,
      description,
      criteria,
    });

    res.status(201).json(badge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getUserBadges, createBadge };
```

**Narration:** "The badge system retrieves all available badges, checks which ones the user has earned, and returns them with an earned flag. When creating a new badge, we ensure the slug is unique and required fields are present."

---

## 8. BACKEND: AI Chat Integration

**File:** `backend/controllers/chatController.js`

**What to Show:**
```javascript
const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic();

const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    // Create message with Claude
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: `You are a helpful cybersecurity awareness assistant for CyberShield platform. 
        Your role is to answer questions about cybersecurity threats, best practices, 
        and provide educational content on phishing, malware, password security, etc. 
        Keep responses concise but comprehensive. Always encourage safe practices.`,
      messages: [
        {
          role: 'user',
          content: message
        }
      ],
    });

    const aiResponse = response.content[0].text;

    res.json({
      userMessage: message,
      aiResponse: aiResponse,
      timestamp: new Date(),
    });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ 
      message: 'Failed to get AI response',
      error: err.message 
    });
  }
};

module.exports = { sendMessage };
```

**Narration:** "The chatbot uses Anthropic's Claude API with a specific system prompt about cybersecurity. We validate the message, call the AI model with appropriate parameters, and return the response. The system prompt ensures consistent, security-focused answers."

---

## 9. BACKEND: User Model with Password Hashing

**File:** `backend/models/User.js`

**What to Show:**
```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    select: false, // Don't return password by default
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student',
  },
  completedModules: [String],
  badges: [String],
  challengePoints: { type: Number, default: 0 },
  challengeStreak: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to verify password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

**Narration:** "The User model uses bcryptjs to hash passwords before storing them. The matchPassword method compares entered passwords with the hashed version. Passwords are never returned by default (select: false). This ensures user data security."

---

## 10. BACKEND: Error Handling Middleware

**File:** `backend/middleware/errorMiddleware.js`

**What to Show:**
```javascript
const errorHandler = (err, req, res, next) => {
  // Default error status and message
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map(e => e.message)
      .join(', ');
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    status = 400;
    message = `${Object.keys(err.keyValue)[0]} already exists`;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token';
  }

  // Log error (in production, send to error tracking service)
  console.error(`[${status}] ${message}`, err);

  // Send response
  res.status(status).json({
    success: false,
    status,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { errorHandler };
```

**Narration:** "Global error handler catches all errors and provides consistent responses. It handles validation errors, duplicate keys, JWT errors, and more. In development, it includes stack traces; in production, they're hidden for security."

---

## 11. FRONTEND: Dashboard Data Loading

**File:** `frontend/src/pages/Dashboard.jsx`

**What to Show:**
```jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  getMyResults, 
  getMyAssignments, 
  getTodayChallenge, 
  getStudentBadges 
} from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [badgeSummary, setBadgeSummary] = useState({});
  const [todayChallenge, setTodayChallenge] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    // Fetch multiple data sources in parallel
    Promise.allSettled([
      getMyResults(),
      getStudentBadges(),
      getTodayChallenge(),
    ]).then((results) => {
      const [quizResults, badges, challenge] = results;

      // Process results safely
      if (quizResults.status === 'fulfilled') {
        setResults(quizResults.value.data);
      } else {
        console.warn('Quiz results failed:', quizResults.reason);
      }

      if (badges.status === 'fulfilled') {
        setBadgeSummary(badges.value.data);
      }

      if (challenge.status === 'fulfilled') {
        setTodayChallenge(challenge.value.data);
      }
    }).finally(() => setLoading(false));
  }, []);

  // Calculate metrics
  const avgScore = results.length 
    ? Math.round(results.reduce((a, r) => a + r.percentage, 0) / results.length)
    : 0;

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h1>Welcome back, {user?.name}!</h1>
      
      <div className="stats-grid">
        <Stat title="Modules Completed" value={results.length} />
        <Stat title="Average Score" value={`${avgScore}%`} />
        <Stat title="Badges Earned" value={badgeSummary.earnedCount} />
      </div>

      {todayChallenge && <TodayChallenge challenge={todayChallenge} />}
    </div>
  );
}
```

**Narration:** "Dashboard loads multiple data sources in parallel using Promise.allSettled. This handles cases where one request fails but others succeed. We calculate derived values like average score and display everything with proper error handling."

---

## 12. BACKEND: Database Connection

**File:** `backend/config/db.js`

**What to Show:**
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyberaware';

    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('MongoDB connected successfully');
    return mongoose.connection;
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

**Narration:** "MongoDB connection is abstracted into a separate module. It uses the connection string from environment variables with a fallback to localhost for development. Connection errors cause the server to exit."

---

## Summary of Key Files to Highlight

| Component | File | Key Feature |
|-----------|------|-------------|
| Frontend Auth | `AuthContext.jsx` | Global auth state management |
| Frontend Routes | `RoleBasedRoute.jsx` | Access control |
| Frontend API | `api.js` | Centralized HTTP calls |
| Frontend Dashboard | `Dashboard.jsx` | Main UI hub with data loading |
| Backend Server | `server.js` | Express setup & routes |
| Backend Auth | `authMiddleware.js` | JWT verification |
| Backend Quiz | `quizController.js` | Result processing & badge award |
| Backend AI | `chatController.js` | Claude API integration |
| Backend User | `User.js` | Password hashing with bcrypt |
| Backend Error | `errorMiddleware.js` | Consistent error responses |
| Backend DB | `db.js` | MongoDB connection |

---

## Tips for Code-Focused Narration

**When showing authentication code:**
"Notice how we verify the JWT token on every protected request. This ensures only logged-in users can access restricted endpoints."

**When showing quiz submission:**
"Here's where the magic happens - we not only save the result but also check if the student passed, mark modules as complete, and award badges automatically."

**When showing error handling:**
"Centralized error handling means all errors follow the same format. Whether it's a validation error, duplicate key, or JWT issue, the response is consistent."

**When showing API service:**
"The interceptor pattern ensures every request has the JWT token attached automatically. This keeps code clean and prevents token-passing bugs."

---

**Use these snippets to create a comprehensive, code-focused demo that shows both functionality and architecture!**