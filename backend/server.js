const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const moduleRoutes = require('./routes/moduleRoutes');
const quizRoutes = require('./routes/quizRoutes');
const scenarioRoutes = require('./routes/scenarioRoutes');
const certRoutes = require('./routes/certRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const challengeRoutes = require('./routes/challengeRoutes');
const badgeRoutes = require('./routes/badgeRoutes');
const chatRoutes = require('./routes/chatRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();

const app = express();

const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173'];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error('CORS policy: Origin not allowed'));
  },
  credentials: true,
}));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'CyberShield API running' }));

app.use('/api/auth', authRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/scenarios', scenarioRoutes);
app.use('/api/cert', certRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/challenge', challengeRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(`CyberShield server running on http://localhost:${PORT}`)
  );
});
