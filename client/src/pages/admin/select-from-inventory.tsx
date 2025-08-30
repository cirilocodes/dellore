import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

interface ProductForm {
  supplierProductId: string;
  collectionId: string;
  markupPercentage: string;
  stockQuantity: number;
  status: "draft" | "published";
}

export default function SelectFromInventoryPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSupplierProduct, setSelectedSupplierProduct] = useState<SupplierProduct | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Fetch collections and supplier products
  const { data: collections = [] } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  const { data: supplierProducts = [], isLoading: inventoryLoading } = useQuery<SupplierProduct[]>({
    queryKey: ["/api/supplier-products"],
  });

  const [formData, setFormData] = useState<ProductForm>({
    supplierProductId: "",
    collectionId: "",
    markupPercentage: "150", // Default 150% markup (50% profit margin)
    stockQuantity: 0,
    status: "draft",
  });

  const [newItemForm, setNewItemForm] = useState({
    name: "",
    supplierSku: "",
    description: "",
    category: "",
    supplierCost: "",
    currency: "USD",
  });

  // Always render the component structure, use conditional content
  const isAdmin = user?.email === 'delloreofficial@gmail.com';

  if (!isAdmin) {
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

  // Filter supplier products based on search
  const filteredInventory = supplierProducts.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.supplierSku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectInventoryItem = (item: SupplierProduct) => {
    setSelectedSupplierProduct(item);
    setFormData(prev => ({
      ...prev,
      supplierProductId: item.id,
    }));
  };

  const calculateSellingPrice = () => {
    if (!selectedSupplierProduct || !formData.markupPercentage) return "0.00";
    const cost = parseFloat(selectedSupplierProduct.supplierCost);
    const markup = parseFloat(formData.markupPercentage) / 100;
    return (cost * markup).toFixed(2);
  };

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductForm & { status: "draft" | "published" }) => {
      if (!selectedSupplierProduct) throw new Error("No inventory item selected");
      
      const sellingPrice = calculateSellingPrice();
      const productData = {
        name: selectedSupplierProduct.name,
        slug: selectedSupplierProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        description: selectedSupplierProduct.description || "",
        shortDescription: `${selectedSupplierProduct.category} from our premium collection`,
        basePrice: sellingPrice,
        sku: selectedSupplierProduct.supplierSku,
        supplierProductId: data.supplierProductId,
        collectionId: data.collectionId || null,
        stockQuantity: data.stockQuantity,
        imageUrls: selectedSupplierProduct.imageUrls || [],
        status: data.status,
        supplierCost: selectedSupplierProduct.supplierCost,
        supplierCurrency: selectedSupplierProduct.currency,
        pricingRule: "multiplier",
        pricingArgument: parseFloat(data.markupPercentage) / 100,
      };
      
      await apiRequest("POST", "/api/products", productData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product created successfully",
        description: `${selectedSupplierProduct?.name} has been added to your store`,
      });
      // Reset form
      setSelectedSupplierProduct(null);
      setFormData({
        supplierProductId: "",
        collectionId: "",
        markupPercentage: "150",
        stockQuantity: 0,
        status: "draft",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create product",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (status: "draft" | "published") => {
    if (!selectedSupplierProduct) {
      toast({
        title: "No inventory item selected",
        description: "Please select an item from your inventory",
        variant: "destructive",
      });
      return;
    }

    if (!formData.markupPercentage || parseFloat(formData.markupPercentage) <= 100) {
      toast({
        title: "Invalid markup",
        description: "Markup percentage must be greater than 100%",
        variant: "destructive",
      });
      return;
    }

    createProductMutation.mutate({ ...formData, status });
  };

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
        </div>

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
            {/* Selected Item Preview */}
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

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="markup">Markup Percentage</Label>
                  <Input
                    id="markup"
                    type="number"
                    value={formData.markupPercentage}
                    onChange={(e) => setFormData(prev => ({ ...prev, markupPercentage: e.target.value }))}
                    placeholder="150"
                    data-testid="input-markup"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    150% = 50% profit margin
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Inventory */}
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
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, stockQuantity: parseInt(e.target.value) || 0 }))}
                    placeholder="0"
                    data-testid="input-stock"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Organization */}
            <Card>
              <CardHeader>
                <CardTitle>Organization</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="collection">Collection</Label>
                  <Select
                    value={formData.collectionId}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, collectionId: value }))}
                  >
                    <SelectTrigger data-testid="select-collection">
                      <SelectValue placeholder="Select collection" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No collection</SelectItem>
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

            {/* Actions */}
            <div className="space-y-2">
              <Button
                onClick={() => handleSubmit("published")}
                disabled={createProductMutation.isPending || !selectedSupplierProduct}
                className="w-full"
                data-testid="button-publish"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add to Store
              </Button>
              <Button
                variant="outline"
                onClick={() => handleSubmit("draft")}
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