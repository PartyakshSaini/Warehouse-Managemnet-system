const express = require('express');
const router = express.Router();
const { getInventoryReport, getMovementReport, exportCsv } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/inventory', getInventoryReport);
router.get('/movement', getMovementReport);
router.get('/export-csv', exportCsv);

module.exports = router;
