import { Router } from 'express';
import {
  getProducts,
  getProductByIdOrSlug,
  getFiltersMeta,
} from '../controllers/productController.js';

const router = Router();

router.get('/filters', getFiltersMeta);
router.get('/', getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);

export default router;
