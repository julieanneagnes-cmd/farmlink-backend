const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); // ✅ DAGDAG ITO — kailangan para makagawa ng token
const User = require('../models/User');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, barangay, contact, farmName } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, role, barangay, contact, farmName });
    await user.save();
    res.status(201).json({ message: '✅ Registration successful!', userId: user._id });
  } catch (err) {
    res.status(500).json({ message: '❌ Error: ' + err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    // ✅ GUMAGAWA NG TOKEN — ITO ANG KULANG KANINA!
    const token = jwt.sign(
      { user: { id: user._id, name: user.name, role: user.role } },
      process.env.JWT_SECRET || 'farmlink_secret_2026',
      { expiresIn: '7d' }
    );

    // ✅ IBINABALIK ANG TOKEN SA FRONTEND
    res.json({ 
      message: '✅ Login successful', 
      token: token,  // ✅ DAGDAG ITO
      user: { id: user._id, name: user.name, role: user.role, barangay: user.barangay }
    });
  } catch (err) {
    res.status(500).json({ message: '❌ Error: ' + err.message });
  }
});

module.exports = router;
