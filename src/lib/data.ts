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
import { collection, getDoc, doc, getDocs, getFirestore } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

// Banners and categories can remain static for now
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

// We keep the products array for type inference in other parts, but it will be populated from Firestore.
export const products: Product[] = [];

// This function is now designed to be used on the server-side if needed.
// For client-side, we'll use the useDoc and useCollection hooks.
export async function getProductById(id: string): Promise<Product | undefined> {
  try {
    const { firestore } = initializeFirebase();
    const productRef = doc(firestore, 'products', id);
    const productSnap = await getDoc(productRef);

    if (productSnap.exists()) {
      return { id: productSnap.id, ...productSnap.data() } as Product;
    }
    return undefined;
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    return undefined;
  }
}

export async function getAllProducts(): Promise<Product[]> {
    try {
        const { firestore } = initializeFirebase();
        const productsCollection = collection(firestore, 'products');
        const productSnapshot = await getDocs(productsCollection);
        const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        return productList;
    } catch (error) {
        console.error("Error fetching all products:", error);
        return [];
    }
}
