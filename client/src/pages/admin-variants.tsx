import { VariantBuilder } from "@/components/admin/variant-builder";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function AdminVariantsPage() {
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
          <h1 className="text-2xl font-bold">Product Variant Builder</h1>
          <p className="text-muted-foreground">Create products with multiple variants (colors, sizes, materials, etc.)</p>
        </div>
      </div>

      {/* Variant Builder Component */}
      <VariantBuilder />
    </div>
  );
}