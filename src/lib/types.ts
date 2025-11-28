import type { LucideIcon } from 'lucide-react';

export type ProductImage = {
  id: string;
  url: string;
  hint: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  imageHint: string;
  rating: number;
  reviews: number;
  seller: string;
  stock: number;
  sizes: string[];
  colors: string[];
  images: ProductImage[];
};

export type Category = {
  id: string;
  name: string;
  icon: LucideIcon;
};

export type Banner = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  link: string;
};
