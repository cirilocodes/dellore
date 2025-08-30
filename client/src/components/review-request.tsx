import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star, Package, Calendar, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ReviewForm } from "./review-form";
import { cn } from "@/lib/utils";
import { formatPrice } from "@shared/pricing";

interface OrderItem {
  id: string;
  name: string;
  size?: string;
  color?: string;
  price: string;
  quantity: number;
  productId: string;
}

interface ReviewRequest {
  id: string;
  orderId: string;
  status: string;
  createdAt: string;
  expiresAt: string;
}

interface DeliveredOrder {
  id: string;
  orderNumber: string;
  total: string;
  deliveredAt: string;
  items: OrderItem[];
}

interface ReviewRequestProps {
  userId?: string;
  className?: string;
}

function OrderReviewCard({ order }: { order: DeliveredOrder }) {
  const [selectedProduct, setSelectedProduct] = useState<OrderItem | null>(null);

  const { data: reviewRequest } = useQuery<ReviewRequest>({
    queryKey: ["/api/orders", order.id, "review-request"],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${order.id}/review-request`);
      if (!response.ok) {
        if (response.status === 404) {
          return null; // No review request found
        }
        throw new Error('Failed to fetch review request');
      }
      return response.json();
    },
  });

  const { data: existingReviews = [] } = useQuery({
    queryKey: ["/api/orders", order.id, "reviews"],
    queryFn: async () => {
      const response = await fetch(`/api/orders/${order.id}/reviews`);
      if (!response.ok) {
        return [];
      }
      return response.json();
    },
  });

  const isExpired = reviewRequest && new Date(reviewRequest.expiresAt) < new Date();
  const hasReviews = existingReviews.length > 0;
  const itemsWithoutReviews = order.items.filter(item => 
    !existingReviews.find((review: any) => review.productId === item.productId)
  );

  if (hasReviews && itemsWithoutReviews.length === 0) {
    return null; // All items have been reviewed
  }

  return (
    <Card className="mb-4" data-testid={`order-review-card-${order.orderNumber}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Order #{order.orderNumber}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Calendar className="w-4 h-4" />
              Delivered {formatDistanceToNow(new Date(order.deliveredAt), { addSuffix: true })}
            </CardDescription>
          </div>
          <div className="text-right">
            <p className="font-semibold">{formatPrice(parseFloat(order.total))}</p>
            {isExpired && (
              <p className="text-sm text-red-500">Review period expired</p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid gap-3">
            {itemsWithoutReviews.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 border rounded-lg"
                data-testid={`order-item-${item.id}`}
              >
                <div className="flex items-center gap-3">
                  <Package className="w-8 h-8 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">{item.name}</h4>
                    {(item.size || item.color) && (
                      <p className="text-sm text-muted-foreground">
                        {[item.size, item.color].filter(Boolean).join(" • ")}
                      </p>
                    )}
                    <p className="text-sm">
                      Qty: {item.quantity} • {formatPrice(parseFloat(item.price))} each
                    </p>
                  </div>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isExpired}
                      onClick={() => setSelectedProduct(item)}
                      data-testid={`button-review-${item.id}`}
                    >
                      <Star className="w-4 h-4 mr-2" />
                      Write Review
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Review: {item.name}</DialogTitle>
                      <DialogDescription>
                        Share your experience with this product to help other customers
                      </DialogDescription>
                    </DialogHeader>
                    {selectedProduct && (
                      <ReviewForm
                        productId={selectedProduct.productId}
                        orderId={order.id}
                        onSuccess={() => {
                          setSelectedProduct(null);
                          // Close dialog by triggering a click on the close button
                          const closeButton = document.querySelector('[data-radix-collection-item]') as HTMLElement;
                          closeButton?.click();
                        }}
                      />
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            ))}
          </div>
          
          {!isExpired && itemsWithoutReviews.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100">
                    We'd love your feedback!
                  </p>
                  <p className="text-blue-700 dark:text-blue-200 mt-1">
                    Help other customers by sharing your experience with these products. 
                    Your review request expires {formatDistanceToNow(new Date(reviewRequest?.expiresAt || ''), { addSuffix: true })}.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewRequest({ userId, className }: ReviewRequestProps) {
  const { data: orders = [], isLoading, error } = useQuery<DeliveredOrder[]>({
    queryKey: ["/api/orders", { status: "delivered", userId }],
    queryFn: async () => {
      const response = await fetch("/api/orders");
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      const allOrders = await response.json();
      // Filter for delivered orders from the last 60 days
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
      
      return allOrders.filter((order: any) => 
        order.status === 'delivered' && 
        new Date(order.deliveredAt) > sixtyDaysAgo
      );
    },
    enabled: !!userId,
  });

  if (!userId) {
    return null;
  }

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)} data-testid="loading-review-requests">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span>Loading your orders...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("text-center py-8", className)} data-testid="error-review-requests">
        <p className="text-muted-foreground">Failed to load orders. Please try again later.</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className={cn("text-center py-8", className)} data-testid="no-delivered-orders">
        <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No recent deliveries</h3>
        <p className="text-muted-foreground">
          Orders delivered in the last 60 days will appear here for you to review
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)} data-testid="review-requests">
      <div>
        <h2 className="text-2xl font-bold mb-2">Review Your Recent Purchases</h2>
        <p className="text-muted-foreground">
          Share your experience to help other customers make informed decisions
        </p>
      </div>
      
      <div className="space-y-4">
        {orders.map((order) => (
          <OrderReviewCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}