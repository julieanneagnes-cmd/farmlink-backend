const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const router = express.Router();

// ✅ GET all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: '❌ Error fetching users: ' + error.message });
  }
});

// ✅ REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, barangay, contact, farmName } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: '❌ Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, role, barangay, contact, farmName });
    await newUser.save();

    res.status(201).json({ message: '✅ Registration successful!', userId: newUser._id });
  } catch (err) {
    res.status(500).json({ message: '❌ Error: ' + err.message });
  }
});

// ✅ LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.status(404).json({ message: '❌ User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: '❌ Invalid password' });

    res.json({ message: '✅ Login successful', user: { _id: user._id, name: user.name, email: user.email, role: user.role, barangay: user.barangay } });
  } catch (err) {
    res.status(500).json({ message: '❌ Error: ' + err.message });
  }
});

module.exports = router;
