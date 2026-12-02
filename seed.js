require('dotenv').config();
const path = require('path');
const { pathToFileURL } = require('url');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Flipkart database...');

  // Load existing 24+ products from frontend data file
  const productsModuleUrl = pathToFileURL(
    path.resolve(__dirname, '../src/data/products.js')
  ).href;
  const { PRODUCTS } = await import(productsModuleUrl);

  // 1. Seed Demo User
  const passwordHash = await bcrypt.hash('Demo@1234', 10);
  const demoAddresses = [
    {
      id: 'addr-1',
      name: 'Abhinav Verma',
      mobile: '9876543210',
      pincode: '226010',
      locality: 'Gomti Nagar',
      street: '4/128, Vibhuti Khand, Near Indira Gandhi Pratishthan',
      city: 'Lucknow',
      state: 'Uttar Pradesh',
      type: 'Home',
    },
    {
      id: 'addr-2',
      name: 'Abhinav Verma',
      mobile: '9876543210',
      pincode: '560103',
      locality: 'Bellandur',
      street: 'Embassy Tech Village, Outer Ring Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      type: 'Work',
    },
  ];

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@flipkart.com' },
    update: {
      name: 'Abhinav Verma',
      phone: '+91 98765 43210',
      passwordHash,
      addresses: JSON.stringify(demoAddresses),
    },
    create: {
      name: 'Abhinav Verma',
      email: 'demo@flipkart.com',
      phone: '+91 98765 43210',
      passwordHash,
      role: 'USER',
      addresses: JSON.stringify(demoAddresses),
    },
  });

  // 1b. Seed Demo Seller
  const sellerHash = await bcrypt.hash('Seller@1234', 10);
  const demoSeller = await prisma.user.upsert({
    where: { email: 'seller@flipkart.com' },
    update: {
      name: 'SuperComNet Seller',
      phone: '+91 98111 22334',
      passwordHash: sellerHash,
      role: 'SELLER',
    },
    create: {
      name: 'SuperComNet Seller',
      email: 'seller@flipkart.com',
      phone: '+91 98111 22334',
      passwordHash: sellerHash,
      role: 'SELLER',
      addresses: '[]',
    },
  });

  // 2. Seed Products
  for (const p of PRODUCTS) {
    const discountPercent =
      p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        title: p.title,
        slug: p.id,
        description: (p.highlights || []).join(' • '),
        category: p.category,
        subCategory: p.subCategory || '',
        brand: p.brand,
        price: p.price,
        mrp: p.mrp,
        discountPercent,
        rating: p.rating,
        reviewCount: p.reviewsCount,
        ratingsText: p.ratingsText || '',
        isAssured: Boolean(p.assured),
        isTrending: Boolean(p.isTrending),
        isNew: Boolean(p.isNew),
        freeDelivery: p.freeDelivery !== false,
        bankOffer: p.bankOffer || 'Bank Offer',
        stock: 35,
        thumbnail: p.image,
        images: JSON.stringify(p.gallery || [p.image]),
        highlights: JSON.stringify(p.highlights || []),
        specifications: JSON.stringify(p.specs || {}),
        sellerName: 'SuperComNet',
        sellerRating: 4.8,
        sellerId: demoSeller.id,
      },
      create: {
        id: p.id,
        title: p.title,
        slug: p.id,
        description: (p.highlights || []).join(' • '),
        category: p.category,
        subCategory: p.subCategory || '',
        brand: p.brand,
        price: p.price,
        mrp: p.mrp,
        discountPercent,
        rating: p.rating,
        reviewCount: p.reviewsCount,
        ratingsText: p.ratingsText || '',
        isAssured: Boolean(p.assured),
        isTrending: Boolean(p.isTrending),
        isNew: Boolean(p.isNew),
        freeDelivery: p.freeDelivery !== false,
        bankOffer: p.bankOffer || 'Bank Offer',
        stock: 35,
        thumbnail: p.image,
        images: JSON.stringify(p.gallery || [p.image]),
        highlights: JSON.stringify(p.highlights || []),
        specifications: JSON.stringify(p.specs || {}),
        sellerName: 'SuperComNet',
        sellerRating: 4.8,
        sellerId: demoSeller.id,
      },
    });
  }

  // 3. Seed Reviews if none exist yet
  const existingReviewsCount = await prisma.review.count();
  if (existingReviewsCount === 0) {
    const sampleReviews = [
      {
        authorName: 'Rohan Sharma',
        location: 'Lucknow',
        rating: 5,
        title: 'Value for money! Genuine Flipkart delivery',
        comment:
          'Super fast next-day delivery to Lucknow. Original sealed unit, packaging was solid and performance is top notch.',
      },
      {
        authorName: 'Priya Nair',
        location: 'Bengaluru',
        rating: 4,
        title: 'Very good product at this price',
        comment:
          'Got instant HDFC card discount on top of the sale price. Build quality and features are exactly as described.',
      },
      {
        authorName: 'Amitabh Kulkarni',
        location: 'Pune',
        rating: 5,
        title: 'Awesome quality, highly recommended',
        comment:
          'Using it daily for 3 weeks now. Zero issues so far, totally worth every rupee spent.',
      },
    ];

    for (const p of PRODUCTS.slice(0, 10)) {
      for (const rev of sampleReviews) {
        await prisma.review.create({
          data: {
            userId: demoUser.id,
            productId: p.id,
            authorName: rev.authorName,
            location: rev.location,
            rating: rev.rating,
            title: rev.title,
            comment: rev.comment,
            isCertifiedBuyer: true,
          },
        });
      }
    }
  }

  // 4. Seed 2 Past Orders for Demo User
  const order1Exists = await prisma.order.findUnique({
    where: { orderNumber: 'OD4328910293' },
  });

  if (!order1Exists) {
    const prod1 = PRODUCTS.find((p) => p.id === 'elec-sony-xm5') || PRODUCTS[0];
    const prod2 = PRODUCTS.find((p) => p.id === 'fash-nike-airmax') || PRODUCTS[1];

    await prisma.order.create({
      data: {
        userId: demoUser.id,
        orderNumber: 'OD4328910293',
        totalAmount: prod1.price + 59,
        totalDiscount: Math.max(0, prod1.mrp - prod1.price),
        paymentMethod: 'UPI',
        paymentStatus: 'PAID',
        orderStatus: 'DELIVERED',
        shippingAddress: JSON.stringify(demoAddresses[0]),
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8),
        items: {
          create: [
            {
              productId: prod1.id,
              title: prod1.title,
              thumbnail: prod1.image,
              price: prod1.price,
              mrp: prod1.mrp,
              quantity: 1,
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        userId: demoUser.id,
        orderNumber: 'OD4328945102',
        totalAmount: prod2.price + 59,
        totalDiscount: Math.max(0, prod2.mrp - prod2.price),
        paymentMethod: 'CARD',
        paymentStatus: 'PAID',
        orderStatus: 'SHIPPED',
        shippingAddress: JSON.stringify(demoAddresses[0]),
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
        items: {
          create: [
            {
              productId: prod2.id,
              title: prod2.title,
              thumbnail: prod2.image,
              price: prod2.price,
              mrp: prod2.mrp,
              quantity: 1,
            },
          ],
        },
      },
    });
  }

  console.log(`Seeded ${PRODUCTS.length} products, demo user (demo@flipkart.com), and 2 orders!`);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
