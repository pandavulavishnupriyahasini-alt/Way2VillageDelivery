const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const products = [
  // Groceries
  {
    name: 'Basmati Rice 5kg',
    description: 'Premium basmati rice',
    price: 399,
    category: 'groceries',
    stock: 50,
    weight: 5,
    image: 'https://loremflickr.com/800/600/basmati%20rice'
  },
  {
    name: 'Sunflower Oil 1L',
    description: 'Cold pressed sunflower oil',
    price: 199,
    category: 'groceries',
    stock: 100,
    weight: 1,
    image: 'https://loremflickr.com/800/600/sunflower%20oil'
  },
  {
    name: 'Atta Whole Wheat 5kg',
    description: 'Fresh whole wheat atta',
    price: 299,
    category: 'groceries',
    stock: 60,
    weight: 5,
    image: 'https://loremflickr.com/800/600/wheat%20flour'
  },

  // Medicines
  {
    name: 'Paracetamol 10 tablets',
    description: 'Pain relief tablets',
    price: 49,
    category: 'medicines',
    stock: 200,
    weight: 0.05,
    image: 'https://loremflickr.com/800/600/paracetamol'
  },
  {
    name: 'Cough Syrup 100ml',
    description: 'Relieves cough and cold',
    price: 129,
    category: 'medicines',
    stock: 150,
    weight: 0.2,
    image: 'https://loremflickr.com/800/600/cough%20syrup'
  },

  // Electronics
  {
    name: 'Budget Earphones',
    description: 'Wired earphones with mic',
    price: 499,
    category: 'electronics',
    stock: 40,
    weight: 0.1,
    image: 'https://loremflickr.com/800/600/earphones'
  },
  {
    name: 'Power Bank 10,000mAh',
    description: 'Compact power bank',
    price: 999,
    category: 'electronics',
    stock: 30,
    weight: 0.25,
    image: 'https://loremflickr.com/800/600/power%20bank'
  },

  // Clothing
  {
    name: 'Cotton T-Shirt',
    description: 'Unisex cotton t-shirt',
    price: 399,
    category: 'clothing',
    stock: 80,
    weight: 0.3,
    image: 'https://i5.walmartimages.com/seo/BILLIONHATS-12-Pack-Plus-Size-Men-Cotton-T-Shirt-Bulk-Big-Tall-Short-Sleeve-Lightweight-Tees-12-Pack-Assorted-B-X-Large_0ece7465-2e48-4abb-bb90-fcf1294a3057.045b69f9712aa31e2c536aec4a7bc529.jpeg'
  },
  {
    name: 'Jeans Regular Fit',
    description: 'Comfortable denim jeans',
    price: 1299,
    category: 'clothing',
    stock: 40,
    weight: 0.6,
    image: 'https://loremflickr.com/800/600/jeans'
  },

  // Household
  {
    name: 'Detergent Powder 2kg',
    description: 'Removes tough stains',
    price: 249,
    category: 'household',
    stock: 70,
    weight: 2,
    image: 'https://loremflickr.com/800/600/detergent%20powder'
  },
  {
    name: 'Floor Cleaner 1L',
    description: 'Multi-surface cleaner',
    price: 159,
    category: 'household',
    stock: 60,
    weight: 1,
    image: 'https://loremflickr.com/800/600/floor%20cleaner'
  },

  // Agriculture
  {
    name: 'Urea Fertilizer 50kg',
    description: 'Nitrogen rich fertilizer',
    price: 1200,
    category: 'agriculture',
    stock: 20,
    weight: 50,
    image: 'https://m.media-amazon.com/images/I/71VnVZHO3lL._SL1500_.jpg'
  },
  {
    name: 'Vegetable Seeds Pack',
    description: 'Mixed vegetable seeds',
    price: 99,
    category: 'agriculture',
    stock: 200,
    weight: 0.05,
    image: 'https://i.pinimg.com/736x/58/42/3b/58423b8e32590636d39145b6ab9f74a2.jpg'
  },

  // Other
  {
    name: 'Reusable Water Bottle',
    description: '1L stainless steel bottle',
    price: 349,
    category: 'other',
    stock: 100,
    weight: 0.4,
    image: 'https://m.media-amazon.com/images/I/71xbWA29R-L._AC_SL1500_.jpg'
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Insert products without duplicates (by name)
    for (const p of products) {
      const exists = await Product.findOne({ name: p.name });
      if (!exists) {
        await Product.create(p);
        console.log('Inserted:', p.name);
      } else {
        console.log('Already exists:', p.name);
      }
    }

    console.log('Seeding complete');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error', err);
    process.exit(1);
  }
}

seed();
