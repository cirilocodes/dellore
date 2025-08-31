import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import { insertProductSchema, insertUserSchema, insertSupplierSchema, insertOrderSchema, insertCollectionSchema } from "@shared/schema";
import { paystackService } from "./paystack";
import { productWorkflowService } from "./productWorkflow";
import { costingEngineService } from "./costingEngine";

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

  // Collections
  app.get('/api/collections', async (req, res) => {
    try {
      const collections = await storage.getCollections();
      res.json(collections);
    } catch (error) {
      console.error("Error fetching collections:", error);
      res.status(500).json({ message: "Failed to fetch collections" });
    }
  });

  app.post('/api/collections', requireAdmin, async (req, res) => {
    try {
      const validation = insertCollectionSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ errors: validation.error.errors });
      }
      const collection = await storage.createCollection(validation.data);
      res.status(201).json(collection);
    } catch (error) {
      console.error("Error creating collection:", error);
      res.status(500).json({ message: "Failed to create collection" });
    }
  });

  // Products
  app.get('/api/products', async (req, res) => {
    try {
      const { collection, featured, limit = 50, offset = 0 } = req.query;
      const products = await storage.getProducts({
        collectionId: collection as string,
        featured: featured === 'true',
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/products', requireAdmin, async (req, res) => {
    try {
      const validation = insertProductSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ errors: validation.error.errors });
      }
      const product = await storage.createProduct(validation.data);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Get variants for a product
  app.get('/api/variants/:productId', async (req, res) => {
    try {
      const variants = await storage.getVariants(req.params.productId);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching variants:", error);
      res.status(500).json({ message: "Failed to fetch variants" });
    }
  });

  // Orders
  app.get('/api/orders', requireAuth, async (req, res) => {
    try {
      const orders = await storage.getUserOrders(req.user.id);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', requireAuth, async (req, res) => {
    try {
      const validation = insertOrderSchema.safeParse({
        ...req.body,
        userId: req.user.id,
      });
      if (!validation.success) {
        return res.status(400).json({ errors: validation.error.errors });
      }
      const order = await storage.createOrder(validation.data);
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Cart
  app.get('/api/cart', async (req, res) => {
    try {
      const cart = await storage.getCart(req.user?.id, req.sessionID);
      res.json(cart || { items: [] });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post('/api/cart/items', async (req, res) => {
    try {
      const { productId, variantId, quantity } = req.body;
      await storage.addToCart(req.user?.id, req.sessionID, productId, variantId, quantity);
      res.json({ message: "Item added to cart" });
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add item to cart" });
    }
  });

  // Admin stats
  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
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
      const validation = insertSupplierSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ errors: validation.error.errors });
      }
      const supplier = await storage.createSupplier(validation.data);
      res.status(201).json(supplier);
    } catch (error) {
      console.error("Error creating supplier:", error);
      res.status(500).json({ message: "Failed to create supplier" });
    }
  });

  // Wishlist
  app.get('/api/wishlist', requireAuth, async (req, res) => {
    try {
      const wishlist = await storage.getWishlist(req.user.id);
      res.json(wishlist);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.post('/api/wishlist', requireAuth, async (req, res) => {
    try {
      const { productId } = req.body;
      await storage.addToWishlist(req.user.id, productId);
      res.json({ message: "Added to wishlist" });
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ message: "Failed to add to wishlist" });
    }
  });

  // Featured products
  app.get('/api/featured-products', async (req, res) => {
    try {
      const featuredProducts = await storage.getFeaturedProducts();
      res.json(featuredProducts);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  // Product Workflow endpoints
  app.post('/api/admin/products/:id/validate', requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      const productId = req.params.id;
      
      if (status === 'ready') {
        const validation = await productWorkflowService.validateProductForReady(productId);
        res.json(validation);
      } else if (status === 'published') {
        const validation = await productWorkflowService.validateProductForPublish(productId);
        res.json(validation);
      } else {
        res.status(400).json({ message: "Invalid status for validation" });
      }
    } catch (error) {
      console.error("Error validating product:", error);
      res.status(500).json({ message: "Failed to validate product" });
    }
  });

  app.post('/api/admin/products/:id/mark-ready', requireAdmin, async (req, res) => {
    try {
      const result = await productWorkflowService.markProductReady(req.params.id);
      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error marking product ready:", error);
      res.status(500).json({ message: "Failed to mark product ready" });
    }
  });

  app.post('/api/admin/products/:id/publish', requireAdmin, async (req, res) => {
    try {
      const result = await productWorkflowService.publishProduct(req.params.id);
      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error publishing product:", error);
      res.status(500).json({ message: "Failed to publish product" });
    }
  });

  // Variant management with SKU
  app.post('/api/admin/products/:id/variants', requireAdmin, async (req, res) => {
    try {
      const { size, color, price, compareAtPrice, stockQuantity } = req.body;
      const result = await productWorkflowService.createVariantWithSku(req.params.id, {
        size,
        color,
        price: parseFloat(price),
        compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : undefined,
        stockQuantity: stockQuantity || 0
      });
      
      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error creating variant:", error);
      res.status(500).json({ message: "Failed to create variant" });
    }
  });

  app.put('/api/admin/variants/:id/sku', requireAdmin, async (req, res) => {
    try {
      const { sku } = req.body;
      const result = await productWorkflowService.updateVariantSku(req.params.id, sku);
      
      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error updating variant SKU:", error);
      res.status(500).json({ message: "Failed to update SKU" });
    }
  });

  // Costing Engine endpoints
  app.post('/api/admin/variants/:id/calculate-costs', requireAdmin, async (req, res) => {
    try {
      const {
        supplierCost,
        supplierCurrency,
        fxRate,
        shippingCost,
        dutiesTaxes,
        handlingFees,
        miscCosts,
        pricingMethod,
        pricingValue,
        roundingRule
      } = req.body;

      const calculation = await costingEngineService.calculateCosts({
        variantId: req.params.id,
        supplierCost: parseFloat(supplierCost),
        supplierCurrency,
        fxRate: fxRate ? parseFloat(fxRate) : undefined,
        shippingCost: shippingCost ? parseFloat(shippingCost) : undefined,
        dutiesTaxes: dutiesTaxes ? parseFloat(dutiesTaxes) : undefined,
        handlingFees: handlingFees ? parseFloat(handlingFees) : undefined,
        miscCosts: miscCosts ? parseFloat(miscCosts) : undefined,
        pricingMethod,
        pricingValue: pricingValue ? parseFloat(pricingValue) : undefined,
        roundingRule
      });

      res.json(calculation);
    } catch (error) {
      console.error("Error calculating costs:", error);
      res.status(500).json({ message: "Failed to calculate costs" });
    }
  });

  app.post('/api/admin/variants/:id/cost-sheet', requireAdmin, async (req, res) => {
    try {
      const {
        supplierCost,
        supplierCurrency,
        fxRate,
        shippingCost,
        dutiesTaxes,
        handlingFees,
        miscCosts,
        pricingMethod,
        pricingValue,
        roundingRule
      } = req.body;

      const costSheet = await costingEngineService.createOrUpdateCostSheet({
        variantId: req.params.id,
        supplierCost: parseFloat(supplierCost),
        supplierCurrency,
        fxRate: fxRate ? parseFloat(fxRate) : undefined,
        shippingCost: shippingCost ? parseFloat(shippingCost) : undefined,
        dutiesTaxes: dutiesTaxes ? parseFloat(dutiesTaxes) : undefined,
        handlingFees: handlingFees ? parseFloat(handlingFees) : undefined,
        miscCosts: miscCosts ? parseFloat(miscCosts) : undefined,
        pricingMethod,
        pricingValue: pricingValue ? parseFloat(pricingValue) : undefined,
        roundingRule
      });

      res.status(201).json(costSheet);
    } catch (error) {
      console.error("Error creating cost sheet:", error);
      res.status(500).json({ message: "Failed to create cost sheet" });
    }
  });

  app.get('/api/admin/variants/:id/cost-breakdown', requireAdmin, async (req, res) => {
    try {
      const breakdown = await costingEngineService.getCostBreakdown(req.params.id);
      if (!breakdown) {
        return res.status(404).json({ message: "Cost sheet not found" });
      }
      res.json(breakdown);
    } catch (error) {
      console.error("Error getting cost breakdown:", error);
      res.status(500).json({ message: "Failed to get cost breakdown" });
    }
  });

  app.post('/api/admin/cost-sheets/:id/approve', requireAdmin, async (req, res) => {
    try {
      const costSheet = await costingEngineService.approvePriceChange(req.params.id, req.user.id);
      res.json(costSheet);
    } catch (error) {
      console.error("Error approving price change:", error);
      res.status(500).json({ message: "Failed to approve price change" });
    }
  });

  // Payment webhook (placeholder for now)
  app.post('/api/webhooks/paystack', async (req, res) => {
    try {
      // TODO: Implement Paystack webhook verification and order processing
      res.status(200).json({ message: "Webhook received" });
    } catch (error) {
      console.error("Error processing webhook:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}