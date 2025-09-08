import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit, Trash2, Search, Eye, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Collection form schema
const collectionFormSchema = z.object({
  name: z.string().min(1, "Collection name is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

type CollectionFormData = z.infer<typeof collectionFormSchema>;

export default function AdminCollectionManagement() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch collections with search
  const { data: collections = [], isLoading } = useQuery({
    queryKey: ['/api/admin/collections', searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      const response = await fetch(`/api/admin/collections?${params}`);
      if (!response.ok) throw new Error('Failed to fetch collections');
      return response.json();
    },
  });

  // Fetch collection stats for each collection
  const { data: collectionStats = {} } = useQuery({
    queryKey: ['/api/admin/collection-stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/collection-stats');
      if (!response.ok) throw new Error('Failed to fetch collection stats');
      return response.json();
    },
  });

  // Create collection mutation
  const createCollectionMutation = useMutation({
    mutationFn: async (data: CollectionFormData) => {
      const response = await fetch('/api/admin/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create collection');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Collection created successfully" });
      setIsCreateDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/collections'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/collection-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create collection", variant: "destructive" });
    },
  });

  // Update collection mutation
  const updateCollectionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CollectionFormData }) => {
      const response = await fetch(`/api/admin/collections/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update collection');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Collection updated successfully" });
      setEditingCollection(null);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/collections'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update collection", variant: "destructive" });
    },
  });

  // Delete collection mutation
  const deleteCollectionMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/collections/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete collection');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Collection deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/collections'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/collection-stats'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete collection", variant: "destructive" });
    },
  });

  const form = useForm<CollectionFormData>({
    resolver: zodResolver(collectionFormSchema),
    defaultValues: {
      name: "",
      description: "",
      imageUrl: "",
      isActive: true,
    },
  });

  const onSubmit = (data: CollectionFormData) => {
    if (editingCollection) {
      updateCollectionMutation.mutate({ id: editingCollection.id, data });
    } else {
      createCollectionMutation.mutate(data);
    }
  };

  const handleEdit = (collection: any) => {
    setEditingCollection(collection);
    form.reset({
      name: collection.name,
      description: collection.description,
      imageUrl: collection.imageUrl || "",
      isActive: collection.isActive,
    });
  };

  const handleDelete = (collectionId: string) => {
    const collection = collections.find((c: any) => c.id === collectionId);
    const productCount = collectionStats[collectionId]?.productCount || 0;
    
    if (productCount > 0) {
      toast({ 
        title: "Cannot Delete", 
        description: `This collection has ${productCount} products. Please move or delete the products first.`, 
        variant: "destructive" 
      });
      return;
    }

    if (confirm("Are you sure you want to delete this collection?")) {
      deleteCollectionMutation.mutate(collectionId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Collection Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Organize your products into collections and categories
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-collection">
              <Plus className="mr-2 h-4 w-4" />
              Add Collection
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Collection</DialogTitle>
            </DialogHeader>
            <CollectionForm 
              form={form} 
              onSubmit={onSubmit} 
              isLoading={createCollectionMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="max-w-md">
            <Label htmlFor="search">Search Collections</Label>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="search"
                placeholder="Search by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-collections"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Collections Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-gray-200 rounded-t-lg"></div>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(collections as any[]).map((collection: any) => {
            const stats = collectionStats[collection.id] || { productCount: 0, totalValue: 0 };
            
            return (
              <Card key={collection.id} className="overflow-hidden">
                <div className="relative h-48 bg-gray-100 dark:bg-gray-800">
                  {collection.imageUrl ? (
                    <img
                      src={collection.imageUrl}
                      alt={collection.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      <Package className="h-12 w-12" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant={collection.isActive ? "default" : "secondary"}>
                      {collection.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold truncate" data-testid={`text-collection-name-${collection.id}`}>
                      {collection.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {collection.description}
                    </p>
                    <div className="flex justify-between items-center text-sm">
                      <span className="flex items-center">
                        <Package className="h-4 w-4 mr-1" />
                        {stats.productCount} products
                      </span>
                      {stats.totalValue > 0 && (
                        <span className="text-green-600 font-medium">
                          GHS {stats.totalValue.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(collection)}
                          data-testid={`button-edit-${collection.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(collection.id)}
                          data-testid={`button-delete-${collection.id}`}
                          disabled={stats.productCount > 0}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`button-view-${collection.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {collections.length === 0 && !isLoading && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No collections found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start organizing your products by creating your first collection.
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Collection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingCollection} onOpenChange={(open) => !open && setEditingCollection(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Collection</DialogTitle>
          </DialogHeader>
          <CollectionForm 
            form={form} 
            onSubmit={onSubmit} 
            isLoading={updateCollectionMutation.isPending}
            isEditing={true}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Collection Form Component
function CollectionForm({ 
  form, 
  onSubmit, 
  isLoading, 
  isEditing = false 
}: {
  form: any;
  onSubmit: (data: CollectionFormData) => void;
  isLoading: boolean;
  isEditing?: boolean;
}) {
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Collection Name</FormLabel>
                <FormControl>
                  <Input {...field} data-testid="input-collection-name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={4} data-testid="textarea-collection-description" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Image URL (Optional)</FormLabel>
                <FormControl>
                  <Input {...field} data-testid="input-collection-image" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2">
                <FormControl>
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={field.onChange}
                    data-testid="checkbox-collection-active"
                    className="rounded border-gray-300"
                  />
                </FormControl>
                <FormLabel>Active Collection</FormLabel>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end space-x-2">
          <Button type="submit" disabled={isLoading} data-testid="button-save-collection">
            {isLoading ? "Saving..." : isEditing ? "Update Collection" : "Create Collection"}
          </Button>
        </div>
      </form>
    </Form>
  );
}