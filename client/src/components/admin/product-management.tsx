import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ProductManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Product Management</h2>
        <p className="text-muted-foreground">
          Create products from inventory items and manage variants
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            Coming soon - product creation wizard and management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">This feature is being built...</p>
        </CardContent>
      </Card>
    </div>
  );
}