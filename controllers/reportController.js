const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

const getInventoryReport = async (req, res) => {
  try {
    const products = await Product.find().populate('supplier', 'name').lean();

    const categoryMap = {};
    products.forEach(p => {
      if (!categoryMap[p.category]) categoryMap[p.category] = { category: p.category, count: 0, value: 0 };
      categoryMap[p.category].count += 1;
      categoryMap[p.category].value += p.quantity * p.price;
    });

    const byCategory = Object.values(categoryMap).sort((a, b) => b.value - a.value);
    const totalValue = products.reduce((s, p) => s + p.quantity * p.price, 0);

    res.json({ products, byCategory, totalValue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMovementReport = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - parseInt(days));

    const logs = await StockLog.find({ createdAt: { $gte: since } })
      .sort({ createdAt: 1 })
      .lean();

    // Group by day
    const dailyMap = {};
    logs.forEach(log => {
      const date = log.createdAt.toISOString().slice(0, 10);
      if (!dailyMap[date]) dailyMap[date] = { date, in: 0, out: 0 };
      if (log.changeType === 'IN') dailyMap[date].in += log.quantityChanged;
      else dailyMap[date].out += log.quantityChanged;
    });

    // Most moved products
    const productMap = {};
    logs.forEach(log => {
      const key = log.productSku;
      if (!productMap[key]) productMap[key] = { name: log.productName, sku: log.productSku, in: 0, out: 0 };
      if (log.changeType === 'IN') productMap[key].in += log.quantityChanged;
      else productMap[key].out += log.quantityChanged;
    });

    const mostMoved = Object.values(productMap)
      .map(p => ({ ...p, total: p.in + p.out }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    res.json({ daily: Object.values(dailyMap), mostMoved, totalIn: logs.filter(l => l.changeType === 'IN').reduce((s, l) => s + l.quantityChanged, 0), totalOut: logs.filter(l => l.changeType === 'OUT').reduce((s, l) => s + l.quantityChanged, 0) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const exportCsv = async (req, res) => {
  try {
    const products = await Product.find().populate('supplier', 'name').lean();
    const header = 'Name,SKU,Category,Quantity,Reorder Level,Price,Supplier,Status,Total Value\n';
    const rows = products.map(p => {
      const status = p.quantity === 0 ? 'Out of Stock' : p.quantity <= p.reorderLevel ? 'Low Stock' : 'In Stock';
      return `"${p.name}","${p.sku}","${p.category}",${p.quantity},${p.reorderLevel},${p.price},"${p.supplier ? p.supplier.name : 'N/A'}","${status}",${(p.quantity * p.price).toFixed(2)}`;
    });
    const csv = header + rows.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory_report.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getInventoryReport, getMovementReport, exportCsv };
