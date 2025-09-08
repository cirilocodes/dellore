import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import {
  insertUserSchema,
  insertProductSchema,
  insertProductVariantSchema,
  insertCollectionSchema,
  insertCartSchema,
  insertCartItemSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertWishlistSchema,
  insertReviewSchema,
  insertFeaturedProductSchema,
} from "@shared/schema";

// Authentication middleware
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

// Admin middleware
function requireAdmin(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || req.user?.role !== 'admin') {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

// Costing calculation helper
function calculateCosting(sheet: any) {
  const landedCostGHS = 
    (parseFloat(sheet.supplierCost) * parseFloat(sheet.fxRateToGHS)) +
    parseFloat(sheet.intlShipping) +
    parseFloat(sheet.localShipping) +
    parseFloat(sheet.duties) +
    (parseFloat(sheet.supplierCost) * parseFloat(sheet.fxRateToGHS) * parseFloat(sheet.platformFeesPct) / 100) +
    parseFloat(sheet.miscFees);

  let suggestedPrice: number;
  switch (sheet.pricingRule) {
    case 'margin':
      suggestedPrice = landedCostGHS / (1 - parseFloat(sheet.pricingArg) / 100);
      break;
    case 'multiplier':
      suggestedPrice = landedCostGHS * parseFloat(sheet.pricingArg);
      break;
    case 'fixed':
      suggestedPrice = parseFloat(sheet.pricingArg);
      break;
    default:
      suggestedPrice = landedCostGHS;
  }

  // Apply markdown
  suggestedPrice = suggestedPrice * (1 - parseFloat(sheet.markdownPct || 0) / 100);

  return {
    landedCostGHS: parseFloat(landedCostGHS.toFixed(2)),
    suggestedPrice: parseFloat(suggestedPrice.toFixed(2)),
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

  // User authentication
  app.get('/api/user', requireAuth, async (req, res) => {
    res.json(req.user);
  });

  app.post('/api/logout', requireAuth, (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Suppliers
  app.get('/api/suppliers', requireAdmin, async (req, res) => {
    try {
      const suppliers = await storage.getSuppliers();
      res.json(suppliers);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      res.status(500).json({ message: "Failed to fetch suppliers" });
    }
  });

  app.post('/api/suppliers', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertSupplierSchema.parse(req.body);
      const supplier = await storage.createSupplier(validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'supplier',
        entityId: supplier.id,
        action: 'create',
        before: null,
        after: supplier,
        userId: req.user?.id,
      });
      
      res.status(201).json(supplier);
    } catch (error) {
      console.error("Error creating supplier:", error);
      res.status(500).json({ message: "Failed to create supplier" });
    }
  });

  app.put('/api/suppliers/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const before = await storage.getSupplier(id);
      if (!before) {
        return res.status(404).json({ message: "Supplier not found" });
      }

      const validatedData = insertSupplierSchema.partial().parse(req.body);
      const supplier = await storage.updateSupplier(id, validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'supplier',
        entityId: supplier.id,
        action: 'update',
        before,
        after: supplier,
        userId: req.user?.id,
      });
      
      res.json(supplier);
    } catch (error) {
      console.error("Error updating supplier:", error);
      res.status(500).json({ message: "Failed to update supplier" });
    }
  });

  // SupplierItems
  app.get('/api/supplier-items', requireAdmin, async (req, res) => {
    try {
      const supplierId = req.query.supplierId as string;
      const items = await storage.getSupplierItems(supplierId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching supplier items:", error);
      res.status(500).json({ message: "Failed to fetch supplier items" });
    }
  });

  app.post('/api/supplier-items', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertSupplierItemSchema.parse(req.body);
      const item = await storage.createSupplierItem(validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'supplier_item',
        entityId: item.id,
        action: 'create',
        before: null,
        after: item,
        userId: req.user?.id,
      });
      
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating supplier item:", error);
      res.status(500).json({ message: "Failed to create supplier item" });
    }
  });

  app.put('/api/supplier-items/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const before = await storage.getSupplierItem(id);
      if (!before) {
        return res.status(404).json({ message: "Supplier item not found" });
      }

      const validatedData = insertSupplierItemSchema.partial().parse(req.body);
      const item = await storage.updateSupplierItem(id, validatedData);
      
      // Log audit trail for cost changes
      if (validatedData.baseCost && validatedData.baseCost !== before.baseCost) {
        await storage.createAuditLog({
          entity: 'supplier_item',
          entityId: item.id,
          action: 'cost_update',
          before: { baseCost: before.baseCost },
          after: { baseCost: item.baseCost },
          userId: req.user?.id,
        });
      }
      
      res.json(item);
    } catch (error) {
      console.error("Error updating supplier item:", error);
      res.status(500).json({ message: "Failed to update supplier item" });
    }
  });

  // InventoryItems
  app.get('/api/inventory-items', requireAdmin, async (req, res) => {
    try {
      const items = await storage.getInventoryItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching inventory items:", error);
      res.status(500).json({ message: "Failed to fetch inventory items" });
    }
  });

  app.post('/api/inventory-items', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertInventoryItemSchema.parse(req.body);
      const item = await storage.createInventoryItem(validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'inventory_item',
        entityId: item.id,
        action: 'create',
        before: null,
        after: item,
        userId: req.user?.id,
      });
      
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating inventory item:", error);
      res.status(500).json({ message: "Failed to create inventory item" });
    }
  });

  // Products
  app.get('/api/products', async (req, res) => {
    try {
      const { search, collection, minPrice, maxPrice, colors, sortBy } = req.query;
      
      const filters = {
        search: search as string,
        collection: collection as string,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
        colors: colors ? (colors as string).split(',') : undefined,
        sortBy: sortBy as string,
      };
      
      // Remove undefined values
      Object.keys(filters).forEach(key => 
        filters[key as keyof typeof filters] === undefined && delete filters[key as keyof typeof filters]
      );
      
      const products = await storage.getProducts(Object.keys(filters).length > 0 ? filters : undefined);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Search endpoint
  app.get('/api/search', async (req, res) => {
    try {
      const { q, limit = 10 } = req.query;
      
      if (!q) {
        return res.json({ products: [], collections: [] });
      }
      
      const searchFilters = {
        search: q as string,
      };
      
      const products = await storage.getProducts(searchFilters);
      const collections = await storage.getCollections();
      
      // Filter collections that match search term
      const filteredCollections = collections.filter(collection => 
        collection.name.toLowerCase().includes((q as string).toLowerCase()) ||
        (collection.description && collection.description.toLowerCase().includes((q as string).toLowerCase()))
      );
      
      res.json({
        products: products.slice(0, parseInt(limit as string)),
        collections: filteredCollections.slice(0, 5),
      });
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Search failed" });
    }
  });

  // Get product by slug
  app.get('/api/products/slug/:slug', async (req, res) => {
    try {
      const { slug } = req.params;
      const product = await storage.getProductBySlug(slug);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("Error fetching product by slug:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/products', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'product',
        entityId: product.id,
        action: 'create',
        before: null,
        after: product,
        userId: req.user?.id,
      });
      
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put('/api/products/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const before = await storage.getProduct(id);
      if (!before) {
        return res.status(404).json({ message: "Product not found" });
      }

      const validatedData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(id, validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'product',
        entityId: product.id,
        action: 'update',
        before,
        after: product,
        userId: req.user?.id,
      });
      
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  // ProductVariants
  app.get('/api/products/:productId/variants', requireAdmin, async (req, res) => {
    try {
      const { productId } = req.params;
      const variants = await storage.getProductVariants(productId);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching product variants:", error);
      res.status(500).json({ message: "Failed to fetch product variants" });
    }
  });

  app.post('/api/product-variants', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertProductVariantSchema.parse(req.body);
      const variant = await storage.createProductVariant(validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'product_variant',
        entityId: variant.id,
        action: 'create',
        before: null,
        after: variant,
        userId: req.user?.id,
      });
      
      res.status(201).json(variant);
    } catch (error) {
      console.error("Error creating product variant:", error);
      res.status(500).json({ message: "Failed to create product variant" });
    }
  });

  // CostSheets
  app.get('/api/variants/:variantId/cost-sheets', requireAdmin, async (req, res) => {
    try {
      const { variantId } = req.params;
      const costSheets = await storage.getCostSheets(variantId);
      res.json(costSheets);
    } catch (error) {
      console.error("Error fetching cost sheets:", error);
      res.status(500).json({ message: "Failed to fetch cost sheets" });
    }
  });

  app.post('/api/cost-sheets', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertCostSheetSchema.parse(req.body);
      
      // Calculate costing
      const computed = calculateCosting(validatedData);
      
      // Get latest version for this variant
      const existing = await storage.getCostSheets(validatedData.variantId);
      const version = existing.length > 0 ? Math.max(...existing.map(c => c.version)) + 1 : 1;
      
      const costSheet = await storage.createCostSheet({
        ...validatedData,
        computed,
        version,
      });
      
      // Log audit trail for cost changes
      await storage.createAuditLog({
        entity: 'cost_sheet',
        entityId: costSheet.id,
        action: 'create',
        before: null,
        after: costSheet,
        userId: req.user?.id,
      });
      
      res.status(201).json(costSheet);
    } catch (error) {
      console.error("Error creating cost sheet:", error);
      res.status(500).json({ message: "Failed to create cost sheet" });
    }
  });

  // ProcurementOrders
  app.get('/api/procurement-orders', requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getProcurementOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching procurement orders:", error);
      res.status(500).json({ message: "Failed to fetch procurement orders" });
    }
  });

  app.post('/api/procurement-orders', requireAdmin, async (req, res) => {
    try {
      const validatedData = insertProcurementOrderSchema.parse(req.body);
      const order = await storage.createProcurementOrder(validatedData);
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'procurement_order',
        entityId: order.id,
        action: 'create',
        before: null,
        after: order,
        userId: req.user?.id,
      });
      
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating procurement order:", error);
      res.status(500).json({ message: "Failed to create procurement order" });
    }
  });

  app.put('/api/procurement-orders/:id/status', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!['queued', 'sent', 'confirmed', 'shipped', 'received', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const before = await storage.getProcurementOrder(id);
      if (!before) {
        return res.status(404).json({ message: "Procurement order not found" });
      }

      const order = await storage.updateProcurementOrder(id, { status });
      
      // Handle status transitions
      if (status === 'received') {
        // TODO: Implement procurement automation logic:
        // 1. Update SupplierItem.baseCost if unitCost differs
        // 2. Create new CostSheet versions for linked variants
        // 3. Update lead time intelligence
        // 4. Update StockPolicy if managed
      }
      
      // Log audit trail
      await storage.createAuditLog({
        entity: 'procurement_order',
        entityId: order.id,
        action: 'status_change',
        before: { status: before.status },
        after: { status: order.status },
        userId: req.user?.id,
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error updating procurement order status:", error);
      res.status(500).json({ message: "Failed to update procurement order status" });
    }
  });

  // Admin dashboard stats
  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
      const suppliers = await storage.getSuppliers();
      const supplierItems = await storage.getSupplierItems();
      const inventoryItems = await storage.getInventoryItems();
      const products = await storage.getProducts();
      const procurementOrders = await storage.getProcurementOrders();

      res.json({
        suppliers: suppliers.length,
        supplierItems: supplierItems.length,
        inventoryItems: inventoryItems.length,
        products: products.length,
        procurementOrders: procurementOrders.length,
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // Temporary endpoint for accessing inventory schemas
  app.get('/api/inventory/schemas', requireAdmin, async (req, res) => {
    res.json({
      supplier: insertSupplierSchema.shape,
      supplierItem: insertSupplierItemSchema.shape,
      inventoryItem: insertInventoryItemSchema.shape,
      product: insertProductSchema.shape,
      productVariant: insertProductVariantSchema.shape,
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}