'use client';

import Header from '@/components/layout/Header';
import ProductCard from '@/components/product/ProductCard';
import { useWishlist } from '@/context/WishlistContext';
import { useCollection } from '@/firebase';
import { Product } from '@/lib/types';
import { Heart, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function WishlistPage() {
  const { wishlist, loading: wishlistLoading } = useWishlist();
  const wishlistProductIds = wishlist.map((item) => item.productId);

  const { data: products, loading: productsLoading } = useCollection<Product>(
    'products',
    {
      where: wishlistProductIds.length > 0 ? ['__name__', 'in', wishlistProductIds] : undefined,
    }
  );

  const loading = wishlistLoading || productsLoading;

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold font-headline mb-6">My Wishlist</h1>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : wishlist.length === 0 ? (
            <div className="text-center py-20">
              <Heart className="mx-auto h-16 w-16 text-muted-foreground" />
              <h2 className="mt-4 text-xl font-semibold">
                Your wishlist is empty
              </h2>
              <p className="mt-2 text-muted-foreground">
                Click the heart on any product to save it here.
              </p>
              <Button asChild className="mt-6">
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
