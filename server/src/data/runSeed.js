import 'dotenv/config';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { seedProducts } from './seedProducts.js';

async function run() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/';
  await mongoose.connect(mongoUri, {
    dbName: 'atelier_textiles',
    serverSelectionTimeoutMS: 4000,
  });
  await Product.deleteMany({});
  const docs = seedProducts.map((item) => {
    const copy = { ...item };
    delete copy._id;
    return copy;
  });
  await Product.insertMany(docs);
  console.log(`Seeded ${docs.length} products successfully.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
