import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Plus, 
  Package, 
  Users, 
  DollarSign, 
  ShoppingBag,
  TrendingUp,
  TrendingDown,
  Settings,
  BarChart3
} from "lucide-react";

interface AdminStats {
  revenue: string;
  orders: number;
  products: number;
  customers: number;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const { user, isLoading } = useAuth();

  // Redirect to home if not authorized admin
  useEffect(() => {
    if (!isLoading && user?.email !== 'delloreofficial@gmail.com') {
      toast({
        title: "Access Denied",
        description: "Admin access required",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: user?.email === 'delloreofficial@gmail.com',
  });

  if (isLoading || user?.email !== 'delloreofficial@gmail.com') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-light" data-testid="text-dashboard-title">Dashboard Overview</h1>
              <p className="text-muted-foreground" data-testid="text-dashboard-welcome">Welcome back, Admin. Here's what's happening today.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild data-testid="button-add-product">
                <Link href="/admin/add-product">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Link>
              </Button>
              <Button variant="outline" data-testid="button-view-orders">
                View Orders
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" data-testid="text-revenue-label">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success" data-testid="text-revenue-amount">
                {statsLoading ? "..." : `GHS ${stats?.revenue || "0"}`}
              </div>
              <p className="text-xs text-success mt-1" data-testid="text-revenue-growth">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                +12.5% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" data-testid="text-orders-label">Orders</CardTitle>
              <ShoppingBag className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-orders-count">
                {statsLoading ? "..." : stats?.orders || 0}
              </div>
              <p className="text-xs text-success mt-1" data-testid="text-orders-growth">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                +8.2% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" data-testid="text-products-label">Products</CardTitle>
              <Package className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-products-count">
                {statsLoading ? "..." : stats?.products || 0}
              </div>
              <p className="text-xs text-warning mt-1" data-testid="text-products-growth">
                → +3 new this week
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" data-testid="text-customers-label">Customers</CardTitle>
              <Users className="h-4 w-4 text-secondary-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-customers-count">
                {statsLoading ? "..." : stats?.customers || 0}
              </div>
              <p className="text-xs text-success mt-1" data-testid="text-customers-growth">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                +15.3% from last month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover-lift cursor-pointer">
            <CardContent className="flex flex-col items-center p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
                <Plus className="w-6 h-6 text-primary" />
              </div>
              <span className="text-sm font-medium" data-testid="text-add-product">Add Product</span>
            </CardContent>
          </Card>

          <Link href="/admin/featured-products">
            <Card className="hover-lift cursor-pointer">
              <CardContent className="flex flex-col items-center p-6">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-3">
                  <Settings className="w-6 h-6 text-accent" />
                </div>
                <span className="text-sm font-medium" data-testid="link-featured-products">Manage Featured</span>
              </CardContent>
            </Card>
          </Link>

          <Card className="hover-lift cursor-pointer">
            <CardContent className="flex flex-col items-center p-6">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-3">
                <Users className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-sm font-medium" data-testid="text-customer-management">Customer Management</span>
            </CardContent>
          </Card>

          <Card className="hover-lift cursor-pointer">
            <CardContent className="flex flex-col items-center p-6">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mb-3">
                <BarChart3 className="w-6 h-6 text-success" />
              </div>
              <span className="text-sm font-medium" data-testid="text-analytics">Analytics</span>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="text-recent-orders">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Placeholder orders */}
              <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0" data-testid="row-order-1">
                <div>
                  <p className="font-medium" data-testid="text-order-number-1">DLR-20241220-0001</p>
                  <p className="text-sm text-muted-foreground" data-testid="text-customer-name-1">Sarah Johnson</p>
                </div>
                <div className="text-right">
                  <p className="font-medium" data-testid="text-order-total-1">GHS 2,850</p>
                  <span className="inline-block px-2 py-1 text-xs bg-warning/10 text-warning rounded-full" data-testid="status-order-1">Processing</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0" data-testid="row-order-2">
                <div>
                  <p className="font-medium" data-testid="text-order-number-2">DLR-20241220-0002</p>
                  <p className="text-sm text-muted-foreground" data-testid="text-customer-name-2">Emily Chen</p>
                </div>
                <div className="text-right">
                  <p className="font-medium" data-testid="text-order-total-2">GHS 1,650</p>
                  <span className="inline-block px-2 py-1 text-xs bg-success/10 text-success rounded-full" data-testid="status-order-2">Shipped</span>
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-border last:border-b-0" data-testid="row-order-3">
                <div>
                  <p className="font-medium" data-testid="text-order-number-3">DLR-20241219-0045</p>
                  <p className="text-sm text-muted-foreground" data-testid="text-customer-name-3">Ama Osei</p>
                </div>
                <div className="text-right">
                  <p className="font-medium" data-testid="text-order-total-3">GHS 4,200</p>
                  <span className="inline-block px-2 py-1 text-xs bg-success/10 text-success rounded-full" data-testid="status-order-3">Delivered</span>
                </div>
              </div>
            </div>
            
            <Button variant="ghost" className="w-full mt-4" data-testid="button-view-all-orders">
              View All Orders
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
