'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import type { WishlistItem } from '@/lib/types';
import { useUser, useFirestore } from '@/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface WishlistContextType {
  wishlist: WishlistItem[];
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useUser();
  const firestore = useFirestore();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !firestore) {
      setWishlist([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const wishlistRef = collection(firestore, `users/${user.uid}/wishlist`);
    const unsubscribe = onSnapshot(wishlistRef, (snapshot) => {
      const firestoreWishlist = snapshot.docs.map(doc => ({
        ...doc.data(),
        productId: doc.id
      } as WishlistItem));
      setWishlist(firestoreWishlist);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching wishlist: ", error);
      const permissionError = new FirestorePermissionError({
        path: wishlistRef.path,
        operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, firestore]);

  const addToWishlist = useCallback(async (productId: string) => {
    if (!user || !firestore) {
      // Handle anonymous user case if needed, e.g., prompt to log in
      return;
    }
    const wishlistItemRef = doc(firestore, `users/${user.uid}/wishlist`, productId);
    const wishlistItemData = { productId, addedAt: serverTimestamp() };

    setDoc(wishlistItemRef, wishlistItemData)
      .catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
              path: wishlistItemRef.path,
              operation: 'create',
              requestResourceData: wishlistItemData,
          });
          errorEmitter.emit('permission-error', permissionError);
      });
  }, [user, firestore]);

  const removeFromWishlist = useCallback(async (productId: string) => {
    if (!user || !firestore) return;
    const wishlistItemRef = doc(firestore, `users/${user.uid}/wishlist`, productId);
    
    deleteDoc(wishlistItemRef)
        .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: wishlistItemRef.path,
                operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
        });
  }, [user, firestore]);

  const isInWishlist = useCallback((productId: string) => {
    return wishlist.some(item => item.productId === productId);
  }, [wishlist]);

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
