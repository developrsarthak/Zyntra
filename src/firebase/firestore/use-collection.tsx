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
  collectionPath: string,
  options?: {
    where?: [string, '==' | 'in' | 'array-contains', any];
  }
) {
  const db = useFirestore();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const memoizedQuery = useMemo(() => {
    // Return null if db or path is not available, to prevent running the query
    if (!db || !collectionPath) return null;
    let q: Query | CollectionReference = collection(db, collectionPath);
    if (options?.where) { 
        const [field, op, value] = options.where;
        // Ensure the value for where clause is not undefined/null/empty string
        // which can cause errors or unexpected behavior in queries.
        if (value) {
            q = query(q, where(field, op, value));
        } else {
            // If the `where` value is invalid, we should not proceed with the query.
            return null;
        }
    }
    return q;
  }, [db, collectionPath, options?.where]);

  useEffect(() => {
    if (!memoizedQuery) {
        // If there's no query, it might be because dependencies are not ready (e.g., user not logged in).
        // We can set loading to false and data to empty array.
        setLoading(false);
        setData([]);
        return;
    }
    setLoading(true);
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
        const path = (memoizedQuery as CollectionReference).path || collectionPath;
        const permissionError = new FirestorePermissionError({
          path: path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error(`Error fetching collection ${collectionPath}:`, error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedQuery, collectionPath]);

  return { data, loading };
}
