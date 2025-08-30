import { FinanceDashboard } from "@/components/admin/finance-dashboard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function AdminFinancePage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" asChild data-testid="button-back">
          <a href="/admin">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </a>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Finance Dashboard</h1>
          <p className="text-muted-foreground">Comprehensive financial reporting with KPIs, margins, and export functionality</p>
        </div>
      </div>

      {/* Finance Dashboard Component */}
      <FinanceDashboard />
    </div>
  );
}