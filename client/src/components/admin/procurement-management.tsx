import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ProcurementManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Procurement Management</h2>
        <p className="text-muted-foreground">
          Manage procurement orders and automatic inventory updates
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Procurement Orders</CardTitle>
          <CardDescription>
            Coming soon - procurement order management and automation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">This feature is being built...</p>
        </CardContent>
      </Card>
    </div>
  );
}