import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function InventoryManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Inventory Management</h2>
        <p className="text-muted-foreground">
          Manage supplier items and inventory items
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
          <CardDescription>
            Coming soon - inventory item management interface
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">This feature is being built...</p>
        </CardContent>
      </Card>
    </div>
  );
}