import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Save, Eye, Plus, X, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Navigation } from "@/components/navigation";

interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

interface SimpleProductForm {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  basePrice: string;
  compareAtPrice: string;
  collectionId: string;
  stockQuantity: number;
  imageUrls: string[];
  colors: string[];
  sizes: string[];
  tags: string[];
  status: "draft" | "published";
}

export default function SimpleAddProductPage() {
  const { user } = useAuth();

  // Check admin access first, before any other hooks
  if (user?.email !== 'delloreofficial@gmail.com') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">Admin access required</p>
          <Button asChild className="mt-4">
            <Link href="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Fetch collections for selection
  const { data: collections = [], isLoading: collectionsLoading } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  const [formData, setFormData] = useState<SimpleProductForm>({
    name: "",
    slug: "",
    description: "",
    shortDescription: "",
    basePrice: "",
    compareAtPrice: "",
    collectionId: "",
    stockQuantity: 0,
    imageUrls: [],
    colors: [],
    sizes: [],
    tags: [],
    status: "draft",
  });

  const [tempInputs, setTempInputs] = useState({
    color: "",
    size: "",
    tag: "",
  });

  // Generate slug from name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleInputChange = (field: keyof SimpleProductForm, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-generate slug when name changes
      if (field === 'name') {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
  };

  const addToArray = (field: 'colors' | 'sizes' | 'tags', value: string) => {
    if (value.trim() && !formData[field].includes(value.trim())) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value.trim()]
      }));
      setTempInputs(prev => ({ ...prev, [field.slice(0, -1)]: '' }));
    }
  };

  const removeFromArray = (field: 'colors' | 'sizes' | 'tags', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = (imageUrl: string) => {
    if (imageUrl) {
      setFormData(prev => ({
        ...prev,
        imageUrls: [...prev.imageUrls, imageUrl]
      }));
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index)
    }));
  };

  const createProductMutation = useMutation({
    mutationFn: async (data: SimpleProductForm & { status: "draft" | "published" }) => {
      // Prepare data for API
      const productData = {
        ...data,
        slug: generateSlug(data.name),
        stockQuantity: Number(data.stockQuantity) || 0,
      };
      
      await apiRequest("POST", "/api/products", productData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product created successfully",
        description: `Product has been saved as ${formData.status}`,
      });
      // Reset form
      setFormData({
        name: "",
        slug: "",
        description: "",
        shortDescription: "",
        basePrice: "",
        compareAtPrice: "",
        collectionId: "",
        stockQuantity: 0,
        imageUrls: [],
        colors: [],
        sizes: [],
        tags: [],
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

  const handleSave = (status: "draft" | "published") => {
    if (!formData.name.trim() || !formData.basePrice.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please fill in product name and base price",
        variant: "destructive",
      });
      return;
    }

    createProductMutation.mutate({ ...formData, status });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
              <h1 className="text-3xl font-semibold">Add New Product</h1>
              <p className="text-muted-foreground">Create a new product for your store</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => handleSave("draft")}
              disabled={createProductMutation.isPending}
              data-testid="button-save-draft"
            >
              <Save className="w-4 h-4 mr-2" />
              Save as Draft
            </Button>
            <Button
              onClick={() => handleSave("published")}
              disabled={createProductMutation.isPending}
              data-testid="button-publish"
            >
              <Eye className="w-4 h-4 mr-2" />
              Publish Now
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter product name"
                    data-testid="input-product-name"
                  />
                </div>

                <div>
                  <Label htmlFor="shortDescription">Short Description</Label>
                  <Input
                    id="shortDescription"
                    value={formData.shortDescription}
                    onChange={(e) => handleInputChange('shortDescription', e.target.value)}
                    placeholder="Brief product description"
                    data-testid="input-short-description"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Full Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Detailed product description"
                    rows={4}
                    data-testid="textarea-description"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Product Images */}
            <Card>
              <CardHeader>
                <CardTitle>Product Images</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Display existing images */}
                {formData.imageUrls.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    {formData.imageUrls.map((url, index) => (
                      <div key={index} className="relative">
                        <img
                          src={url}
                          alt={`Product ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={() => removeImage(index)}
                          data-testid={`button-remove-image-${index}`}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Image uploader */}
                <ObjectUploader
                  onComplete={handleImageUpload}
                  buttonClassName="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product Image
                </ObjectUploader>
              </CardContent>
            </Card>

            {/* Product Variants */}
            <Card>
              <CardHeader>
                <CardTitle>Product Variants</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Colors */}
                <div>
                  <Label>Colors</Label>
                  <div className="flex items-center space-x-2 mt-2">
                    <Input
                      value={tempInputs.color}
                      onChange={(e) => setTempInputs(prev => ({ ...prev, color: e.target.value }))}
                      placeholder="Enter color"
                      onKeyPress={(e) => e.key === 'Enter' && addToArray('colors', tempInputs.color)}
                      data-testid="input-color"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addToArray('colors', tempInputs.color)}
                      data-testid="button-add-color"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.colors.map((color, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-2">
                        {color}
                        <X
                          className="w-3 h-3 cursor-pointer"
                          onClick={() => removeFromArray('colors', index)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <Label>Sizes</Label>
                  <div className="flex items-center space-x-2 mt-2">
                    <Input
                      value={tempInputs.size}
                      onChange={(e) => setTempInputs(prev => ({ ...prev, size: e.target.value }))}
                      placeholder="Enter size (S, M, L, XL)"
                      onKeyPress={(e) => e.key === 'Enter' && addToArray('sizes', tempInputs.size)}
                      data-testid="input-size"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addToArray('sizes', tempInputs.size)}
                      data-testid="button-add-size"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.sizes.map((size, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-2">
                        {size}
                        <X
                          className="w-3 h-3 cursor-pointer"
                          onClick={() => removeFromArray('sizes', index)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <Label>Tags</Label>
                  <div className="flex items-center space-x-2 mt-2">
                    <Input
                      value={tempInputs.tag}
                      onChange={(e) => setTempInputs(prev => ({ ...prev, tag: e.target.value }))}
                      placeholder="Enter tag"
                      onKeyPress={(e) => e.key === 'Enter' && addToArray('tags', tempInputs.tag)}
                      data-testid="input-tag"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addToArray('tags', tempInputs.tag)}
                      data-testid="button-add-tag"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-2">
                        {tag}
                        <X
                          className="w-3 h-3 cursor-pointer"
                          onClick={() => removeFromArray('tags', index)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="basePrice">Base Price * (₦)</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    value={formData.basePrice}
                    onChange={(e) => handleInputChange('basePrice', e.target.value)}
                    placeholder="0.00"
                    data-testid="input-base-price"
                  />
                </div>

                <div>
                  <Label htmlFor="compareAtPrice">Compare at Price (₦)</Label>
                  <Input
                    id="compareAtPrice"
                    type="number"
                    value={formData.compareAtPrice}
                    onChange={(e) => handleInputChange('compareAtPrice', e.target.value)}
                    placeholder="0.00"
                    data-testid="input-compare-price"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Original price for showing discount
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Inventory */}
            <Card>
              <CardHeader>
                <CardTitle>Inventory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="stockQuantity">Stock Quantity</Label>
                  <Input
                    id="stockQuantity"
                    type="number"
                    value={formData.stockQuantity}
                    onChange={(e) => handleInputChange('stockQuantity', parseInt(e.target.value) || 0)}
                    placeholder="0"
                    data-testid="input-stock-quantity"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Organization */}
            <Card>
              <CardHeader>
                <CardTitle>Organization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="collection">Collection</Label>
                  <Select
                    value={formData.collectionId}
                    onValueChange={(value) => handleInputChange('collectionId', value)}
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

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: "draft" | "published") => handleInputChange('status', value)}
                  >
                    <SelectTrigger data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Draft products are not visible to customers
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}