'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import type { CartItem } from '@/lib/types';
import { useUser, useFirestore } from '@/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc, writeBatch, getDocs, getDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper function to get cart from local storage
const getLocalCart = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const localCart = window.localStorage.getItem('cart');
    return localCart ? JSON.parse(localCart) : [];
  } catch (error) {
    console.error("Failed to parse cart from local storage", error);
    return [];
  }
};

// Helper function to set cart to local storage
const setLocalCart = (cart: CartItem[]) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('cart', JSON.stringify(cart));
};


export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useUser();
  const firestore = useFirestore();
  const [cart, setCart] = useState<CartItem[]>(getLocalCart());
  const [loading, setLoading] = useState(true);

  const getCartItemId = useCallback((item: { productId: string; size: string; color: string }) => {
    return `${item.productId}_${item.size}_${item.color}`;
  }, []);

  // Sync local storage with Firestore on user login
  useEffect(() => {
    const mergeAndSyncCarts = async () => {
      if (!user || !firestore) return;
      
      setLoading(true);
      const localCart = getLocalCart();
      const cartRef = collection(firestore, `users/${user.uid}/cart`);

      // Merge local cart into Firestore
      if (localCart.length > 0) {
        const batch = writeBatch(firestore);
        for (const localItem of localCart) {
          const cartItemId = getCartItemId(localItem);
          const itemDocRef = doc(cartRef, cartItemId);
          const docSnap = await getDoc(itemDocRef);
          if (docSnap.exists()) {
            // Item exists in Firestore, update quantity
            const firestoreItem = docSnap.data() as CartItem;
            batch.update(itemDocRef, { quantity: firestoreItem.quantity + localItem.quantity });
          } else {
            // Item does not exist in Firestore, set it
            batch.set(itemDocRef, localItem);
          }
        }
        await batch.commit();
        // Clear local cart after merging
        setLocalCart([]);
      }

      // Set up real-time listener for Firestore cart
      const unsubscribe = onSnapshot(cartRef, (snapshot) => {
        const firestoreCart = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        } as CartItem));
        setCart(firestoreCart);
        setLocalCart(firestoreCart); // Keep local storage in sync
        setLoading(false);
      }, (error) => {
        console.error("Error fetching Firestore cart: ", error);
        const permissionError = new FirestorePermissionError({
          path: cartRef.path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoading(false);
      });

      return () => unsubscribe();
    };

    if (user) {
      mergeAndSyncCarts();
    } else {
      // No user, just use local storage cart
      setCart(getLocalCart());
      setLoading(false);
    }
  }, [user, firestore, getCartItemId]);


  const addToCart = useCallback(async (itemToAdd: CartItem) => {
    const cartItemId = getCartItemId(itemToAdd);
    
    setCart(prevCart => {
        const existingItem = prevCart.find(item => item.id === cartItemId);
        let newCart;
        if (existingItem) {
            newCart = prevCart.map(item =>
                item.id === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
            );
        } else {
            newCart = [...prevCart, { ...itemToAdd, quantity: 1, id: cartItemId }];
        }
        setLocalCart(newCart);
        
        // Sync with Firestore if user is logged in
        if (user && firestore) {
            const itemDocRef = doc(firestore, `users/${user.uid}/cart`, cartItemId);
             setDoc(itemDocRef, newCart.find(i => i.id === cartItemId), { merge: true })
             .catch(err => console.error("Error adding to Firestore cart", err));
        }
        
        return newCart;
    });

  }, [user, firestore, getCartItemId]);

  const removeFromCart = useCallback(async (cartItemId: string) => {
      setCart(prevCart => {
          const newCart = prevCart.filter(item => item.id !== cartItemId);
          setLocalCart(newCart);

          if (user && firestore) {
              const itemDocRef = doc(firestore, `users/${user.uid}/cart`, cartItemId);
              deleteDoc(itemDocRef).catch(err => console.error("Error removing from Firestore cart", err));
          }
          return newCart;
      });
  }, [user, firestore]);


  const updateQuantity = useCallback(async (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }

    setCart(prevCart => {
      const newCart = prevCart.map(item =>
        item.id === cartItemId ? { ...item, quantity } : item
      );
      setLocalCart(newCart);

      if (user && firestore) {
        const itemDocRef = doc(firestore, `users/${user.uid}/cart`, cartItemId);
        updateDoc(itemDocRef, { quantity }).catch(err => console.error("Error updating Firestore cart", err));
      }
      return newCart;
    });
  }, [user, firestore, removeFromCart]);

  const clearCart = useCallback(async () => {
    setCart([]);
    setLocalCart([]);

    if (user && firestore) {
        const cartRef = collection(firestore, `users/${user.uid}/cart`);
        const querySnapshot = await getDocs(cartRef);
        if(querySnapshot.empty) return;

        const batch = writeBatch(firestore);
        querySnapshot.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
    }
  }, [user, firestore]);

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
