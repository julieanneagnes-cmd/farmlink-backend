const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Buyer creates order
router.post('/', auth, async (req, res) => {
    try {
        const order = new Order({
            ...req.body,
            buyerId: req.user._id
        });
        await order.save();
        res.status(201).json(order);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Farmer sees his orders
router.get('/my-orders', auth, async (req, res) => {
    try {
        const orders = await Order.find({ farmer: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Farmer marks as confirmed
router.patch('/:id/confirm', auth, async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, farmer: req.user._id });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        order.status = 'confirmed';
        await order.save();
        res.json(order);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
