import Order from '../models/Order.js';
import { dbState } from '../config/db.js';
import { clearCartBySession } from './cartController.js';

const SHIPPING_RATES = {
  standard: 18,
  express: 38,
  atelier_white_glove: 65,
};

export async function createOrder(req, res) {
  try {
    const { sessionId, items, shippingAddress, shippingMethod = 'standard', promoCode = '', discountPercent = 0 } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: 'Cannot place an order with an empty bag.' });
    }
    if (!shippingAddress?.fullName || !shippingAddress?.email || !shippingAddress?.address) {
      return res.status(400).json({ message: 'Shipping recipient details are incomplete.' });
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountAmount = Math.round((subtotal * (Number(discountPercent) || 0)) / 100);
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const qualifiesFreeStandard = afterDiscount >= 250 && shippingMethod === 'standard';
    const shippingCost = qualifiesFreeStandard ? 0 : SHIPPING_RATES[shippingMethod] ?? 18;
    const total = afterDiscount + shippingCost;

    const orderNumber = `ATL-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const orderPayload = {
      orderNumber,
      sessionId: sessionId || 'guest',
      items,
      subtotal,
      discountAmount,
      shippingCost,
      total,
      promoCode,
      shippingAddress,
      shippingMethod,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    let created;
    if (dbState.isMongoConnected) {
      created = await Order.create(orderPayload);
    } else {
      dbState.memoryOrders.set(orderNumber, orderPayload);
      created = orderPayload;
    }

    if (sessionId) {
      await clearCartBySession(sessionId);
    }

    return res.status(201).json(created);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create order', error: error.message });
  }
}

export async function getOrderByNumber(req, res) {
  try {
    const { orderNumber } = req.params;
    const order = dbState.isMongoConnected
      ? await Order.findOne({ orderNumber }).lean()
      : dbState.memoryOrders.get(orderNumber);

    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch order', error: error.message });
  }
}
