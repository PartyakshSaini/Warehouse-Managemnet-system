const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Supplier = require('./models/Supplier');
const Product = require('./models/Product');
const StockLog = require('./models/StockLog');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany();
  await Supplier.deleteMany();
  await Product.deleteMany();
  await StockLog.deleteMany();
  console.log('Cleared existing data');

  const admin = await User.create({ name: 'Admin User', email: 'admin@warehouse.com', password: 'admin123', role: 'admin' });
  const staff = await User.create({ name: 'Staff User', email: 'staff@warehouse.com', password: 'staff123', role: 'staff' });
  console.log('Users created');

  const suppliers = await Supplier.insertMany([
    { name: 'TechSupply Co.', email: 'contact@techsupply.com', phone: '+1-555-0101', address: '123 Tech Park, CA', contactPerson: 'John Carter' },
    { name: 'MegaTools Ltd.', email: 'sales@megatools.com', phone: '+1-555-0202', address: '456 Industrial Ave, TX', contactPerson: 'Sara Lee' },
    { name: 'FastShip Corp.', email: 'orders@fastship.com', phone: '+1-555-0303', address: '789 Logistics Blvd, FL', contactPerson: 'Mike Chen' },
    { name: 'Global Parts Inc.', email: 'info@globalparts.com', phone: '+1-555-0404', address: '321 Commerce St, NY', contactPerson: 'Emily Brown' },
  ]);
  console.log('Suppliers created');

  const products = await Product.insertMany([
    { name: 'Laptop Stand', sku: 'LPST-001', category: 'Electronics', quantity: 45, reorderLevel: 20, price: 29.99, supplier: suppliers[0]._id, description: 'Adjustable aluminum laptop stand' },
    { name: 'USB-C Hub', sku: 'USBH-002', category: 'Electronics', quantity: 8, reorderLevel: 15, price: 49.99, supplier: suppliers[0]._id, description: '7-in-1 USB-C multiport adapter' },
    { name: 'Mechanical Keyboard', sku: 'MKEY-003', category: 'Electronics', quantity: 0, reorderLevel: 10, price: 89.99, supplier: suppliers[0]._id, description: 'RGB mechanical gaming keyboard' },
    { name: 'Safety Gloves', sku: 'SGLV-004', category: 'Safety', quantity: 120, reorderLevel: 50, price: 12.50, supplier: suppliers[1]._id, description: 'Cut-resistant safety gloves' },
    { name: 'Hard Hat', sku: 'HHAT-005', category: 'Safety', quantity: 5, reorderLevel: 20, price: 22.00, supplier: suppliers[1]._id, description: 'ANSI-rated hard hat' },
    { name: 'Power Drill', sku: 'PDRL-006', category: 'Tools', quantity: 18, reorderLevel: 10, price: 149.00, supplier: suppliers[1]._id, description: '20V cordless power drill' },
    { name: 'Wrench Set', sku: 'WRNC-007', category: 'Tools', quantity: 32, reorderLevel: 15, price: 45.00, supplier: suppliers[1]._id, description: '12-piece metric wrench set' },
    { name: 'Shipping Boxes (S)', sku: 'BOXS-008', category: 'Packaging', quantity: 200, reorderLevel: 100, price: 0.85, supplier: suppliers[2]._id, description: 'Small shipping boxes 10x8x6 in' },
    { name: 'Bubble Wrap Roll', sku: 'BWRP-009', category: 'Packaging', quantity: 12, reorderLevel: 20, price: 18.99, supplier: suppliers[2]._id, description: '100ft bubble wrap roll' },
    { name: 'Packing Tape', sku: 'PTAP-010', category: 'Packaging', quantity: 0, reorderLevel: 30, price: 4.50, supplier: suppliers[2]._id, description: 'Heavy-duty packing tape 2in x 100yd' },
    { name: 'Bolt Set M6', sku: 'BOLT-011', category: 'Hardware', quantity: 500, reorderLevel: 200, price: 0.15, supplier: suppliers[3]._id, description: 'M6 stainless steel bolts pack of 100' },
    { name: 'Industrial Shelf', sku: 'ISLF-012', category: 'Furniture', quantity: 7, reorderLevel: 5, price: 299.00, supplier: suppliers[3]._id, description: 'Heavy duty 5-tier metal shelf' },
    { name: 'Label Printer', sku: 'LBPR-013', category: 'Electronics', quantity: 3, reorderLevel: 5, price: 119.00, supplier: suppliers[0]._id, description: 'Thermal label printer' },
    { name: 'Forklift Pallet', sku: 'FPLT-014', category: 'Equipment', quantity: 25, reorderLevel: 10, price: 89.00, supplier: suppliers[3]._id, description: 'Wooden shipping pallet 48x40 in' },
    { name: 'Fire Extinguisher', sku: 'FEXT-015', category: 'Safety', quantity: 14, reorderLevel: 10, price: 65.00, supplier: suppliers[1]._id, description: '5 lb ABC dry chemical extinguisher' },
  ]);
  console.log('Products created');

  // Create stock movement history
  const logEntries = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const p = products[Math.floor(Math.random() * products.length)];
    const type = Math.random() > 0.4 ? 'IN' : 'OUT';
    const qty = Math.floor(Math.random() * 20) + 1;
    logEntries.push({
      product: p._id,
      productName: p.name,
      productSku: p.sku,
      changeType: type,
      quantityChanged: qty,
      quantityBefore: p.quantity,
      quantityAfter: type === 'IN' ? p.quantity + qty : Math.max(0, p.quantity - qty),
      note: type === 'IN' ? 'Restock delivery' : 'Warehouse dispatch',
      performedBy: i % 2 === 0 ? admin._id : staff._id,
      createdAt: date,
      updatedAt: date,
    });
  }
  await StockLog.insertMany(logEntries);
  console.log('Stock logs created');

  console.log('\n=== Seed Complete ===');
  console.log('Admin login: admin@warehouse.com / admin123');
  console.log('Staff login: staff@warehouse.com / staff123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
