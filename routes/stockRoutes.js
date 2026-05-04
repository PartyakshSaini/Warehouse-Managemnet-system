const express = require('express');
const router = express.Router();
const { addStock, removeStock, getLogs } = require('../controllers/stockController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/add', addStock);
router.post('/remove', removeStock);
router.get('/logs', getLogs);

module.exports = router;
