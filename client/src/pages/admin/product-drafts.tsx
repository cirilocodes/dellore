import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, Edit2, Trash2, CheckCircle, AlertCircle, Package, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

interface ProductDraft {
  id: string;
  name: string;
  description?: string;
  category?: string;
  basePrice?: number;
  imageUrls: string[];
  tags: string[];
  stockQuantity: number;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected';
  inventoryItemId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface InventoryItem {
  id: string;
  title?: string;
  description?: string;
  category?: string;
  baseCost?: number;
  currency: string;
  sizes: string[];
  colors: string[];
  images: string[];
  tags: string[];
  finalSku: string;
  extraFields: Record<string, any>;
}

export default function ProductDrafts() {
  const [selectedDraft, setSelectedDraft] = useState<ProductDraft | null>(null);
  const [editDialog, setEditDialog] = useState(false);
  const [publishDialog, setPublishDialog] = useState(false);
  const [editForm, setEditForm] = useState<Partial<ProductDraft>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch product drafts
  const { data: drafts = [], isLoading: draftsLoading } = useQuery<ProductDraft[]>({
    queryKey: ['/api/product-drafts'],
    staleTime: 30000
  });

  // Get inventory item for draft
  const { data: inventoryItem } = useQuery<InventoryItem>({
    queryKey: ['/api/inventory/items', selectedDraft?.inventoryItemId],
    enabled: !!selectedDraft?.inventoryItemId,
    staleTime: 60000
  });

  // Update draft mutation
  const updateDraftMutation = useMutation({
    mutationFn: async ({ draftId, updates }: { draftId: string; updates: Partial<ProductDraft> }) => {
      return apiRequest(`/api/product-drafts/${draftId}`, 'PUT', updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/product-drafts'] });
      setEditDialog(false);
      toast({
        title: "Draft Updated",
        description: "Product draft has been updated successfully"
      });
    }
  });

  // Publish draft mutation
  const publishDraftMutation = useMutation({
    mutationFn: async (draftId: string) => {
      return apiRequest(`/api/product-drafts/${draftId}/publish`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/product-drafts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setPublishDialog(false);
      toast({
        title: "Product Published",
        description: "Product has been published and is now available to customers"
      });
    }
  });

  // Delete draft mutation
  const deleteDraftMutation = useMutation({
    mutationFn: async (draftId: string) => {
      return apiRequest(`/api/product-drafts/${draftId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/product-drafts'] });
      toast({
        title: "Draft Deleted",
        description: "Product draft has been deleted"
      });
    }
  });

  const handleEditDraft = (draft: ProductDraft) => {
    setSelectedDraft(draft);
    setEditForm(draft);
    setEditDialog(true);
  };

  const handleUpdateDraft = () => {
    if (!selectedDraft) return;
    updateDraftMutation.mutate({
      draftId: selectedDraft.id,
      updates: editForm
    });
  };

  const handlePublishDraft = (draft: ProductDraft) => {
    setSelectedDraft(draft);
    setPublishDialog(true);
  };

  const confirmPublish = () => {
    if (!selectedDraft) return;
    publishDraftMutation.mutate(selectedDraft.id);
  };

  const handleDeleteDraft = (draftId: string) => {
    if (confirm('Are you sure you want to delete this draft? This action cannot be undone.')) {
      deleteDraftMutation.mutate(draftId);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline">Draft</Badge>;
      case 'pending_review':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending Review</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (draftsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="product-drafts">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Product Drafts</h1>
          <p className="text-muted-foreground">
            Review and publish product drafts created from inventory
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Package className="w-3 h-3" />
            {drafts.length} drafts
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            {drafts.filter(d => d.status === 'approved').length} approved
          </Badge>
        </div>
      </div>

      {drafts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Product Drafts</h3>
            <p className="text-muted-foreground text-center mb-4">
              Create product drafts from your inventory items to start publishing products
            </p>
            <Button asChild data-testid="button-go-to-inventory">
              <a href="/admin/inventory">Go to Inventory</a>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Product Drafts</CardTitle>
            <CardDescription>
              Review, edit, and publish product drafts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drafts.map((draft) => (
                  <TableRow key={draft.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {draft.imageUrls[0] && (
                          <img 
                            src={draft.imageUrls[0]} 
                            alt={draft.name}
                            className="w-10 h-10 rounded object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                        <div>
                          <div className="font-medium">{draft.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {draft.description?.substring(0, 50)}...
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{draft.category || '-'}</TableCell>
                    <TableCell>
                      {draft.basePrice ? `$${draft.basePrice.toFixed(2)}` : '-'}
                    </TableCell>
                    <TableCell>{draft.stockQuantity}</TableCell>
                    <TableCell>{getStatusBadge(draft.status)}</TableCell>
                    <TableCell>{format(new Date(draft.createdAt), 'MMM d, yyyy')}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditDraft(draft)}
                          data-testid={`button-edit-${draft.id}`}
                        >
                          <Edit2 className="w-3 h-3" />
                        </Button>
                        {(draft.status === 'draft' || draft.status === 'approved') && (
                          <Button
                            size="sm"
                            onClick={() => handlePublishDraft(draft)}
                            disabled={publishDraftMutation.isPending}
                            data-testid={`button-publish-${draft.id}`}
                          >
                            {publishDraftMutation.isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <CheckCircle className="w-3 h-3" />
                            )}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteDraft(draft.id)}
                          disabled={deleteDraftMutation.isPending}
                          data-testid={`button-delete-${draft.id}`}
                        >
                          {deleteDraftMutation.isPending ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Trash2 className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Edit Draft Dialog */}
      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Product Draft</DialogTitle>
            <DialogDescription>
              Update product details before publishing
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                value={editForm.name || ''}
                onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                data-testid="input-edit-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={editForm.description || ''}
                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                data-testid="textarea-edit-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={editForm.category || ''}
                  onValueChange={(value) => setEditForm(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="for-him">FOR HIM</SelectItem>
                    <SelectItem value="for-her">FOR HER</SelectItem>
                    <SelectItem value="for-all">FOR ALL</SelectItem>
                    <SelectItem value="signature">SIGNATURE</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="basePrice">Base Price ($)</Label>
                <Input
                  id="basePrice"
                  type="number"
                  step="0.01"
                  value={editForm.basePrice || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, basePrice: parseFloat(e.target.value) || 0 }))}
                  data-testid="input-edit-price"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stockQuantity">Stock Quantity</Label>
              <Input
                id="stockQuantity"
                type="number"
                value={editForm.stockQuantity || 0}
                onChange={(e) => setEditForm(prev => ({ ...prev, stockQuantity: parseInt(e.target.value) || 0 }))}
                data-testid="input-edit-stock"
              />
            </div>

            {inventoryItem && (
              <div className="p-4 border rounded-lg bg-muted/50">
                <h4 className="font-medium mb-2">Source Inventory Item</h4>
                <div className="text-sm space-y-1">
                  <div><strong>SKU:</strong> {inventoryItem.finalSku}</div>
                  <div><strong>Cost:</strong> {inventoryItem.currency} {inventoryItem.baseCost}</div>
                  {inventoryItem.colors.length > 0 && (
                    <div><strong>Colors:</strong> {inventoryItem.colors.join(', ')}</div>
                  )}
                  {inventoryItem.sizes.length > 0 && (
                    <div><strong>Sizes:</strong> {inventoryItem.sizes.join(', ')}</div>
                  )}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateDraft}
              disabled={updateDraftMutation.isPending}
              data-testid="button-save-draft"
            >
              {updateDraftMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Publish Confirmation Dialog */}
      <Dialog open={publishDialog} onOpenChange={setPublishDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publish Product</DialogTitle>
            <DialogDescription>
              Are you sure you want to publish this product? It will become available to customers.
            </DialogDescription>
          </DialogHeader>
          {selectedDraft && (
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium">{selectedDraft.name}</h4>
                <p className="text-sm text-muted-foreground">{selectedDraft.description}</p>
                <div className="mt-2 flex gap-2">
                  <Badge>{selectedDraft.category}</Badge>
                  <Badge variant="outline">${selectedDraft.basePrice?.toFixed(2)}</Badge>
                  <Badge variant="outline">{selectedDraft.stockQuantity} in stock</Badge>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={confirmPublish}
              disabled={publishDraftMutation.isPending}
              data-testid="button-confirm-publish"
            >
              {publishDraftMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Publish Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}