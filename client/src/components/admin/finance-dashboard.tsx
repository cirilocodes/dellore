import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  CreditCard,
  Package,
  Users,
  BarChart3,
  PieChart,
  LineChart,
  FileSpreadsheet,
  Banknote,
  Percent
} from "lucide-react";
import { formatPrice, formatPercentage } from "@shared/pricing";

interface FinanceMetrics {
  period: string;
  gmv: number; // Gross Merchandise Value
  revenue: number; // Net revenue after fees
  fees: {
    paystack: number;
    processing: number;
    other: number;
  };
  costs: {
    procurement: number;
    shipping: number;
    duties: number;
    operational: number;
  };
  margins: {
    gross: number;
    net: number;
    percentage: number;
  };
  orders: {
    total: number;
    average: number;
    paid: number;
    pending: number;
  };
  customers: {
    total: number;
    new: number;
    returning: number;
  };
}

interface Transaction {
  id: string;
  orderNumber: string;
  customerEmail: string;
  amount: number;
  fees: number;
  netAmount: number;
  status: string;
  provider: string;
  createdAt: string;
}

interface ProcurementSpend {
  id: string;
  supplierName: string;
  orderDate: string;
  totalAmount: number;
  status: string;
  items: number;
}

export function FinanceDashboard() {
  const [dateRange, setDateRange] = useState("30d");
  const [selectedPeriod, setSelectedPeriod] = useState(new Date().getMonth());

  // Fetch finance metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery<FinanceMetrics>({
    queryKey: ["/api/admin/finance/metrics", { period: dateRange }],
  });

  // Fetch transactions
  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/admin/finance/transactions", { period: dateRange }],
  });

  // Fetch procurement spending
  const { data: procurementSpend = [], isLoading: procurementLoading } = useQuery<ProcurementSpend[]>({
    queryKey: ["/api/admin/finance/procurement-spend", { period: dateRange }],
  });

  const exportFinancialReport = async (format: 'csv' | 'xlsx') => {
    try {
      const params = new URLSearchParams({
        period: dateRange,
        format,
        month: selectedPeriod.toString(),
      });
      
      const response = await fetch(`/api/admin/finance/export?${params}`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `dellore-finance-report-${dateRange}.${format}`;
      link.click();
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (metricsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading financial data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Finance Dashboard
              </CardTitle>
              <CardDescription>
                Comprehensive financial reporting and analytics
              </CardDescription>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Label>Period:</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-32" data-testid="select-date-range">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="1y">Last year</SelectItem>
                    <SelectItem value="ytd">Year to date</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button
                variant="outline"
                onClick={() => exportFinancialReport('csv')}
                data-testid="button-export-csv"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              
              <Button
                variant="outline"
                onClick={() => exportFinancialReport('xlsx')}
                data-testid="button-export-xlsx"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Export Excel
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      {metrics && (
        <div className="grid grid-cols-4 gap-6">
          {/* GMV */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Gross Merchandise Value</p>
                  <p className="text-2xl font-bold">{formatPrice(metrics.gmv)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
              <div className="flex items-center mt-2 text-sm">
                <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
                <span className="text-green-600">+12.5% from last period</span>
              </div>
            </CardContent>
          </Card>

          {/* Net Revenue */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Net Revenue</p>
                  <p className="text-2xl font-bold">{formatPrice(metrics.revenue)}</p>
                </div>
                <Banknote className="w-8 h-8 text-blue-500" />
              </div>
              <div className="flex items-center mt-2 text-sm">
                <span className="text-muted-foreground">
                  After {formatPrice(metrics.fees.paystack + metrics.fees.processing)} in fees
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Gross Margin */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Gross Margin</p>
                  <p className="text-2xl font-bold">{formatPercentage(metrics.margins.percentage / 100)}</p>
                </div>
                <Percent className="w-8 h-8 text-purple-500" />
              </div>
              <div className="flex items-center mt-2 text-sm">
                <span className="text-muted-foreground">
                  {formatPrice(metrics.margins.gross)} profit
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Total Orders */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{metrics.orders.total}</p>
                </div>
                <Package className="w-8 h-8 text-orange-500" />
              </div>
              <div className="flex items-center mt-2 text-sm">
                <span className="text-muted-foreground">
                  Avg: {formatPrice(metrics.orders.average)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Analytics */}
      <Tabs defaultValue="revenue" className="space-y-6">
        <TabsList>
          <TabsTrigger value="revenue">Revenue Breakdown</TabsTrigger>
          <TabsTrigger value="costs">Costs & Margins</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="procurement">Procurement</TabsTrigger>
        </TabsList>

        {/* Revenue Breakdown */}
        <TabsContent value="revenue" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Revenue Streams */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="flex items-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                      Paystack
                    </span>
                    <div className="text-right">
                      <div className="font-medium">{formatPrice(metrics?.revenue * 0.85 || 0)}</div>
                      <div className="text-sm text-muted-foreground">85%</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="flex items-center">
                      <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                      Bank Transfer
                    </span>
                    <div className="text-right">
                      <div className="font-medium">{formatPrice(metrics?.revenue * 0.15 || 0)}</div>
                      <div className="text-sm text-muted-foreground">15%</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Fee Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Fee Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics && (
                    <>
                      <div className="flex justify-between">
                        <span>Paystack Fees</span>
                        <span className="font-medium text-red-600">
                          -{formatPrice(metrics.fees.paystack)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Processing Fees</span>
                        <span className="font-medium text-red-600">
                          -{formatPrice(metrics.fees.processing)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Other Fees</span>
                        <span className="font-medium text-red-600">
                          -{formatPrice(metrics.fees.other)}
                        </span>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Total Fees</span>
                          <span className="text-red-600">
                            -{formatPrice(metrics.fees.paystack + metrics.fees.processing + metrics.fees.other)}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Costs & Margins */}
        <TabsContent value="costs" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Cost Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Cost Structure</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics && (
                    <>
                      <div className="flex justify-between">
                        <span>Procurement Costs</span>
                        <span className="font-medium">
                          {formatPrice(metrics.costs.procurement)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping & Logistics</span>
                        <span className="font-medium">
                          {formatPrice(metrics.costs.shipping)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Duties & Taxes</span>
                        <span className="font-medium">
                          {formatPrice(metrics.costs.duties)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Operational Costs</span>
                        <span className="font-medium">
                          {formatPrice(metrics.costs.operational)}
                        </span>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Total Costs</span>
                          <span>
                            {formatPrice(
                              metrics.costs.procurement + 
                              metrics.costs.shipping + 
                              metrics.costs.duties + 
                              metrics.costs.operational
                            )}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Margin Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Margin Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics && (
                    <>
                      <div className="flex justify-between">
                        <span>Gross Revenue</span>
                        <span className="font-medium">
                          {formatPrice(metrics.gmv)}
                        </span>
                      </div>
                      <div className="flex justify-between text-red-600">
                        <span>- Total Costs</span>
                        <span>
                          -{formatPrice(
                            metrics.costs.procurement + 
                            metrics.costs.shipping + 
                            metrics.costs.duties + 
                            metrics.costs.operational
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between text-red-600">
                        <span>- Payment Fees</span>
                        <span>
                          -{formatPrice(metrics.fees.paystack + metrics.fees.processing)}
                        </span>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between font-semibold text-green-600">
                          <span>Net Profit</span>
                          <span>{formatPrice(metrics.margins.net)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-muted-foreground mt-1">
                          <span>Margin</span>
                          <span>{formatPercentage(metrics.margins.percentage / 100)}</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Transactions */}
        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Detailed view of all payment transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Fees</TableHead>
                      <TableHead>Net</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactionsLoading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          Loading transactions...
                        </TableCell>
                      </TableRow>
                    ) : transactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          No transactions found for this period.
                        </TableCell>
                      </TableRow>
                    ) : (
                      transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>
                            <code className="text-sm">{transaction.orderNumber}</code>
                          </TableCell>
                          <TableCell>{transaction.customerEmail}</TableCell>
                          <TableCell>{formatPrice(transaction.amount)}</TableCell>
                          <TableCell className="text-red-600">
                            -{formatPrice(transaction.fees)}
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatPrice(transaction.netAmount)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{transaction.provider}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={transaction.status === 'success' ? 'default' : 'destructive'}
                            >
                              {transaction.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Procurement */}
        <TabsContent value="procurement">
          <Card>
            <CardHeader>
              <CardTitle>Procurement Spending</CardTitle>
              <CardDescription>
                Track spending with suppliers and procurement costs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Order Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {procurementLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          Loading procurement data...
                        </TableCell>
                      </TableRow>
                    ) : procurementSpend.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          No procurement orders found for this period.
                        </TableCell>
                      </TableRow>
                    ) : (
                      procurementSpend.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">
                            {order.supplierName}
                          </TableCell>
                          <TableCell>
                            {new Date(order.orderDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {formatPrice(order.totalAmount)}
                          </TableCell>
                          <TableCell>{order.items} items</TableCell>
                          <TableCell>
                            <Badge 
                              variant={
                                order.status === 'received' ? 'default' : 
                                order.status === 'shipped' ? 'secondary' : 'outline'
                              }
                            >
                              {order.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {/* Procurement Summary */}
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {formatPrice(procurementSpend.reduce((sum, order) => sum + order.totalAmount, 0))}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Spending</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{procurementSpend.length}</div>
                    <div className="text-sm text-muted-foreground">Orders</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {procurementSpend.reduce((sum, order) => sum + order.items, 0)}
                    </div>
                    <div className="text-sm text-muted-foreground">Items</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}