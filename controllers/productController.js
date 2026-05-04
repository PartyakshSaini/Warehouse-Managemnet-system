const Product = require('../models/Product');

const getProducts = async (req, res) => {
  try {
    const { search, category, stock, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) query.name = { $regex: search, $options: 'i' };
    if (category && category !== 'all') query.category = category;

    let products = await Product.find(query)
      .populate('supplier', 'name email phone')
      .sort({ updatedAt: -1 });

    if (stock === 'low') {
      products = products.filter(p => p.quantity > 0 && p.quantity <= p.reorderLevel);
    } else if (stock === 'out') {
      products = products.filter(p => p.quantity === 0);
    }

    const total = products.length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginated = products.slice(skip, skip + parseInt(limit));

    res.json({ products: paginated, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('supplier', 'name email phone');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, sku, category, quantity, reorderLevel, price, supplier, description } = req.body;
    if (!name || !sku || !category || price === undefined) {
      return res.status(400).json({ message: 'Name, SKU, category, and price are required' });
    }
    const existing = await Product.findOne({ sku: sku.toUpperCase() });
    if (existing) return res.status(400).json({ message: 'SKU already exists' });

    const product = await Product.create({ name, sku, category, quantity, reorderLevel, price, supplier: supplier || null, description });
    await product.populate('supplier', 'name email phone');
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { sku, ...rest } = req.body;
    if (sku) {
      const existing = await Product.findOne({ sku: sku.toUpperCase(), _id: { $ne: req.params.id } });
      if (existing) return res.status(400).json({ message: 'SKU already exists' });
      rest.sku = sku.toUpperCase();
    }
    const product = await Product.findByIdAndUpdate(req.params.id, rest, { new: true, runValidators: true })
      .populate('supplier', 'name email phone');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories.sort());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getCategories };
