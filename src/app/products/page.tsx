'use client';

import { Suspense, useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import FilterSidebar from '@/components/shop/FilterSidebar';
import ProductList from '@/components/product/ProductList';
import SortDropdown from '@/components/shop/SortDropdown';
import { useCollection } from '@/firebase';
import type { Product } from '@/lib/types';

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const { data: allProducts, loading } = useCollection<Product>('products');

  const [filters, setFilters] = useState({
    categories: searchParams.get('category') ? [searchParams.get('category')!] : [],
    sizes: [],
    colors: [],
    priceRange: [0, 5000] as [number, number],
  });

  const [sortOption, setSortOption] = useState<'newest' | 'price-asc' | 'price-desc' | 'rating-desc'>('newest');

  const searchQuery = searchParams.get('q') || '';

  const handleFilterChange = useCallback((key: keyof typeof filters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);
  
  const handleClearFilters = useCallback(() => {
    setFilters({
      categories: [],
      sizes: [],
      colors: [],
      priceRange: [0, 5000],
    });
  }, []);

  const filteredAndSortedProducts = useMemo(() => {
    let products = [...allProducts];

    // Search
    if (searchQuery) {
      products = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Filter
    if (filters.categories.length > 0) {
      products = products.filter(p => filters.categories.includes(p.category));
    }
    if (filters.sizes.length > 0) {
      products = products.filter(p => p.sizes.some(s => filters.sizes.includes(s)));
    }
     if (filters.colors.length > 0) {
      products = products.filter(p => p.colors.some(c => filters.colors.includes(c)));
    }
    products = products.filter(p => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]);


    // Sort
    switch (sortOption) {
      case 'price-asc':
        products.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        products.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        products.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
      default:
        products.sort((a, b) => {
            const dateA = (a.createdAt as any)?.toDate ? (a.createdAt as any).toDate() : new Date(0);
            const dateB = (b.createdAt as any)?.toDate ? (b.createdAt as any).toDate() : new Date(0);
            return dateB.getTime() - dateA.getTime();
        });
        break;
    }

    return products;
  }, [allProducts, searchQuery, filters, sortOption]);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold font-headline">
                {searchQuery ? `Searching for "${searchQuery}"` : 'All Products'}
                </h1>
                <p className="text-muted-foreground">{filteredAndSortedProducts.length} items found</p>
            </div>
            <SortDropdown sortOption={sortOption} onSortChange={setSortOption} />
          </div>

          <div className="grid lg:grid-cols-4 lg:gap-8">
            <FilterSidebar filters={filters} onFilterChange={handleFilterChange} onClearFilters={handleClearFilters} />
            <div className="lg:col-span-3">
              <ProductList products={filteredAndSortedProducts} loading={loading} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ProductsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ProductsPageContent />
        </Suspense>
    )
}
