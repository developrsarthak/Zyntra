'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CartItem } from '@/lib/types';
import { useUser, useFirestore } from '@/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, writeBatch, setDoc, getDoc } from 'firebase/firestore';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useUser();
  const firestore = useFirestore();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setLoading(true);
      const cartRef = collection(firestore, `users/${user.uid}/cart`);
      const unsubscribe = onSnapshot(cartRef, (snapshot) => {
        const cartData = snapshot.docs.map(doc => ({ ...doc.data(), productId: doc.id } as CartItem));
        setCart(cartData);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching cart: ", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setCart([]);
      setLoading(false);
    }
  }, [user, firestore]);

  const addToCart = async (itemToAdd: CartItem) => {
    if (!user) return; // Or handle guest cart

    // Use a unique ID that combines product ID, size, and color
    const cartItemId = `${itemToAdd.productId}_${itemToAdd.size}_${itemToAdd.color}`;
    const itemDocRef = doc(firestore, `users/${user.uid}/cart`, cartItemId);

    const docSnap = await getDoc(itemDocRef);

    if (docSnap.exists()) {
      // If item exists, update its quantity
      const existingItem = docSnap.data() as CartItem;
      await updateDoc(itemDocRef, { quantity: existingItem.quantity + 1 });
    } else {
      // If item doesn't exist, create it
      await setDoc(itemDocRef, itemToAdd);
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!user) return;
    const itemDocRef = doc(firestore, `users/${user.uid}/cart`, productId);
    await deleteDoc(itemDocRef);
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user) return;
    const itemDocRef = doc(firestore, `users/${user.uid}/cart`, productId);
    if (quantity <= 0) {
      await deleteDoc(itemDocRef);
    } else {
      await updateDoc(itemDocRef, { quantity });
    }
  };

  const clearCart = async () => {
    if (!user || cart.length === 0) return;
    const cartRef = collection(firestore, `users/${user.uid}/cart`);
    const batch = writeBatch(firestore);
    cart.forEach(item => {
      // Use the composite ID to delete the correct item
      const cartItemId = `${item.productId}_${item.size}_${item.color}`;
      const docRef = doc(cartRef, cartItemId);
      batch.delete(docRef);
    });
    await batch.commit();
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, loading }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
