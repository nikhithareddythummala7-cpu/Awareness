# CyberShield Awareness Platform - Demo Video Guide

## Project Overview
**CyberShield** is a comprehensive cybersecurity awareness training platform built with:
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Express.js + MongoDB + JWT Authentication
- **AI Integration**: Anthropic Claude for intelligent chatbot

---

## SECTION 1: FRONTEND DEMO (5-7 minutes)

### 1.1 Home Page - First Impression
**What to Show:**
- Clean, professional landing page
- Navigation bar with branding
- Call-to-action for registration/login

**Key Points to Highlight:**
- Responsive design
- Hero section showcasing platform features
- Quick access buttons to popular sections

**Code Snippet:**
```jsx
// frontend/src/App.jsx - Routes setup
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  {/* Protected routes */}
  <Route path="/dashboard" element={<RoleBasedRoute allowedRoles={['student']}><Dashboard /></RoleBasedRoute>} />
</Routes>
```

---

### 1.2 User Authentication (Registration & Login)
**What to Show:**
- Registration form with validation
- Email and password input fields
- Login flow with error handling
- Success toast notification

**Key Points:**
- Form validation using Formik + Yup
- Role-based access (Student/Admin)
- JWT token generation and storage
- Error handling with user-friendly messages

**Code Snippet:**
```jsx
// frontend/src/pages/Login.jsx
const formik = useFormik({
  initialValues: { email: '', password: '' },
  validationSchema: Yup.object({
    email: Yup.string().email('Enter a valid email').required('Email is required'),
    password: Yup.string().required('Password is required'),
  }),
  onSubmit: async (values) => {
    const { data } = await loginUser(values);
    login(data); // Update Auth Context
    navigate(data.role === 'admin' ? '/admin' : '/dashboard');
  },
});
```

**Backend Authentication:**
```javascript
// backend/controllers/authController.js
const login = async (req, res) => {
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json({
    token: generateToken(user._id),
    role: user.role,
    name: user.name,
  });
};
```

---

### 1.3 Student Dashboard
**What to Show:**
- Welcome message with personalized greeting
- Quick stats (completed modules, average score, badges earned)
- Today's challenge card
- Learning progress overview
- Pending assignments
- Navigation to different sections

**Key Points to Highlight:**
- Real-time data loading from API
- Progress tracking visualization
- Challenge streak counter
- Badge collection system
- Module completion status

**Code Snippet:**
```jsx
// frontend/src/pages/Dashboard.jsx
const [results, setResults] = useState([]);
const [badgeSummary, setBadgeSummary] = useState({});
const [todayChallenge, setTodayChallenge] = useState(null);

useEffect(() => {
  Promise.allSettled([
    getMyResults(),
    getStudentBadges(),
    getTodayChallenge(),
  ]).then((results) => {
    // Process and display data
  });
}, []);

return (
  <div className="dashboard">
    <h1>Welcome back, {user?.name}!</h1>
    {/* Stats Cards */}
    <div className="stats-container">
      <StatCard title="Modules Completed" value={completedSlugs.length} />
      <StatCard title="Average Score" value={`${avgScore}%`} />
      <StatCard title="Badges Earned" value={badgeSummary.earnedCount} />
      <StatCard title="Challenge Streak" value={badgeSummary.challengeStreak} />
    </div>
  </div>
);
```

---

### 1.4 Learning Modules (Interactive Cybersecurity Training)
**What to Show:**
- Three main modules: Phishing, Malware, Password Hygiene
- Module content with real-world scenarios
- Interactive demonstrations
- Educational graphics/images
- Navigation between modules

**Key Points:**
- Each module has specific learning objectives
- Real-world examples and scenarios
- Interactive components for better learning
- Progress tracking for each module
- Module completion status

**Code Snippet:**
```jsx
// frontend/src/pages/Modules.jsx
const MODULE_META = {
  phishing: { label: 'Phishing Awareness', icon: '🎣', description: 'Learn to identify phishing attempts' },
  malware: { label: 'Malware Defense', icon: '🦠', description: 'Understand malware threats' },
  password: { label: 'Password Hygiene', icon: '🔑', description: 'Master password security' },
};

{Object.entries(MODULE_META).map(([key, meta]) => (
  <Link to={`/modules/${key}`} key={key} className="module-card">
    <div className="module-icon">{meta.icon}</div>
    <h3>{meta.label}</h3>
    <p>{meta.description}</p>
  </Link>
))}
```

---

