const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/businesses', require('./routes/businesses'));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Local Business Finder API is running' });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Local Business Finder API',
    endpoints: {
      auth: '/api/auth',
      businesses: '/api/businesses',
      nearbySearch: '/api/businesses/nearby?lat=22.57&lng=88.36&distance=5000',
      health: '/api/health',
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API: http://localhost:${PORT}`);
});
