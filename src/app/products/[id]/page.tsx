'use client';

import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import ProductInfo from '@/components/product/ProductInfo';
import ProductCarousel from '@/components/home/ProductCarousel';
import { useDoc, useCollection } from '@/firebase';
import type { Product } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import ProductReviews from '@/components/product/ProductReviews';
import { Separator } from '@/components/ui/separator';

type ProductPageProps = {
  params: {
    id: string;
  };
};

export default function ProductPage({ params: { id } }: ProductPageProps) {
  const { data: product, loading: productLoading } = useDoc<Product>(
    `products/${id}`
  );
  const { data: allProducts, loading: allProductsLoading } =
    useCollection<Product>('products');

  const loading = productLoading || allProductsLoading;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const productWithId = { ...product, id: id };

  const relatedProducts = allProducts
    .filter(
      (p) => p.category === product.category && p.id !== id
    )
    .slice(0, 8);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <ProductImageGallery
              images={product.images}
              productName={product.name}
            />
            <ProductInfo product={productWithId} />
          </div>
           <Separator className="my-8 md:my-12" />
          <ProductReviews productId={id} />
          <div className="mt-16">
            <ProductCarousel
              title="You Might Also Like"
              products={relatedProducts}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
