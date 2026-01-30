const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  phone: { 
    type: String, 
    required: true, 
    unique: true, // This is your primary key now
    trim: true,
    index: true   // Helps the server find the user instantly during login
  },
  pin: { 
    type: String, 
    required: true 
  },
  shopName: { 
    type: String, 
    default: "My Shop" 
  },
  isPremium: { 
    type: Boolean, 
    default: false 
  },
  expiryDate: { 
    type: Date 
  }
}, {
  timestamps: true // This tracks when the user joined your app
});

module.exports = mongoose.model('User', UserSchema);