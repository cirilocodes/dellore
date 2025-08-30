import { useState } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Package, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Navigation } from "@/components/navigation";

interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

interface SupplierProduct {
  id: string;
  supplierSku: string;
  name: string;
  description: string | null;
  category: string | null;
  supplierCost: string;
  currency: string;
  imageUrls: string[] | null;
  supplier?: {
    name: string;
  };
}

export default function AddFromInventoryPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // All state hooks
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSupplierProduct, setSelectedSupplierProduct] = useState<SupplierProduct | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [markupPercentage, setMarkupPercentage] = useState("150");
  const [stockQuantity, setStockQuantity] = useState(0);
  const [collectionId, setCollectionId] = useState("");

  // New inventory item form
  const [newItem, setNewItem] = useState({
    name: "",
    supplierSku: "",
    description: "",
    category: "",
    supplierCost: "",
    currency: "USD",
  });

  // All data fetching hooks
  const { data: collections = [] } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  const { data: supplierProducts = [], isLoading: inventoryLoading } = useQuery<SupplierProduct[]>({
    queryKey: ["/api/supplier-products"],
  });

  // All mutation hooks
  const createSupplierProductMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/supplier-products", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/supplier-products"] });
      toast({
        title: "Inventory item added",
        description: "New item has been added to your inventory",
      });
      setNewItem({
        name: "",
        supplierSku: "",
        description: "",
        category: "",
        supplierCost: "",
        currency: "USD",
      });
      setShowAddForm(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add inventory item",
        variant: "destructive",
      });
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/products", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product created successfully",
        description: `${selectedSupplierProduct?.name} has been added to your store`,
      });
      setSelectedSupplierProduct(null);
      setMarkupPercentage("150");
      setStockQuantity(0);
      setCollectionId("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create product",
        variant: "destructive",
      });
    },
  });

  // Helper functions
  const calculateSellingPrice = () => {
    if (!selectedSupplierProduct || !markupPercentage) return "0.00";
    const cost = parseFloat(selectedSupplierProduct.supplierCost);
    const markup = parseFloat(markupPercentage) / 100;
    return (cost * markup).toFixed(2);
  };

  const filteredInventory = supplierProducts.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.supplierSku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectInventoryItem = (item: SupplierProduct) => {
    setSelectedSupplierProduct(item);
  };

  const handleAddToStore = (status: "draft" | "published") => {
    if (!selectedSupplierProduct) {
      toast({
        title: "No inventory item selected",
        description: "Please select an item from your inventory",
        variant: "destructive",
      });
      return;
    }

    if (!markupPercentage || parseFloat(markupPercentage) <= 100) {
      toast({
        title: "Invalid markup",
        description: "Markup percentage must be greater than 100%",
        variant: "destructive",
      });
      return;
    }

    const sellingPrice = calculateSellingPrice();
    const productData = {
      name: selectedSupplierProduct.name,
      slug: selectedSupplierProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      description: selectedSupplierProduct.description || "",
      shortDescription: `${selectedSupplierProduct.category} from our premium collection`,
      basePrice: sellingPrice,
      sku: selectedSupplierProduct.supplierSku,
      supplierProductId: selectedSupplierProduct.id,
      collectionId: collectionId === "none" ? null : collectionId || null,
      stockQuantity: stockQuantity,
      imageUrls: selectedSupplierProduct.imageUrls || [],
      status: status,
      supplierCost: selectedSupplierProduct.supplierCost,
      supplierCurrency: selectedSupplierProduct.currency,
      pricingRule: "multiplier",
      pricingArgument: parseFloat(markupPercentage) / 100,
    };

    createProductMutation.mutate(productData);
  };

  const handleAddInventoryItem = () => {
    if (!newItem.name || !newItem.supplierSku || !newItem.supplierCost) {
      toast({
        title: "Missing required fields",
        description: "Please fill in name, SKU, and cost",
        variant: "destructive",
      });
      return;
    }

    createSupplierProductMutation.mutate({
      ...newItem,
      supplierCost: parseFloat(newItem.supplierCost),
    });
  };

  // Admin access check
  if (user?.email !== 'delloreofficial@gmail.com') {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-semibold mb-2">Access Denied</h1>
            <p className="text-muted-foreground">Admin access required</p>
            <Button asChild className="mt-4">
              <Link href="/">Go Home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild data-testid="button-back">
              <Link href="/admin">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Admin
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-semibold">Add Product from Inventory</h1>
              <p className="text-muted-foreground">Select an item from your supplier inventory to add to your store</p>
            </div>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            variant="outline"
            data-testid="button-add-inventory"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add to Inventory
          </Button>
        </div>

        {/* Add Inventory Item Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50">
            <div className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] bg-background p-6 border rounded-lg shadow-lg">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Add New Inventory Item</h2>
                  <Button variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>
                    ×
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="new-name">Product Name *</Label>
                    <Input
                      id="new-name"
                      value={newItem.name}
                      onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter product name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-sku">SKU *</Label>
                    <Input
                      id="new-sku"
                      value={newItem.supplierSku}
                      onChange={(e) => setNewItem(prev => ({ ...prev, supplierSku: e.target.value }))}
                      placeholder="Enter SKU"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="new-description">Description</Label>
                  <Textarea
                    id="new-description"
                    value={newItem.description}
                    onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Product description"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="new-category">Category</Label>
                    <Input
                      id="new-category"
                      value={newItem.category}
                      onChange={(e) => setNewItem(prev => ({ ...prev, category: e.target.value }))}
                      placeholder="e.g. Clothing, Accessories"
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-currency">Currency</Label>
                    <Select
                      value={newItem.currency}
                      onValueChange={(value) => setNewItem(prev => ({ ...prev, currency: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="GHS">GHS</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="new-cost">Supplier Cost *</Label>
                  <Input
                    id="new-cost"
                    type="number"
                    step="0.01"
                    value={newItem.supplierCost}
                    onChange={(e) => setNewItem(prev => ({ ...prev, supplierCost: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddInventoryItem}
                    disabled={createSupplierProductMutation.isPending}
                  >
                    Add to Inventory
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Inventory Selection */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Inventory Items
                </CardTitle>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  <Input
                    placeholder="Search inventory by name, SKU, or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-inventory"
                  />
                </div>
              </CardHeader>
              <CardContent>
                {inventoryLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full"></div>
                    <span className="ml-3 text-muted-foreground">Loading inventory...</span>
                  </div>
                ) : filteredInventory.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchTerm ? "No inventory items match your search" : "No inventory items available"}
                    <div className="mt-2">
                      <Button onClick={() => setShowAddForm(true)} size="sm">
                        Add your first item
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {filteredInventory.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          selectedSupplierProduct?.id === item.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                        onClick={() => handleSelectInventoryItem(item)}
                        data-testid={`inventory-item-${item.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{item.name}</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              SKU: {item.supplierSku}
                            </p>
                            {item.category && (
                              <Badge variant="secondary" className="mt-2">
                                {item.category}
                              </Badge>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="font-medium">
                              {item.currency} {parseFloat(item.supplierCost).toFixed(2)}
                            </div>
                            <div className="text-xs text-muted-foreground">Supplier Cost</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Product Configuration */}
          <div className="space-y-6">
            {selectedSupplierProduct && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Selected Item</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium">{selectedSupplierProduct.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        SKU: {selectedSupplierProduct.supplierSku}
                      </p>
                    </div>
                    <div className="pt-3 border-t">
                      <div className="text-sm">
                        <div className="flex justify-between">
                          <span>Supplier Cost:</span>
                          <span>{selectedSupplierProduct.currency} {parseFloat(selectedSupplierProduct.supplierCost).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-medium">
                          <span>Selling Price:</span>
                          <span>₦ {calculateSellingPrice()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="markup">Markup Percentage</Label>
                  <Input
                    id="markup"
                    type="number"
                    value={markupPercentage}
                    onChange={(e) => setMarkupPercentage(e.target.value)}
                    placeholder="150"
                    data-testid="input-markup"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    150% = 50% profit margin
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Inventory</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="stock">Initial Stock Quantity</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(parseInt(e.target.value) || 0)}
                    placeholder="0"
                    data-testid="input-stock"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Organization</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="collection">Collection</Label>
                  <Select
                    value={collectionId}
                    onValueChange={setCollectionId}
                  >
                    <SelectTrigger data-testid="select-collection">
                      <SelectValue placeholder="Select collection" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No collection</SelectItem>
                      {collections.map((collection) => (
                        <SelectItem key={collection.id} value={collection.id}>
                          {collection.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Button
                onClick={() => handleAddToStore("published")}
                disabled={createProductMutation.isPending || !selectedSupplierProduct}
                className="w-full"
                data-testid="button-publish"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add to Store
              </Button>
              <Button
                variant="outline"
                onClick={() => handleAddToStore("draft")}
                disabled={createProductMutation.isPending || !selectedSupplierProduct}
                className="w-full"
                data-testid="button-draft"
              >
                Save as Draft
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}