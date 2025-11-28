'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CartItem } from '@/lib/types';
import { useUser, useFirestore } from '@/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, writeBatch, setDoc, getDoc, getDocs } from 'firebase/firestore';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useUser();
  const firestore = useFirestore();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Function to create a composite ID for a cart item
  const getCartItemId = (item: { productId: string; size: string; color: string }) => {
    return `${item.productId}_${item.size}_${item.color}`;
  };

  useEffect(() => {
    if (user) {
      setLoading(true);
      const cartRef = collection(firestore, `users/${user.uid}/cart`);
      const unsubscribe = onSnapshot(cartRef, (snapshot) => {
        const cartData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as CartItem & { id: string }));
        setCart(cartData);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching cart: ", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // For logged-out users, clear the cart and stop loading
      setCart([]);
      setLoading(false);
    }
  }, [user, firestore]);

  const addToCart = async (itemToAdd: CartItem) => {
    if (!user) return; 

    const cartItemId = getCartItemId(itemToAdd);
    const itemDocRef = doc(firestore, `users/${user.uid}/cart`, cartItemId);

    const docSnap = await getDoc(itemDocRef);

    if (docSnap.exists()) {
      const existingItem = docSnap.data() as CartItem;
      await updateDoc(itemDocRef, { quantity: existingItem.quantity + 1 });
    } else {
      await setDoc(itemDocRef, {
        ...itemToAdd,
        quantity: 1
      });
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    if (!user) return;
    const itemDocRef = doc(firestore, `users/${user.uid}/cart`, cartItemId);
    await deleteDoc(itemDocRef);
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (!user) return;
    const itemDocRef = doc(firestore, `users/${user.uid}/cart`, cartItemId);
    if (quantity <= 0) {
      await deleteDoc(itemDocRef);
    } else {
      await updateDoc(itemDocRef, { quantity });
    }
  };

  const clearCart = async () => {
    if (!user || cart.length === 0) return;
    const cartRef = collection(firestore, `users/${user.uid}/cart`);
    const querySnapshot = await getDocs(cartRef);
    const batch = writeBatch(firestore);
    querySnapshot.forEach(doc => {
      batch.delete(doc.ref);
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
