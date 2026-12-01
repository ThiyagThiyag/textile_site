import mongoose from 'mongoose';

const swatchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    stock: { type: Number, default: 40, min: 0 },
  },
  { _id: false }
);

const specsSchema = new mongoose.Schema(
  {
    gsm: { type: Number, required: true },
    threadCount: { type: String, required: true },
    widthCm: { type: Number, default: 145 },
    composition: { type: String, required: true },
    origin: { type: String, required: true },
    careInstructions: { type: String, required: true },
    drapeQuality: { type: String, required: true },
    sustainability: { type: String, default: 'OEKO-TEX Standard 100 Certified' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Pure Silk', 'Organic Linen', 'Handwoven Cotton', 'Velvet'],
    },
    weavePattern: {
      type: String,
      required: true,
      enum: ['Satin', 'Plain', 'Herringbone', 'Twill', 'Jacquard', 'Pile'],
    },
    color: { type: String, required: true },
    colorHex: { type: String, required: true },
    swatches: { type: [swatchSchema], default: [] },
    images: { type: [String], required: true },
    stock: { type: Number, required: true, default: 50, min: 0 },
    specs: { type: specsSchema, required: true },
    badge: { type: String, default: '' },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    rating: { type: Number, default: 4.9, min: 0, max: 5 },
    reviewCount: { type: Number, default: 18 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, weavePattern: 1, price: 1 });
productSchema.index({ title: 'text', subtitle: 'text', description: 'text' });

const Product = mongoose.model('Product', productSchema);

export default Product;
