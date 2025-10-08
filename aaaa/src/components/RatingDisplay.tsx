import React, { useState, useEffect } from 'react';

interface RatingDisplayProps {
  doctorId: string;
  showReviews?: boolean;
  maxReviews?: number;
}

interface Rating {
  _id: string;
  rating: number;
  review: string;
  patientName: string;
  appointmentId: string;
  createdAt: string;
}

interface RatingStats {
  ratings: Rating[];
  totalRatings: number;
  currentPage: number;
  totalPages: number;
}

const RatingDisplay: React.FC<RatingDisplayProps> = ({
  doctorId,
  showReviews = true,
  maxReviews = 5
}) => {
  const [ratingStats, setRatingStats] = useState<RatingStats | null>(null);
  const [doctorInfo, setDoctorInfo] = useState<{averageRating: number, totalRatings: number} | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRatings();
    fetchDoctorInfo();
  }, [doctorId]);

  const fetchRatings = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/ratings/doctor/${doctorId}?limit=${maxReviews}`);
      const data = await response.json();

      if (response.ok) {
        setRatingStats(data);
      } else {
        setError(data.error || 'Failed to fetch ratings');
      }
    } catch (err) {
      setError('Network error while fetching ratings');
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctorInfo = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/doctors/public/${doctorId}`);
      const data = await response.json();

      if (response.ok) {
        setDoctorInfo({
          averageRating: data.averageRating || 0,
          totalRatings: data.totalRatings || 0
        });
      } else {
        console.error('Error fetching doctor info:', data.error);
        // Set default values if doctor info fetch fails
        setDoctorInfo({
          averageRating: 0,
          totalRatings: 0
        });
      }
    } catch (err) {
      console.error('Error fetching doctor info:', err);
      // Set default values if doctor info fetch fails
      setDoctorInfo({
        averageRating: 0,
        totalRatings: 0
      });
    }
  };

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'text-sm',
      md: 'text-lg',
      lg: 'text-2xl'
    };

    return (
      <div className={`flex ${sizeClasses[size]}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`${
              star <= rating ? 'text-yellow-400' : 'text-gray-300'
            }`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        {error}
      </div>
    );
  }

  if (!ratingStats || ratingStats.ratings.length === 0) {
    return (
      <div className="text-gray-500 text-center p-4">
        No ratings yet
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Rating Summary */}
      <div className="flex items-center space-x-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600">
            {doctorInfo ? doctorInfo.averageRating.toFixed(1) : 
             (ratingStats.ratings.reduce((sum, r) => sum + r.rating, 0) / ratingStats.ratings.length).toFixed(1)}
          </div>
          <div className="text-sm text-gray-600">
            {doctorInfo ? doctorInfo.totalRatings : ratingStats.totalRatings} rating{(doctorInfo ? doctorInfo.totalRatings : ratingStats.totalRatings) !== 1 ? 's' : ''}
          </div>
        </div>
        <div>
          {renderStars(Math.round(doctorInfo ? doctorInfo.averageRating : 
           ratingStats.ratings.reduce((sum, r) => sum + r.rating, 0) / ratingStats.ratings.length), 'lg')}
          <div className="text-sm text-gray-600 mt-1">
            Average rating
          </div>
        </div>
      </div>

      {/* Individual Reviews */}
      {showReviews && ratingStats && ratingStats.ratings.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-800">Recent Reviews</h4>
          {ratingStats.ratings.map((rating) => (
            <div key={rating._id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">
                      {rating.patientName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">
                      {rating.patientName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(rating.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                {renderStars(rating.rating, 'sm')}
              </div>
              {rating.review && (
                <p className="text-gray-700 text-sm mt-2">
                  {rating.review}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RatingDisplay;
