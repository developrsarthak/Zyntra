import Header from '@/components/layout/Header';
import HeroBanners from '@/components/home/HeroBanners';
import CategoryGrid from '@/components/home/CategoryGrid';
import ProductCarousel from '@/components/home/ProductCarousel';
import { products, categories, banners } from '@/lib/data';

export default function Home() {
  const trendingProducts = products.slice(0, 8);
  const recommendedProducts = products.slice(8, 16).reverse();

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <HeroBanners banners={banners} />
          <CategoryGrid categories={categories} />
          <ProductCarousel title="Trending Now" products={trendingProducts} />
          <ProductCarousel title="For You" products={recommendedProducts} />
        </div>
      </main>
    </div>
  );
}
