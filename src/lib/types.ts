'use client';

import type { LucideIcon } from 'lucide-react';
import type { FieldValue } from 'firebase/firestore';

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
  regularPrice?: number;
  salePrice?: number;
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
  createdAt: FieldValue;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'admin' | 'user';
  shippingAddress?: ShippingAddress;
  createdAt: FieldValue;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
};

export type Banner = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  link: string;
};

export type CartItem = {
  id?: string; // Document id
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  size: string;
  color: string;
};

export type WishlistItem = {
    productId: string;
    addedAt: FieldValue;
};

export type ShippingAddress = {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
};

export type Order = {
  id?: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: 'Cash on Delivery';
  status: 'Pending' | 'Shipped' | 'Dispatched' | 'Delivered' | 'Cancelled';
  createdAt: FieldValue;
  orderNumber: string;
  trackingLink?: string;
  coupon?: {
    code: string;
    discount: number;
  };
};

export type Coupon = {
  id: string;
  code: string;
  discountPercentage: number;
  expiresAt: FieldValue;
  isActive: boolean;
  createdAt: FieldValue;
};

export type Review = {
    id: string;
    userId: string;
    userName: string;
    userImage: string | null;
    productId: string;
    rating: number;
    comment: string;
    createdAt: FieldValue;
}
