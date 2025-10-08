import React from 'react';
import { ShoppingCart } from 'lucide-react';
import ReviewsSection from './ReviewsSection';
import QuestionsSection from './QuestionsSection';
import ProductCard from './ProductCard';

interface Product {
  id: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  rating: number;
  brand: string;
  category?: string;
}

interface Review {
  id: number;
  userName: string;
  rating: number;
  date: string;
  comment: string;
  likes: number;
  dislikes: number;
  verified: boolean;
  images?: string[];
}

interface Question {
  id: number;
  question: string;
  answer: string;
  askedBy: string;
  answeredBy: string;
  date: string;
}

interface ProductTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  product: {
    description: {
      benefits: string;
      dosage: string;
      ingredients: string;
    };
    specifications: Record<string, string>;
  };
  frequentlyBought: Product[];
  reviews: Review[];
  questions: Question[];
  onAddReview: (rating: number, comment: string) => void;
  onReviewAction: (reviewId: number, action: 'like' | 'dislike') => void;
  onAddQuestion: (question: string) => void;
  calculateRatingDistribution: (rating: number, totalReviews: number) => Array<{
    stars: number;
    count: number;
    percentage: number;
  }>;
}

const ProductTabs: React.FC<ProductTabsProps> = ({
  activeTab,
  onTabChange,
  product,
  frequentlyBought,
  reviews,
  questions,
  onAddReview,
  onReviewAction,
  onAddQuestion,
  calculateRatingDistribution,
}) => {
  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'specifications', label: 'Specifications' },
    { id: 'bought-together', label: 'Frequently Bought Together' },
    { id: 'reviews', label: 'Ratings & Reviews' },
    { id: 'questions', label: 'Questions & Answers' }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 mb-8">
      {/* Tab Headers */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {/* Description Tab */}
        {activeTab === 'description' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-3">Benefits</h3>
              <p className="text-gray-700 leading-relaxed">{product.description.benefits}</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-3">Dosage</h3>
              <p className="text-gray-700 leading-relaxed">{product.description.dosage}</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-3">Ingredients</h3>
              <p className="text-gray-700 leading-relaxed">{product.description.ingredients}</p>
            </div>
          </div>
        )}

        {/* Specifications Tab */}
        {activeTab === 'specifications' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(product.specifications).map(([key, value]) => (
              <div key={key} className="flex justify-between py-3 border-b border-gray-100">
                <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <span className="font-medium text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Frequently Bought Together Tab */}
        {activeTab === 'bought-together' && (
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-6">Customers who bought this item also bought</h3>
            {frequentlyBought.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {frequentlyBought.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-4">
                  <ShoppingCart className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Loading recommendations...</h3>
                <p className="text-gray-600">We're finding products that go well with your selection.</p>
              </div>
            )}
            {frequentlyBought.length > 0 && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-lg font-semibold">Bundle Total: ₹{
                      frequentlyBought.reduce((sum, item) => sum + item.price, 0)
                    }</span>
                    <span className="text-gray-500 ml-2">(Save ₹{
                      frequentlyBought.reduce((sum, item) => sum + item.mrp, 0) -
                      frequentlyBought.reduce((sum, item) => sum + item.price, 0)
                    })</span>
                  </div>
                  <button 
                    onClick={() => {
                      // Add all recommended products to cart
                      const totalPrice = frequentlyBought.reduce((sum, item) => sum + item.price, 0);
                      console.log('Added all recommended to cart:', frequentlyBought);
                      alert(`✅ All recommended items added to cart!\nTotal items: ${frequentlyBought.length}\nTotal price: ₹${totalPrice}`);
                      // You can add logic to update cart count here
                    }}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium"
                  >
                    Add All to Cart
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <ReviewsSection
            product={{ rating: 4.5, totalReviews: reviews.length }}
            reviews={reviews}
            onAddReview={onAddReview}
            onReviewAction={onReviewAction}
            calculateRatingDistribution={calculateRatingDistribution}
          />
        )}

        {/* Questions Tab */}
        {activeTab === 'questions' && (
          <QuestionsSection
            questions={questions}
            onAddQuestion={onAddQuestion}
          />
        )}
      </div>
    </div>
  );
};

export default ProductTabs;
