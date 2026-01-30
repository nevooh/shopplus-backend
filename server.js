const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');

// 1. IMPORT MODELS
const User = require('./models/User');
const Subscription = require('./models/Subscription');
const Stock = require('./models/Stock');
const Sale = require('./models/Sale');
const Debt = require('./models/Debt');

const DebtLedger = require('./models/DebtLedger'); // Ensure this is imported

// 2. IMPORT ROUTES
const authRoutes = require('./routes/authRoutes');
const syncRoutes = require('./routes/syncRoutes');
const debtRoutes = require('./routes/debtRoutes');
const mpesaRoutes = require('./routes/mpesaRoutes');
const debtLedgerRoutes = require('./routes/debtLedgerRoutes'); // Your new independent routes

const { tempOtps } = require('./controllers/authController');

const app = express();

// -------- 3. MIDDLEWARE (MUST BE ABOVE ROUTES) --------
app.use(cors());
app.use(express.json()); // Parses incoming JSON - CRITICAL for DebtLedger
app.use(express.urlencoded({ extended: true }));

// -------- 4. ROUTES --------
// Base path /ledger matches Flutter's _baseUrl
app.use('/ledger', debtLedgerRoutes); 

app.use('/auth', authRoutes);
app.use('/api/sync', syncRoutes);
app.use('/debt', debtRoutes);
app.use('/api/mpesa', mpesaRoutes);

// -------- 5. OTP CLEANUP JANITOR --------
setInterval(() => {
  const now = Date.now();
  Object.keys(tempOtps).forEach(phone => {
    if (now > tempOtps[phone].expiresAt) {
      delete tempOtps[phone];
      console.log(`[Janitor] OTP expired: ${phone}`);
    }
  });
}, 5 * 60 * 1000);

// -------- 6. DATABASE SYNC & SERVER START --------
const PORT = process.env.PORT || 3000;
async function startServer() {
  try {
    console.log('🔄 Connecting to MongoDB...');

    // OLD HARDCODED LINE:
    // await mongoose.connect('mongodb://127.0.0.1:27017/shopplus');

    // NEW DYNAMIC LINE (This "trusts" your .env file):
    await mongoose.connect(process.env.MONGO_URI);

    console.log('✅ MongoDB Connected (Cloud Ready)');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 SHOPPLUS Backend running on port ${PORT}`);
    });

  } catch (err) {
    console.error('❌ Connection Error:', err.message);
    process.exit(1);
  }
}
// Start the engine!
startServer();