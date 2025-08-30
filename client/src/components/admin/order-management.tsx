import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, Clock, Truck, AlertCircle, Eye, Edit, Package, MapPin } from "lucide-react";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface OrderWithDetails extends Order {
  items: Array<{
    id: string;
    name: string;
    size?: string;
    color?: string;
    quantity: number;
    price: string;
    total: string;
  }>;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
}

export function OrderManagement() {
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>("pending");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [kartghTrackingNumber, setKartghTrackingNumber] = useState("");
  const [statusNotes, setStatusNotes] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all orders with details
  const { data: orders = [], isLoading } = useQuery<OrderWithDetails[]>({
    queryKey: ["/api/admin/orders"],
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status, notes, trackingNumber, kartghTrackingNumber }: {
      orderId: string;
      status: OrderStatus;
      notes?: string;
      trackingNumber?: string;
      kartghTrackingNumber?: string;
    }) => {
      const res = await apiRequest("PUT", `/api/admin/orders/${orderId}/status`, {
        status,
        notes,
        trackingNumber,
        kartghTrackingNumber,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({
        title: "Status Updated",
        description: "Order status has been successfully updated.",
      });
      setStatusDialogOpen(false);
      setTrackingDialogOpen(false);
      setStatusNotes("");
      setTrackingNumber("");
      setKartghTrackingNumber("");
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "paid": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "procured": return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200";
      case "shipped": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "ready_for_delivery": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "delivered": return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200";
      case "completed": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "cancelled": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
      case "delivered":
      case "paid":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
      case "procured":
        return <Clock className="w-4 h-4" />;
      case "shipped":
      case "ready_for_delivery":
        return <Truck className="w-4 h-4" />;
      case "cancelled":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const canAdvanceStatus = (currentStatus: string): OrderStatus[] => {
    switch (currentStatus) {
      case "pending": return ["paid", "cancelled"];
      case "paid": return ["procured", "cancelled"];
      case "procured": return ["shipped", "cancelled"];
      case "shipped": return ["ready_for_delivery", "delivered"];
      case "ready_for_delivery": return ["delivered"];
      case "delivered": return ["completed"];
      default: return [];
    }
  };

  const formatDate = (date: string | Date | null) => {
    if (!date) return "Not set";
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleStatusUpdate = () => {
    if (!selectedOrder) return;
    
    updateStatusMutation.mutate({
      orderId: selectedOrder.id,
      status: newStatus,
      notes: statusNotes,
    });
  };

  const handleTrackingUpdate = () => {
    if (!selectedOrder) return;
    
    updateStatusMutation.mutate({
      orderId: selectedOrder.id,
      status: selectedOrder.status as OrderStatus,
      trackingNumber: trackingNumber || undefined,
      kartghTrackingNumber: kartghTrackingNumber || undefined,
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Order Management
          </CardTitle>
          <CardDescription>
            Track and manage all orders through their complete lifecycle: pending → paid → procured → shipped → delivered → completed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">
                    {order.orderNumber}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{order.customer.firstName} {order.customer.lastName}</div>
                      <div className="text-sm text-muted-foreground">{order.customer.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    ₵{order.total || "0.00"}
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(order.status || "pending")} variant="secondary">
                      <div className="flex items-center gap-1">
                        {getStatusIcon(order.status || "pending")}
                        {(order.status || "pending").replace(/_/g, " ").toUpperCase()}
                      </div>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={order.paymentStatus === "paid" ? "default" : "secondary"}>
                      {order.paymentStatus?.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                            data-testid={`button-view-order-${order.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Order Details - {order.orderNumber}</DialogTitle>
                            <DialogDescription>
                              Complete order information and timeline
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="grid gap-6">
                            {/* Customer Info */}
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-semibold mb-2">Customer Information</h4>
                                <div className="space-y-1 text-sm">
                                  <div><strong>Name:</strong> {order.customer.firstName} {order.customer.lastName}</div>
                                  <div><strong>Email:</strong> {order.customer.email}</div>
                                  {order.customer.phone && <div><strong>Phone:</strong> {order.customer.phone}</div>}
                                </div>
                              </div>
                              
                              <div>
                                <h4 className="font-semibold mb-2">Order Timeline</h4>
                                <div className="space-y-1 text-sm">
                                  <div><strong>Created:</strong> {formatDate(order.createdAt)}</div>
                                  <div><strong>Paid:</strong> {formatDate(order.paidAt)}</div>
                                  <div><strong>Procured:</strong> {formatDate(order.procuredAt)}</div>
                                  <div><strong>Shipped:</strong> {formatDate(order.shippedAt)}</div>
                                  <div><strong>Delivered:</strong> {formatDate(order.deliveredAt)}</div>
                                </div>
                              </div>
                            </div>

                            {/* Tracking Information */}
                            {(order.trackingNumber || order.kartghTrackingNumber) && (
                              <div>
                                <h4 className="font-semibold mb-2">Tracking Information</h4>
                                <div className="space-y-1 text-sm">
                                  {order.trackingNumber && (
                                    <div><strong>Tracking Number:</strong> {order.trackingNumber}</div>
                                  )}
                                  {order.kartghTrackingNumber && (
                                    <div><strong>Kartgh Tracking:</strong> {order.kartghTrackingNumber}</div>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Order Items */}
                            <div>
                              <h4 className="font-semibold mb-2">Order Items</h4>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Total</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {order.items.map((item) => (
                                    <TableRow key={item.id}>
                                      <TableCell>
                                        <div>
                                          <div className="font-medium">{item.name}</div>
                                          {(item.size || item.color) && (
                                            <div className="text-sm text-muted-foreground">
                                              {item.size && `Size: ${item.size}`}
                                              {item.size && item.color && " • "}
                                              {item.color && `Color: ${item.color}`}
                                            </div>
                                          )}
                                        </div>
                                      </TableCell>
                                      <TableCell>{item.quantity}</TableCell>
                                      <TableCell>₵{item.price}</TableCell>
                                      <TableCell>₵{item.total}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 pt-4 border-t">
                              <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="default"
                                    onClick={() => {
                                      setSelectedOrder(order);
                                      setNewStatus((order.status || "pending") as OrderStatus);
                                    }}
                                    data-testid="button-update-status"
                                  >
                                    <Edit className="w-4 h-4 mr-2" />
                                    Update Status
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Update Order Status</DialogTitle>
                                    <DialogDescription>
                                      Change the order status and add notes
                                    </DialogDescription>
                                  </DialogHeader>
                                  
                                  <div className="space-y-4">
                                    <div className="space-y-2">
                                      <Label htmlFor="status">New Status</Label>
                                      <Select value={newStatus} onValueChange={(value) => setNewStatus(value as OrderStatus)}>
                                        <SelectTrigger data-testid="select-order-status">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {canAdvanceStatus(order.status || "pending").map((status) => (
                                            <SelectItem key={status} value={status}>
                                              {status.replace(/_/g, " ").toUpperCase()}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    
                                    <div className="space-y-2">
                                      <Label htmlFor="notes">Notes (Optional)</Label>
                                      <Textarea
                                        id="notes"
                                        value={statusNotes}
                                        onChange={(e) => setStatusNotes(e.target.value)}
                                        placeholder="Add any relevant notes about this status change..."
                                        data-testid="input-status-notes"
                                      />
                                    </div>
                                    
                                    <Button
                                      onClick={handleStatusUpdate}
                                      disabled={updateStatusMutation.isPending}
                                      className="w-full"
                                      data-testid="button-confirm-status-update"
                                    >
                                      {updateStatusMutation.isPending ? "Updating..." : "Update Status"}
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>

                              <Dialog open={trackingDialogOpen} onOpenChange={setTrackingDialogOpen}>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedOrder(order);
                                      setTrackingNumber(order.trackingNumber || "");
                                      setKartghTrackingNumber(order.kartghTrackingNumber || "");
                                    }}
                                    data-testid="button-update-tracking"
                                  >
                                    <MapPin className="w-4 h-4 mr-2" />
                                    Update Tracking
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Update Tracking Information</DialogTitle>
                                    <DialogDescription>
                                      Add or update tracking numbers for this order
                                    </DialogDescription>
                                  </DialogHeader>
                                  
                                  <div className="space-y-4">
                                    <div className="space-y-2">
                                      <Label htmlFor="trackingNumber">Tracking Number</Label>
                                      <Input
                                        id="trackingNumber"
                                        value={trackingNumber}
                                        onChange={(e) => setTrackingNumber(e.target.value)}
                                        placeholder="Enter shipping tracking number"
                                        data-testid="input-tracking-number"
                                      />
                                    </div>
                                    
                                    <div className="space-y-2">
                                      <Label htmlFor="kartghTrackingNumber">Kartgh Tracking Number</Label>
                                      <Input
                                        id="kartghTrackingNumber"
                                        value={kartghTrackingNumber}
                                        onChange={(e) => setKartghTrackingNumber(e.target.value)}
                                        placeholder="Enter Kartgh delivery tracking number"
                                        data-testid="input-kartgh-tracking"
                                      />
                                    </div>
                                    
                                    <Button
                                      onClick={handleTrackingUpdate}
                                      disabled={updateStatusMutation.isPending}
                                      className="w-full"
                                      data-testid="button-confirm-tracking-update"
                                    >
                                      {updateStatusMutation.isPending ? "Updating..." : "Update Tracking"}
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {orders.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No orders found. Orders will appear here once customers start placing them.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}