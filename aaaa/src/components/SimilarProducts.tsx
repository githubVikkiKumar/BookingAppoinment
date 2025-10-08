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

interface SimilarProductsProps {
  similarProducts: Product[];
}

const SimilarProducts: React.FC<SimilarProductsProps> = ({ similarProducts }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Similar Products</h2>
        <button className="text-blue-600 hover:text-blue-700 font-medium">View All</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {similarProducts.map((product) => (
          <ProductCard 
            key={product.id} 
            product={product} 
          />
        ))}
      </div>
    </div>
  );
};

export default SimilarProducts;
