'use client';

import Header from '@/components/layout/Header';
import HeroBanners from '@/components/home/HeroBanners';
import CategoryGrid from '@/components/home/CategoryGrid';
import ProductCarousel from '@/components/home/ProductCarousel';
import { banners } from '@/lib/data';
import { useCollection } from '@/firebase';
import type { Product } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { data: products, loading } = useCollection<Product>('products');

  const trendingProducts = products.slice(0, 8);
  const recommendedProducts = products.slice(8, 16).reverse();

  if (loading) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
            <Skeleton className="aspect-[3/1] w-full rounded-xl mb-8" />
             <div className="mb-8 md:mb-12">
                <Skeleton className="h-8 w-48 mb-4" />
                <div className="grid grid-cols-4 md:grid-cols-8 gap-3 md:gap-4">
                  {[...Array(8)].map((_, i) => (
                    <Skeleton key={i} className="aspect-square rounded-xl" />
                  ))}
                </div>
            </div>
            <div className="mb-8">
              <Skeleton className="h-8 w-48 mb-4" />
              <div className="flex gap-4">
                <Skeleton className="h-96 w-1/2 md:w-1/3 lg:w-1/4 rounded-xl" />
                <Skeleton className="h-96 w-1/2 md:w-1/3 lg:w-1/4 rounded-xl hidden md:block" />
                <Skeleton className="h-96 w-1/2 md:w-1/3 lg:w-1/4 rounded-xl hidden lg:block" />
                <Skeleton className="h-96 w-1/2 md:w-1/3 lg:w-1/4 rounded-xl hidden lg:block" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <HeroBanners banners={banners} />
          <CategoryGrid />
          <ProductCarousel title="Trending Now" products={trendingProducts} />
          <ProductCarousel title="For You" products={recommendedProducts} />
        </div>
      </main>
    </div>
  );
}
