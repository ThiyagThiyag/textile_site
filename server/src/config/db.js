import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { seedProducts } from '../data/seedProducts.js';

export const dbState = {
  isMongoConnected: false,
  memoryProducts: structuredClone(seedProducts),
  memoryCarts: new Map(),
  memoryOrders: new Map(),
};

export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/';

  try {
    await mongoose.connect(mongoUri, {
      dbName: 'atelier_textiles',
      serverSelectionTimeoutMS: 2500,
    });
    dbState.isMongoConnected = true;
    console.log(`[DB] Connected to MongoDB at ${mongoUri}`);

    const existingCount = await Product.countDocuments();
    if (existingCount === 0) {
      const cleanSeed = seedProducts.map((item) => {
        const copy = { ...item };
        delete copy._id;
        return copy;
      });
      await Product.insertMany(cleanSeed);
      console.log(`[DB] Seeded ${cleanSeed.length} luxury textiles into MongoDB`);
    }
  } catch (err) {
    dbState.isMongoConnected = false;
    console.warn(`[DB] MongoDB unavailable (${err.message}). Running with in-memory fallback store.`);
  }
}
