import { storage } from "./storage";
import { nanoid } from "nanoid";

export interface ProductValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface SkuGenerationOptions {
  productName: string;
  variantData: {
    size?: string;
    color?: string;
  };
  productId?: string;
}

export class ProductWorkflowService {
  /**
   * Generate SKU for a variant
   * Format: DLR-{PRODUCT_SLUG}-{COLOR}-{SIZE}-{HASH}
   */
  generateSku(options: SkuGenerationOptions): string {
    const { productName, variantData, productId } = options;
    
    // Create product slug from name
    const productSlug = productName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Remove duplicate hyphens
      .substring(0, 20); // Limit length
    
    // Create variant parts
    const colorPart = variantData.color 
      ? variantData.color.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 6)
      : '';
    
    const sizePart = variantData.size 
      ? variantData.size.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 4)
      : '';
    
    // Generate short hash for uniqueness
    const hash = nanoid(4).toLowerCase();
    
    // Construct SKU
    const parts = ['DLR', productSlug];
    if (colorPart) parts.push(colorPart);
    if (sizePart) parts.push(sizePart);
    parts.push(hash);
    
    return parts.join('-').toUpperCase();
  }

  /**
   * Validate SKU uniqueness within a product
   */
  async validateSkuUniqueness(sku: string, productId: string, excludeVariantId?: string): Promise<boolean> {
    const variants = await storage.getVariants(productId);
    
    return !variants.some(variant => 
      variant.sku === sku && variant.id !== excludeVariantId
    );
  }

  /**
   * Validate product for ready status
   */
  async validateProductForReady(productId: string): Promise<ProductValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Get product and variants
      const product = await storage.getProduct(productId);
      if (!product) {
        errors.push("Product not found");
        return { isValid: false, errors, warnings };
      }

      const variants = await storage.getVariants(productId);

      // Basic product validations
      if (!product.name || product.name.trim().length === 0) {
        errors.push("Product name is required");
      }

      if (!product.description || product.description.trim().length === 0) {
        warnings.push("Product description is recommended");
      }

      if (!product.imageUrls || product.imageUrls.length === 0) {
        warnings.push("Product images are recommended");
      }

      // Variant validations
      if (variants.length === 0) {
        errors.push("At least one variant is required");
      } else {
        // Check each variant
        for (const variant of variants) {
          if (!variant.sku || variant.sku.trim().length === 0) {
            errors.push(`Variant ${variant.id} is missing SKU`);
          }

          if (!variant.price || variant.price <= 0) {
            errors.push(`Variant ${variant.id} must have a valid price`);
          }

          // Check SKU uniqueness within product
          const isSkuUnique = await this.validateSkuUniqueness(variant.sku, productId, variant.id);
          if (!isSkuUnique) {
            errors.push(`SKU ${variant.sku} is already used in this product`);
          }
        }

        // Check for duplicate SKUs across variants
        const skuMap = new Map<string, number>();
        variants.forEach(variant => {
          if (variant.sku) {
            const count = skuMap.get(variant.sku) || 0;
            skuMap.set(variant.sku, count + 1);
          }
        });

        skuMap.forEach((count, sku) => {
          if (count > 1) {
            errors.push(`Duplicate SKU found: ${sku}`);
          }
        });
      }

      // Inventory mapping validation - check if variants have supplier sources
      for (const variant of variants) {
        const inventoryMaps = await storage.getInventoryMaps(variant.id);
        if (inventoryMaps.length === 0) {
          warnings.push(`Variant ${variant.sku} has no supplier mapping`);
        } else {
          const preferredMapping = inventoryMaps.find(map => map.isPreferred);
          if (!preferredMapping) {
            warnings.push(`Variant ${variant.sku} has no preferred supplier source`);
          }
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings
      };
    } catch (error) {
      console.error("Error validating product:", error);
      errors.push("Internal validation error");
      return { isValid: false, errors, warnings };
    }
  }

  /**
   * Validate product for publishing
   */
  async validateProductForPublish(productId: string): Promise<ProductValidationResult> {
    const readyValidation = await this.validateProductForReady(productId);
    const errors = [...readyValidation.errors];
    const warnings = [...readyValidation.warnings];

    try {
      const product = await storage.getProduct(productId);
      if (!product) {
        errors.push("Product not found");
        return { isValid: false, errors, warnings };
      }

      // Additional publish validations
      if (product.status !== 'ready') {
        errors.push("Product must be in 'ready' status before publishing");
      }

      // Check if all variants have cost sheets
      const variants = await storage.getVariants(productId);
      for (const variant of variants) {
        const costSheet = await storage.getCostSheet(variant.id);
        if (!costSheet) {
          warnings.push(`Variant ${variant.sku} has no cost sheet - pricing may not be optimal`);
        } else if (costSheet.requiresApproval && !costSheet.approvedAt) {
          errors.push(`Variant ${variant.sku} pricing changes require approval`);
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings
      };
    } catch (error) {
      console.error("Error validating product for publish:", error);
      errors.push("Internal validation error");
      return { isValid: false, errors, warnings };
    }
  }

  /**
   * Transition product to ready status
   */
  async markProductReady(productId: string): Promise<{ success: boolean; message: string; validation?: ProductValidationResult }> {
    try {
      const validation = await this.validateProductForReady(productId);
      
      if (!validation.isValid) {
        return {
          success: false,
          message: "Product validation failed",
          validation
        };
      }

      await storage.updateProductStatus(productId, 'ready');
      
      // Create audit log
      await storage.createAuditLog({
        action: 'product_status_change',
        entityType: 'product',
        entityId: productId,
        newValues: { status: 'ready' },
        oldValues: { status: 'draft' }
      });

      return {
        success: true,
        message: "Product marked as ready",
        validation
      };
    } catch (error) {
      console.error("Error marking product ready:", error);
      return {
        success: false,
        message: "Failed to mark product as ready"
      };
    }
  }

  /**
   * Publish product
   */
  async publishProduct(productId: string): Promise<{ success: boolean; message: string; validation?: ProductValidationResult }> {
    try {
      const validation = await this.validateProductForPublish(productId);
      
      if (!validation.isValid) {
        return {
          success: false,
          message: "Product validation failed",
          validation
        };
      }

      await storage.updateProduct(productId, {
        status: 'published',
        publishedAt: new Date()
      });
      
      // Create audit log
      await storage.createAuditLog({
        action: 'product_published',
        entityType: 'product',
        entityId: productId,
        newValues: { status: 'published', publishedAt: new Date() }
      });

      return {
        success: true,
        message: "Product published successfully",
        validation
      };
    } catch (error) {
      console.error("Error publishing product:", error);
      return {
        success: false,
        message: "Failed to publish product"
      };
    }
  }

  /**
   * Create a new variant with auto-generated SKU
   */
  async createVariantWithSku(productId: string, variantData: {
    size?: string;
    color?: string;
    price: number;
    compareAtPrice?: number;
    stockQuantity?: number;
  }): Promise<{ success: boolean; variant?: any; sku?: string; message: string }> {
    try {
      const product = await storage.getProduct(productId);
      if (!product) {
        return {
          success: false,
          message: "Product not found"
        };
      }

      // Generate SKU
      const sku = this.generateSku({
        productName: product.name,
        variantData: {
          size: variantData.size,
          color: variantData.color
        },
        productId
      });

      // Check SKU uniqueness
      const isUnique = await this.validateSkuUniqueness(sku, productId);
      if (!isUnique) {
        // If not unique, try with a new hash
        const newSku = this.generateSku({
          productName: product.name,
          variantData: {
            size: variantData.size,
            color: variantData.color
          },
          productId
        });
        
        const variant = await storage.createVariant({
          productId,
          sku: newSku,
          size: variantData.size,
          color: variantData.color,
          price: variantData.price.toString(),
          compareAtPrice: variantData.compareAtPrice?.toString(),
          stockQuantity: variantData.stockQuantity || 0
        });

        return {
          success: true,
          variant,
          sku: newSku,
          message: "Variant created with generated SKU"
        };
      }

      // Create variant with generated SKU
      const variant = await storage.createVariant({
        productId,
        sku,
        size: variantData.size,
        color: variantData.color,
        price: variantData.price.toString(),
        compareAtPrice: variantData.compareAtPrice?.toString(),
        stockQuantity: variantData.stockQuantity || 0
      });

      return {
        success: true,
        variant,
        sku,
        message: "Variant created successfully"
      };
    } catch (error) {
      console.error("Error creating variant:", error);
      return {
        success: false,
        message: "Failed to create variant"
      };
    }
  }

  /**
   * Update variant SKU with validation
   */
  async updateVariantSku(variantId: string, newSku: string): Promise<{ success: boolean; message: string }> {
    try {
      const variant = await storage.getVariant(variantId);
      if (!variant) {
        return {
          success: false,
          message: "Variant not found"
        };
      }

      // Validate SKU uniqueness within the product
      const isUnique = await this.validateSkuUniqueness(newSku, variant.productId, variantId);
      if (!isUnique) {
        return {
          success: false,
          message: "SKU already exists in this product"
        };
      }

      await storage.updateVariant(variantId, { sku: newSku });

      // Create audit log
      await storage.createAuditLog({
        action: 'variant_sku_change',
        entityType: 'variant',
        entityId: variantId,
        oldValues: { sku: variant.sku },
        newValues: { sku: newSku }
      });

      return {
        success: true,
        message: "SKU updated successfully"
      };
    } catch (error) {
      console.error("Error updating variant SKU:", error);
      return {
        success: false,
        message: "Failed to update SKU"
      };
    }
  }
}

export const productWorkflowService = new ProductWorkflowService();