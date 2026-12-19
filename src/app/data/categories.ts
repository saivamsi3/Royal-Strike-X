/**
 * ROYAL STRIKE-X 12 Certified Store Categories
 * Exact 12 categories as required by the 3-level navigation system.
 */
import { ProductCategory } from '../shared/models/product.model';
import { STORE_CATEGORIES } from './store-categories';

export const CATEGORIES: ProductCategory[] = STORE_CATEGORIES.map((c) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: c.description,
  productCount: 0
}));
