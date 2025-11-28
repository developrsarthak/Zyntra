'use client';
import { useState, useEffect, useMemo } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where,
  type CollectionReference,
  type Query,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface DocumentData {
  id: string;
  [key: string]: any;
}

export function useCollection<T extends DocumentData>(
  collectionName: string,
  options?: {
    where?: [string, '==', any];
  }
) {
  const db = useFirestore();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const memoizedQuery = useMemo(() => {
    let q: Query | CollectionReference = collection(db, collectionName);
    if (options?.where) {
      q = query(q, where(...options.where));
    }
    return q;
  }, [db, collectionName, options?.where]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      memoizedQuery,
      (snapshot) => {
        const result: T[] = [];
        snapshot.forEach((doc) => {
          result.push({ id: doc.id, ...doc.data() } as T);
        });
        setData(result);
        setLoading(false);
      },
      (error) => {
        const permissionError = new FirestorePermissionError({
          path: (memoizedQuery as CollectionReference).path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error(`Error fetching collection ${collectionName}:`, error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedQuery, collectionName]);

  return { data, loading };
}
