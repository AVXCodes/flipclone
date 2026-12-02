require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { requireAuth, JWT_SECRET } = require('./middleware/auth');
const sellerRoutes = require('./routes/seller');
const paymentRoutes = require('./routes/payment');
const {
  serializeProduct,
  serializeUser,
  serializeOrder,
} = require('./utils/serializers');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configured for production frontend domain + local dev
const allowedOrigins = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
)
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      const normalized = origin ? origin.replace(/\/+$/, '') : '';
      if (!origin || allowedOrigins.includes(normalized) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate limiting on auth & payment routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication requests, please try again later.' },
});

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many payment requests, please try again later.' },
});

app.use('/api/auth', authLimiter);
app.use('/api/payment', paymentLimiter);

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Flipkart Clone Backend API is running',
    frontend: 'http://localhost:5173',
    endpoints: ['/api/health', '/api/products', '/api/auth/login', '/api/cart', '/api/orders/my-orders'],
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'flipkart-api' });
});

// ==================== AUTH ROUTES ====================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone = '', password, role = 'USER' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const safeRole = role === 'SELLER' ? 'SELLER' : 'USER';
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        passwordHash,
        role: safeRole,
        addresses: '[]',
      },
    });

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    });

    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

// ==================== PRODUCT ROUTES ====================
app.get('/api/products', async (req, res) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      minDiscount,
      assured,
      sort,
    } = req.query;

    const where = {};

    if (category && category !== 'ALL') {
      where.category = String(category);
    }

    if (brand) {
      const brands = String(brand)
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean);
      if (brands.length > 0) {
        where.brand = { in: brands };
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
        where.price.gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
        where.price.lte = Number(maxPrice);
      }
    }

    if (minRating !== undefined && !Number.isNaN(Number(minRating))) {
      where.rating = { gte: Number(minRating) };
    }

    if (minDiscount !== undefined && !Number.isNaN(Number(minDiscount))) {
      where.discountPercent = { gte: Number(minDiscount) };
    }

    if (assured === 'true') {
      where.isAssured = true;
    }

    let orderBy = [{ isTrending: 'desc' }, { createdAt: 'desc' }];
    if (sort === 'price_asc') orderBy = [{ price: 'asc' }];
    else if (sort === 'price_desc') orderBy = [{ price: 'desc' }];
    else if (sort === 'rating') orderBy = [{ rating: 'desc' }];
    else if (sort === 'popularity') orderBy = [{ reviewCount: 'desc' }];
    else if (sort === 'newest') orderBy = [{ isNew: 'desc' }, { createdAt: 'desc' }];

    let products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });

    // Case-insensitive search across title, brand, category, description
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q)
      );
    }

    res.json({ products: products.map(serializeProduct) });
  } catch (err) {
    console.error('Products fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        reviews: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ product: serializeProduct(product) });
  } catch (err) {
    console.error('Product detail error:', err);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

app.post('/api/products/:id/reviews', requireAuth, async (req, res) => {
  try {
    const { rating, title, comment, location = 'India' } = req.body;
    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5 || !title || !comment) {
      return res.status(400).json({ error: 'Rating (1-5), title, and comment are required' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const review = await prisma.review.create({
      data: {
        userId: user.id,
        productId: product.id,
        authorName: user.name,
        location: location.trim() || 'India',
        rating: numericRating,
        title: title.trim(),
        comment: comment.trim(),
        isCertifiedBuyer: true,
      },
    });

    const newCount = product.reviewCount + 1;
    const newRating = Number(
      ((product.rating * Math.min(product.reviewCount, 50) + numericRating) /
        (Math.min(product.reviewCount, 50) + 1)).toFixed(1)
    );

    await prisma.product.update({
      where: { id: product.id },
      data: {
        reviewCount: newCount,
        rating: newRating,
      },
    });

    res.status(201).json({
      review: {
        id: review.id,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        author: review.authorName,
        location: review.location,
        isCertifiedBuyer: review.isCertifiedBuyer,
        date: 'Just now',
      },
    });
  } catch (err) {
    console.error('Review create error:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// ==================== CART ROUTES ====================
async function getUserCartPayload(userId) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: 'asc' },
  });

  const active = [];
  const saved = [];

  for (const row of rows) {
    const serialized = {
      ...serializeProduct(row.product),
      cartItemId: row.id,
      qty: row.quantity,
      savedForLater: row.savedForLater,
    };
    if (row.savedForLater) saved.push(serialized);
    else active.push(serialized);
  }

  return { cart: active, savedForLater: saved };
}

app.get('/api/cart', requireAuth, async (req, res) => {
  try {
    const payload = await getUserCartPayload(req.user.userId);
    res.json(payload);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load cart' });
  }
});

app.post('/api/cart/add', requireAuth, async (req, res) => {
  try {
    const { productId, quantity = 1, savedForLater = false } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required' });

    const existing = await prisma.cartItem.findFirst({
      where: {
        userId: req.user.userId,
        productId,
        savedForLater: Boolean(savedForLater),
      },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + Number(quantity) },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          userId: req.user.userId,
          productId,
          quantity: Number(quantity),
          savedForLater: Boolean(savedForLater),
        },
      });
    }

    const payload = await getUserCartPayload(req.user.userId);
    res.json(payload);
  } catch (err) {
    console.error('Cart add error:', err);
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
});

// Merge guest localStorage cart into DB on login
app.post('/api/cart/sync', requireAuth, async (req, res) => {
  try {
    const { items = [], savedItems = [] } = req.body;

    for (const item of items) {
      const productId = item.id || item.productId;
      if (!productId) continue;
      const productExists = await prisma.product.findUnique({ where: { id: productId } });
      if (!productExists) continue;

      const existing = await prisma.cartItem.findFirst({
        where: { userId: req.user.userId, productId, savedForLater: false },
      });
      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: Math.max(existing.quantity, item.qty || 1) },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            userId: req.user.userId,
            productId,
            quantity: item.qty || 1,
            savedForLater: false,
          },
        });
      }
    }

    for (const sItem of savedItems) {
      const productId = sItem.id || sItem.productId;
      if (!productId) continue;
      const productExists = await prisma.product.findUnique({ where: { id: productId } });
      if (!productExists) continue;

      const existing = await prisma.cartItem.findFirst({
        where: { userId: req.user.userId, productId, savedForLater: true },
      });
      if (!existing) {
        await prisma.cartItem.create({
          data: {
            userId: req.user.userId,
            productId,
            quantity: sItem.qty || 1,
            savedForLater: true,
          },
        });
      }
    }

    const payload = await getUserCartPayload(req.user.userId);
    res.json(payload);
  } catch (err) {
    console.error('Cart sync error:', err);
    res.status(500).json({ error: 'Failed to sync cart' });
  }
});

