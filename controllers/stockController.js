const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

const addStock = async (req, res) => {
  try {
    const { productId, quantity, note } = req.body;
    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Product ID and a positive quantity are required' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const before = product.quantity;
    product.quantity += parseInt(quantity);
    await product.save();

    await StockLog.create({
      product: product._id,
      productName: product.name,
      productSku: product.sku,
      changeType: 'IN',
      quantityChanged: parseInt(quantity),
      quantityBefore: before,
      quantityAfter: product.quantity,
      note: note || '',
      performedBy: req.user._id,
    });

    await product.populate('supplier', 'name email phone');
    res.json({ message: 'Stock added successfully', product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const removeStock = async (req, res) => {
  try {
    const { productId, quantity, note } = req.body;
    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Product ID and a positive quantity are required' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.quantity < parseInt(quantity)) {
      return res.status(400).json({ message: `Insufficient stock. Available: ${product.quantity}` });
    }

    const before = product.quantity;
    product.quantity -= parseInt(quantity);
    await product.save();

    await StockLog.create({
      product: product._id,
      productName: product.name,
      productSku: product.sku,
      changeType: 'OUT',
      quantityChanged: parseInt(quantity),
      quantityBefore: before,
      quantityAfter: product.quantity,
      note: note || '',
      performedBy: req.user._id,
    });

    await product.populate('supplier', 'name email phone');
    res.json({ message: 'Stock removed successfully', product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getLogs = async (req, res) => {
  try {
    const { productId, type, page = 1, limit = 30 } = req.query;
    const query = {};
    if (productId) query.product = productId;
    if (type && type !== 'all') query.changeType = type;

    const total = await StockLog.countDocuments(query);
    const logs = await StockLog.find(query)
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({ logs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { addStock, removeStock, getLogs };
