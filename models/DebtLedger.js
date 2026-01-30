const mongoose = require('mongoose');

const DebtLedgerSchema = new mongoose.Schema({
  // In MongoDB, we don't use 'primaryKey: true' for names. 
  // Instead, we use a Unique Index (at the bottom) to keep it fast.
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  currentBalance: {
    type: Number,
    default: 0,
    required: true
  },
  lastItemsTaken: {
    type: String, // Stays as a string like "Bread (2), Milk (1)"
    default: ""
  },
  lastDebtId: {
    type: String,
    default: null
  },
  userPhone: { 
    type: String, 
    required: true,
    index: true // Very important for your 500 users
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// --- THE SECRET SAUCE FOR 500 USERS ---
// This ensures that "John Doe" is unique ONLY for your specific shop.
// Another shop (different userPhone) can also have a "John Doe".
// ... existing schema code above ...

// 1. Create the index
DebtLedgerSchema.index({ customerName: 1, userPhone: 1 }, { unique: true });

// 2. Define the Model variable AND export it properly
const DebtLedger = mongoose.model('DebtLedger', DebtLedgerSchema);
module.exports = DebtLedger;