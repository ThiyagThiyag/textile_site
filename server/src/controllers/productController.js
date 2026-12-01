import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { dbState } from '../config/db.js';

function applyInMemoryFilters(items, query) {
  let result = [...items];
  const { category, color, weave, minPrice, maxPrice, search, featured, sort } = query;

  if (category && category !== 'All') {
    const cats = category.split(',').map((c) => c.trim().toLowerCase());
    result = result.filter((p) => cats.includes(p.category.toLowerCase()));
  }

  if (color && color !== 'All') {
    const colors = color.split(',').map((c) => c.trim().toLowerCase());
    result = result.filter(
      (p) =>
        colors.includes(p.color.toLowerCase()) ||
        p.swatches.some((s) => colors.includes(s.name.toLowerCase()))
    );
  }

  if (weave && weave !== 'All') {
    const weaves = weave.split(',').map((w) => w.trim().toLowerCase());
    result = result.filter((p) => weaves.includes(p.weavePattern.toLowerCase()));
  }

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) result = result.filter((p) => p.price >= min);
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) result = result.filter((p) => p.price <= max);
  }

  if (featured === 'bestsellers') {
    result = result.filter((p) => p.isBestSeller);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.weavePattern.toLowerCase().includes(q)
    );
  }

  switch (sort) {
    case 'price_asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      result.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
      break;
    case 'bestsellers':
    default:
      result.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || b.rating - a.rating);
      break;
  }

  return result;
}

export async function getProducts(req, res) {
  try {
    if (!dbState.isMongoConnected) {
      const products = applyInMemoryFilters(dbState.memoryProducts, req.query);
      return res.json({ count: products.length, products });
    }

    const { category, color, weave, minPrice, maxPrice, search, featured, sort } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = { $in: category.split(',').map((c) => c.trim()) };
    }
    if (color && color !== 'All') {
      const list = color.split(',').map((c) => c.trim());
      filter.$or = [{ color: { $in: list } }, { 'swatches.name': { $in: list } }];
    }
    if (weave && weave !== 'All') {
      filter.weavePattern = { $in: weave.split(',').map((w) => w.trim()) };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
    }
    if (featured === 'bestsellers') {
      filter.isBestSeller = true;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ title: regex }, { subtitle: regex }, { category: regex }, { weavePattern: regex }],
      });
    }

    let sortObj = { isBestSeller: -1, rating: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'newest') sortObj = { isNewArrival: -1, createdAt: -1 };

    const products = await Product.find(filter).sort(sortObj).lean();
    return res.json({ count: products.length, products });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load textiles', error: error.message });
  }
}

export async function getProductByIdOrSlug(req, res) {
  try {
    const { idOrSlug } = req.params;

    if (!dbState.isMongoConnected) {
      const product = dbState.memoryProducts.find(
        (p) => p._id === idOrSlug || p.slug === idOrSlug
      );
      if (!product) return res.status(404).json({ message: 'Textile not found' });
      return res.json(product);
    }

    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
      : { slug: idOrSlug };

    const product = await Product.findOne(query).lean();
    if (!product) return res.status(404).json({ message: 'Textile not found' });
    return res.json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load textile details', error: error.message });
  }
}

export async function getFiltersMeta(_req, res) {
  try {
    const source = dbState.isMongoConnected
      ? await Product.find().lean()
      : dbState.memoryProducts;

    const categories = [...new Set(source.map((p) => p.category))];
    const weaves = [...new Set(source.map((p) => p.weavePattern))];
    const swatchMap = new Map();
    for (const p of source) {
      for (const s of p.swatches) {
        if (!swatchMap.has(s.name)) swatchMap.set(s.name, s.hex);
      }
    }
    const colors = Array.from(swatchMap, ([name, hex]) => ({ name, hex }));
    const prices = source.map((p) => p.price);

    return res.json({
      categories,
      weaves,
      colors,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load filter metadata', error: error.message });
  }
}
