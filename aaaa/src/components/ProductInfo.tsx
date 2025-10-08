import React from 'react';
import { Star, Check } from 'lucide-react';

interface ProductInfoProps {
  product: {
    name: string;
    brand: string;
    rating: number;
    totalReviews: number;
    sellingPrice: number;
    mrp: number;
    discount: number;
    inStock: boolean;
    stockCount: number;
  };
}

const ProductInfo: React.FC<ProductInfoProps> = ({ product }) => {
  const renderStars = (rating: number, size: string = 'w-4 h-4') => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Product Title & Brand */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
        <p className="text-gray-600">by {product.brand}</p>
      </div>

      {/* Rating */}
      <div className="flex items-center space-x-3 mb-4">
        <div className="flex items-center space-x-1 bg-green-500 text-white px-2 py-1 rounded text-sm">
          <span className="font-medium">{product.rating}</span>
          <Star className="w-3 h-3 fill-current" />
        </div>
        <span className="text-gray-600">
          {product.totalReviews.toLocaleString()} ratings & reviews
        </span>
      </div>

      {/* Price */}
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-2">
          <span className="text-3xl font-bold text-gray-900">₹{product.sellingPrice}</span>
          <span className="text-xl text-gray-500 line-through">₹{product.mrp}</span>
          <span className="text-green-600 font-medium text-lg">{product.discount}% off</span>
        </div>
        <p className="text-sm text-gray-600">inclusive of all taxes</p>
      </div>

      {/* Stock Status */}
      <div className="mb-6">
        {product.inStock ? (
          <div className="flex items-center space-x-2 text-green-600">
            <Check className="w-5 h-5" />
            <span className="font-medium">In Stock ({product.stockCount} left)</span>
          </div>
        ) : (
          <div className="text-red-600 font-medium">Out of Stock</div>
        )}
      </div>
    </div>
  );
};

export default ProductInfo;
