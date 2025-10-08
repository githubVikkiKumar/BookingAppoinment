import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ProductImageGallery from './ProductImageGallery';
import ProductInfo from './ProductInfo';
import QuantitySelector from './QuantitySelector';
import ActionButtons from './ActionButtons';
import DeliveryInfo from './DeliveryInfo';
import ProductHighlights from './ProductHighlights';
import ProductTabs from './ProductTabs';
import SimilarProducts from './SimilarProducts';
import RecentlyViewed from './RecentlyViewed';

// Default product data structure (will be replaced with real data)
const defaultProductData = {
  id: 1,
  name: "Loading Product...",
  brand: "Loading...",
  rating: 4.0,
  totalReviews: 0,
  mrp: 0,
  sellingPrice: 0,
  discount: 0,
  inStock: true,
  stockCount: 0,
  images: [
    "/api/placeholder/400/400",
    "/api/placeholder/400/400",
    "/api/placeholder/400/400",
    "/api/placeholder/400/400"
  ],
  highlights: [
    "Loading product information...",
    "Please wait while we fetch details",
    "Product details will appear shortly"
  ],
  description: {
    benefits: "Loading product benefits...",
    dosage: "Loading dosage information...",
    ingredients: "Loading ingredient information..."
  },
  specifications: {
    brand: "Loading...",
    quantity: "Loading...",
    form: "Loading...",
    manufacturedBy: "Loading...",
    expiryDate: "Loading...",
    countryOfOrigin: "Loading...",
    medicineType: "Loading...",
    prescriptionRequired: "Loading..."
  },
  frequentlyBoughtTogether: [],
  reviews: [],
  questions: [],
  similarProducts: [],
  recentlyViewed: []
};

// Dynamic rating distribution will be calculated based on current product

