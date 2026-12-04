const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

const router = express.Router();

// GET ALL PRODUCTS - PUBLIC
router.get('/', async (req, res) => {
  try {
    const products = await Product.find()
      .populate('farmer', 'name barangay contact farmName')
      .sort({ createdAt: -1 });

    // ✅ I-convert para mag-match sa inaasahan ng frontend
    const formatted = products.map(p => ({
      ...p.toObject(),
      sellerName: p.farmer ? p.farmer.name : 'Unknown',
      farmerName: p.farmer ? p.farmer.name : 'Unknown'
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD PRODUCT - FARMER ONLY
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({
        message: 'Only farmers can post products.'
      });
    }

    const {
      name,
      price,
      category,
      barangay,
      location,
      description,
      unit,
      quantity,
      imageUrl
    } = req.body;

    if (!name || !price || !category) {
      return res.status(400).json({
        message: 'Please provide product name, price, and category.'
      });
    }

    if (Number(price) <= 0 || !Number.isFinite(Number(price))) {
      return res.status(400).json({
        message: 'Please enter a valid product price.'
      });
    }

    const product = new Product({
      name,
      price: Number(price),
      category,
      description: description || '',
      unit: unit || 'kg',
      quantity: Number(quantity) > 0 ? Number(quantity) : 1,
      location: location || barangay || 'Cajidiocan, Romblon',
      imageUrl: imageUrl || '',
      sellerName: req.user.name,  // ✅ Idagdag ito para direkta may value na
      farmer: req.user.id
    });

    await product.save();

    const savedProduct = await Product.findById(product._id)
      .populate('farmer', 'name barangay contact farmName');

    // ✅ I-convert para mag-match sa frontend
    const result = {
      ...savedProduct.toObject(),
      sellerName: req.user.name,
      farmerName: req.user.name
    };

    res.status(201).json({
      message: 'Product posted successfully!',
      product: result
    });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET ONE PRODUCT
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('farmer', 'name barangay contact farmName');

    if (!product) {
      return res.status(404).json({
        message: 'Product not found.'
      });
    }

    // ✅ I-convert para mag-match sa frontend
    const result = {
      ...product.toObject(),
      sellerName: product.farmer ? product.farmer.name : 'Unknown',
      farmerName: product.farmer ? product.farmer.name : 'Unknown'
    };

    res.json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE PRODUCT - OWNER FARMER ONLY
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({
        message: 'Only farmers can update products.'
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      farmer: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        message: 'Product not found or you are not the owner.'
      });
    }

    const allowedFields = [
      'name',
      'price',
      'category',
      'description',
      'unit',
      'quantity',
      'location',
      'imageUrl'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();

    const updated = {
      ...product.toObject(),
      sellerName: req.user.name,
      farmerName: req.user.name
    };

    res.json({
      message: 'Product updated successfully!',
      product: updated
    });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE PRODUCT - OWNER FARMER ONLY
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({
        message: 'Only farmers can delete products.'
      });
    }

    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      farmer: req.user.id
    });

    if (!product) {
      return res.status(404).json({
        message: 'Product not found or you are not the owner.'
      });
    }

    res.json({
      message: 'Product deleted successfully!'
    });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
