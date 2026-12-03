require('dotenv').config();                 // ← ✅ UNA LAHAT! Bago ang iba!
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db.js');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/users', require('./routes/users.js'));
app.use('/api/products', require('./routes/products.js'));
app.use('/api/orders', require('./routes/orders.js'));

app.get('/', (req, res) => {
  res.send('✅ FarmLink Backend is Running!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
