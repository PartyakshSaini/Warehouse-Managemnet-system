const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true },
  productSku: { type: String, required: true },
  changeType: { type: String, enum: ['IN', 'OUT'], required: true },
  quantityChanged: { type: Number, required: true, min: 1 },
  quantityBefore: { type: Number, required: true },
  quantityAfter: { type: Number, required: true },
  note: { type: String, trim: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('StockLog', stockLogSchema);
