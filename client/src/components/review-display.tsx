import { useQuery } from "@tanstack/react-query";
import { Star, CheckCircle, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  name: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

interface ReviewDisplayProps {
  productId: string;
  className?: string;
}

function StarRating({ rating, className }: { rating: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)} data-testid="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${
            star <= rating
              ? "text-yellow-500 fill-yellow-500"
              : "text-gray-300"
          }`}
        />
      ))}
      <span className="ml-2 text-sm text-muted-foreground">
        {rating} out of 5 stars
      </span>
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <Card className="mb-4" data-testid={`review-${review.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-semibold">
              {review.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold" data-testid="text-reviewer-name">
                  {review.name}
                </h4>
                {review.isVerifiedPurchase && (
                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified Purchase
                  </Badge>
                )}
              </div>
              <StarRating rating={review.rating} />
            </div>
          </div>
          <span className="text-sm text-muted-foreground" data-testid="text-review-date">
            {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {review.title && (
          <h5 className="font-medium mb-2" data-testid="text-review-title">
            {review.title}
          </h5>
        )}
        <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-review-comment">
          {review.comment}
        </p>
      </CardContent>
    </Card>
  );
}

export function ReviewDisplay({ productId, className }: ReviewDisplayProps) {
  const { data: reviews = [], isLoading, error } = useQuery<Review[]>({
    queryKey: ["/api/products", productId, "reviews"],
    queryFn: async () => {
      const response = await fetch(`/api/products/${productId}/reviews`);
      if (!response.ok) {
        throw new Error('Failed to fetch reviews');
      }
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)} data-testid="loading-reviews">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span>Loading reviews...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("text-center py-8", className)} data-testid="error-reviews">
        <p className="text-muted-foreground">Failed to load reviews. Please try again later.</p>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className={cn("text-center py-8", className)} data-testid="no-reviews">
        <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No reviews yet</h3>
        <p className="text-muted-foreground">
          Be the first to share your experience with this product
        </p>
      </div>
    );
  }

  // Calculate average rating
  const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const verifiedPurchases = reviews.filter(review => review.isVerifiedPurchase).length;

  return (
    <div className={cn("space-y-6", className)} data-testid="reviews-display">
      {/* Summary Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Customer Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold" data-testid="text-average-rating">
                {averageRating.toFixed(1)}
              </div>
              <StarRating rating={Math.round(averageRating)} />
              <p className="text-sm text-muted-foreground mt-1">
                Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}
              </p>
            </div>
            <Separator orientation="vertical" className="h-16" />
            <div className="text-center">
              <div className="text-2xl font-semibold text-green-600" data-testid="text-verified-count">
                {verifiedPurchases}
              </div>
              <p className="text-sm text-muted-foreground">
                Verified Purchase{verifiedPurchases !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Individual Reviews */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">All Reviews</h3>
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </div>
  );
}