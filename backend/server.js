const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedData = require('./seeder');
const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');

// Load environment variables
dotenv.config();

// Connect to Database and Auto-Seed
const startApp = async () => {
  // Connect to MongoDB
  await connectDB();
  
  // Auto-seed database if empty
  await seedData();

  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date() });
  });

  app.post('/api/test/reset', async (req, res, next) => {
    try {
      const resetToken = process.env.E2E_RESET_TOKEN || 'e2e-reset-token';
      if (req.headers['x-e2e-reset-token'] !== resetToken) {
        return res.status(403).json({ message: 'Forbidden' });
      }

      await seedData();
      res.json({ status: 'reset' });
    } catch (err) {
      next(err);
    }
  });

  // Mount Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/expenses', expenseRoutes);

  // Global Error Handler
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'Internal Server Error' });
  });

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startApp();