app.patch('/api/cart/update', requireAuth, async (req, res) => {
  try {
    const { productId, quantity, savedForLater } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required' });

    const existing = await prisma.cartItem.findFirst({
      where: { userId: req.user.userId, productId },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    if (typeof savedForLater === 'boolean' && savedForLater !== existing.savedForLater) {
      // Check if target bucket already has this product
      const conflict = await prisma.cartItem.findFirst({
        where: { userId: req.user.userId, productId, savedForLater },
      });
      if (conflict) {
        await prisma.cartItem.delete({ where: { id: existing.id } });
      } else {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: {
            savedForLater,
            quantity: quantity !== undefined ? Number(quantity) : existing.quantity,
          },
        });
      }
    } else if (quantity !== undefined) {
      if (Number(quantity) <= 0) {
        await prisma.cartItem.delete({ where: { id: existing.id } });
      } else {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: Number(quantity) },
        });
      }
    }

    const payload = await getUserCartPayload(req.user.userId);
    res.json(payload);
  } catch (err) {
    console.error('Cart update error:', err);
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

app.delete('/api/cart/:itemId', requireAuth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { savedForLater } = req.query;

    // Allow deleting by either cartItemId or productId
    const byId = await prisma.cartItem.findFirst({
      where: { id: itemId, userId: req.user.userId },
    });

    if (byId) {
      await prisma.cartItem.delete({ where: { id: byId.id } });
    } else {
      await prisma.cartItem.deleteMany({
        where: {
          userId: req.user.userId,
          productId: itemId,
          ...(savedForLater !== undefined ? { savedForLater: savedForLater === 'true' } : {}),
        },
      });
    }

    const payload = await getUserCartPayload(req.user.userId);
    res.json(payload);
  } catch (err) {
    console.error('Cart delete error:', err);
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

// ==================== ORDER ROUTES ====================
app.post('/api/orders/create', requireAuth, async (req, res) => {
  try {
    const { items = [], shippingAddress, paymentMethod = 'UPI' } = req.body;
    if (!items.length || !shippingAddress) {
      return res.status(400).json({ error: 'Order items and shipping address are required' });
    }

    const orderNumber = 'OD' + Math.floor(1000000000 + Math.random() * 9000000000);

    const createdOrder = await prisma.$transaction(async (tx) => {
      let totalPrice = 0;
      let totalMrp = 0;
      const orderItemsData = [];

      for (const item of items) {
        const prod = await tx.product.findUnique({ where: { id: item.id || item.productId } });
        if (!prod) continue;

        const qty = Math.max(1, Number(item.qty || item.quantity || 1));
        totalPrice += prod.price * qty;
        totalMrp += prod.mrp * qty;

        await tx.product.update({
          where: { id: prod.id },
          data: { stock: Math.max(0, prod.stock - qty) },
        });

        orderItemsData.push({
          productId: prod.id,
          title: prod.title,
          thumbnail: prod.thumbnail,
          price: prod.price,
          mrp: prod.mrp,
          quantity: qty,
        });
      }

      const packagingFee = 59;
      const totalAmount = totalPrice + packagingFee;
      const totalDiscount = Math.max(0, totalMrp - totalPrice);

      const order = await tx.order.create({
        data: {
          userId: req.user.userId,
          orderNumber,
          totalAmount,
          totalDiscount,
          paymentMethod: String(paymentMethod).toUpperCase(),
          paymentStatus: String(paymentMethod).toUpperCase() === 'COD' ? 'PENDING' : 'PAID',
          orderStatus: 'CONFIRMED',
          shippingAddress: JSON.stringify(shippingAddress),
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });

      // Clear active cart items for this user
      await tx.cartItem.deleteMany({
        where: { userId: req.user.userId, savedForLater: false },
      });

      return order;
    });

    res.status(201).json({ order: serializeOrder(createdOrder) });
  } catch (err) {
    console.error('Order create error:', err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

app.get('/api/orders/my-orders', requireAuth, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ orders: orders.map(serializeOrder) });
  } catch (err) {
    console.error('Fetch orders error:', err);
    res.status(500).json({ error: 'Failed to load orders' });
  }
});

// ==================== SELLER ROUTES ====================
app.use('/api/seller', sellerRoutes);

// ==================== PAYMENT ROUTES ====================
app.use('/api/payment', paymentRoutes);

// 404 handler for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Centralized error-handling middleware
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  const status = err.status || 500;
  res.status(status).json({
    error:
      process.env.NODE_ENV === 'production' && status === 500
        ? 'Internal server error'
        : err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`Flipkart API server running on http://localhost:${PORT}`);
});
