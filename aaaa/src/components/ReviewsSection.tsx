import React, { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown } from 'lucide-react';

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

interface ProductRating {
  rating: number;
  totalReviews: number;
}

interface ReviewsSectionProps {
  product: ProductRating;
  reviews: Review[];
  onAddReview: (rating: number, comment: string) => void;
  onReviewAction: (reviewId: number, action: 'like' | 'dislike') => void;
  calculateRatingDistribution: (rating: number, totalReviews: number) => Array<{
    stars: number;
    count: number;
    percentage: number;
  }>;
}

const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  product,
  reviews,
  onAddReview,
  onReviewAction,
  calculateRatingDistribution
}) => {
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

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

  const handleAddReview = () => {
    if (newReview.comment.trim()) {
      onAddReview(newReview.rating, newReview.comment);
      setNewReview({ rating: 5, comment: '' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Add New Review Form */}
      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
        <h3 className="font-semibold text-green-900 mb-3">Write a Review</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-green-800 mb-2">Rating</label>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setNewReview({...newReview, rating: star})}
                  className={`w-6 h-6 ${
                    star <= newReview.rating 
                      ? 'text-yellow-400 fill-current' 
                      : 'text-gray-300'
                  } hover:text-yellow-400`}
                >
                  <Star className="w-full h-full" />
                </button>
              ))}
              <span className="ml-2 text-sm text-green-700">
                {newReview.rating} star{newReview.rating !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          <textarea
            value={newReview.comment}
            onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
            placeholder="Share your experience with this medicine..."
            className="w-full p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            rows={3}
          />
          <button
            onClick={handleAddReview}
            disabled={!newReview.comment.trim()}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            Submit Review
          </button>
        </div>
      </div>

      {/* Rating Summary */}
      {product.totalReviews > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center space-x-4 mb-4">
              <span className="text-4xl font-bold">{product.rating}</span>
              <div>
                {renderStars(product.rating, 'w-6 h-6')}
                <p className="text-gray-600">{product.totalReviews.toLocaleString()} ratings</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {calculateRatingDistribution(product.rating, product.totalReviews).map((rating) => (
              <div key={rating.stars} className="flex items-center space-x-3">
                <span className="text-sm w-2">{rating.stars}</span>
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-yellow-400 h-2 rounded-full" 
                    style={{ width: `${rating.percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12">{rating.count}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <div className="text-gray-400 mb-4">
            <Star className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
          <p className="text-gray-600">Be the first to review this medicine and help others make informed decisions.</p>
        </div>
      )}

      {/* Individual Reviews */}
      <div className="space-y-6">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="border-b border-gray-200 pb-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">{review.userName.charAt(0)}</span>
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">{review.userName}</span>
                    {review.verified && (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {renderStars(review.rating, 'w-4 h-4')}
                    <span className="text-sm text-gray-600">{review.date}</span>
                  </div>
                </div>
              </div>
              <p className="text-gray-700 mb-3">{review.comment}</p>
              {review.images && (
                <div className="flex space-x-2 mb-3">
                  {review.images.map((image: string, index: number) => (
                    <img key={index} src={image} alt="" className="w-16 h-16 rounded object-cover" />
                  ))}
                </div>
              )}
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => onReviewAction(review.id, 'like')}
                  className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors"
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span className="text-sm">{review.likes}</span>
                </button>
                <button 
                  onClick={() => onReviewAction(review.id, 'dislike')}
                  className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors"
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span className="text-sm">{review.dislikes}</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl">📝</span>
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Customer Reviews</h3>
            <p className="text-gray-600 mb-4">Share your experience to help other customers</p>
            <p className="text-sm text-gray-500">Your review will be displayed here once submitted and approved</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewsSection;
