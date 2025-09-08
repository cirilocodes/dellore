import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Plus, X } from "lucide-react";
import { z } from "zod";

// Collection interface
interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

// Product form schema matching the backend
const productFormSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  basePrice: z.string().min(1, "Base price is required"),
  compareAtPrice: z.string().optional(),
  collectionId: z.string().optional(),
  imageUrls: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(),
  sizes: z.array(z.string()).optional(),
  stockQuantity: z.number().min(0, "Stock quantity must be 0 or greater"),
  tags: z.array(z.string()).optional(),
});

type ProductForm = z.infer<typeof productFormSchema>;

export default function AddProductPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch collections for selection
  const { data: collections = [], isLoading: collectionsLoading } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
  });

  const [formData, setFormData] = useState<ProductForm>({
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
  });

  const [tempImage, setTempImage] = useState("");
  const [tempColor, setTempColor] = useState("");
  const [tempSize, setTempSize] = useState("");
  const [tempTag, setTempTag] = useState("");

  // Redirect if not admin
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

  const createProductMutation = useMutation({
    mutationFn: async (productData: ProductForm) => {
      const result = productFormSchema.safeParse(productData);
      if (!result.success) {
        throw new Error("Please fill in all required fields");
      }
      
      await apiRequest("POST", "/api/products", productData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product created",
        description: "Product has been created successfully",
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProductMutation.mutate(formData);
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const addImageUrl = () => {
    if (tempImage.trim()) {
      setFormData({
        ...formData,
        imageUrls: [...(formData.imageUrls || []), tempImage.trim()]
      });
      setTempImage("");
    }
  };

  const removeImageUrl = (index: number) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls?.filter((_, i) => i !== index) || []
    });
  };

  const addColor = () => {
    if (tempColor.trim()) {
      setFormData({
        ...formData,
        colors: [...(formData.colors || []), tempColor.trim()]
      });
      setTempColor("");
    }
  };

  const removeColor = (index: number) => {
    setFormData({
      ...formData,
      colors: formData.colors?.filter((_, i) => i !== index) || []
    });
  };

  const addSize = () => {
    if (tempSize.trim()) {
      setFormData({
        ...formData,
        sizes: [...(formData.sizes || []), tempSize.trim()]
      });
      setTempSize("");
    }
  };

  const removeSize = (index: number) => {
    setFormData({
      ...formData,
      sizes: formData.sizes?.filter((_, i) => i !== index) || []
    });
  };

  const addTag = () => {
    if (tempTag.trim()) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), tempTag.trim()]
      });
      setTempTag("");
    }
  };

  const removeTag = (index: number) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((_, i) => i !== index) || []
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              asChild
              data-testid="button-back"
            >
              <Link href="/admin">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-display font-light" data-testid="text-add-product-title">
                Add New Product
              </h1>
              <p className="text-muted-foreground mt-1" data-testid="text-add-product-subtitle">
                Create a new product for the Dellore collection
              </p>
            </div>
          </div>
        </div>

        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle data-testid="text-product-form-title">Product Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setFormData({
                        ...formData,
                        name,
                        slug: generateSlug(name)
                      });
                    }}
                    placeholder="e.g., Elegant Evening Dress"
                    data-testid="input-product-name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">Slug *</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g., elegant-evening-dress"
                    data-testid="input-product-slug"
                    required
                  />
                </div>
              </div>

              {/* Collection Selection */}
              <div className="space-y-2">
                <Label htmlFor="collectionId">Category Collection</Label>
                <Select 
                  value={formData.collectionId} 
                  onValueChange={(value) => setFormData({ ...formData, collectionId: value })}
                >
                  <SelectTrigger data-testid="select-collection">
                    <SelectValue placeholder="Select a collection category" />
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
                <p className="text-sm text-muted-foreground">
                  Choose the main category for this product (For Him, For Her, For All, etc.)
                </p>
              </div>

              {/* Descriptions */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="shortDescription">Short Description</Label>
                  <Input
                    id="shortDescription"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Brief product description for listings"
                    data-testid="input-short-description"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Full Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed product description"
                    className="min-h-[120px]"
                    data-testid="textarea-description"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="basePrice">Base Price * (₵)</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                    placeholder="0.00"
                    data-testid="input-base-price"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="compareAtPrice">Compare At Price (₵)</Label>
                  <Input
                    id="compareAtPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.compareAtPrice}
                    onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                    placeholder="0.00"
                    data-testid="input-compare-price"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stockQuantity">Stock Quantity *</Label>
                  <Input
                    id="stockQuantity"
                    type="number"
                    min="0"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    data-testid="input-stock-quantity"
                    required
                  />
                </div>
              </div>

              {/* Image URLs */}
              <div className="space-y-4">
                <div>
                  <Label>Product Images</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={tempImage}
                      onChange={(e) => setTempImage(e.target.value)}
                      placeholder="Enter image URL"
                      data-testid="input-temp-image"
                    />
                    <Button
                      type="button"
                      onClick={addImageUrl}
                      disabled={!tempImage.trim()}
                      data-testid="button-add-image"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                {formData.imageUrls && formData.imageUrls.length > 0 && (
                  <div className="space-y-2">
                    {formData.imageUrls.map((url, index) => (
                      <div key={index} className="flex items-center gap-2" data-testid={`image-url-${index}`}>
                        <Input value={url} readOnly />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeImageUrl(index)}
                          data-testid={`button-remove-image-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Colors */}
              <div className="space-y-4">
                <div>
                  <Label>Available Colors</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={tempColor}
                      onChange={(e) => setTempColor(e.target.value)}
                      placeholder="e.g., Black, Navy Blue"
                      data-testid="input-temp-color"
                    />
                    <Button
                      type="button"
                      onClick={addColor}
                      disabled={!tempColor.trim()}
                      data-testid="button-add-color"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                {formData.colors && formData.colors.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.colors.map((color, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1" data-testid={`color-${index}`}>
                        {color}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 p-0"
                          onClick={() => removeColor(index)}
                          data-testid={`button-remove-color-${index}`}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Sizes */}
              <div className="space-y-4">
                <div>
                  <Label>Available Sizes</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={tempSize}
                      onChange={(e) => setTempSize(e.target.value)}
                      placeholder="e.g., XS, S, M, L, XL"
                      data-testid="input-temp-size"
                    />
                    <Button
                      type="button"
                      onClick={addSize}
                      disabled={!tempSize.trim()}
                      data-testid="button-add-size"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                {formData.sizes && formData.sizes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.sizes.map((size, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1" data-testid={`size-${index}`}>
                        {size}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 p-0"
                          onClick={() => removeSize(index)}
                          data-testid={`button-remove-size-${index}`}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="space-y-4">
                <div>
                  <Label>Product Tags</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={tempTag}
                      onChange={(e) => setTempTag(e.target.value)}
                      placeholder="e.g., evening wear, formal, luxury"
                      data-testid="input-temp-tag"
                    />
                    <Button
                      type="button"
                      onClick={addTag}
                      disabled={!tempTag.trim()}
                      data-testid="button-add-tag"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                {formData.tags && formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="flex items-center gap-1" data-testid={`tag-${index}`}>
                        {tag}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 p-0"
                          onClick={() => removeTag(index)}
                          data-testid={`button-remove-tag-${index}`}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-6">
                <Button
                  type="submit"
                  disabled={createProductMutation.isPending}
                  className="min-w-[150px]"
                  data-testid="button-create-product"
                >
                  {createProductMutation.isPending ? "Creating..." : "Create Product"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}