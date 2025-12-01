// ========================================
// Sample Routes File 2: Products & Orders
// ========================================

const express = require('express');
const router = express.Router();

/**
 * Gerenciamento completo de produtos
 */
router.route('/products')
  .get(async (req, res) => {
    const { category, minPrice, maxPrice, search, page = 1, limit = 20 } = req.query;
    
    try {
      const query = {};
      
      // Filtros opcionais
      if (category) query.category = category;
      if (minPrice) query.price = { $gte: Number(minPrice) };
      if (maxPrice) query.price = { ...query.price, $lte: Number(maxPrice) };
      if (search) query.name = { $regex: search, $options: 'i' };
      
      const products = await Product.find(query)
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('category', 'name')
        .sort({ createdAt: -1 });
      
      const total = await Product.countDocuments(query);
      
      res.json({
        success: true,
        data: products,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  })
  .post(async (req, res) => {
    const { name, description, price, stock, category, images, specifications } = req.body;
    
    try {
      // Validações
      if (!name || !price || !category) {
        return res.status(400).json({
          success: false,
          message: 'Name, price and category are required'
        });
      }
      
      if (price <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Price must be greater than 0'
        });
      }
      
      const product = await Product.create({
        name,
        description,
        price,
        stock: stock || 0,
        category,
        images: images || [],
        specifications: specifications || {}
      });
      
      res.status(201).json({
        success: true,
        data: product,
        message: 'Product created successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

/**
 * Gerenciamento de produto individual
 */
router.route('/products/:id')
  .get(async (req, res) => {
    try {
      const product = await Product.findById(req.params.id)
        .populate('category', 'name description')
        .populate('reviews');
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      
      res.json({ success: true, data: product });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  })
  .patch(async (req, res) => {
    const { name, description, price, stock, images } = req.body;
    
    try {
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        { name, description, price, stock, images },
        { new: true, runValidators: true }
      );
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      
      res.json({
        success: true,
        data: product,
        message: 'Product updated successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  })
  .delete(async (req, res) => {
    try {
      const product = await Product.findByIdAndDelete(req.params.id);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

/**
 * Lista todas as categorias de produtos
 */
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find()
      .select('name description icon')
      .sort({ name: 1 });
    
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Cria uma nova categoria
 */
router.post('/categories', async (req, res) => {
  const { name, description, icon } = req.body;
  
  try {
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }
    
    const category = await Category.create({ name, description, icon });
    
    res.status(201).json({
      success: true,
      data: category,
      message: 'Category created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Lista todos os pedidos
 */
router.get('/orders', async (req, res) => {
  const { status, userId, startDate, endDate } = req.query;
  
  try {
    const query = {};
    
    if (status) query.status = status;
    if (userId) query.userId = userId;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const orders = await Order.find(query)
      .populate('userId', 'name email')
      .populate('items.productId', 'name price')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Cria um novo pedido
 */
router.post('/orders', async (req, res) => {
  const { userId, items, shippingAddress, paymentMethod } = req.body;
  
  try {
    // Validações
    if (!userId || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'UserId and items are required'
      });
    }
    
    // Calcula total
    let totalAmount = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product ${item.productId} not found`
        });
      }
      
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`
        });
      }
      
      totalAmount += product.price * item.quantity;
      
      // Atualiza estoque
      product.stock -= item.quantity;
      await product.save();
    }
    
    const order = await Order.create({
      userId,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod,
      status: 'pending'
    });
    
    res.status(201).json({
      success: true,
      data: order,
      message: 'Order created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Busca detalhes de um pedido específico
 */
router.get('/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name price images');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Atualiza o status de um pedido
 */
router.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  
  try {
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`
      });
    }
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.json({
      success: true,
      data: order,
      message: 'Order status updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Cancela um pedido
 */
router.delete('/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (order.status === 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a delivered order'
      });
    }
    
    // Restaura estoque dos produtos
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity }
      });
    }
    
    order.status = 'cancelled';
    await order.save();
    
    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;