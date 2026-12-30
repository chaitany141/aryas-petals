const express = require('express');
const router = express.Router();
const { createOrder, trackOrdersByPhone, getOrders, updateOrderStatus, deleteOrder } = require('../controllers/orderController');
const { protectAdmin } = require('../middleware/authMiddleware');

router.post('/', createOrder);
router.get('/track', trackOrdersByPhone);
router.get('/', protectAdmin, getOrders);
router.put('/:id/status', protectAdmin, updateOrderStatus);
router.delete('/:id', protectAdmin, deleteOrder);

module.exports = router;
