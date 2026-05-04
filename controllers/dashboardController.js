const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

const getDashboard = async (req, res) => {
  try {
    const products = await Product.find().lean();

    const totalProducts = products.length;
    const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= p.reorderLevel);
    const outOfStock = products.filter(p => p.quantity === 0);
    const totalValue = products.reduce((sum, p) => sum + p.quantity * p.price, 0);

    const recentLogs = await StockLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('performedBy', 'name');

    res.json({
      totalProducts,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length,
      totalInventoryValue: totalValue,
      lowStockItems: lowStock.slice(0, 5),
      recentActivity: recentLogs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDashboard };
