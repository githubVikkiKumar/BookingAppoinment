import React, { useState } from 'react';
import { Star, Heart, Eye, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Product {
  id: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  rating: number;
  brand: string;
}

interface ProductCardProps {
  product: Product;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  className = ''
}) => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const renderStars = (rating: number, size: string = 'w-4 h-4') => {
    return (
      <div className="flex items-center space-x-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} transition-colors duration-200 ${
              star <= rating 
                ? 'fill-amber-400 text-amber-400' 
                : 'text-gray-300'
            }`}
          />
        ))}
        <span className="ml-2 text-xs font-medium text-gray-700">
          {rating.toFixed(1)}
        </span>
      </div>
    );
  };

  const handleProductClick = () => {
    navigate('/add-to-cart', { 
      state: { 
        productId: product.id,
        productData: product 
      } 
    });
  };


  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const discountPercentage = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  return (
    <div 
      className={`group relative bg-white rounded-2xl border border-gray-200/60 overflow-hidden hover:border-transparent transition-all duration-300 cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        boxShadow: isHovered 
          ? '0 20px 40px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(59, 130, 246, 0.1)' 
          : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }}
    >
      {/* Gradient Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-green-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      {/* Discount Badge */}
      {discountPercentage > 0 && (
        <div className="absolute top-3 left-3 z-10">
          <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center space-x-1 shadow-lg">
            <Zap className="w-3 h-3" />
            <span>{discountPercentage}% OFF</span>
          </div>
        </div>
      )}

      {/* Wishlist Button */}
      <button
        onClick={handleWishlistClick}
        className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-sm border border-white/20 transition-all duration-300 ${
          isWishlisted 
            ? 'bg-red-500 text-white shadow-lg' 
            : 'bg-white/80 text-gray-600 hover:bg-red-50 hover:text-red-500'
        }`}
      >
        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
      </button>

      {/* Product Image */}
      <div 
        className="relative aspect-square mb-4 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100"
        onClick={handleProductClick}
      >
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
        />
        
        {/* Hover Overlay */}
        <div className={`absolute inset-0 bg-black/10 transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}>
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={handleProductClick}
              className="bg-white/90 backdrop-blur-sm text-gray-800 px-4 py-2 rounded-full font-medium transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 flex items-center space-x-2 hover:bg-white shadow-lg"
            >
              <Eye className="w-4 h-4" />
              <span>Quick View</span>
            </button>
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-4 space-y-3 relative z-10">
        {/* Brand */}
        <div className="text-xs font-medium text-blue-600 uppercase tracking-wider">
          {product.brand}
        </div>

        {/* Product Name */}
        <h3 
          className="font-semibold text-gray-800 line-clamp-2 group-hover:text-blue-600 cursor-pointer transition-colors duration-200 leading-tight"
          onClick={handleProductClick}
        >
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center justify-between">
          {renderStars(product.rating, 'w-4 h-4')}
          <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-full">
            Medical Grade
          </span>
        </div>

        {/* Price Section */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-xl text-gray-900">₹{product.price.toLocaleString()}</span>
            <span className="text-sm text-gray-500 line-through">₹{product.mrp.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-full">
              Save ₹{(product.mrp - product.price).toLocaleString()}
            </span>
            <span className="text-xs text-gray-600">
              Free Delivery
            </span>
          </div>
        </div>

      </div>

      {/* Shimmer Effect on Hover */}
      <div className={`absolute inset-0 -inset-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 transition-all duration-1000 ${
        isHovered ? 'animate-pulse' : ''
      }`}></div>
    </div>
  );
};

export default ProductCard;