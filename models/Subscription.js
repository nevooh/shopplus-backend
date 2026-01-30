const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
  userPhone: {
    type: String,
    required: true,
    unique: true, // One user, one subscription record
    index: true
  },
  status: {
    type: String,
    enum: ['FREE', 'PREMIUM', 'EXPIRED'],
    default: 'FREE'
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  expiryDate: {
    type: Date,
    default: null
  },
  lastAmountPaid: {
    type: Number,
    default: 0
  },
  lastTransactionId: {
    type: String,
    default: null
  }
}, {
  timestamps: true // Keeps track of when they last subscribed
});

module.exports = mongoose.model('Subscription', SubscriptionSchema);