import type { Product, Banner } from '@/lib/types';
import { collection, getDoc, doc, getDocs } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

// Banners can remain static for now
export const banners: Banner[] = [];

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
