const mongoose = require('mongoose');

const StockSchema = new mongoose.Schema({
  // We keep 'id' as a String because your Flutter app already generates it
  id: { 
    type: String, 
    required: true,
    unique: true // No two stock items can have the same ID
  },
  userPhone: { 
    type: String, 
    required: true,
    index: true // Essential for 500 users to filter their own stock
  },
  name: String,
  quantity: { type: Number, default: 0 },
  buyingPrice: { type: Number, default: 0 },
  sellingPrice: { type: Number, default: 0 },
  category: { type: String, default: 'General' }
}, {
  timestamps: true // Tracks when you added or updated stock
});

// COMPUND INDEX: Speed up searching for a specific item in a specific shop
StockSchema.index({ id: 1, userPhone: 1 });

module.exports = mongoose.model('Stock', StockSchema);