### 1.5 Quiz System
**What to Show:**
- Quiz loading for a specific module
- Multiple choice questions
- Answer selection (radio buttons)
- Score calculation after submission
- Results page with detailed breakdown

**Key Points:**
- Instant feedback on answers
- Score display with percentage
- Result history tracking
- Module slug-based routing
- Answer validation

**Code Snippet:**
```jsx
// frontend/src/pages/Quiz.jsx
const [currentQuestion, setCurrentQuestion] = useState(0);
const [score, setScore] = useState(0);
const [userAnswers, setUserAnswers] = useState([]);

const handleSubmitQuiz = async () => {
  const results = {
    moduleSlug: slug,
    score: Math.round((score / quiz.questions.length) * 100),
    percentage: Math.round((score / quiz.questions.length) * 100),
    answers: userAnswers,
    completedAt: new Date(),
  };
  await submitQuizResult(results);
  navigate('/results');
};
```

---

### 1.6 Badges & Achievements System
**What to Show:**
- Badge collection page
- Earned vs. Available badges
- Badge details (name, description, criteria)
- Challenge points display
- Streak counter

**Key Points:**
- Gamification elements
- Progress-based badge earning
- Visual feedback for achievements
- Motivational design
- Challenge streak system

**Code Snippet:**
```jsx
// frontend/src/pages/Badges.jsx
const [badgeSummary, setBadgeSummary] = useState({
  badges: [],
  earnedCount: 0,
  challengePoints: 0,
  challengeStreak: 0,
});

{badgeSummary.badges.map((badge) => (
  <div key={badge.slug} className={`badge-card ${badge.earned ? 'earned' : 'locked'}`}>
    <div className="badge-icon">{badge.icon}</div>
    <h3>{badge.name}</h3>
    <p>{badge.description}</p>
    <span className={badge.earned ? 'earned-label' : 'locked-label'}>
      {badge.earned ? '✓ Earned' : 'Locked'}
    </span>
  </div>
))}
```

---

### 1.7 AI Chatbot Assistance
**What to Show:**
- Chatbot appearing at bottom right
- User can ask cybersecurity questions
- AI responses with helpful information
- Conversation history
- Minimize/maximize functionality

**Key Points:**
- Powered by Anthropic Claude API
- Real-time responses
- Context-aware cybersecurity advice
- User-friendly interface
- Reduces support burden

**Code Snippet:**
```jsx
// frontend/src/components/Chatbot.jsx
const [messages, setMessages] = useState([]);

const sendMessage = async (userMessage) => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: userMessage }),
  });
  const { aiResponse } = await response.json();
  setMessages([...messages, { role: 'user', text: userMessage }, { role: 'ai', text: aiResponse }]);
};

return (
  <div className="chatbot">
    <div className="chat-header">🤖 CyberShield Assistant</div>
    <div className="messages">{messages.map((msg) => ...)}</div>
    <input onSend={sendMessage} placeholder="Ask me about cybersecurity..." />
  </div>
);
```

---

### 1.8 Certification Exam & Certificate
**What to Show:**
- Certification exam page
- Start exam button
- Exam questions (comprehensive assessment)
- Final score display
- Certificate generation
- Certificate verification option
- Download certificate

**Key Points:**
- Comprehensive assessment
- Certificate with unique ID
- Student details on certificate
- Score percentage display
- Certificate verification system

**Code Snippet:**
```jsx
// frontend/src/pages/CertificationExam.jsx
const handleSubmitCertification = async () => {
  const certificationResult = {
    score: finalScore,
    percentage: Math.round((finalScore / totalQuestions) * 100),
    completedAt: new Date(),
  };
  
  if (certificationResult.percentage >= 70) {
    const certificate = await generateCertificate(certificationResult);
    navigate('/certificate', { state: { certificate } });
  }
};
```

---

### 1.9 Admin Panel Features
**What to Show (if admin login):**
- Admin dashboard with overview
- Manage badges section
- Manage challenges section
- Manage certificates section
- View all users and their progress
- Create/edit/delete content

**Key Points:**
- Admin-only access
- Content management interface
- User analytics
- Badge management
- Challenge configuration

**Code Snippet:**
```jsx
// frontend/src/pages/AdminPanel.jsx
{user?.role === 'admin' && (
  <div className="admin-panel">
    <Link to="/admin/badges">Manage Badges</Link>
    <Link to="/admin/challenges">Manage Challenges</Link>
    <Link to="/admin/certificates">Manage Certificates</Link>
    <UserAnalytics />
  </div>
)}
```

