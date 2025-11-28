import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import { getProductById } from '@/lib/data';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import ProductInfo from '@/components/product/ProductInfo';
import ProductCarousel from '@/components/home/ProductCarousel';
import { products } from '@/lib/data';

type ProductPageProps = {
  params: {
    id: string;
  };
};

export default function ProductPage({ params }: ProductPageProps) {
  const product = getProductById(params.id);

  if (!product) {
    notFound();
  }
  
  const relatedProducts = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 8);


  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <ProductImageGallery images={product.images} productName={product.name} />
            <ProductInfo product={product} />
          </div>
          <div className="mt-16">
            <ProductCarousel title="Related Products" products={relatedProducts} />
          </div>
        </div>
      </main>
    </div>
  );
}
