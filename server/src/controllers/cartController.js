import Cart from '../models/Cart.js';
import { dbState } from '../config/db.js';

const PROMO_CODES = {
  ATELIER15: 15,
  SILK10: 10,
  FIRST20: 20,
};

const FREE_SHIPPING_THRESHOLD = 250;

function formatCartTotals(cartDoc) {
  const items = cartDoc?.items || [];
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountPercent = cartDoc?.discountPercent || 0;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const qualifiesFreeShipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD || items.length === 0;

  return {
    sessionId: cartDoc.sessionId,
    items,
    promoCode: cartDoc.promoCode || '',
    discountPercent,
    subtotal,
    discountAmount,
    discountedSubtotal,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    freeShippingRemaining,
    qualifiesFreeShipping,
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

async function loadOrCreateCart(sessionId) {
  if (!dbState.isMongoConnected) {
    if (!dbState.memoryCarts.has(sessionId)) {
      dbState.memoryCarts.set(sessionId, {
        sessionId,
        items: [],
        promoCode: '',
        discountPercent: 0,
      });
    }
    return dbState.memoryCarts.get(sessionId);
  }

  let cart = await Cart.findOne({ sessionId });
  if (!cart) {
    cart = await Cart.create({ sessionId, items: [] });
  }
  return cart;
}

export async function getCart(req, res) {
  try {
    const { sessionId } = req.params;
    const cart = await loadOrCreateCart(sessionId);
    return res.json(formatCartTotals(cart));
  } catch (error) {
    return res.status(500).json({ message: 'Failed to retrieve cart', error: error.message });
  }
}

export async function addToCart(req, res) {
  try {
    const { sessionId, item } = req.body;
    if (!sessionId || !item?.productId) {
      return res.status(400).json({ message: 'sessionId and item.productId are required' });
    }

    const cart = await loadOrCreateCart(sessionId);
    const qty = Math.max(1, Number(item.quantity) || 1);
    const existingIndex = cart.items.findIndex(
      (i) => i.productId === item.productId && i.swatchName === item.swatchName
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += qty;
    } else {
      cart.items.push({
        productId: String(item.productId),
        slug: item.slug,
        title: item.title,
        category: item.category,
        price: Number(item.price),
        swatchName: item.swatchName,
        swatchHex: item.swatchHex,
        image: item.image,
        quantity: qty,
      });
    }

    if (dbState.isMongoConnected) await cart.save();
    return res.json(formatCartTotals(cart));
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add to cart', error: error.message });
  }
}

export async function updateCartItem(req, res) {
  try {
    const { sessionId } = req.params;
    const { productId, swatchName, quantity } = req.body;
    const cart = await loadOrCreateCart(sessionId);

    const idx = cart.items.findIndex(
      (i) => i.productId === String(productId) && i.swatchName === swatchName
    );
    if (idx === -1) return res.status(404).json({ message: 'Cart item not found' });

    const nextQty = Number(quantity);
    if (nextQty <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].quantity = nextQty;
    }

    if (dbState.isMongoConnected) await cart.save();
    return res.json(formatCartTotals(cart));
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update cart item', error: error.message });
  }
}

export async function removeCartItem(req, res) {
  try {
    const { sessionId } = req.params;
    const { productId, swatchName } = req.body;
    const cart = await loadOrCreateCart(sessionId);

    cart.items = cart.items.filter(
      (i) => !(i.productId === String(productId) && i.swatchName === swatchName)
    );

    if (dbState.isMongoConnected) await cart.save();
    return res.json(formatCartTotals(cart));
  } catch (error) {
    return res.status(500).json({ message: 'Failed to remove item', error: error.message });
  }
}

export async function applyPromoCode(req, res) {
  try {
    const { sessionId } = req.params;
    const rawCode = String(req.body.code || '').trim().toUpperCase();
    const cart = await loadOrCreateCart(sessionId);

    if (!rawCode) {
      cart.promoCode = '';
      cart.discountPercent = 0;
      if (dbState.isMongoConnected) await cart.save();
      return res.json(formatCartTotals(cart));
    }

    const discount = PROMO_CODES[rawCode];
    if (!discount) {
      return res.status(400).json({
        message: 'Invalid atelier code. Try ATELIER15, SILK10, or FIRST20.',
      });
    }

    cart.promoCode = rawCode;
    cart.discountPercent = discount;
    if (dbState.isMongoConnected) await cart.save();
    return res.json(formatCartTotals(cart));
  } catch (error) {
    return res.status(500).json({ message: 'Failed to apply promo code', error: error.message });
  }
}

export async function clearCartBySession(sessionId) {
  if (!dbState.isMongoConnected) {
    dbState.memoryCarts.set(sessionId, {
      sessionId,
      items: [],
      promoCode: '',
      discountPercent: 0,
    });
    return;
  }
  await Cart.findOneAndUpdate(
    { sessionId },
    { items: [], promoCode: '', discountPercent: 0 },
    { upsert: true }
  );
}
