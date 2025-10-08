import React from 'react';
import ProductCard from './ProductCard';

interface Product {
  id: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  rating: number;
  brand: string;
}

interface RecentlyViewedProps {
  recentlyViewed: Product[];
}

const RecentlyViewed: React.FC<RecentlyViewedProps> = ({ recentlyViewed }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Recently Viewed</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {recentlyViewed.length > 0 ? (
          recentlyViewed.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
            />
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-gray-500">
            <p>No recently viewed products</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentlyViewed;
