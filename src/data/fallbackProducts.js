// Re-exported client mirror used only if the Express API is unreachable during standalone preview
import { seedProducts } from '../../server/src/data/seedProducts.js';

export const fallbackProducts = seedProducts;
