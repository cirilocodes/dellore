import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users, 
  TrendingUp, 
  TrendingDown,
  Clock,
  CheckCircle,
  AlertCircle,
  Truck,
  Eye,
  Download
} from "lucide-react";
import { formatPrice, formatPercentage } from "@shared/pricing";
import { OrderManagement } from "./order-management";
import { ProcurementManagement } from "./procurement-management";

interface AdminStats {
  revenue: string;
  orders: number;
  products: number;
  customers: number;
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  total: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface PaymentTransaction {
  reference: string;
  amount: number;
  currency: string;
  status: string;
  channel: string;
  customer: {
    email: string;
    first_name: string;
    last_name: string;
  };
  paid_at: string;
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
  });

  // Fetch recent orders
  const { data: recentOrders = [], isLoading: ordersLoading } = useQuery<RecentOrder[]>({
    queryKey: ["/api/orders"],
  });

  // Fetch all products for status counts
  const { data: allProducts = [], isLoading: productsLoading } = useQuery({
    queryKey: ["/api/products"],
    enabled: activeTab === "products",
  });

  // Fetch payment transactions
  const { data: transactionsResponse, isLoading: transactionsLoading } = useQuery({
    queryKey: ["/api/payments/transactions"],
    enabled: activeTab === "payments",
  });
  
  const transactions = Array.isArray(transactionsResponse) ? transactionsResponse : [];

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "paid": return "bg-blue-100 text-blue-800";
      case "procured": return "bg-indigo-100 text-indigo-800";
      case "shipped": return "bg-purple-100 text-purple-800";
      case "ready_for_delivery": return "bg-orange-100 text-orange-800";
      case "delivered": return "bg-emerald-100 text-emerald-800";
      case "completed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
      case "delivered":
      case "paid":
        return <CheckCircle className="w-3 h-3" />;
      case "pending":
      case "procured":
        return <Clock className="w-3 h-3" />;
      case "shipped":
      case "ready_for_delivery":
        return <Truck className="w-3 h-3" />;
      case "failed":
      case "cancelled":
        return <AlertCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Comprehensive overview of your luxury e-commerce platform</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="procurement">Procurement</TabsTrigger>
          <TabsTrigger value="finance">Finance</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-revenue">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-revenue">
                  {statsLoading ? "..." : formatPrice(parseFloat(stats?.revenue || "0"))}
                </div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +12% from last month
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-orders">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-orders">
                  {statsLoading ? "..." : stats?.orders || 0}
                </div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +8% from last month
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-products">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-products">
                  {statsLoading ? "..." : stats?.products || 0}
                </div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +5 new this week
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-customers">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Customers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-customers">
                  {statsLoading ? "..." : stats?.customers || 0}
                </div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +15 new this month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest orders from your customers</CardDescription>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <div className="text-center py-8">Loading orders...</div>
              ) : recentOrders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No orders yet</div>
              ) : (
                <div className="space-y-4">
                  {recentOrders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium">{order.orderNumber}</p>
                          <p className="text-sm text-muted-foreground">{order.customerName}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{formatPrice(parseFloat(order.total))}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex flex-col space-y-1">
                          <Badge className={`text-xs ${getOrderStatusColor(order.status)}`}>
                            <span className="flex items-center space-x-1">
                              {getStatusIcon(order.status)}
                              <span>{order.status}</span>
                            </span>
                          </Badge>
                          <Badge className={`text-xs ${getPaymentStatusColor(order.paymentStatus)}`}>
                            <span className="flex items-center space-x-1">
                              {getStatusIcon(order.paymentStatus)}
                              <span>{order.paymentStatus}</span>
                            </span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <OrderManagement />
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Payment Transactions</CardTitle>
                <CardDescription>All Paystack payment transactions</CardDescription>
              </div>
              <Button size="sm" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <div className="text-center py-8">Loading transactions...</div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No transactions found</div>
              ) : (
                <div className="space-y-4">
                  {transactions.slice(0, 10).map((transaction: PaymentTransaction) => (
                    <div key={transaction.reference} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium">{transaction.reference}</p>
                          <p className="text-sm text-muted-foreground">
                            {transaction.customer.first_name} {transaction.customer.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground">{transaction.customer.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">
                            {transaction.currency} {(transaction.amount / 100).toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground capitalize">{transaction.channel}</p>
                        </div>
                        <Badge className={`text-xs ${getPaymentStatusColor(transaction.status)}`}>
                          <span className="flex items-center space-x-1">
                            {getStatusIcon(transaction.status)}
                            <span>{transaction.status}</span>
                          </span>
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Analytics</CardTitle>
                <CardDescription>Monthly revenue trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  Revenue chart coming soon
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Popular Products</CardTitle>
                <CardDescription>Best selling items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  Product analytics coming soon
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="inventory" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Management</CardTitle>
              <CardDescription>Excel-like grid for managing supplier products, pricing, and stock levels</CardDescription>
            </CardHeader>
          </Card>
          <div className="text-center py-16 text-muted-foreground">
            <div className="space-y-4">
              <Package className="w-16 h-16 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-medium">Inventory Management</h3>
                <p className="text-sm">Excel-like inventory grid with supplier products, cost calculations, and pricing management</p>
              </div>
              <Button asChild>
                <a href="/admin/inventory">Open Inventory Grid</a>
              </Button>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="products" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Validation & Publishing</CardTitle>
                <CardDescription>Validate product information and manage publishing workflow</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Draft Products</span>
                    <Badge variant="secondary">
                      {productsLoading ? "..." : allProducts.filter((p: any) => p.status === "draft").length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Ready for Publishing</span>
                    <Badge className="bg-blue-100 text-blue-800">
                      {productsLoading ? "..." : allProducts.filter((p: any) => p.status === "ready").length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Published Products</span>
                    <Badge className="bg-green-100 text-green-800">
                      {productsLoading ? "..." : allProducts.filter((p: any) => p.status === "published").length}
                    </Badge>
                  </div>
                  <Button className="w-full" asChild>
                    <a href="/admin/products/validation">Manage Products</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Variant Builder</CardTitle>
                <CardDescription>Create products with multiple variants (sizes, colors, etc.)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="w-6 h-6 bg-red-500 rounded-full mx-auto"></div>
                      <div className="w-6 h-6 bg-blue-500 rounded-full mx-auto"></div>
                      <div className="w-6 h-6 bg-green-500 rounded-full mx-auto"></div>
                    </div>
                    <p className="text-sm text-muted-foreground">Create products with color, size, and material variants</p>
                  </div>
                  <Button className="w-full" asChild>
                    <a href="/admin/products/variants">Build Variants</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="finance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Finance Dashboard</CardTitle>
              <CardDescription>Comprehensive financial reporting with KPIs, margins, and export functionality</CardDescription>
            </CardHeader>
          </Card>
          <div className="text-center py-16 text-muted-foreground">
            <div className="space-y-4">
              <DollarSign className="w-16 h-16 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-medium">Financial Reporting</h3>
                <p className="text-sm">GMV tracking, margin analysis, fee breakdown, and procurement spending</p>
              </div>
              <Button asChild>
                <a href="/admin/finance">View Finance Dashboard</a>
              </Button>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="products" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full" data-testid="button-add-product">
                  <a href="/admin/select-from-inventory">Add from Inventory</a>
                </Button>
                <Button variant="outline" asChild className="w-full" data-testid="button-manage-drafts">
                  <a href="/admin/products?status=draft">Manage Draft Products</a>
                </Button>
                <Button variant="outline" asChild className="w-full" data-testid="button-published-products">
                  <a href="/admin/products?status=published">Published Products</a>
                </Button>
              </CardContent>
            </Card>

            {/* Product Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Product Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Products</span>
                    <span className="font-medium">{allProducts.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Published</span>
                    <span className="font-medium text-green-600">
                      {allProducts.filter((p: any) => p.status === 'published').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Drafts</span>
                    <span className="font-medium text-yellow-600">
                      {allProducts.filter((p: any) => p.status === 'draft').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Low Stock</span>
                    <span className="font-medium text-red-600">
                      {allProducts.filter((p: any) => p.stockQuantity < 5).length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Products */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {allProducts.slice(0, 3).map((product: any) => (
                    <div key={product.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.status === 'published' ? 'Published' : 'Draft'}
                        </p>
                      </div>
                    </div>
                  ))}
                  {allProducts.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No products yet. Create your first product!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="procurement" className="space-y-6">
          <ProcurementManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}