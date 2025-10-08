import React, { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  brand: string;
}

interface CartButtonProps {
  className?: string;
  showLabel?: boolean;
}

const CartButton: React.FC<CartButtonProps> = ({ className = "", showLabel = false }) => {
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  // Load cart count from localStorage
  useEffect(() => {
    const loadCartCount = () => {
      try {
        const savedCart = localStorage.getItem('cartItems');
        if (savedCart) {
          const items: CartItem[] = JSON.parse(savedCart);
          const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
          setCartCount(totalCount);
        }
      } catch (error) {
        console.error('Error loading cart count:', error);
      }
    };

    loadCartCount();

    // Listen for cart updates
    const handleCartUpdate = () => {
      loadCartCount();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    window.addEventListener('storage', handleCartUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('storage', handleCartUpdate);
    };
  }, []);

  // Handle cart button click - navigate to cart page
  const handleCartClick = () => {
    navigate('/cart');
  };

  return (
    <button
      onClick={handleCartClick}
      className={`relative group p-2.5 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 transform hover:scale-110 ${className}`}
    >
      <ShoppingCart className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
      {cartCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold text-[10px] animate-bounce">
          {cartCount}
        </span>
      )}
      {showLabel && <span className="ml-2 text-sm font-medium">Cart</span>}
    </button>
  );
};

export default CartButton;