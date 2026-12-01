import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  applyPromoCode,
} from '../controllers/cartController.js';

const router = Router();

router.get('/:sessionId', getCart);
router.post('/add', addToCart);
router.patch('/:sessionId/item', updateCartItem);
router.delete('/:sessionId/item', removeCartItem);
router.post('/:sessionId/promo', applyPromoCode);

export default router;
