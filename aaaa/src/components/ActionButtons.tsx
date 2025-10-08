import React from 'react';
import { ShoppingCart, Heart } from 'lucide-react';

interface ActionButtonsProps {
  onAddToCart: () => void;
  onBuyNow: () => void;
  onWishlistToggle: () => void;
  isWishlisted: boolean;
  isMobile?: boolean;
  className?: string;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ 
  onAddToCart, 
  onBuyNow, 
  onWishlistToggle, 
  isWishlisted,
  isMobile = false,
  className = ''
}) => {
  if (isMobile) {
    return (
      <div className={`grid grid-cols-2 gap-3 ${className}`}>
        <button 
          onClick={onAddToCart}
          className="bg-orange-500 hover:bg-orange-600 text-white py-3 px-6 rounded-lg font-medium flex items-center justify-center space-x-2"
        >
          <ShoppingCart className="w-5 h-5" />
          <span>Add to Cart</span>
        </button>
        <button 
          onClick={onBuyNow}
          className="bg-red-500 hover:bg-red-600 text-white py-3 px-6 rounded-lg font-medium"
        >
          Buy Now
        </button>
      </div>
    );
  }

  return (
    <div className={`hidden lg:flex space-x-4 mb-6 ${className}`}>
      <button 
        onClick={onAddToCart}
        className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 px-6 rounded-lg font-medium flex items-center justify-center space-x-2"
      >
        <ShoppingCart className="w-5 h-5" />
        <span>Add to Cart</span>
      </button>
      <button 
        onClick={onBuyNow}
        className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 px-6 rounded-lg font-medium"
      >
        Buy Now
      </button>
      <button
        onClick={onWishlistToggle}
        className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
      >
        <Heart className={`w-6 h-6 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
      </button>
    </div>
  );
};

export default ActionButtons;
