import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPrice } from "@shared/pricing";
import { 
  Plus, 
  Search, 
  Download, 
  FileText, 
  Package, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Truck,
  Edit,
  Trash2
} from "lucide-react";

interface ProcurementOrder {
  id: string;
  procurementNumber: string;
  supplierId: string;
  status: "draft" | "sent" | "confirmed" | "partially_received" | "received" | "cancelled";
  totalValue: string;
  currency: string;
  expectedDelivery: string | null;
  actualDelivery: string | null;
  notes: string | null;
  items: ProcurementOrderItem[];
  supplier?: {
    name: string;
    email: string;
    contact: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface ProcurementOrderItem {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: string;
  totalCost: string;
}

interface Supplier {
  id: string;
  name: string;
  email: string;
  contact: string;
  address: string;
  country: string;
  currency: string;
}

interface NewProcurementOrder {
  supplierId: string;
  expectedDelivery: string;
  notes: string;
  items: Array<{
    productName: string;
    sku: string;
    quantity: number;
    unitCost: string;
  }>;
}

export function ProcurementManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ProcurementOrder | null>(null);

  // Fetch procurement orders
  const { data: procurementOrders = [], isLoading: ordersLoading } = useQuery<ProcurementOrder[]>({
    queryKey: ["/api/procurement-orders"],
  });

  // Fetch suppliers
  const { data: suppliers = [] } = useQuery<Supplier[]>({
    queryKey: ["/api/suppliers"],
  });

  // Filter orders
  const filteredOrders = procurementOrders.filter(order => {
    const matchesSearch = order.procurementNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.supplier?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status, notes }: { orderId: string; status: string; notes?: string }) => {
      return apiRequest("PUT", `/api/procurement-orders/${orderId}/status`, { status, notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/procurement-orders"] });
      toast({ title: "Order status updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update status", description: error.message, variant: "destructive" });
    },
  });

  // Create procurement order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (orderData: NewProcurementOrder) => {
      return apiRequest("POST", "/api/procurement-orders", orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/procurement-orders"] });
      setShowCreateDialog(false);
      toast({ title: "Procurement order created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create order", description: error.message, variant: "destructive" });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-gray-100 text-gray-800";
      case "sent": return "bg-blue-100 text-blue-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "partially_received": return "bg-yellow-100 text-yellow-800";
      case "received": return "bg-emerald-100 text-emerald-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "draft": return <Edit className="w-3 h-3" />;
      case "sent": return <Clock className="w-3 h-3" />;
      case "confirmed": return <CheckCircle className="w-3 h-3" />;
      case "partially_received": return <Package className="w-3 h-3" />;
      case "received": return <CheckCircle className="w-3 h-3" />;
      case "cancelled": return <AlertCircle className="w-3 h-3" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Procurement Management</h2>
          <p className="text-muted-foreground">Manage supplier orders and procurement workflow</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-procurement">
          <Plus className="w-4 h-4 mr-2" />
          Create Order
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Package className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-xl font-semibold" data-testid="text-total-orders">{procurementOrders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="w-4 h-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-xl font-semibold" data-testid="text-pending-orders">
                  {procurementOrders.filter(o => ["draft", "sent"].includes(o.status)).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-xl font-semibold" data-testid="text-completed-orders">
                  {procurementOrders.filter(o => o.status === "received").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Truck className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-xl font-semibold" data-testid="text-total-value">
                  {formatPrice(procurementOrders.reduce((sum, order) => sum + parseFloat(order.totalValue || "0"), 0))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search orders or suppliers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-orders"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="partially_received">Partially Received</SelectItem>
                <SelectItem value="received">Received</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Procurement Orders</CardTitle>
          <CardDescription>Manage and track all procurement orders</CardDescription>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No procurement orders found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || statusFilter !== "all" 
                  ? "Try adjusting your filters"
                  : "Create your first procurement order to get started"
                }
              </p>
              {!searchQuery && statusFilter === "all" && (
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Order
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order Number</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total Value</TableHead>
                  <TableHead>Expected Delivery</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium" data-testid={`text-order-number-${order.id}`}>
                      {order.procurementNumber}
                    </TableCell>
                    <TableCell data-testid={`text-supplier-${order.id}`}>
                      {order.supplier?.name || "Unknown Supplier"}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status)} data-testid={`badge-status-${order.id}`}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1 capitalize">{order.status.replace("_", " ")}</span>
                      </Badge>
                    </TableCell>
                    <TableCell data-testid={`text-total-value-${order.id}`}>
                      {formatPrice(parseFloat(order.totalValue || "0"))} {order.currency}
                    </TableCell>
                    <TableCell data-testid={`text-expected-delivery-${order.id}`}>
                      {order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : "Not set"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setEditingOrder(order)}
                          data-testid={`button-edit-${order.id}`}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          data-testid={`button-download-${order.id}`}
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Order Dialog */}
      <CreateProcurementDialog 
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        suppliers={suppliers}
        onSubmit={(data) => createOrderMutation.mutate(data)}
        isLoading={createOrderMutation.isPending}
      />

      {/* Edit Order Dialog */}
      {editingOrder && (
        <EditProcurementDialog
          order={editingOrder}
          open={true}
          onOpenChange={() => setEditingOrder(null)}
          onUpdateStatus={updateStatusMutation.mutate}
          isLoading={updateStatusMutation.isPending}
        />
      )}
    </div>
  );
}

// Create Procurement Dialog Component
interface CreateProcurementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  suppliers: Supplier[];
  onSubmit: (data: NewProcurementOrder) => void;
  isLoading: boolean;
}

function CreateProcurementDialog({ open, onOpenChange, suppliers, onSubmit, isLoading }: CreateProcurementDialogProps) {
  const [formData, setFormData] = useState<NewProcurementOrder>({
    supplierId: "",
    expectedDelivery: "",
    notes: "",
    items: [{ productName: "", sku: "", quantity: 1, unitCost: "0" }]
  });
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [supplierForm, setSupplierForm] = useState({
    name: "",
    email: "",
    contact: "",
    address: "",
    country: "Ghana",
    currency: "GHS"
  });

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productName: "", sku: "", quantity: 1, unitCost: "0" }]
    }));
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleSubmit = () => {
    if (!formData.supplierId || formData.items.some(item => !item.productName || !item.sku)) {
      return;
    }
    onSubmit(formData);
  };

  const totalValue = formData.items.reduce((sum, item) => 
    sum + (item.quantity * parseFloat(item.unitCost || "0")), 0
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Procurement Order</DialogTitle>
          <DialogDescription>
            Create a new procurement order for supplier products
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="supplier">Supplier</Label>
                <Button 
                  type="button" 
                  size="sm" 
                  variant="outline"
                  onClick={() => setShowAddSupplier(true)}
                  data-testid="button-add-supplier"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add New
                </Button>
              </div>
              <Select value={formData.supplierId} onValueChange={(value) => setFormData(prev => ({ ...prev, supplierId: value }))}>
                <SelectTrigger data-testid="select-supplier">
                  <SelectValue placeholder={suppliers.length > 0 ? "Select supplier" : "No suppliers available"} />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.length > 0 ? suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name} - {supplier.email}
                    </SelectItem>
                  )) : (
                    <SelectItem value="none" disabled>
                      No suppliers available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="expectedDelivery">Expected Delivery</Label>
              <Input
                id="expectedDelivery"
                type="date"
                value={formData.expectedDelivery}
                onChange={(e) => setFormData(prev => ({ ...prev, expectedDelivery: e.target.value }))}
                data-testid="input-expected-delivery"
              />
            </div>
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label>Order Items</Label>
              <Button type="button" size="sm" onClick={addItem} data-testid="button-add-item">
                <Plus className="w-3 h-3 mr-1" />
                Add Item
              </Button>
            </div>
            
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-5 gap-3 p-3 border rounded-lg">
                  <Input
                    placeholder="Product name"
                    value={item.productName}
                    onChange={(e) => updateItem(index, "productName", e.target.value)}
                    data-testid={`input-product-name-${index}`}
                  />
                  <Input
                    placeholder="SKU"
                    value={item.sku}
                    onChange={(e) => updateItem(index, "sku", e.target.value)}
                    data-testid={`input-sku-${index}`}
                  />
                  <Input
                    type="number"
                    placeholder="Quantity"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value) || 1)}
                    data-testid={`input-quantity-${index}`}
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Unit cost"
                    value={item.unitCost}
                    onChange={(e) => updateItem(index, "unitCost", e.target.value)}
                    data-testid={`input-unit-cost-${index}`}
                  />
                  <Button 
                    type="button" 
                    size="sm" 
                    variant="outline"
                    onClick={() => removeItem(index)}
                    disabled={formData.items.length === 1}
                    data-testid={`button-remove-item-${index}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-muted rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Value:</span>
                <span className="text-lg font-semibold" data-testid="text-total-value">
                  {formatPrice(totalValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes or requirements..."
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              data-testid="textarea-notes"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isLoading || !formData.supplierId}
            data-testid="button-create-order"
          >
            {isLoading ? "Creating..." : "Create Order"}
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Add Supplier Dialog */}
      <Dialog open={showAddSupplier} onOpenChange={setShowAddSupplier}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Supplier</DialogTitle>
            <DialogDescription>
              Add a new supplier to the system
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="supplier-name">Supplier Name</Label>
                <Input
                  id="supplier-name"
                  value={supplierForm.name}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter supplier name"
                  data-testid="input-supplier-name"
                />
              </div>
              <div>
                <Label htmlFor="supplier-email">Email</Label>
                <Input
                  id="supplier-email"
                  type="email"
                  value={supplierForm.email}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="supplier@example.com"
                  data-testid="input-supplier-email"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="supplier-contact">Contact Number</Label>
                <Input
                  id="supplier-contact"
                  value={supplierForm.contact}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, contact: e.target.value }))}
                  placeholder="Phone number"
                  data-testid="input-supplier-contact"
                />
              </div>
              <div>
                <Label htmlFor="supplier-currency">Currency</Label>
                <Select value={supplierForm.currency} onValueChange={(value) => setSupplierForm(prev => ({ ...prev, currency: value }))}>
                  <SelectTrigger data-testid="select-supplier-currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GHS">GHS - Ghana Cedi</SelectItem>
                    <SelectItem value="USD">USD - US Dollar</SelectItem>
                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="supplier-address">Address</Label>
              <Textarea
                id="supplier-address"
                value={supplierForm.address}
                onChange={(e) => setSupplierForm(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Supplier address"
                data-testid="textarea-supplier-address"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddSupplier(false)}>Cancel</Button>
            <Button 
              onClick={async () => {
                try {
                  const response = await fetch('/api/suppliers', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(supplierForm)
                  });
                  if (response.ok) {
                    const newSupplier = await response.json();
                    setFormData(prev => ({ ...prev, supplierId: newSupplier.id }));
                    setShowAddSupplier(false);
                    setSupplierForm({ name: "", email: "", contact: "", address: "", country: "Ghana", currency: "GHS" });
                    // Refresh suppliers list
                    window.location.reload();
                  }
                } catch (error) {
                  console.error('Error adding supplier:', error);
                }
              }}
              disabled={!supplierForm.name || !supplierForm.email}
              data-testid="button-save-supplier"
            >
              Add Supplier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}

// Edit Procurement Dialog Component
interface EditProcurementDialogProps {
  order: ProcurementOrder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateStatus: (data: { orderId: string; status: string; notes?: string }) => void;
  isLoading: boolean;
}

function EditProcurementDialog({ order, open, onOpenChange, onUpdateStatus, isLoading }: EditProcurementDialogProps) {
  const [status, setStatus] = useState(order.status);
  const [notes, setNotes] = useState("");

  const handleUpdateStatus = () => {
    onUpdateStatus({ orderId: order.id, status, notes });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Procurement Order</DialogTitle>
          <DialogDescription>
            Update status and add notes for order {order.procurementNumber}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger data-testid="select-order-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="partially_received">Partially Received</SelectItem>
                <SelectItem value="received">Received</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="notes">Update Notes</Label>
            <Textarea
              id="notes"
              placeholder="Add notes about this status update..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              data-testid="textarea-update-notes"
            />
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Order Items</h4>
            <div className="space-y-2">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span>{item.productName} ({item.sku})</span>
                  <span>{item.quantity} × {formatPrice(parseFloat(item.unitCost))} = {formatPrice(parseFloat(item.totalCost))}</span>
                </div>
              ))}
            </div>
            <div className="border-t mt-2 pt-2 flex justify-between font-medium">
              <span>Total:</span>
              <span>{formatPrice(parseFloat(order.totalValue))}</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-edit">
            Cancel
          </Button>
          <Button 
            onClick={handleUpdateStatus} 
            disabled={isLoading}
            data-testid="button-update-status"
          >
            {isLoading ? "Updating..." : "Update Status"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}