const mongoose = require('mongoose');

const SaleSchema = new mongoose.Schema({
  // Instead of UUID, MongoDB creates its own _id automatically.
  // But we keep your 'saleId' as the main unique key for syncing.
  saleId: { 
    type: String, 
    unique: true,      // Essential: Prevents duplicate sales during sync
    index: true        // Makes looking up a specific sale lightning fast
  },
  userPhone: { 
    type: String, 
    required: true,
    index: true        // Essential: Helps find sales for a specific shop quickly
  },
  name: String, 
  quantity: Number,
  unitPrice: Number,
  totalSale: Number,
  profit: Number,
  paymentMode: String, 
  amountPaid: Number,
  customerName: { type: String, default: null },
  date: String, 
  
  syncedAt: { 
    type: Date, 
    default: Date.now 
  }
}, {
  // This automatically adds 'createdAt' and 'updatedAt' fields
  timestamps: true 
});

// We create a "Compound Index"
// This is like a VIP lane for your 500 users to sync their data
SaleSchema.index({ saleId: 1, userPhone: 1 }, { unique: true });

module.exports = mongoose.model('Sale', SaleSchema);