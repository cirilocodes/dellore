import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Search, 
  Eye, 
  Package, 
  Truck, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Download,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  shippingAddress: string;
  phone?: string;
  items: Array<{
    id: string;
    productName: string;
    quantity: number;
    price: number;
    variantInfo?: string;
  }>;
  paymentMethod: string;
  trackingNumber?: string;
  notes?: string;
}

export default function AdminOrderManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch orders with search and filters
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['/api/admin/orders', searchTerm, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
      const response = await fetch(`/api/admin/orders?${params}`);
      if (!response.ok) throw new Error('Failed to fetch orders');
      return response.json() as Promise<Order[]>;
    },
  });

  // Update order status mutation
  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status, trackingNumber, notes }: { 
      orderId: string; 
      status: string; 
      trackingNumber?: string;
      notes?: string;
    }) => {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, trackingNumber, notes }),
      });
      if (!response.ok) throw new Error('Failed to update order status');
      return response.json();
    },
    onSuccess: (_, variables) => {
      toast({ title: "Success", description: "Order status updated successfully" });
      setUpdatingOrderId(null);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
      
      // Close detail dialog if updating the current order
      if (selectedOrder && selectedOrder.id === variables.orderId) {
        setSelectedOrder(null);
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update order status", variant: "destructive" });
      setUpdatingOrderId(null);
    },
  });

  // Send notification mutation
  const sendNotificationMutation = useMutation({
    mutationFn: async ({ orderId, type }: { orderId: string; type: 'email' | 'sms' }) => {
      const response = await fetch(`/api/admin/orders/${orderId}/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      if (!response.ok) throw new Error('Failed to send notification');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Notification sent successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send notification", variant: "destructive" });
    },
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending", icon: Package },
      processing: { variant: "default" as const, label: "Processing", icon: RefreshCw },
      shipped: { variant: "outline" as const, label: "Shipped", icon: Truck },
      delivered: { variant: "default" as const, label: "Delivered", icon: CheckCircle },
      cancelled: { variant: "destructive" as const, label: "Cancelled", icon: XCircle },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  const handleStatusUpdate = (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    
    if (newStatus === 'shipped') {
      // For shipped status, we might want to ask for tracking number
      const trackingNumber = prompt("Enter tracking number (optional):");
      updateOrderStatusMutation.mutate({ 
        orderId, 
        status: newStatus, 
        trackingNumber: trackingNumber || undefined 
      });
    } else {
      updateOrderStatusMutation.mutate({ orderId, status: newStatus });
    }
  };

  const exportOrders = () => {
    // Create CSV content
    const headers = ['Order ID', 'Customer', 'Email', 'Total', 'Status', 'Date', 'Items'];
    const csvContent = [
      headers.join(','),
      ...orders.map(order => [
        order.id,
        order.customerName,
        order.customerEmail,
        order.total,
        order.status,
        new Date(order.createdAt).toLocaleDateString(),
        order.items.length
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({ title: "Success", description: "Orders exported successfully" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Order Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage customer orders and track their status
          </p>
        </div>
        <Button onClick={exportOrders} variant="outline" data-testid="button-export-orders">
          <Download className="mr-2 h-4 w-4" />
          Export Orders
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="search">Search Orders</Label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by order ID, customer name, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-orders"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Filter by Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="mt-2" data-testid="select-status-filter">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center justify-between animate-pulse">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                    <div className="h-3 bg-gray-200 rounded w-24"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                  <div className="h-8 bg-gray-200 rounded w-20"></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold" data-testid={`order-id-${order.id}`}>
                          #{order.id.slice(-8)}
                        </span>
                        {getStatusBadge(order.status)}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {order.customerName} • {order.customerEmail}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} items
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold text-lg">{formatCurrency(order.total)}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {order.paymentMethod}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Quick Status Updates */}
                      {order.status === 'pending' && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(order.id, 'processing')}
                          disabled={updatingOrderId === order.id}
                          data-testid={`button-process-${order.id}`}
                        >
                          Process
                        </Button>
                      )}
                      {order.status === 'processing' && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(order.id, 'shipped')}
                          disabled={updatingOrderId === order.id}
                          data-testid={`button-ship-${order.id}`}
                        >
                          Ship
                        </Button>
                      )}
                      {order.status === 'shipped' && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(order.id, 'delivered')}
                          disabled={updatingOrderId === order.id}
                          data-testid={`button-deliver-${order.id}`}
                        >
                          Mark Delivered
                        </Button>
                      )}

                      {/* View Details */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedOrder(order)}
                            data-testid={`button-view-${order.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                          <DialogHeader>
                            <DialogTitle>Order #{order.id.slice(-8)} Details</DialogTitle>
                          </DialogHeader>
                          {selectedOrder && <OrderDetailsModal order={selectedOrder} />}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              ))}

              {orders.length === 0 && (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No orders found</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {searchTerm || (statusFilter && statusFilter !== 'all') ? "Try adjusting your filters" : "Orders will appear here once customers start placing them"}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Order Details Modal Component
function OrderDetailsModal({ order }: { order: Order }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendNotificationMutation = useMutation({
    mutationFn: async ({ orderId, type }: { orderId: string; type: 'email' | 'sms' }) => {
      const response = await fetch(`/api/admin/orders/${orderId}/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      if (!response.ok) throw new Error('Failed to send notification');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Notification sent successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send notification", variant: "destructive" });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Customer Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-sm font-medium">Name</Label>
              <p className="text-sm">{order.customerName}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Email</Label>
              <div className="flex items-center gap-2">
                <p className="text-sm">{order.customerEmail}</p>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => sendNotificationMutation.mutate({ orderId: order.id, type: 'email' })}
                  data-testid="button-send-email"
                >
                  <Mail className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {order.phone && (
              <div>
                <Label className="text-sm font-medium">Phone</Label>
                <div className="flex items-center gap-2">
                  <p className="text-sm">{order.phone}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => sendNotificationMutation.mutate({ orderId: order.id, type: 'sms' })}
                    data-testid="button-send-sms"
                  >
                    <Phone className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
            <div>
              <Label className="text-sm font-medium">Shipping Address</Label>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-gray-500" />
                <p className="text-sm">{order.shippingAddress}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Order Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-sm font-medium">Order Date</Label>
              <p className="text-sm">{new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Payment Method</Label>
              <p className="text-sm">{order.paymentMethod}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Total Amount</Label>
              <p className="text-lg font-semibold">{formatCurrency(order.total)}</p>
            </div>
            {order.trackingNumber && (
              <div>
                <Label className="text-sm font-medium">Tracking Number</Label>
                <p className="text-sm font-mono">{order.trackingNumber}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Items */}
      <Card>
        <CardHeader>
          <CardTitle>Order Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  {item.variantInfo && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.variantInfo}</p>
                  )}
                  <p className="text-sm">Quantity: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatCurrency(item.price)} each
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      {order.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{order.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}