import { useQuery } from "@tanstack/react-query";
import { Star, Users, CheckCircle, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: { [key: number]: number };
  verifiedPurchases: number;
}

interface ReviewStatsProps {
  productId: string;
  className?: string;
  showDetailed?: boolean;
}

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5", 
    lg: "w-6 h-6"
  };

  return (
    <div className="flex items-center gap-1" data-testid="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            sizeClasses[size],
            star <= Math.round(rating)
              ? "text-yellow-500 fill-yellow-500"
              : "text-gray-300"
          )}
        />
      ))}
    </div>
  );
}

export function ReviewStats({ productId, className, showDetailed = false }: ReviewStatsProps) {
  const { data: stats, isLoading, error } = useQuery<ReviewStats>({
    queryKey: [`/api/products/${productId}/review-stats`],
  });

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)} data-testid="loading-review-stats">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-muted-foreground">Loading ratings...</span>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className={cn("text-sm text-muted-foreground", className)} data-testid="error-review-stats">
        Unable to load ratings
      </div>
    );
  }

  if (stats.totalReviews === 0) {
    return (
      <div className={cn("text-center py-4", className)} data-testid="no-review-stats">
        <Star className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">No reviews yet</p>
        <p className="text-xs text-muted-foreground">Be the first to review this product</p>
      </div>
    );
  }

  const verifiedPercentage = Math.round((stats.verifiedPurchases / stats.totalReviews) * 100);

  if (!showDetailed) {
    // Compact view for product cards/listings
    return (
      <div className={cn("flex items-center gap-2", className)} data-testid="compact-review-stats">
        <StarRating rating={stats.averageRating} />
        <span className="text-sm font-medium" data-testid="text-average-rating">
          {stats.averageRating.toFixed(1)}
        </span>
        <span className="text-sm text-muted-foreground" data-testid="text-review-count">
          ({stats.totalReviews} review{stats.totalReviews !== 1 ? 's' : ''})
        </span>
        {stats.verifiedPurchases > 0 && (
          <Badge variant="secondary" className="text-xs">
            <CheckCircle className="w-3 h-3 mr-1" />
            {verifiedPercentage}% verified
          </Badge>
        )}
      </div>
    );
  }

  // Detailed view for product pages
  return (
    <div className={cn("space-y-6", className)} data-testid="detailed-review-stats">
      {/* Main Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Customer Ratings & Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Average Rating */}
            <div className="text-center">
              <div className="text-4xl font-bold mb-2" data-testid="text-large-average-rating">
                {stats.averageRating.toFixed(1)}
              </div>
              <StarRating rating={stats.averageRating} size="lg" />
              <p className="text-sm text-muted-foreground mt-2">
                Average rating
              </p>
            </div>

            {/* Total Reviews */}
            <div className="text-center">
              <div className="text-4xl font-bold mb-2" data-testid="text-total-reviews">
                {stats.totalReviews}
              </div>
              <div className="flex items-center justify-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Total review{stats.totalReviews !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Verified Purchases */}
            <div className="text-center">
              <div className="text-4xl font-bold mb-2 text-green-600" data-testid="text-verified-purchases">
                {verifiedPercentage}%
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-muted-foreground">
                  Verified purchases
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.verifiedPurchases} of {stats.totalReviews} reviews
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rating Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Rating Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.ratingDistribution[rating] || 0;
              const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
              
              return (
                <div key={rating} className="flex items-center gap-4" data-testid={`rating-breakdown-${rating}`}>
                  <div className="flex items-center gap-2 min-w-[80px]">
                    <span className="text-sm font-medium">{rating}</span>
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  </div>
                  <div className="flex-1">
                    <Progress value={percentage} className="h-2" />
                  </div>
                  <div className="text-sm text-muted-foreground min-w-[60px] text-right">
                    {count} ({Math.round(percentage)}%)
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}