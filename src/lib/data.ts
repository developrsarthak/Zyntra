import type { Product, Category, Banner } from '@/lib/types';
import {
  Shirt,
  Watch,
  Home,
  Smartphone,
  Book,
  Sofa,
  Lamp,
  ToyBrick,
} from 'lucide-react';

export const banners: Banner[] = [];

export const categories: Category[] = [
  { id: 'cat-1', name: 'Fashion', icon: Shirt },
  { id: 'cat-2', name: 'Watches', icon: Watch },
  { id: 'cat-3', name: 'Home', icon: Home },
  { id: 'cat-4', name: 'Electronics', icon: Smartphone },
  { id: 'cat-5', name: 'Books', icon: Book },
  { id: 'cat-6', name: 'Furniture', icon: Sofa },
  { id: 'cat-7', name: 'Lighting', icon: Lamp },
  { id: 'cat-8', name: 'Toys', icon: ToyBrick },
];

export const products: Product[] = [];

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