const AddToCart: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [pincode, setPincode] = useState('');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(defaultProductData);
  const [similarProducts, setSimilarProducts] = useState<any[]>(defaultProductData.similarProducts);
  const [frequentlyBought, setFrequentlyBought] = useState<any[]>(defaultProductData.frequentlyBoughtTogether);
  const [questions, setQuestions] = useState<any[]>(defaultProductData.questions);
  const [reviews, setReviews] = useState<any[]>(defaultProductData.reviews);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>(defaultProductData.recentlyViewed);
  const [isLoading, setIsLoading] = useState(true);

  // Component is working properly

  // Calculate completely dynamic rating distribution
  const calculateRatingDistribution = (rating: number, totalReviews: number) => {
    const distribution = [];
    let remainingReviews = totalReviews;
    
    // Generate realistic distribution based on actual product rating
    for (let stars = 5; stars >= 1; stars--) {
      let percentage;
      
      if (rating >= 4.5) {
        // High rated products
        if (stars === 5) percentage = 60 + Math.random() * 15; // 60-75%
        else if (stars === 4) percentage = 20 + Math.random() * 10; // 20-30%
        else if (stars === 3) percentage = 5 + Math.random() * 5; // 5-10%
        else percentage = Math.random() * 3; // 0-3%
      } else if (rating >= 4.0) {
        // Good rated products
        if (stars === 4) percentage = 40 + Math.random() * 15; // 40-55%
        else if (stars === 5) percentage = 25 + Math.random() * 15; // 25-40%
        else if (stars === 3) percentage = 15 + Math.random() * 10; // 15-25%
        else percentage = Math.random() * 8; // 0-8%
      } else {
        // Average rated products
        if (stars === Math.floor(rating)) percentage = 35 + Math.random() * 15;
        else if (stars === Math.floor(rating) + 1) percentage = 25 + Math.random() * 10;
        else if (stars === Math.floor(rating) - 1) percentage = 20 + Math.random() * 10;
        else percentage = Math.random() * 10;
      }
      
      // Ensure percentages don't exceed 100%
      if (stars === 1) {
        percentage = Math.max(0, 100 - distribution.reduce((sum, item) => sum + item.percentage, 0));
      }
      
      const count = Math.floor((totalReviews * percentage) / 100);
      distribution.push({ 
        stars, 
        count: Math.min(count, remainingReviews), 
        percentage: Math.round(percentage) 
      });
      remainingReviews -= count;
    }
    
    return distribution.reverse(); // Return in ascending order (1-5 stars)
  };

  // Update product data when navigating from other components
  useEffect(() => {
    const passedProduct = location.state?.productData;
    if (passedProduct) {
      setIsLoading(true);
      
      // Generate dynamic questions based on medicine type
      const generateQuestions = (product: any) => {
        const baseQuestions = [
          {
            id: 1,
            question: `Can ${product.name} be taken on empty stomach?`,
            answer: `${product.name} can generally be taken with or without food. However, if you experience stomach upset, it's recommended to take it with food. Always follow your doctor's instructions.`,
            askedBy: "Patient",
            answeredBy: "Dr. Medical Expert",
            date: "2 weeks ago"
          },
          {
            id: 2,
            question: `What is the minimum age for ${product.name}?`,
            answer: `The minimum age depends on the strength and formulation. For ${product.category?.toLowerCase()}, please consult with a healthcare provider for appropriate dosing in children.`,
            askedBy: "Parent",
            answeredBy: "Pharmacist",
            date: "1 month ago"
          },
          {
            id: 3,
            question: `How long does ${product.name} take to show effect?`,
            answer: `${product.name} typically shows effect within 30-60 minutes for most patients. The onset may vary based on individual factors and the condition being treated.`,
            askedBy: "User",
            answeredBy: "Medical Expert",
            date: "3 days ago"
          }
        ];
        
        if (product.requiresPrescription) {
          baseQuestions.push({
            id: 4,
            question: `Do I need a prescription for ${product.name}?`,
            answer: `Yes, ${product.name} requires a valid prescription from a licensed healthcare provider. Please consult your doctor before use.`,
            askedBy: "Customer",
            answeredBy: "Pharmacist",
            date: "1 week ago"
          });
        }
        
        return baseQuestions;
      };

      // Generate dynamic reviews based on medicine (completely dynamic)
      const generateReviews = () => {
        // Return empty array - no predefined reviews
        return [];
      };

      // Transform the passed product data to match our structure
      const transformedProduct = {
        ...defaultProductData,
        id: passedProduct.id || passedProduct._id,
        name: passedProduct.name,
        brand: passedProduct.brand || 'Generic Brand',
        rating: 0, // No rating when no reviews
        totalReviews: 0, // No reviews
        mrp: passedProduct.originalPrice || passedProduct.mrp || Math.round(passedProduct.price * 1.3),
        sellingPrice: passedProduct.price,
        discount: passedProduct.discount || Math.round(((passedProduct.mrp || passedProduct.price * 1.3) - passedProduct.price) / (passedProduct.mrp || passedProduct.price * 1.3) * 100),
        inStock: passedProduct.inStock !== undefined ? passedProduct.inStock : true,
        stockCount: Math.floor(Math.random() * 50) + 10,
        images: passedProduct.image ? [
          passedProduct.image, 
          passedProduct.image, 
          passedProduct.image, 
          passedProduct.image
        ] : passedProduct.images || defaultProductData.images,
        highlights: [
          passedProduct.genericName ? `Generic Name: ${passedProduct.genericName}` : `Effective ${passedProduct.category?.toLowerCase() || 'medication'}`,
          `Category: ${passedProduct.category || 'Medicine'}`,
          passedProduct.strength ? `Strength: ${passedProduct.strength}` : 'Standard strength',
          passedProduct.requiresPrescription ? 'Prescription required' : 'Over-the-counter medicine',
          passedProduct.fastDelivery ? 'Fast delivery available' : 'Standard delivery available',
          passedProduct.verified ? 'Verified by healthcare experts' : 'Quality assured product',
          'Safe and effective when used as directed'
        ].filter(Boolean),
        description: {
          benefits: `${passedProduct.name} is a high-quality ${passedProduct.category?.toLowerCase() || 'medicine'} that provides effective treatment for various health conditions. ${passedProduct.description || `This ${passedProduct.category?.toLowerCase() || 'medication'} is formulated using advanced pharmaceutical technology to ensure optimal therapeutic benefits with minimal side effects. It has been clinically tested and approved for safety and efficacy.`}`,
          dosage: passedProduct.dosage || `Adults: Take as directed by physician or as per package instructions. ${
            passedProduct.category === 'Tablets' ? 'Usually 1-2 tablets 2-3 times daily' : 
            passedProduct.category === 'Syrups' ? '5-10ml 2-3 times daily' : 
            passedProduct.category === 'Injections' ? 'As prescribed by healthcare provider' :
            'Follow prescribed dosage'
          }. Do not exceed recommended dose. Consult your doctor if symptoms persist.`,
          ingredients: passedProduct.ingredients || `Active ingredient: ${passedProduct.genericName || passedProduct.name}. ${
            passedProduct.category === 'Ayurveda' ? 
            'Contains natural herbs and plant extracts prepared according to traditional Ayurvedic formulations.' :
            'Other ingredients may include pharmaceutical excipients, stabilizers, and preservatives as per industry standards.'
          }`
        },
        specifications: {
          brand: passedProduct.brand || 'Generic Brand',
          quantity: passedProduct.strength || passedProduct.volume || `${Math.floor(Math.random() * 50) + 10} units`,
          form: passedProduct.form || passedProduct.category || 'Medicine',
          manufacturedBy: passedProduct.manufacturer || 'Licensed Pharmaceutical Company',
          expiryDate: passedProduct.expiryDate || `${new Date().getFullYear() + 2}`,
          countryOfOrigin: passedProduct.origin || 'India',
          medicineType: passedProduct.medicineType || (passedProduct.category === 'Ayurveda' ? 'Ayurvedic' : 'Allopathic'),
          prescriptionRequired: passedProduct.requiresPrescription ? 'Yes' : 'No'
        }
      };
      
      setCurrentProduct(transformedProduct);
      setQuestions(generateQuestions(passedProduct));
      setReviews(generateReviews());
      
      // Fetch similar products from same category
      fetchSimilarProducts(passedProduct.category, passedProduct.id || passedProduct._id);
      
      // Fetch frequently bought together products
      fetchFrequentlyBoughtTogether(passedProduct.category);
      
      setIsLoading(false);
    } else {
      // If no product data passed, show default loading state
      setIsLoading(true);
    }
  }, [location.state]);

  // Fetch similar products from database only
  const fetchSimilarProducts = async (category: string, currentProductId: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/medicines/category/${category}`);
      
      if (response.ok) {
      const result = await response.json();
      
        if (result.data && result.data.length > 0) {
        // Filter out current product and take random 4 products
        const filtered = result.data
          .filter((product: any) => product._id !== currentProductId)
          .slice(0, 4)
          .map((product: any) => ({
            id: product._id,
            name: product.name,
            price: product.price,
            mrp: product.mrp || product.price * 1.2,
            image: product.images?.[0] || '/api/placeholder/200/200',
            rating: product.rating || 4.0,
            brand: product.brand || 'Generic'
          }));
        
          console.log('✅ Using API data for similar products:', filtered);
        setSimilarProducts(filtered);
          return;
        }
      }
      
      // No products found, set empty array
      console.log('⚠️ No similar products found in API');
      setSimilarProducts([]);
      
    } catch (error) {
      console.error('❌ Error fetching similar products:', error);
      // Set empty array on error
      setSimilarProducts([]);
    }
  };

  // Fetch frequently bought together products from API only
  const fetchFrequentlyBoughtTogether = async (category: string) => {
    console.log('🔍 Fetching frequently bought together for category:', category);
    
    try {
      // Fetch from different categories for variety
      const categories = ['Tablets', 'Syrups', 'Personal Care', 'Ayurveda', 'Injections'];
      const otherCategories = categories.filter(cat => cat !== category);
      
      // Fetch from different categories for variety
      const promises = otherCategories.slice(0, 2).map(cat => {
        return fetch(`http://localhost:5000/api/medicines/category/${cat}`)
          .then(res => res.ok ? res.json() : { data: [] })
          .catch(() => ({ data: [] }));
      });
      
      const results = await Promise.all(promises);
      const allProducts = results.flatMap(result => result.data || []);
      
      if (allProducts.length > 0) {
        // Use real API data
        const shuffled = allProducts.sort(() => 0.5 - Math.random());
        const productCount = Math.min(allProducts.length, 4);
        const products = shuffled
          .slice(0, productCount)
          .map((product: any) => ({
            id: product._id,
            name: product.name,
            price: product.price,
            mrp: product.mrp || Math.round(product.price * 1.3),
            image: product.images?.[0] || product.image || '/api/placeholder/200/200',
            rating: product.rating || (4.0 + Math.random()),
            brand: product.brand || 'Generic',
            category: product.category
          }));
        
        console.log('✅ Using API data for frequently bought:', products);
        setFrequentlyBought(products);
      } else {
        // No products found, set empty array
        console.log('⚠️ No products found in API');
            setFrequentlyBought([]);
      }
    } catch (error) {
      console.error('❌ Error fetching frequently bought together:', error);
      // Set empty array on error
          setFrequentlyBought([]);
    }
  };

  // Listen for real-time medicine updates
  useEffect(() => {
    const handleMedicineUpdate = () => {
      // Refresh similar products when new medicine is added
      const currentProd = location.state?.productData;
      if (currentProd) {
        fetchSimilarProducts(currentProd.category, currentProd.id || currentProd._id);
        fetchFrequentlyBoughtTogether(currentProd.category);
      }
    };

    // Listen for medicine added events
    window.addEventListener('medicineAdded', handleMedicineUpdate);
    
    return () => {
      window.removeEventListener('medicineAdded', handleMedicineUpdate);
    };
  }, [location.state]);


  // Handle review like/dislike
  const handleReviewAction = (reviewId: number, action: 'like' | 'dislike') => {
    setReviews(reviews.map(review => {
      if (review.id === reviewId) {
        return {
          ...review,
          likes: action === 'like' ? review.likes + 1 : review.likes,
          dislikes: action === 'dislike' ? review.dislikes + 1 : review.dislikes
        };
      }
      return review;
    }));
  };

  // Save to recently viewed
  useEffect(() => {
    const currentProd = location.state?.productData;
    if (currentProd) {
      const recentProduct = {
        id: currentProd.id || currentProd._id,
        name: currentProd.name,
        price: currentProd.price,
        mrp: currentProd.mrp || currentProd.price * 1.2,
        image: currentProd.image || '/api/placeholder/200/200',
        rating: currentProd.rating || 4.0,
        brand: currentProd.brand || 'Generic'
      };
      
      // Add to recently viewed (remove if already exists, then add to front)
      setRecentlyViewed(prev => {
        const filtered = prev.filter(p => p.id !== recentProduct.id);
        return [recentProduct, ...filtered].slice(0, 4);
      });
    }
  }, [location.state]);

  const handleQuantityChange = (increment: boolean) => {
    if (increment) {
      setQuantity(prev => Math.min(prev + 1, 10));
    } else {
      setQuantity(prev => Math.max(prev - 1, 1));
    }
  };

  // Handle Add to Cart functionality
  const handleAddToCart = () => {
    const cartItem = {
      id: currentProduct.id.toString(),
      name: currentProduct.name,
      price: currentProduct.sellingPrice,
      quantity: quantity,
      image: currentProduct.images[0],
      brand: currentProduct.brand
    };
    
    // Get existing cart items from localStorage
    try {
      const existingCart = localStorage.getItem('cartItems');
      let cartItems = existingCart ? JSON.parse(existingCart) : [];
      
      // Check if item already exists in cart
      const existingItemIndex = cartItems.findIndex((item: any) => item.id === cartItem.id);
      
      if (existingItemIndex >= 0) {
        // Item exists, update quantity
        cartItems[existingItemIndex].quantity += quantity;
      } else {
        // New item, add to cart
        cartItems.push(cartItem);
      }
      
      // Save updated cart to localStorage
      localStorage.setItem('cartItems', JSON.stringify(cartItems));
      
      // Dispatch custom event for cart updates
      window.dispatchEvent(new CustomEvent('cartUpdated', { detail: cartItem }));
      
      console.log('Added to cart:', cartItem);
      
      // Show modern success message
      const successMessage = document.createElement('div');
      successMessage.innerHTML = `
        <div class="fixed top-20 right-4 bg-white rounded-xl shadow-2xl border border-green-200 p-4 z-50 max-w-sm animate-slideIn">
          <div class="flex items-start space-x-3">
            <div class="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <div class="flex-1">
              <h4 class="text-sm font-semibold text-gray-900">Added to Cart!</h4>
              <p class="text-xs text-gray-600 mt-1">${currentProduct.name}</p>
              <p class="text-xs text-blue-600 font-medium">Qty: ${quantity} • Total: ₹${(currentProduct.sellingPrice * quantity).toFixed(2)}</p>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(successMessage);
      
      // Remove success message after 2 seconds and navigate to cart
      setTimeout(() => {
        if (successMessage.parentNode) {
          successMessage.parentNode.removeChild(successMessage);
        }
        // Navigate to cart page
        navigate('/cart');
      }, 2000);
      
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Error adding item to cart. Please try again.');
    }
  };

  // Handle Buy Now functionality
  const handleBuyNow = () => {
    const orderItem = {
      id: currentProduct.id,
      name: currentProduct.name,
      price: currentProduct.sellingPrice,
      quantity: quantity,
      total: currentProduct.sellingPrice * quantity
    };
    
    console.log('Buy now:', orderItem);
    alert(`🛒 Proceeding to checkout for ${currentProduct.name}\nQuantity: ${quantity}\nTotal: ₹${orderItem.total}`);
    
    // You can navigate to checkout page here
    // navigate('/checkout', { state: { orderItem } });
  };


  // Loading state with modern design
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center p-8">
            {/* Modern loading animation */}
            <div className="relative">
              <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>
              <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-r-green-500 rounded-full animate-spin mx-auto mb-6 animate-pulse"></div>
          </div>
            
            <div className="space-y-3">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                Loading Product
              </h1>
              <div className="flex items-center justify-center space-x-1">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <p className="text-gray-600 text-lg">Fetching medicine details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If no product data available with enhanced design
  if (!currentProduct || currentProduct.name === "Loading Product...") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center bg-white p-12 rounded-2xl shadow-2xl border border-gray-100 max-w-md mx-4">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.467-.881-6.062-2.33.893-.665 1.714-1.373 2.454-2.122L12 6l3.608 4.548c.74.749 1.561 1.457 2.454 2.122A7.962 7.962 0 0112 15z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">No Product Selected</h1>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Please select a medicine from our extensive catalog to view detailed information.
            </p>
            <button 
              onClick={() => navigate('/medical-dashboard')}
              className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Explore Medicines
            </button>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Enhanced Breadcrumb */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-2 text-sm">
                  <button
              onClick={() => navigate('/')}
              className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
            >
              Home
                  </button>
            <span className="text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </span>
              <button 
              onClick={() => navigate('/medical-dashboard')}
              className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
              >
              Medicines
              </button>
            <span className="text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
                </span>
            <span className="text-gray-600 font-medium">Pain Relief</span>
            <span className="text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </span>
            <span className="text-gray-800 font-semibold truncate max-w-xs">{currentProduct.name}</span>
              </div>
                </div>
              </div>

      {/* Main Product Section with Enhanced Design */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Left - Product Images with Glass Effect */}
          <div className="space-y-6">
            <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-6">
              <ProductImageGallery 
                images={currentProduct.images} 
                productName={currentProduct.name} 
              />
              </div>

            {/* Action Buttons - Mobile with Enhanced Design */}
            <div className="lg:hidden bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-6">
              <ActionButtons
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onWishlistToggle={() => setIsWishlisted(!isWishlisted)}
                isWishlisted={isWishlisted}
                isMobile={true}
              />
                </div>
              </div>

          {/* Right - Product Details with Glass Morphism */}
          <div className="space-y-6">
            <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-8">
              <ProductInfo product={currentProduct} />
              </div>

            <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-8">
              <QuantitySelector 
                quantity={quantity} 
                onQuantityChange={handleQuantityChange} 
              />

              <ActionButtons
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onWishlistToggle={() => setIsWishlisted(!isWishlisted)}
                isWishlisted={isWishlisted}
                isMobile={false}
              />

              <DeliveryInfo 
                pincode={pincode}
                onPincodeChange={setPincode}
                onCheckDelivery={() => console.log('Checking delivery for:', pincode)}
              />
          </div>

            <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-8">
              <ProductHighlights highlights={currentProduct.highlights} />
                </div>
                </div>
                </div>

        {/* Enhanced Tabs Section */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-8 mb-12">
          <ProductTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            product={currentProduct}
            frequentlyBought={frequentlyBought}
            reviews={reviews}
            questions={questions}
            onAddReview={(rating, comment) => {
              const review = {
                id: Date.now(),
                userName: "You",
                rating: rating,
                date: "Just now",
                comment: comment,
                likes: 0,
                dislikes: 0,
                verified: true
              };
              setReviews([review, ...reviews]);
            }}
            onReviewAction={handleReviewAction}
            onAddQuestion={(question) => {
              const newQ = {
                id: Date.now(),
                question: question,
                answer: "Thank you for your question! Our medical experts will respond within 24 hours.",
                askedBy: "You",
                answeredBy: "Medical Expert",
                date: "Just now"
              };
              setQuestions([newQ, ...questions]);
            }}
            calculateRatingDistribution={calculateRatingDistribution}
          />
                    </div>

        {/* Enhanced Similar Products Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Similar Products
            </h2>
            <div className="h-1 flex-1 bg-gradient-to-r from-blue-200 to-green-200 rounded-full ml-6"></div>
                      </div>
          <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-8">
            <SimilarProducts 
              similarProducts={similarProducts} 
            />
                  </div>
                </div>

        {/* Enhanced Recently Viewed Section */}
        {recentlyViewed.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Recently Viewed
              </h2>
              <div className="h-1 flex-1 bg-gradient-to-r from-green-200 to-blue-200 rounded-full ml-6"></div>
                      </div>
            <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-8">
              <RecentlyViewed 
                recentlyViewed={recentlyViewed} 
                          />
                        </div>
                      </div>
                            )}
                          </div>

      {/* Enhanced Sticky Bottom Bar - Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-white/20 p-4 shadow-2xl">
        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-4">
          <ActionButtons
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onWishlistToggle={() => setIsWishlisted(!isWishlisted)}
            isWishlisted={isWishlisted}
            isMobile={true}
          />
                  </div>
                </div>

      {/* Floating Elements for Visual Appeal */}
      <div className="fixed top-20 left-4 w-16 h-16 bg-gradient-to-r from-blue-400/20 to-green-400/20 rounded-full blur-xl animate-pulse"></div>
      <div className="fixed bottom-32 right-8 w-20 h-20 bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="fixed top-1/2 right-4 w-12 h-12 bg-gradient-to-r from-blue-300/20 to-green-300/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '2s' }}></div>
    </div>
  );
};

export default AddToCart;