import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, ThumbsUp } from 'lucide-react';

interface Rating {
  id: number;
  userName: string;
  rating: number;
  cleanliness: number;
  comfort: number;
  driverBehavior: number;
  review: string;
  helpful: number;
  createdAt: string;
}

interface RatingsReviewsProps {
  busId: number;
  busName: string;
  averageRating?: number;
  totalReviews?: number;
  onSubmitRating?: (data: any) => void;
}

export const RatingsReviews: React.FC<RatingsReviewsProps> = ({
  busId,
  busName,
  averageRating = 4.3,
  totalReviews = 145,
  onSubmitRating,
}) => {
  const [ratings, setRatings] = useState<Rating[]>([
    {
      id: 1,
      userName: 'Priya Kumar',
      rating: 5,
      cleanliness: 5,
      comfort: 4,
      driverBehavior: 5,
      review: 'Excellent service! Very clean bus and polite staff. Reached on time.',
      helpful: 24,
      createdAt: '2026-03-15',
    },
    {
      id: 2,
      userName: 'Rajesh Singh',
      rating: 4,
      cleanliness: 4,
      comfort: 4,
      driverBehavior: 4,
      review: 'Good experience. AC was good. Driver was careful.',
      helpful: 12,
      createdAt: '2026-03-14',
    },
    {
      id: 3,
      userName: 'Anjali Desai',
      rating: 3,
      cleanliness: 3,
      comfort: 3,
      driverBehavior: 4,
      review: 'Average service. Bus was okay but could be cleaner.',
      helpful: 5,
      createdAt: '2026-03-13',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    cleanliness: 5,
    comfort: 5,
    driverBehavior: 5,
    review: '',
    wouldRecommend: true,
  });

  const handleSubmit = () => {
    if (onSubmitRating) {
      onSubmitRating({
        busId,
        ...formData,
      });
    }
    setShowForm(false);
    setFormData({
      rating: 5,
      cleanliness: 5,
      comfort: 5,
      driverBehavior: 5,
      review: '',
      wouldRecommend: true,
    });
  };

  const ratingDistribution = {
    5: 98,
    4: 32,
    3: 10,
    2: 3,
    1: 2,
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 3.5) return 'text-blue-600';
    if (rating >= 2.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderStars = (rating: number, onChange?: (val: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => onChange?.(star)}
            className={`transition-colors ${
              star <= rating
                ? 'text-yellow-400'
                : 'text-gray-300'
            }`}
          >
            <Star className="w-5 h-5 fill-current" />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Overall Rating Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Ratings & Reviews</span>
            <Badge variant="secondary">{totalReviews} reviews</Badge>
          </CardTitle>
          <CardDescription>What travelers think about {busName}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Rating Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Overall Rating */}
            <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
              <div className={`text-5xl font-bold ${getRatingColor(averageRating)} mb-2`}>
                {averageRating.toFixed(1)}
              </div>
              <div className="flex gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(averageRating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600">Based on {totalReviews} reviews</p>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-2">
                  <span className="text-sm font-medium w-8">{rating}★</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400"
                      style={{
                        width: `${(ratingDistribution[rating as keyof typeof ratingDistribution] / totalReviews) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-8">
                    {ratingDistribution[rating as keyof typeof ratingDistribution]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Cleanliness', value: 4.6 },
              { label: 'Comfort', value: 4.2 },
              { label: 'Driver Behavior', value: 4.5 },
              { label: 'Value for Money', value: 4.1 },
            ].map((category) => (
              <div key={category.label} className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">{category.label}</p>
                <div className="flex justify-center gap-0.5 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${
                        i < Math.round(category.value)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm font-bold">{category.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Write Review Button */}
      {!showForm && (
        <Button onClick={() => setShowForm(true)} className="w-full" size="lg">
          Write a Review
        </Button>
      )}

      {/* Review Form */}
      {showForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle>Share Your Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Overall Rating */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Overall Rating</label>
              {renderStars(formData.rating, (val) =>
                setFormData({ ...formData, rating: val })
              )}
            </div>

            {/* Category Ratings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Cleanliness</label>
                {renderStars(formData.cleanliness, (val) =>
                  setFormData({ ...formData, cleanliness: val })
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Comfort</label>
                {renderStars(formData.comfort, (val) =>
                  setFormData({ ...formData, comfort: val })
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Driver Behavior</label>
                {renderStars(formData.driverBehavior, (val) =>
                  setFormData({ ...formData, driverBehavior: val })
                )}
              </div>
            </div>

            {/* Review Text */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Review (Optional)</label>
              <Textarea
                placeholder="Share your experience with this bus..."
                value={formData.review}
                onChange={(e) => setFormData({ ...formData, review: e.target.value })}
                className="min-h-24"
              />
            </div>

            {/* Would Recommend */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="recommend"
                checked={formData.wouldRecommend}
                onChange={(e) =>
                  setFormData({ ...formData, wouldRecommend: e.target.checked })
                }
              />
              <label htmlFor="recommend" className="text-sm">
                I would recommend this bus to others
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={handleSubmit}
                className="flex-1"
              >
                Submit Review
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Reviews</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ratings.map((review) => (
            <div key={review.id} className="border-b pb-4 last:border-b-0">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold">{review.userName}</p>
                  <p className="text-xs text-gray-500">{review.createdAt}</p>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Category Ratings */}
              <div className="grid grid-cols-3 gap-2 mb-2 text-xs">
                <div>
                  <span className="text-gray-600">Cleanliness: </span>
                  <span className="font-medium">{review.cleanliness}/5</span>
                </div>
                <div>
                  <span className="text-gray-600">Comfort: </span>
                  <span className="font-medium">{review.comfort}/5</span>
                </div>
                <div>
                  <span className="text-gray-600">Driver: </span>
                  <span className="font-medium">{review.driverBehavior}/5</span>
                </div>
              </div>

              <p className="text-sm text-gray-700 mb-3">{review.review}</p>

              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1 text-xs text-gray-600 hover:text-blue-600">
                  <ThumbsUp className="w-4 h-4" />
                  Helpful ({review.helpful})
                </button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
