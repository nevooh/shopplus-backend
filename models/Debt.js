const mongoose = require('mongoose');

const DebtSchema = new mongoose.Schema({
  userPhone: { 
    type: String, 
    required: true, 
    index: true 
  },
  customerName: { 
    type: String, 
    required: true,
    index: true 
  },
  amount: { 
    type: Number, 
    default: 0 
  },
  remainingBalance: { 
    type: Number, 
    default: 0 
  },
  dueDate: { 
    type: Date 
  },
  status: { 
    type: String, 
    default: 'PENDING' // e.g., PENDING, PAID, PARTIAL
  }
}, {
  timestamps: true
});

// Speed up looking up all debts for a specific customer in a specific shop
DebtSchema.index({ userPhone: 1, customerName: 1 });

module.exports = mongoose.model('Debt', DebtSchema);