---

## SECTION 2: BACKEND DEMO (5-7 minutes)

### 2.1 API Architecture & Structure
**What to Show:**
- Directory structure of backend
- Main server.js file
- Environment variables setup
- Health check endpoint

**Key Points:**
- RESTful API design
- Express.js middleware setup
- CORS configuration
- Error handling middleware
- MongoDB connection

**Code Snippet:**
```javascript
// backend/server.js
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
}));

app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => res.json({ status: 'CyberShield API running' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/chat', chatRoutes);

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server on port ${PORT}`));
});
```

---

### 2.2 Database Models
**What to Show:**
- User model structure
- Quiz model
- Badge model
- Challenge model
- Relationships between models

**Key Points:**
- MongoDB schema design
- Relationships between collections
- Validation rules
- Password hashing
- Data integrity

**Code Snippet:**
```javascript
// backend/models/User.js
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  completedModules: [String],
  badges: [String],
  challengePoints: { type: Number, default: 0 },
  challengeStreak: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// Password hashing middleware
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
```

---

### 2.3 Authentication System
**What to Show:**
- Registration endpoint flow
- Login endpoint flow
- JWT token generation
- Protected routes middleware
- Token validation

**Key Points:**
- JWT for stateless authentication
- Password hashing with bcryptjs
- Token expiration (7 days)
- Email uniqueness validation
- Secure password matching

**Code Snippet:**
```javascript
// backend/middleware/authMiddleware.js
const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};
```

---

### 2.4 Quiz & Results Management
**What to Show:**
- Quiz creation endpoint
- Quiz submission endpoint
- Results retrieval endpoint
- Score calculation logic
- Progress tracking

**Key Points:**
- Quiz data structure
- Result storage
- Score percentage calculation
- Module completion tracking
- Historical results

**Code Snippet:**
```javascript
// backend/controllers/quizController.js
const submitQuiz = async (req, res) => {
  try {
    const { moduleSlug, score, answers } = req.body;
    const percentage = Math.round((score / totalQuestions) * 100);
    
    const result = await Result.create({
      userId: req.user._id,
      moduleSlug,
      score,
      percentage,
      answers,
      completedAt: new Date(),
    });
    
    // Update user completed modules
    if (percentage >= 70) {
      await User.findByIdAndUpdate(
        req.user._id,
        { $addToSet: { completedModules: moduleSlug } }
      );
    }
    
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
```

---

### 2.5 Badge System
**What to Show:**
- Badge creation endpoint
- Get all badges
- Get user badges
- Badge earning logic
- Badge statistics

**Key Points:**
- Badge metadata (name, icon, criteria)
- User badge association
- Achievement tracking
- Badge statistics
- Admin badge management

**Code Snippet:**
```javascript
// backend/controllers/badgeController.js
const getUserBadges = async (req, res) => {
  try {
    const badges = await Badge.find().sort('name');
    const user = await User.findById(req.user._id).lean();
    const earned = user.badges || [];
    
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
```

---

### 2.6 Challenge System
**What to Show:**
- Daily challenge endpoint
- Challenge attempt tracking
- Points calculation
- Streak management
- Challenge history

**Key Points:**
- Daily challenge generation
- User engagement tracking
- Points-based gamification
- Streak counter logic
- Challenge difficulty levels

**Code Snippet:**
```javascript
// backend/controllers/challengeController.js
const getTodayChallenge = async (req, res) => {
  try {
    const today = new Date().toDateString();
    const challenge = await Challenge.findOne({
      date: { $gte: new Date(today) }
    });
    
    if (!challenge) {
      return res.status(404).json({ message: 'No challenge for today' });
    }
    
    res.json(challenge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const submitChallengeAttempt = async (req, res) => {
  try {
    const { challengeId, isCorrect } = req.body;
    
    if (isCorrect) {
      await User.findByIdAndUpdate(
        req.user._id,
        {
          $inc: { challengePoints: 10, challengeStreak: 1 }
        }
      );
    }
    
    res.json({ message: 'Challenge attempt recorded', points: isCorrect ? 10 : 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
```

---

### 2.7 AI Chatbot Integration
**What to Show:**
- Chat endpoint
- Message processing
- Anthropic Claude API integration
- Context-aware responses
- Error handling

**Key Points:**
- AI-powered assistance
- Natural language processing
- Context-aware cybersecurity advice
- Real-time streaming responses
- API integration best practices

**Code Snippet:**
```javascript
// backend/controllers/chatController.js
const Anthropic = require('@anthropic-ai/sdk');
const client = new Anthropic();

const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: 'You are a cybersecurity awareness assistant. Provide helpful, accurate information about cybersecurity threats and best practices.',
      messages: [
        { role: 'user', content: message }
      ],
    });
    
    res.json({ aiResponse: response.content[0].text });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
```

---

### 2.8 Certification System
**What to Show:**
- Certification exam logic
- Certificate generation
- Certificate storage
- Verification endpoint
- Certificate metadata

**Key Points:**
- Pass/fail criteria (70% minimum)
- Unique certificate ID generation
- PDF certificate generation
- Verification without authentication
- Certificate metadata storage

**Code Snippet:**
```javascript
// backend/controllers/certController.js
const generateCertificate = async (req, res) => {
  try {
    const { examScore, percentage } = req.body;
    
    if (percentage < 70) {
      return res.status(400).json({ message: 'Score below passing threshold' });
    }
    
    const certificateId = generateUniqueID();
    const cert = await Certification.create({
      userId: req.user._id,
      certificateId,
      score: percentage,
      issuedAt: new Date(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
    });
    
    res.status(201).json(cert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const verifyCertificate = async (req, res) => {
  try {
    const cert = await Certification.findOne({ certificateId: req.params.certId });
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    res.json(cert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
```

---

### 2.9 Error Handling Middleware
**What to Show:**
- Global error handler
- Error response format
- Status codes
- Error logging

**Key Points:**
- Centralized error handling
- Consistent error responses
- Proper HTTP status codes
- Error message formatting

**Code Snippet:**
```javascript
// backend/middleware/errorMiddleware.js
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    success: false,
    status,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { errorHandler };
```

---

## SECTION 3: DEMO OUTPUT & RESULTS (3-4 minutes)

### 3.1 Dashboard Metrics
**What to Show:**
- Student statistics summary
- Module completion rates
- Quiz scores progression
- Badge achievement counts
- Challenge streak display
- Progress charts (optional)

**Code Snippet:**
```jsx
// Key metrics displayed on dashboard
const dashboardMetrics = {
  totalStudents: 150,
  modulesCompleted: 3,
  averageScore: 82,
  badgesEarned: 5,
  passedModules: 3,
  challengeStreak: 15,
  challengePoints: 250,
};

// Display example
<div className="dashboard-stats">
  <StatCard icon="📚" title="Modules Completed" value={3} />
  <StatCard icon="⭐" title="Average Score" value="82%" />
  <StatCard icon="🏆" title="Badges Earned" value={5} />
  <StatCard icon="🔥" title="Challenge Streak" value={15} />
</div>
```

---

### 3.2 Quiz Results & Performance Analysis
**What to Show:**
- Individual quiz scores
- Question-by-question breakdown
- Correct vs. incorrect answers
- Time taken per question
- Overall performance trend
- Areas of improvement

**Database Structure:**
```javascript
// Result model
{
  userId: ObjectId,
  moduleSlug: String,
  score: Number,
  percentage: Number,
  answers: [{
    questionId: ObjectId,
    selectedOption: String,
    isCorrect: Boolean,
  }],
  completedAt: Date,
}
```

---

### 3.3 Badges Earned Showcase
**What to Show:**
- All earned badges with icons
- Badge names and descriptions
- Unlock criteria for locked badges
- Total badges available vs. earned
- Badge progression

**Sample Badge Data:**
```javascript
const badges = [
  {
    name: 'Phishing Detective',
    slug: 'phishing-detective',
    icon: '🎣',
    description: 'Complete Phishing Awareness module',
    criteria: 'Pass phishing module with 70%+',
    earned: true,
  },
  {
    name: 'Malware Shield',
    slug: 'malware-shield',
    icon: '🛡️',
    description: 'Master malware defense',
    criteria: 'Complete all malware challenges',
    earned: true,
  },
  {
    name: 'Password Master',
    slug: 'password-master',
    icon: '🔐',
    description: 'Achieve perfect password security',
    criteria: 'Score 100% on password module',
    earned: false,
  },
];
```

---

### 3.4 Certificate Display
**What to Show:**
- Professional certificate design
- Student name and date
- Certificate ID
- Score percentage
- Valid until date
- Download option
- Verification QR code (optional)

**Certificate Structure:**
```javascript
{
  certificateId: "CERT-2026-001-ABC123",
  studentName: "John Doe",
  score: 85,
  issuedAt: "2026-06-30",
  validUntil: "2027-06-30",
  verificationLink: "https://platform.com/verify/CERT-2026-001-ABC123",
}
```

---

### 3.5 User Progress Reports
**What to Show:**
- Learning timeline/journey
- Modules attempted and completed
- Average score trends
- Time spent on platform
- Achievements unlocked
- Recommendations for improvement

**Report Data Structure:**
```javascript
const progressReport = {
  userId: "user123",
  userName: "John Doe",
  role: "student",
  joinDate: "2026-01-15",
  lastActive: "2026-06-30",
  modulesCompleted: 3,
  modulesAttempted: 5,
  averageScore: 82,
  totalBadges: 5,
  totalChallengePoints: 250,
  completionPercentage: 60,
  recommendation: "Great progress! Complete the malware module next.",
};
```

---

### 3.6 Admin Analytics & User Management
**What to Show (Admin Panel):**
- Total users registered
- Active vs. inactive users
- Module completion rates across all students
- Top performers
- Badge distribution
- Content management

**Admin Dashboard Query Example:**
```javascript
// backend/controllers/adminController.js
const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({
      lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });
    const avgScore = await Result.aggregate([
      { $group: { _id: null, average: { $avg: '$percentage' } } }
    ]);
    
    res.json({
      totalUsers,
      activeUsers,
      averageScore: avgScore[0]?.average || 0,
      completionRate: await getCompletionRate(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
```

---

### 3.7 Chat History & AI Interactions
**What to Show:**
- Chat conversation samples
- Types of questions asked
- AI response quality
- User satisfaction
- Common topics

**Sample Chat Interaction:**
```
User: "What are the signs of a phishing email?"
AI Assistant: "Great question! Here are key signs of phishing emails:
1. Urgent language ('Act Now!', 'Verify Immediately')
2. Suspicious sender addresses
3. Generic greetings ('Dear User')
4. Requests for personal/financial information
5. Misspelled URLs or suspicious links
6. Grammatical errors
7. Unexpected attachments

Always verify with the company directly before clicking links or providing info!"
```

---

## SECTION 4: TESTING & DATA FLOW (2-3 minutes)

### 4.1 API Testing - Health Check
**Show running API:**
```bash
# Terminal - Backend running
npm run dev
# Output: CyberShield server running on http://localhost:5000

# Test health endpoint
curl http://localhost:5000/api/health
# Response: { status: "CyberShield API running" }
```

---

### 4.2 Sample API Requests & Responses
**Show authentication flow:**
```javascript
// 1. Register endpoint
POST /api/auth/register
Request: {
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}

Response (201): {
  "_id": "64f8a2c9d4e5f1a2b3c4d5e6",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "student",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

// 2. Login endpoint
POST /api/auth/login
Request: {
  "email": "john@example.com",
  "password": "SecurePass123!"
}

Response (200): {
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "student",
  "name": "John Doe"
}

// 3. Get Quiz endpoint
GET /api/quiz/phishing
Headers: Authorization: Bearer {token}

Response (200): {
  "slug": "phishing",
  "title": "Phishing Awareness Quiz",
  "description": "Test your knowledge of phishing attacks",
  "questions": [
    {
      "_id": "1",
      "question": "What is phishing?",
      "options": ["A. Fishing with a rod", "B. ...", "C. ...", "D. ..."],
      "correctAnswer": "B"
    }
  ]
}

// 4. Submit Quiz Result
POST /api/quiz/submit
Headers: Authorization: Bearer {token}
Request: {
  "moduleSlug": "phishing",
  "score": 8,
  "answers": [
    { "questionId": "1", "selectedOption": "B", "isCorrect": true },
    { "questionId": "2", "selectedOption": "A", "isCorrect": false }
  ]
}

Response (201): {
  "_id": "64f8a2c9d4e5f1a2b3c4d5e6",
  "moduleSlug": "phishing",
  "score": 8,
  "percentage": 80,
  "completedAt": "2026-06-30T10:30:00Z"
}

// 5. Get User Badges
GET /api/badges
Headers: Authorization: Bearer {token}

Response (200): {
  "badges": [
    {
      "slug": "phishing-detective",
      "name": "Phishing Detective",
      "icon": "🎣",
      "description": "Complete Phishing Awareness module",
      "earned": true
    },
    {
      "slug": "password-master",
      "name": "Password Master",
      "icon": "🔐",
      "earned": false
    }
  ],
  "earnedCount": 1,
  "challengePoints": 50,
  "challengeStreak": 3
}

// 6. Get Daily Challenge
GET /api/challenge/today
Headers: Authorization: Bearer {token}

Response (200): {
  "_id": "64f8a2c9d4e5f1a2b3c4d5e6",
  "title": "Today's Security Challenge",
  "description": "Identify the weak password",
  "options": ["Password123", "P@ssw0rd!xYz", "Admin"],
  "date": "2026-06-30",
  "difficulty": "medium"
}

// 7. Submit Challenge Attempt
POST /api/challenge/attempt
Headers: Authorization: Bearer {token}
Request: {
  "challengeId": "64f8a2c9d4e5f1a2b3c4d5e6",
  "isCorrect": true
}

Response (200): {
  "message": "Challenge attempt recorded",
  "points": 10,
  "newStreak": 4,
  "totalPoints": 60
}

// 8. Chat Message
POST /api/chat/message
Headers: Authorization: Bearer {token}
Request: {
  "message": "What is a strong password?"
}

Response (200): {
  "aiResponse": "A strong password should contain: uppercase letters, lowercase letters, numbers, special characters, and be at least 12-16 characters long..."
}
```

---

### 4.3 Authentication & Authorization Flow

```
┌─────────────────────────────────────────────────────────┐
│ AUTHENTICATION & AUTHORIZATION FLOW                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. User Registers/Logs In                            │
│     └─> JWT Token Generated (7-day expiry)            │
│                                                         │
│  2. Token Stored in Frontend (localStorage/context)    │
│     └─> Included in Authorization Header for requests  │
│                                                         │
│  3. Backend Verifies Token                             │
│     └─> authMiddleware checks JWT validity            │
│     └─> Decodes to get User ID                        │
│                                                         │
│  4. Access Granted/Denied                             │
│     ✓ Valid Token → Protected Route Access            │
│     ✗ Invalid/Missing Token → 401 Unauthorized        │
│                                                         │
│  5. Role-Based Access                                  │
│     └─> Student: /dashboard, /modules, /quiz          │
│     └─> Admin: /admin, /admin/badges, etc.            │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

### 4.4 Data Flow Visualization
```
┌──────────────────────────────────────────────────────────────┐
│ USER COMPLETES QUIZ → RESULT STORED → BADGES AWARDED        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│ 1. Student completes quiz with 80% score                    │
│    └─> Frontend: POST /api/quiz/submit                      │
│                                                              │
│ 2. Backend processes result                                 │
│    └─> Calculate percentage                                 │
│    └─> Check if >= 70% (passing)                            │
│    └─> Save to Result collection                            │
│    └─> Update User.completedModules                         │
│                                                              │
│ 3. Badge eligibility check                                  │
│    └─> "Phishing Detective" badge criteria met              │
│    └─> Add badge slug to User.badges array                  │
│    └─> Increment challengePoints +10                        │
│    └─> Increment challengeStreak +1                         │
│                                                              │
│ 4. Frontend receives response                               │
│    └─> Display results page                                 │
│    └─> Show earned badges                                   │
│    └─> Redirect to dashboard                                │
│                                                              │
│ 5. Dashboard updated                                        │
│    └─> New badge visible                                    │
│    └─> New points displayed                                 │
│    └─> Module marked as completed                           │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## SECTION 5: DEMO RECORDING GUIDE & TIPS (1-2 minutes)

### 5.1 Recording Setup
**Screen Recording Software:**
- OBS Studio (Free, professional)
- Camtasia (Premium, beginner-friendly)
- ScreenFlow (Mac)
- Windows 10/11 Xbox Game Bar (Built-in)

**Audio Setup:**
- Use external microphone for clarity
- Speak clearly and pace your explanation
- Add background music for engagement (royalty-free)
- Edit out pauses and mistakes

**Display Settings:**
```
- Resolution: 1920x1080 (Full HD) or 1280x720 (HD)
- Font Size: Increase for better visibility
- Theme: Use light theme for better recording
- Code Editor Font Size: 16-18pt minimum
```

---

### 5.2 Recording Flow Checklist

**Before Recording:**
- ✓ Close unnecessary applications
- ✓ Clear desktop cache/temp files
- ✓ Ensure backend is running (`npm run dev` in backend folder)
- ✓ Ensure frontend is running (`npm run dev` in frontend folder)
- ✓ Have test user credentials ready
- ✓ Clear browser cache/cookies (optional)
- ✓ Set audio input levels
- ✓ Do a test recording (30 seconds)

**During Recording:**
- ✓ Speak clearly and maintain steady pace
- ✓ Use cursor highlighting tool
- ✓ Zoom in on code snippets (150-200%)
- ✓ Use keyboard shortcuts (show them)
- ✓ Pause for 2-3 seconds before big transitions
- ✓ Click deliberately and smoothly
- ✓ Use system audio + voice narration

**After Recording:**
- ✓ Let recording finish completely
- ✓ Review before uploading
- ✓ Add title, description, subtitles
- ✓ Add background music during quiet sections

---

### 5.3 Section-by-Section Recording Plan (Total: 15-20 minutes)

**FRONTEND DEMO: 7 minutes**
- 1 min: Home page tour
- 1 min: Registration & Login flow
- 2 min: Dashboard walkthrough + stats
- 1 min: Modules and quiz
- 1 min: Badges and achievements
- 1 min: Chatbot demo

**BACKEND DEMO: 7 minutes**
- 1 min: Architecture overview (show directory structure)
- 2 min: Code walkthrough (models, controllers, routes)
- 2 min: API endpoints demo (using API testing tool)
- 1 min: Database schema explanation
- 1 min: Authentication flow

**RESULTS & METRICS: 4 minutes**
- 1 min: Dashboard metrics and analytics
- 1 min: Quiz results breakdown
- 1 min: Badge achievements showcase
- 1 min: Certificates and verification

---

### 5.4 Key Things to Narrate

**When showing Frontend:**
- "This is the user-friendly interface built with React"
- "Notice the responsive design - works on all devices"
- "The color scheme and icons make learning engaging"
- "Form validation provides real-time feedback"
- "Toast notifications confirm successful actions"

**When showing Backend:**
- "RESTful API follows industry standards"
- "MongoDB stores all user data securely"
- "JWT tokens ensure secure authentication"
- "Middleware handles request validation"
- "Error handling provides meaningful responses"

**When showing Results:**
- "Real-time analytics track student progress"
- "Badge system motivates continued learning"
- "Comprehensive certificates validate achievements"
- "Data-driven insights for administrators"

---

### 5.5 URL References During Demo
```
Frontend: http://localhost:3000 (or :5173)
Backend API: http://localhost:5000

Key endpoints to mention:
- /api/health - Health check
- /api/auth/login - Authentication
- /api/quiz - Quiz operations
- /api/badges - Badge system
- /api/chat - AI chatbot
- /api/admin - Admin operations
```

---

### 5.6 Test Data to Use During Recording

**Demo Account 1 (Student):**
```
Email: student@demo.com
Password: DemoPass123!
```

**Demo Account 2 (Admin):**
```
Email: admin@demo.com
Password: AdminPass123!
```

*Note: Create these accounts before recording or use seed data*

---

## SECTION 6: DEPLOYMENT & SCALING (Optional - 2 minutes)

### 6.1 Production Deployment

**Frontend Deployment (Vercel/Netlify):**
```bash
# Build for production
cd frontend
npm run build

# Output: dist/ folder ready for deployment
```

**Backend Deployment (Heroku/Railway/AWS):**
```bash
# Ensure .env variables are set in deployment
PORT=5000
MONGODB_URI=<production-mongodb-url>
JWT_SECRET=<secure-secret-key>
ANTHROPIC_API_KEY=<your-api-key>

# Deploy
npm start
```

---

### 6.2 Environment Configuration

**Development (.env.development):**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cyberaware
JWT_SECRET=dev-secret-key-change-in-production
ANTHROPIC_API_KEY=<your-dev-key>
NODE_ENV=development
```

**Production (.env.production):**
```
PORT=5000
MONGODB_URI=<secure-mongodb-url>
JWT_SECRET=<strong-random-secret>
ANTHROPIC_API_KEY=<your-production-key>
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

---

## SECTION 7: IMPORTANT CODE PATHS REFERENCE

### 7.1 Frontend Key Files
```
frontend/src/
├── App.jsx                    ← Main app with routing
├── context/AuthContext.jsx    ← Authentication state management
├── pages/
│   ├── Dashboard.jsx         ← Main student dashboard
│   ├── Modules.jsx           ← Module selection
│   ├── Quiz.jsx              ← Quiz page
│   ├── Badges.jsx            ← Badge display
│   ├── Certificate.jsx       ← Certificate display
│   ├── AdminPanel.jsx        ← Admin dashboard
│   └── Login.jsx             ← Authentication
├── components/
│   ├── Chatbot.jsx           ← AI assistant
│   ├── RoleBasedRoute.jsx    ← Access control
│   └── Navbar.jsx            ← Navigation
└── services/api.js           ← API calls
```

### 7.2 Backend Key Files
```
backend/
├── server.js                 ← Main server entry
├── config/db.js             ← Database connection
├── middleware/
│   ├── authMiddleware.js    ← JWT verification
│   └── errorMiddleware.js   ← Error handling
├── controllers/
│   ├── authController.js     ← Auth logic
│   ├── quizController.js     ← Quiz logic
│   ├── badgeController.js    ← Badge logic
│   ├── challengeController.js ← Challenge logic
│   └── chatController.js     ← AI integration
├── models/
│   ├── User.js              ← User schema
│   ├── Quiz.js              ← Quiz schema
│   ├── Result.js            ← Result schema
│   ├── Badge.js             ← Badge schema
│   └── Certification.js     ← Certificate schema
└── routes/
    ├── authRoutes.js
    ├── quizRoutes.js
    ├── badgeRoutes.js
    ├── challengeRoutes.js
    └── chatRoutes.js
```

---

## SECTION 8: QUICK START COMMANDS FOR DEMO

```bash
# Terminal 1: Start Backend
cd backend
npm install          # If needed
npm run dev         # Starts on port 5000

# Terminal 2: Start Frontend  
cd frontend
npm install          # If needed
npm run dev         # Starts on port 5173 (Vite)

# Terminal 3: MongoDB (if local)
mongod              # Start MongoDB service

# Seed Admin (optional, one time)
cd backend
node seedAdmin.js   # Creates admin account
```

---

## SECTION 9: SAMPLE TALKING POINTS

### Introduction (30 seconds)
"CyberShield is a comprehensive cybersecurity awareness platform designed to train students in identifying and preventing cyber threats. It combines interactive modules, gamification through badges, real-time challenges, and AI-powered assistance. The platform supports both student learning and admin management."

### Frontend Highlight (2 minutes)
"The frontend provides an intuitive user experience with role-based access. Students can access training modules on phishing, malware, and password security. They take quizzes, earn badges, complete daily challenges, and work toward certification. The AI chatbot provides on-demand help with cybersecurity questions."

### Backend Highlight (2 minutes)
"The backend uses Express.js with MongoDB for scalable data storage. It implements JWT-based authentication for security. The API follows RESTful principles with proper error handling. We've integrated Anthropic's Claude AI for intelligent chatbot responses. The system tracks user progress, manages achievements, and generates certificates."

### Results & Impact (1 minute)
"The analytics dashboard shows real-time student progress. Educators can track completion rates, identify struggling students, and measure learning outcomes. The badge system motivates continued engagement, and the certification validates competency in cybersecurity awareness."

---

## QUICK TIPS FOR EFFECTIVE DEMO

1. **Know Your Flow**: Practice the demo at least once before recording
2. **Highlight Features**: Don't rush - let viewers see each feature clearly
3. **Speak Clearly**: Use a microphone and avoid background noise
4. **Use Zoom**: Zoom in on code snippets (to at least 150%)
5. **Keyboard Navigation**: Use keyboard shortcuts to show efficiency
6. **Pacing**: Pause for 2-3 seconds at transitions
7. **Test Links**: Click all links to show they work
8. **Show Real Data**: Use realistic data in forms
9. **Error Handling**: Show both success and error cases
10. **End Strong**: Recap main features and call to action

---

## RECORDING CHECKLIST

- [ ] Backend running and healthy
- [ ] Frontend running and loads quickly
- [ ] Database seeded with test data
- [ ] Test user accounts created
- [ ] Screen resolution optimized (1920x1080)
- [ ] Font sizes increased for visibility
- [ ] Microphone tested and levels set
- [ ] Recording software configured
- [ ] OS notifications disabled
- [ ] Unnecessary applications closed
- [ ] Cache cleared
- [ ] Network connection stable
- [ ] Battery fully charged (if laptop)
- [ ] Backup recording device ready

---

**Total Demo Video Length: 15-20 minutes**
**Recommended Format: MP4 (H.264)**
**Resolution: 1920x1080 @ 30fps**
**Audio: Stereo, 48kHz, 192kbps**