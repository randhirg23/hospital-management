const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Load environment variables
dotenv.config();

// Connect to database
const connectDB = require('./config/db');
connectDB();

// Import routes
const authRoutes = require('./routes/auth');
const doctorRoutes = require('./routes/doctors');
const appointmentRoutes = require('./routes/appointments');
const recordRoutes = require('./routes/records');
const adminRoutes = require('./routes/admin');
const billingRoutes = require('./routes/billing');
const botRoutes = require('./routes/bot');
const symptomRoutes = require('./routes/symptoms');
const pharmacyRoutes = require('./routes/pharmacy');
const feedbackRoutes = require('./routes/feedback');
const labRoutes = require('./routes/labs');
const familyRoutes = require('./routes/family');
const insuranceRoutes = require('./routes/insurance');
const wearableRoutes = require('./routes/wearables');
const bedRoutes = require('./routes/beds');
const staffRoutes = require('./routes/staff');

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/bot', botRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/wearables', wearableRoutes);
app.use('/api/beds', bedRoutes);
app.use('/api/staff', staffRoutes);

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'Hospital Management API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
