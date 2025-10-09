// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/db');

// Configure dotenv with explicit path to avoid casing issues
dotenv.config({ path: './.env' });
connectDB();

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.use(cors({
  origin: 'https://booking-appoinment.vercel.app/',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Specific route for serving certificates with proper headers
app.get('/uploads/certificates/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, 'uploads', 'certificates', filename);
  
  console.log('🔍 Certificate request - filename:', filename);
  console.log('🔍 Constructed filepath:', filepath);
  console.log('🔍 File exists:', fs.existsSync(filepath));
  
  // Check if file exists
  if (!fs.existsSync(filepath)) {
    console.log('❌ Certificate file not found at:', filepath);
    return res.status(404).json({ error: 'Certificate file not found', filepath: filepath });
  }
  
  console.log('✅ Serving certificate file:', filepath);
  
  // Set proper headers for PDF viewing
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename=' + filename);
  res.sendFile(filepath);
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/prescriptions', require('./routes/prescriptionRoutes'));
app.use('/api/medical', require('./routes/prescriptionRoutes')); // Alias for medical routes
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
// Rating routes
try {
  app.use('/api/ratings', require('./routes/ratingRoutes'));
  console.log('✅ Rating routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading rating routes:', error.message);
}

// Meeting routes
try {
  app.use('/api/meetings', require('./routes/meetingRoutes'));
  console.log('✅ Meeting routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading meeting routes:', error.message);
}

// Google OAuth callback route
app.get('/auth/google/callback', (req, res) => {
  const { code, error } = req.query;
  
  if (error) {
    return res.redirect(`http://localhost:5173/?error=${error}`);
  }
  
  if (!code) {
    return res.redirect('http://localhost:5173/?error=no_code');
  }
  
  // Redirect back to frontend with the code
  res.redirect(`http://localhost:5173/?code=${code}`);
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'Healthcare API Server Running',
    endpoints: {
      auth: '/api/auth',
      doctors: '/api/doctors',
      prescriptions: '/api/prescriptions',
      admin: '/api/admin',
      appointments: '/api/appointments',
      payments: '/api/payments',
      meetings: '/api/meetings'
    }
  });
});



const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API Base URL: http://localhost:${PORT}`);
  console.log(`Doctors API: http://localhost:${PORT}/api/doctors`);
  console.log(`Prescriptions API: http://localhost:${PORT}/api/prescriptions`);
  console.log(`Admin API: http://localhost:${PORT}/api/admin`);
  console.log(`Auth API: http://localhost:${PORT}/api/auth`);
  console.log(`Appointments API: http://localhost:${PORT}/api/appointments`);
  console.log(`Payments API: http://localhost:${PORT}/api/payments`);
  console.log(`Meetings API: http://localhost:${PORT}/api/meetings`);
});
