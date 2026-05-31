const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const images = {
  'Basmati Rice 5kg': 'https://loremflickr.com/800/600/basmati%20rice',
  'Sunflower Oil 1L': 'https://loremflickr.com/800/600/sunflower%20oil',
  'Atta Whole Wheat 5kg': 'https://loremflickr.com/800/600/wheat%20flour',
  'Paracetamol 10 tablets': 'https://loremflickr.com/800/600/paracetamol',
  'Cough Syrup 100ml': 'https://loremflickr.com/800/600/cough%20syrup',
  'Budget Earphones': 'https://loremflickr.com/800/600/earphones',
  'Power Bank 10,000mAh': 'https://loremflickr.com/800/600/power%20bank',
  'Cotton T-Shirt': 'https://i5.walmartimages.com/seo/BILLIONHATS-12-Pack-Plus-Size-Men-Cotton-T-Shirt-Bulk-Big-Tall-Short-Sleeve-Lightweight-Tees-12-Pack-Assorted-B-X-Large_0ece7465-2e48-4abb-bb90-fcf1294a3057.045b69f9712aa31e2c536aec4a7bc529.jpeg',
  'Jeans Regular Fit': 'https://loremflickr.com/800/600/jeans',
  'Detergent Powder 2kg': 'https://loremflickr.com/800/600/detergent%20powder',
  'Floor Cleaner 1L': 'https://loremflickr.com/800/600/floor%20cleaner',
  'Urea Fertilizer 50kg': 'https://m.media-amazon.com/images/I/71VnVZHO3lL._SL1500_.jpg',
  'Vegetable Seeds Pack': 'https://i.pinimg.com/736x/58/42/3b/58423b8e32590636d39145b6ab9f74a2.jpg',
  'Reusable Water Bottle': 'https://m.media-amazon.com/images/I/71xbWA29R-L._AC_SL1500_.jpg'
};

async function seedImages() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const [name, url] of Object.entries(images)) {
      const product = await Product.findOneAndUpdate({ name }, { image: url }, { new: true });
      if (product) {
        console.log('Updated image for:', name);
      } else {
        console.log('Product not found (skipping):', name);
      }
    }

    console.log('Image seeding complete');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error', err);
    process.exit(1);
  }
}

seedImages();
