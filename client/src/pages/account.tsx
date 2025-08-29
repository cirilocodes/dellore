import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, Heart, User, Settings } from "lucide-react";

interface Order {
  id: string;
  orderNumber: string;
  total: string;
  status: string;
  createdAt: string;
}

interface WishlistItem {
  id: string;
  product: {
    id: string;
    name: string;
    basePrice: string;
    imageUrls: string[] | null;
  };
}

export default function Account() {
  const { toast } = useToast();
  const { user, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to view your account",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  const { data: orders, isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    enabled: !!user,
  });

  const { data: wishlist, isLoading: wishlistLoading } = useQuery<WishlistItem[]>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const formatPrice = (price: string) => {
    return `GHS ${parseFloat(price).toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      pending: "secondary",
      processing: "default",
      shipped: "secondary",
      delivered: "default",
      cancelled: "destructive"
    };
    return statusColors[status as keyof typeof statusColors] || "secondary";
  };

  const getImageUrl = (imageUrls: string[] | null) => {
    if (imageUrls && imageUrls.length > 0) {
      return imageUrls[0];
    }
    return "https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200";
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Account Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-display font-light mb-2" data-testid="text-account-title">
            My Account
          </h1>
          <p className="text-muted-foreground" data-testid="text-account-welcome">
            Welcome back, {user.firstName || user.email?.split('@')[0] || 'Customer'}
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3" data-testid="account-info">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">Account Info</span>
                  </div>
                  <div className="flex items-center space-x-3" data-testid="orders-nav">
                    <Package className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">My Orders</span>
                  </div>
                  <div className="flex items-center space-x-3" data-testid="wishlist-nav">
                    <Heart className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">Wishlist</span>
                  </div>
                  <div className="flex items-center space-x-3" data-testid="settings-nav">
                    <Settings className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">Settings</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Account Information */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-account-info-title">Account Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="mt-1" data-testid="text-user-email">{user.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Name</label>
                    <p className="mt-1" data-testid="text-user-name">
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}` 
                        : user.firstName || user.email?.split('@')[0] || 'Not provided'}
                    </p>
                  </div>
                </div>
                <Button className="mt-6" data-testid="button-edit-profile">
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-orders-title">Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse flex justify-between items-center py-4 border-b">
                        <div className="space-y-2">
                          <div className="h-4 bg-muted rounded w-32"></div>
                          <div className="h-3 bg-muted rounded w-24"></div>
                        </div>
                        <div className="h-6 bg-muted rounded w-16"></div>
                      </div>
                    ))}
                  </div>
                ) : orders && orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex justify-between items-center py-4 border-b border-border last:border-b-0" data-testid={`order-${order.id}`}>
                        <div>
                          <p className="font-medium" data-testid={`text-order-number-${order.id}`}>
                            {order.orderNumber}
                          </p>
                          <p className="text-sm text-muted-foreground" data-testid={`text-order-date-${order.id}`}>
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium" data-testid={`text-order-total-${order.id}`}>
                            {formatPrice(order.total)}
                          </p>
                          <Badge variant={getStatusBadge(order.status) as any} data-testid={`badge-order-status-${order.id}`}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    {orders.length > 5 && (
                      <Button variant="ghost" className="w-full mt-4" data-testid="button-view-all-orders">
                        View All Orders
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground" data-testid="text-no-orders">
                      You haven't placed any orders yet.
                    </p>
                    <Button className="mt-4" data-testid="button-start-shopping">
                      Start Shopping
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Wishlist */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-wishlist-title">My Wishlist</CardTitle>
              </CardHeader>
              <CardContent>
                {wishlistLoading ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="bg-muted rounded h-32 mb-2"></div>
                        <div className="h-4 bg-muted rounded mb-1"></div>
                        <div className="h-3 bg-muted rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                ) : wishlist && wishlist.length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlist.map((item) => (
                      <div key={item.id} className="group" data-testid={`wishlist-item-${item.product.id}`}>
                        <div className="relative mb-3">
                          <img 
                            src={getImageUrl(item.product.imageUrls)} 
                            alt={item.product.name}
                            className="w-full h-48 object-cover rounded-lg"
                            data-testid={`image-wishlist-${item.product.id}`}
                          />
                          <Button
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            data-testid={`button-remove-wishlist-${item.product.id}`}
                          >
                            Remove
                          </Button>
                        </div>
                        <h4 className="font-medium mb-1" data-testid={`text-wishlist-name-${item.product.id}`}>
                          {item.product.name}
                        </h4>
                        <p className="text-muted-foreground" data-testid={`text-wishlist-price-${item.product.id}`}>
                          {formatPrice(item.product.basePrice)}
                        </p>
                        <Button className="w-full mt-2" size="sm" data-testid={`button-add-cart-wishlist-${item.product.id}`}>
                          Add to Cart
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground" data-testid="text-no-wishlist">
                      Your wishlist is empty.
                    </p>
                    <Button className="mt-4" data-testid="button-browse-products">
                      Browse Products
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
