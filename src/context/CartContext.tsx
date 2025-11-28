'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CartItem } from '@/lib/types';
import { useUser, useFirestore } from '@/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';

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
        const cartData = snapshot.docs.map(doc => ({ productId: doc.id, ...doc.data() } as CartItem));
        setCart(cartData);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching cart: ", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Handle guest cart if needed (e.g., using localStorage)
      setCart([]);
      setLoading(false);
    }
  }, [user, firestore]);

  const addToCart = async (item: CartItem) => {
    if (!user) return; // Or handle guest cart
    const cartRef = collection(firestore, `users/${user.uid}/cart`);
    const existingItem = cart.find(cartItem => cartItem.productId === item.productId && cartItem.size === item.size && cartItem.color === item.color);

    if (existingItem) {
      const itemDocRef = doc(firestore, `users/${user.uid}/cart`, existingItem.productId);
      await updateDoc(itemDocRef, { quantity: existingItem.quantity + 1 });
    } else {
      // Firestore will auto-generate an ID, but we use productId as our identifier
      const itemDocRef = doc(firestore, `users/${user.uid}/cart`, item.productId);
      await addDoc(cartRef, item);
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!user) return;
    const itemDocRef = doc(firestore, `users/${user.uid}/cart`, productId);
    await deleteDoc(itemDocRef);
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user) return;
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      const itemDocRef = doc(firestore, `users/${user.uid}/cart`, productId);
      await updateDoc(itemDocRef, { quantity });
    }
  };

  const clearCart = async () => {
    if (!user) return;
    const cartRef = collection(firestore, `users/${user.uid}/cart`);
    const batch = writeBatch(firestore);
    cart.forEach(item => {
      const docRef = doc(cartRef, item.productId);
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
