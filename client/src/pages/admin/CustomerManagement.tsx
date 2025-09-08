import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Search, 
  Eye, 
  Users, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  DollarSign,
  ShoppingCart,
  Download,
  UserCheck,
  UserX,
  Star
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  lastOrderDate?: string;
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  address?: string;
  notes?: string;
}

interface CustomerOrder {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  itemCount: number;
}

interface CustomerStats {
  totalCustomers: number;
  activeCustomers: number;
  newCustomersThisMonth: number;
  averageLifetimeValue: number;
}

export default function AdminCustomerManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch customer stats
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/customer-stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/customer-stats');
      if (!response.ok) throw new Error('Failed to fetch customer stats');
      return response.json() as Promise<CustomerStats>;
    },
  });

  // Fetch customers with search and filters
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['/api/admin/customers', searchTerm, showActiveOnly],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (showActiveOnly) params.append('activeOnly', 'true');
      const response = await fetch(`/api/admin/customers?${params}`);
      if (!response.ok) throw new Error('Failed to fetch customers');
      return response.json() as Promise<Customer[]>;
    },
  });

  // Fetch customer orders when viewing details
  const { data: customerOrders = [] } = useQuery({
    queryKey: ['/api/admin/customers', selectedCustomer?.id, 'orders'],
    queryFn: async () => {
      if (!selectedCustomer) return [];
      const response = await fetch(`/api/admin/customers/${selectedCustomer.id}/orders`);
      if (!response.ok) throw new Error('Failed to fetch customer orders');
      return response.json() as Promise<CustomerOrder[]>;
    },
    enabled: !!selectedCustomer,
  });

  // Update customer status mutation
  const updateCustomerMutation = useMutation({
    mutationFn: async ({ customerId, isActive, notes }: { 
      customerId: string; 
      isActive?: boolean;
      notes?: string;
    }) => {
      const response = await fetch(`/api/admin/customers/${customerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive, notes }),
      });
      if (!response.ok) throw new Error('Failed to update customer');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Customer updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customer-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update customer", variant: "destructive" });
    },
  });

  // Send customer email mutation
  const sendEmailMutation = useMutation({
    mutationFn: async ({ customerId, subject, message }: { 
      customerId: string; 
      subject: string;
      message: string;
    }) => {
      const response = await fetch(`/api/admin/customers/${customerId}/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, message }),
      });
      if (!response.ok) throw new Error('Failed to send email');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Email sent successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send email", variant: "destructive" });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  const getCustomerStatusBadge = (customer: Customer) => {
    if (!customer.isActive) {
      return <Badge variant="destructive">Inactive</Badge>;
    }
    
    const daysSinceLastOrder = customer.lastOrderDate 
      ? Math.floor((Date.now() - new Date(customer.lastOrderDate).getTime()) / (1000 * 60 * 60 * 24))
      : Infinity;

    if (daysSinceLastOrder <= 30) {
      return <Badge variant="default">Active</Badge>;
    } else if (daysSinceLastOrder <= 90) {
      return <Badge variant="secondary">Regular</Badge>;
    } else {
      return <Badge variant="outline">Inactive</Badge>;
    }
  };

  const exportCustomers = () => {
    // Create CSV content
    const headers = ['Name', 'Email', 'Phone', 'Total Orders', 'Total Spent', 'Last Order', 'Status'];
    const csvContent = [
      headers.join(','),
      ...customers.map(customer => [
        customer.name,
        customer.email,
        customer.phone || '',
        customer.totalOrders,
        customer.totalSpent,
        customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString() : 'Never',
        customer.isActive ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({ title: "Success", description: "Customers exported successfully" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Customer Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage customer accounts and track their activity
          </p>
        </div>
        <Button onClick={exportCustomers} variant="outline" data-testid="button-export-customers">
          <Download className="mr-2 h-4 w-4" />
          Export Customers
        </Button>
      </div>

      {/* Customer Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-customers">
                {stats.totalCustomers}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-active-customers">
                {stats.activeCustomers}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New This Month</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-new-customers">
                {stats.newCustomersThisMonth}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Lifetime Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-avg-lifetime-value">
                {formatCurrency(stats.averageLifetimeValue)}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="search">Search Customers</Label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-customers"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2 mt-8">
              <input
                type="checkbox"
                checked={showActiveOnly}
                onChange={(e) => setShowActiveOnly(e.target.checked)}
                data-testid="checkbox-active-only"
                className="rounded border-gray-300"
              />
              <Label>Show active customers only</Label>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setShowActiveOnly(false);
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customers List */}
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
              {customers.map((customer) => (
                <div key={customer.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold" data-testid={`customer-name-${customer.id}`}>
                          {customer.name}
                        </span>
                        {getCustomerStatusBadge(customer)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          {customer.email}
                        </span>
                        {customer.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-4 w-4" />
                            {customer.phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Joined {new Date(customer.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(customer.totalSpent)}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {customer.totalOrders} orders • {formatCurrency(customer.averageOrderValue)} avg
                      </p>
                      {customer.lastOrderDate && (
                        <p className="text-xs text-gray-500">
                          Last order: {new Date(customer.lastOrderDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Quick Actions */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateCustomerMutation.mutate({ 
                          customerId: customer.id, 
                          isActive: !customer.isActive 
                        })}
                        data-testid={`button-toggle-status-${customer.id}`}
                      >
                        {customer.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </Button>

                      {/* View Details */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedCustomer(customer)}
                            data-testid={`button-view-${customer.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                          <DialogHeader>
                            <DialogTitle>Customer Details - {customer.name}</DialogTitle>
                          </DialogHeader>
                          {selectedCustomer && (
                            <CustomerDetailsModal 
                              customer={selectedCustomer} 
                              orders={customerOrders}
                              onSendEmail={(subject, message) => 
                                sendEmailMutation.mutate({ 
                                  customerId: selectedCustomer.id, 
                                  subject, 
                                  message 
                                })
                              }
                              onUpdateNotes={(notes) =>
                                updateCustomerMutation.mutate({
                                  customerId: selectedCustomer.id,
                                  notes
                                })
                              }
                            />
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              ))}

              {customers.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No customers found</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {searchTerm || showActiveOnly ? "Try adjusting your filters" : "Customers will appear here once they start registering"}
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

// Customer Details Modal Component
function CustomerDetailsModal({ 
  customer, 
  orders,
  onSendEmail,
  onUpdateNotes
}: { 
  customer: Customer; 
  orders: CustomerOrder[];
  onSendEmail: (subject: string, message: string) => void;
  onUpdateNotes: (notes: string) => void;
}) {
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [customerNotes, setCustomerNotes] = useState(customer.notes || "");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending" },
      processing: { variant: "default" as const, label: "Processing" },
      shipped: { variant: "outline" as const, label: "Shipped" },
      delivered: { variant: "default" as const, label: "Delivered" },
      cancelled: { variant: "destructive" as const, label: "Cancelled" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Customer Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-sm font-medium">Name</Label>
              <p className="text-sm">{customer.name}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Email</Label>
              <p className="text-sm">{customer.email}</p>
            </div>
            {customer.phone && (
              <div>
                <Label className="text-sm font-medium">Phone</Label>
                <p className="text-sm">{customer.phone}</p>
              </div>
            )}
            {customer.address && (
              <div>
                <Label className="text-sm font-medium">Address</Label>
                <p className="text-sm">{customer.address}</p>
              </div>
            )}
            <div>
              <Label className="text-sm font-medium">Member Since</Label>
              <p className="text-sm">{new Date(customer.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Status</Label>
              <div className="mt-1">
                <Badge variant={customer.isActive ? "default" : "destructive"}>
                  {customer.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Purchase History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-sm font-medium">Total Orders</Label>
              <p className="text-lg font-semibold">{customer.totalOrders}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Total Spent</Label>
              <p className="text-lg font-semibold">{formatCurrency(customer.totalSpent)}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Average Order Value</Label>
              <p className="text-lg font-semibold">{formatCurrency(customer.averageOrderValue)}</p>
            </div>
            {customer.lastOrderDate && (
              <div>
                <Label className="text-sm font-medium">Last Order</Label>
                <p className="text-sm">{new Date(customer.lastOrderDate).toLocaleDateString()}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length > 0 ? (
            <div className="space-y-3">
              {orders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">#{order.id.slice(-8)}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString()} • {order.itemCount} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(order.total)}</p>
                    {getStatusBadge(order.status)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center py-8 text-gray-500 dark:text-gray-400">
              No orders yet
            </p>
          )}
        </CardContent>
      </Card>

      {/* Customer Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Add notes about this customer..."
              rows={4}
              data-testid="textarea-customer-notes"
            />
            <Button 
              onClick={() => onUpdateNotes(customerNotes)}
              data-testid="button-save-notes"
            >
              Save Notes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Send Email */}
      <Card>
        <CardHeader>
          <CardTitle>Send Email</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="email-subject">Subject</Label>
              <Input
                id="email-subject"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Email subject..."
                data-testid="input-email-subject"
              />
            </div>
            <div>
              <Label htmlFor="email-message">Message</Label>
              <Textarea
                id="email-message"
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                placeholder="Email message..."
                rows={6}
                data-testid="textarea-email-message"
              />
            </div>
            <Button 
              onClick={() => {
                if (emailSubject && emailMessage) {
                  onSendEmail(emailSubject, emailMessage);
                  setEmailSubject("");
                  setEmailMessage("");
                }
              }}
              disabled={!emailSubject || !emailMessage}
              data-testid="button-send-email"
            >
              <Mail className="mr-2 h-4 w-4" />
              Send Email
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}