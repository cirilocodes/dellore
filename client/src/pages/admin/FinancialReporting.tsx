import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  Target,
  Calendar,
  Download,
  Filter,
  BarChart3,
  PieChart,
  LineChart,
  Activity,
  CreditCard,
  Wallet,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  RefreshCw
} from "lucide-react";

interface FinancialStats {
  totalRevenue: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  totalOrders: number;
  monthlyOrders: number;
  ordersGrowth: number;
  averageOrderValue: number;
  aovGrowth: number;
  totalCustomers: number;
  monthlyCustomers: number;
  customerGrowth: number;
  netProfit: number;
  profitMargin: number;
  totalExpenses: number;
  refundRate: number;
}

interface SalesData {
  date: string;
  revenue: number;
  orders: number;
  customers: number;
}

interface ProductPerformance {
  id: string;
  name: string;
  revenue: number;
  unitsSold: number;
  averagePrice: number;
  profitMargin: number;
  category: string;
}

interface PaymentMethodData {
  method: string;
  amount: number;
  percentage: number;
  transactions: number;
}

interface CustomerSegment {
  segment: string;
  count: number;
  revenue: number;
  averageOrderValue: number;
  percentage: number;
}

export default function AdminFinancialReporting() {
  const [dateRange, setDateRange] = useState("30d");
  const [reportType, setReportType] = useState("overview");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Fetch financial statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/financial-stats', dateRange, startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange !== 'custom') params.append('range', dateRange);
      if (dateRange === 'custom' && startDate) params.append('start_date', startDate);
      if (dateRange === 'custom' && endDate) params.append('end_date', endDate);
      const response = await fetch(`/api/admin/financial-stats?${params}`);
      if (!response.ok) throw new Error('Failed to fetch financial stats');
      return response.json() as Promise<FinancialStats>;
    },
  });

  // Fetch sales data for charts
  const { data: salesData = [] } = useQuery({
    queryKey: ['/api/admin/sales-data', dateRange, startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange !== 'custom') params.append('range', dateRange);
      if (dateRange === 'custom' && startDate) params.append('start_date', startDate);
      if (dateRange === 'custom' && endDate) params.append('end_date', endDate);
      const response = await fetch(`/api/admin/sales-data?${params}`);
      if (!response.ok) throw new Error('Failed to fetch sales data');
      return response.json() as Promise<SalesData[]>;
    },
  });

  // Fetch product performance
  const { data: productPerformance = [] } = useQuery({
    queryKey: ['/api/admin/product-performance', dateRange, startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange !== 'custom') params.append('range', dateRange);
      if (dateRange === 'custom' && startDate) params.append('start_date', startDate);
      if (dateRange === 'custom' && endDate) params.append('end_date', endDate);
      const response = await fetch(`/api/admin/product-performance?${params}`);
      if (!response.ok) throw new Error('Failed to fetch product performance');
      return response.json() as Promise<ProductPerformance[]>;
    },
  });

  // Fetch payment methods data
  const { data: paymentMethods = [] } = useQuery({
    queryKey: ['/api/admin/payment-methods', dateRange, startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange !== 'custom') params.append('range', dateRange);
      if (dateRange === 'custom' && startDate) params.append('start_date', startDate);
      if (dateRange === 'custom' && endDate) params.append('end_date', endDate);
      const response = await fetch(`/api/admin/payment-methods?${params}`);
      if (!response.ok) throw new Error('Failed to fetch payment methods');
      return response.json() as Promise<PaymentMethodData[]>;
    },
  });

  // Fetch customer segments
  const { data: customerSegments = [] } = useQuery({
    queryKey: ['/api/admin/customer-segments', dateRange, startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange !== 'custom') params.append('range', dateRange);
      if (dateRange === 'custom' && startDate) params.append('start_date', startDate);
      if (dateRange === 'custom' && endDate) params.append('end_date', endDate);
      const response = await fetch(`/api/admin/customer-segments?${params}`);
      if (!response.ok) throw new Error('Failed to fetch customer segments');
      return response.json() as Promise<CustomerSegment[]>;
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) return <ArrowUpRight className="h-4 w-4 text-green-600" />;
    if (growth < 0) return <ArrowDownRight className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return "text-green-600";
    if (growth < 0) return "text-red-600";
    return "text-gray-600";
  };

  const exportReport = () => {
    // In a real implementation, this would generate and download a comprehensive report
    console.log('Exporting financial report...');
  };

  const refreshData = () => {
    // Refresh all queries
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Financial Reporting & Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive financial insights and business performance metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={refreshData} data-testid="button-refresh-data">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={exportReport} data-testid="button-export-report">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="date-range">Date Range</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="mt-2" data-testid="select-date-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                  <SelectItem value="1y">Last Year</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {dateRange === 'custom' && (
              <>
                <div>
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-2"
                    data-testid="input-start-date"
                  />
                </div>
                <div>
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-2"
                    data-testid="input-end-date"
                  />
                </div>
              </>
            )}
            
            <div>
              <Label htmlFor="report-type">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="mt-2" data-testid="select-report-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overview">Overview</SelectItem>
                  <SelectItem value="detailed">Detailed</SelectItem>
                  <SelectItem value="comparison">Comparison</SelectItem>
                  <SelectItem value="forecast">Forecast</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-total-revenue">
                {formatCurrency(stats.totalRevenue)}
              </div>
              <div className={`flex items-center text-xs ${getGrowthColor(stats.revenueGrowth)}`}>
                {getGrowthIcon(stats.revenueGrowth)}
                <span className="ml-1">{formatPercentage(stats.revenueGrowth)} from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-total-orders">
                {stats.totalOrders.toLocaleString()}
              </div>
              <div className={`flex items-center text-xs ${getGrowthColor(stats.ordersGrowth)}`}>
                {getGrowthIcon(stats.ordersGrowth)}
                <span className="ml-1">{formatPercentage(stats.ordersGrowth)} from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-aov">
                {formatCurrency(stats.averageOrderValue)}
              </div>
              <div className={`flex items-center text-xs ${getGrowthColor(stats.aovGrowth)}`}>
                {getGrowthIcon(stats.aovGrowth)}
                <span className="ml-1">{formatPercentage(stats.aovGrowth)} from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-new-customers">
                {stats.monthlyCustomers.toLocaleString()}
              </div>
              <div className={`flex items-center text-xs ${getGrowthColor(stats.customerGrowth)}`}>
                {getGrowthIcon(stats.customerGrowth)}
                <span className="ml-1">{formatPercentage(stats.customerGrowth)} from last period</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Additional Financial Metrics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="metric-net-profit">
                {formatCurrency(stats.netProfit)}
              </div>
              <p className="text-xs text-muted-foreground">
                Profit Margin: {stats.profitMargin.toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
              <Receipt className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600" data-testid="metric-total-expenses">
                {formatCurrency(stats.totalExpenses)}
              </div>
              <p className="text-xs text-muted-foreground">
                Operating costs and overheads
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Refund Rate</CardTitle>
              <Activity className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600" data-testid="metric-refund-rate">
                {stats.refundRate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Customer satisfaction indicator
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="sales-trends" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="sales-trends" data-testid="tab-sales-trends">Sales Trends</TabsTrigger>
          <TabsTrigger value="products" data-testid="tab-products">Product Performance</TabsTrigger>
          <TabsTrigger value="payments" data-testid="tab-payments">Payment Methods</TabsTrigger>
          <TabsTrigger value="customers" data-testid="tab-customers">Customer Segments</TabsTrigger>
        </TabsList>

        {/* Sales Trends Tab */}
        <TabsContent value="sales-trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                Sales Trends Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              {salesData.length > 0 ? (
                <div className="space-y-4">
                  <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
                    <div className="text-center">
                      <BarChart3 className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Sales Chart Visualization</p>
                      <p className="text-xs text-gray-400">
                        {salesData.length} data points from selected period
                      </p>
                    </div>
                  </div>
                  
                  {/* Sales Data Summary */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-700 dark:text-blue-300">Peak Sales Day</h4>
                      <p className="text-sm text-blue-600 dark:text-blue-400">
                        {salesData.reduce((max, day) => day.revenue > max.revenue ? day : max, salesData[0])?.date}
                      </p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-700 dark:text-green-300">Average Daily Revenue</h4>
                      <p className="text-sm text-green-600 dark:text-green-400">
                        {formatCurrency(salesData.reduce((sum, day) => sum + day.revenue, 0) / salesData.length)}
                      </p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                      <h4 className="font-semibold text-purple-700 dark:text-purple-300">Total Orders</h4>
                      <p className="text-sm text-purple-600 dark:text-purple-400">
                        {salesData.reduce((sum, day) => sum + day.orders, 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <LineChart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No sales data available for the selected period</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Product Performance Tab */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Top Performing Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              {productPerformance.length > 0 ? (
                <div className="space-y-4">
                  {productPerformance.slice(0, 10).map((product, index) => (
                    <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 dark:bg-blue-900 rounded-full h-8 w-8 flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-semibold" data-testid={`product-name-${product.id}`}>
                            {product.name}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {product.category} • {product.unitsSold} units sold
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatCurrency(product.revenue)}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {product.profitMargin.toFixed(1)}% margin
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No product performance data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Methods Tab */}
        <TabsContent value="payments" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Method Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                {paymentMethods.length > 0 ? (
                  <div className="space-y-4">
                    {paymentMethods.map((method) => (
                      <div key={method.method} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Wallet className="h-4 w-4 text-gray-600" />
                          <span className="font-medium">{method.method}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{formatCurrency(method.amount)}</div>
                          <div className="text-sm text-gray-600">
                            {method.percentage.toFixed(1)}% • {method.transactions} txn
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <CreditCard className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">No payment data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Payment Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
                  <div className="text-center">
                    <PieChart className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">Payment Distribution Chart</p>
                    <p className="text-xs text-gray-400">Visual breakdown of payment methods</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Customer Segments Tab */}
        <TabsContent value="customers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Customer Segmentation Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              {customerSegments.length > 0 ? (
                <div className="space-y-4">
                  {customerSegments.map((segment) => (
                    <div key={segment.segment} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{segment.segment}</h4>
                        <Badge variant="outline">{segment.percentage.toFixed(1)}%</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Customers:</span>
                          <div className="font-semibold">{segment.count.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Revenue:</span>
                          <div className="font-semibold">{formatCurrency(segment.revenue)}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Avg Order Value:</span>
                          <div className="font-semibold">{formatCurrency(segment.averageOrderValue)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No customer segment data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}