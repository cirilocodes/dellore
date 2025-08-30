import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, Download, RefreshCw, Plus, Edit2, Eye, Trash2, Settings, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface FieldMapping {
  [sheetHeader: string]: string;
}

interface GoogleSheetsSchema {
  id: string;
  sheetUrl: string;
  sheetId: string;
  worksheetName: string;
  fieldMappings: FieldMapping;
  autoSync: boolean;
  syncFrequency: string;
  syncStatus: string;
  syncMessage?: string;
  lastSyncAt?: Date;
  createdAt: Date;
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
  generatedSku: string;
  finalSku: string;
  customSku?: string;
  extraFields: Record<string, any>;
  sheetRowNumber: number;
  hasDraft: boolean;
  isDeleted: boolean;
  lastSyncedAt: Date;
}

export default function InventoryManagement() {
  const [selectedSchema, setSelectedSchema] = useState<string>('');
  const [newSheetDialog, setNewSheetDialog] = useState(false);
  const [setupData, setSetupData] = useState({
    sheetUrl: '',
    worksheetName: 'Sheet1',
    fieldMappings: {} as FieldMapping,
    autoSync: false,
    syncFrequency: 'manual'
  });
  const [previewData, setPreviewData] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all schemas
  const { data: schemas = [], isLoading: schemasLoading } = useQuery<GoogleSheetsSchema[]>({
    queryKey: ['/api/inventory/schemas'],
    staleTime: 30000
  });

  // Fetch inventory items for selected schema
  const { data: inventoryItems = [], isLoading: itemsLoading } = useQuery<InventoryItem[]>({
    queryKey: ['/api/inventory', selectedSchema, 'items'],
    enabled: !!selectedSchema,
    staleTime: 30000
  });

  // Fetch sync history
  const { data: syncHistory = [] } = useQuery({
    queryKey: ['/api/inventory', selectedSchema, 'sync-history'],
    enabled: !!selectedSchema,
    staleTime: 30000
  });

  // Validate sheet mutation
  const validateSheetMutation = useMutation({
    mutationFn: async (sheetUrl: string) => {
      return apiRequest(`/api/inventory/validate-sheet`, 'POST', { sheetUrl });
    },
    onSuccess: (data: any) => {
      if (data.valid) {
        toast({
          title: "Sheet Validated",
          description: "Successfully connected to the Google Sheet"
        });
        setSetupData(prev => ({ ...prev, sheetUrl: setupData.sheetUrl }));
      } else {
        toast({
          title: "Validation Failed",
          description: "Unable to access the Google Sheet. Make sure it's publicly viewable.",
          variant: "destructive"
        });
      }
    }
  });

  // Detect mappings mutation
  const detectMappingsMutation = useMutation({
    mutationFn: async ({ sheetUrl, worksheetName }: { sheetUrl: string; worksheetName: string }) => {
      return apiRequest(`/api/inventory/detect-mappings`, 'POST', { sheetUrl, worksheetName });
    },
    onSuccess: (data: any) => {
      setPreviewData(data);
      setSetupData(prev => ({ ...prev, fieldMappings: data.suggestedMappings }));
      toast({
        title: "Field Mappings Detected",
        description: `Found ${data.headers.length} columns with ${Object.keys(data.suggestedMappings).length} auto-mapped fields`
      });
    }
  });

  // Setup schema mutation
  const setupSchemaMutation = useMutation({
    mutationFn: async (data: typeof setupData) => {
      return apiRequest(`/api/inventory/setup-schema`, 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory/schemas'] });
      setNewSheetDialog(false);
      setSetupData({
        sheetUrl: '',
        worksheetName: 'Sheet1',
        fieldMappings: {},
        autoSync: false,
        syncFrequency: 'manual'
      });
      setPreviewData(null);
      toast({
        title: "Schema Created",
        description: "Google Sheets inventory source has been set up successfully"
      });
    }
  });

  // Sync inventory mutation
  const syncInventoryMutation = useMutation({
    mutationFn: async (schemaId: string) => {
      return apiRequest(`/api/inventory/sync/${schemaId}`, 'POST');
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      toast({
        title: data.success ? "Sync Completed" : "Sync Completed with Errors",
        description: data.message,
        variant: data.success ? "default" : "destructive"
      });
    }
  });

  // Create product draft mutation
  const createDraftMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return apiRequest(`/api/inventory/items/${itemId}/create-draft`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      toast({
        title: "Product Draft Created",
        description: "Product draft created successfully. You can now publish it from the drafts section."
      });
    }
  });

  const handleValidateSheet = () => {
    if (!setupData.sheetUrl) {
      toast({
        title: "Missing URL",
        description: "Please enter a Google Sheets URL",
        variant: "destructive"
      });
      return;
    }
    validateSheetMutation.mutate(setupData.sheetUrl);
  };

  const handleDetectMappings = () => {
    if (!setupData.sheetUrl || !setupData.worksheetName) {
      toast({
        title: "Missing Information",
        description: "Please enter sheet URL and worksheet name",
        variant: "destructive"
      });
      return;
    }
    detectMappingsMutation.mutate({
      sheetUrl: setupData.sheetUrl,
      worksheetName: setupData.worksheetName
    });
  };

  const handleSetupSchema = () => {
    setupSchemaMutation.mutate(setupData);
  };

  const handleSync = (schemaId: string) => {
    syncInventoryMutation.mutate(schemaId);
  };

  const handleCreateDraft = (itemId: string) => {
    createDraftMutation.mutate(itemId);
  };

  const getSyncStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Synced</Badge>;
      case 'syncing':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1" />Syncing</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800"><AlertCircle className="w-3 h-3 mr-1" />Error</Badge>;
      default:
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  if (schemasLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="inventory-management">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">
            Manage your product inventory with Google Sheets integration
          </p>
        </div>
        <Dialog open={newSheetDialog} onOpenChange={setNewSheetDialog}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-sheet">
              <Plus className="w-4 h-4 mr-2" />
              Add Sheet Source
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Add Google Sheets Inventory Source</DialogTitle>
              <DialogDescription>
                Connect a Google Sheets document to automatically sync inventory data
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sheetUrl">Google Sheets URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="sheetUrl"
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    value={setupData.sheetUrl}
                    onChange={(e) => setSetupData(prev => ({ ...prev, sheetUrl: e.target.value }))}
                    data-testid="input-sheet-url"
                  />
                  <Button 
                    onClick={handleValidateSheet}
                    disabled={validateSheetMutation.isPending}
                    data-testid="button-validate-sheet"
                  >
                    {validateSheetMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Validate"}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="worksheetName">Worksheet Name</Label>
                <Input
                  id="worksheetName"
                  placeholder="Sheet1"
                  value={setupData.worksheetName}
                  onChange={(e) => setSetupData(prev => ({ ...prev, worksheetName: e.target.value }))}
                  data-testid="input-worksheet-name"
                />
              </div>

              <Button 
                onClick={handleDetectMappings}
                disabled={detectMappingsMutation.isPending}
                variant="outline"
                className="w-full"
                data-testid="button-detect-mappings"
              >
                {detectMappingsMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Eye className="w-4 h-4 mr-2" />
                )}
                Preview & Detect Fields
              </Button>

              {previewData && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Field Mappings</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {previewData.headers.map((header: string) => (
                        <div key={header} className="flex justify-between p-2 bg-muted rounded">
                          <span>{header}</span>
                          <Badge variant={setupData.fieldMappings[header] ? "default" : "secondary"}>
                            {setupData.fieldMappings[header] || 'unmapped'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Preview Data</h4>
                    <div className="max-h-32 overflow-auto border rounded">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {previewData.headers.map((header: string) => (
                              <TableHead key={header} className="text-xs">{header}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {previewData.previewData.slice(0, 3).map((row: any, index: number) => (
                            <TableRow key={index}>
                              {previewData.headers.map((header: string) => (
                                <TableCell key={header} className="text-xs">{row[header]}</TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="autoSync"
                        checked={setupData.autoSync}
                        onChange={(e) => setSetupData(prev => ({ ...prev, autoSync: e.target.checked }))}
                        data-testid="checkbox-auto-sync"
                      />
                      <Label htmlFor="autoSync">Enable auto-sync</Label>
                    </div>
                    <Select 
                      value={setupData.syncFrequency}
                      onValueChange={(value) => setSetupData(prev => ({ ...prev, syncFrequency: value }))}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual</SelectItem>
                        <SelectItem value="hourly">Hourly</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setNewSheetDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSetupSchema}
                disabled={setupSchemaMutation.isPending || !previewData}
                data-testid="button-setup-schema"
              >
                {setupSchemaMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Setup Schema
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {schemas.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Upload className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Inventory Sources</h3>
            <p className="text-muted-foreground text-center mb-4">
              Connect your first Google Sheets document to start managing inventory
            </p>
            <Button onClick={() => setNewSheetDialog(true)} data-testid="button-get-started">
              Get Started
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs value={selectedSchema || schemas[0]?.id} onValueChange={setSelectedSchema}>
          <TabsList className="grid w-full grid-cols-auto">
            {schemas.map((schema: GoogleSheetsSchema) => (
              <TabsTrigger key={schema.id} value={schema.id} className="flex items-center gap-2">
                {schema.worksheetName}
                {getSyncStatusBadge(schema.syncStatus)}
              </TabsTrigger>
            ))}
          </TabsList>

          {schemas.map((schema: GoogleSheetsSchema) => (
            <TabsContent key={schema.id} value={schema.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">{schema.worksheetName}</h3>
                  <p className="text-sm text-muted-foreground">
                    Last synced: {schema.lastSyncAt ? format(new Date(schema.lastSyncAt), 'PPp') : 'Never'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleSync(schema.id)}
                    disabled={syncInventoryMutation.isPending}
                    variant="outline"
                    data-testid={`button-sync-${schema.id}`}
                  >
                    {syncInventoryMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    Sync Now
                  </Button>
                  <Button variant="outline" size="icon" data-testid={`button-settings-${schema.id}`}>
                    <Settings className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Inventory Items</CardTitle>
                  <CardDescription>
                    {inventoryItems.length} items synced from Google Sheets
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {itemsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : inventoryItems.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No inventory items found</p>
                      <Button 
                        onClick={() => handleSync(schema.id)}
                        className="mt-4"
                        data-testid={`button-initial-sync-${schema.id}`}
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Sync Inventory
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Cost</TableHead>
                            <TableHead>Variants</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {inventoryItems.map((item: InventoryItem) => (
                            <TableRow key={item.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{item.title || 'Untitled'}</div>
                                  <div className="text-sm text-muted-foreground">Row {item.sheetRowNumber}</div>
                                </div>
                              </TableCell>
                              <TableCell className="font-mono text-sm">{item.finalSku}</TableCell>
                              <TableCell>{item.category || '-'}</TableCell>
                              <TableCell>
                                {item.baseCost ? `${item.currency} ${item.baseCost}` : '-'}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  {item.colors.length > 0 && (
                                    <Badge variant="outline">{item.colors.length} colors</Badge>
                                  )}
                                  {item.sizes.length > 0 && (
                                    <Badge variant="outline">{item.sizes.length} sizes</Badge>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                {item.hasDraft ? (
                                  <Badge className="bg-green-100 text-green-800">Draft Created</Badge>
                                ) : (
                                  <Badge variant="outline">Ready</Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  {!item.hasDraft && (
                                    <Button
                                      size="sm"
                                      onClick={() => handleCreateDraft(item.id)}
                                      disabled={createDraftMutation.isPending}
                                      data-testid={`button-create-draft-${item.id}`}
                                    >
                                      {createDraftMutation.isPending ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Plus className="w-3 h-3" />
                                      )}
                                    </Button>
                                  )}
                                  <Button size="sm" variant="outline" data-testid={`button-edit-${item.id}`}>
                                    <Edit2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}