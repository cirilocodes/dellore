import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import { insertProductSchema, insertFeaturedProductSchema, insertCollectionSchema, loginUserSchema, registerUserSchema, insertSupplierSchema, insertSupplierProductSchema, insertOrderSchema } from "@shared/schema";
import { calculatePricing, type PricingInput } from "@shared/pricing";
import { paystackService } from "./paystack";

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

  // Validation endpoints
  app.post('/api/validate/login', async (req, res) => {
    try {
      const result = loginUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      res.json({ valid: true });
    } catch (error) {
      res.status(500).json({ message: "Validation failed" });
    }
  });

  app.post('/api/validate/register', async (req, res) => {
    try {
      const result = registerUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      res.json({ valid: true });
    } catch (error) {
      res.status(500).json({ message: "Validation failed" });
    }
  });

  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const products = await storage.getProducts();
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

  app.post('/api/products', requireAdmin, async (req: any, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Collection routes
  app.get('/api/collections', async (req, res) => {
    try {
      const collections = await storage.getCollections();
      res.json(collections);
    } catch (error) {
      console.error("Error fetching collections:", error);
      res.status(500).json({ message: "Failed to fetch collections" });
    }
  });

  app.get('/api/collections/:slug', async (req, res) => {
    try {
      const collection = await storage.getCollectionBySlug(req.params.slug);
      if (!collection) {
        return res.status(404).json({ message: "Collection not found" });
      }
      res.json(collection);
    } catch (error) {
      console.error("Error fetching collection:", error);
      res.status(500).json({ message: "Failed to fetch collection" });
    }
  });

  // Featured products routes
  app.get('/api/featured-products', async (req, res) => {
    try {
      const featuredProducts = await storage.getFeaturedProducts();
      res.json(featuredProducts);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  app.post('/api/featured-products', requireAdmin, async (req: any, res) => {
    try {
      const featuredProductData = insertFeaturedProductSchema.parse(req.body);
      const featuredProduct = await storage.addFeaturedProduct(featuredProductData);
      res.json(featuredProduct);
    } catch (error) {
      console.error("Error adding featured product:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid featured product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add featured product" });
    }
  });

  app.delete('/api/featured-products/:productId', requireAdmin, async (req: any, res) => {
    try {
      const success = await storage.removeFeaturedProduct(req.params.productId);
      if (!success) {
        return res.status(404).json({ message: "Featured product not found" });
      }
      res.json({ message: "Featured product removed successfully" });
    } catch (error) {
      console.error("Error removing featured product:", error);
      res.status(500).json({ message: "Failed to remove featured product" });
    }
  });

  // Cart routes
  app.get('/api/cart', async (req: any, res) => {
    try {
      const userId = req.isAuthenticated() ? req.user.id : undefined;
      const sessionId = req.sessionID;
      
      const cart = await storage.getCart(userId, sessionId);
      res.json(cart || { items: [] });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  // Wishlist routes
  app.get('/api/wishlist', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const wishlist = await storage.getUserWishlist(userId);
      res.json(wishlist);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.post('/api/wishlist', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { productId } = req.body;
      
      const wishlist = await storage.addToWishlist({ userId, productId });
      res.json(wishlist);
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ message: "Failed to add to wishlist" });
    }
  });

  app.delete('/api/wishlist/:productId', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const success = await storage.removeFromWishlist(userId, req.params.productId);
      
      if (!success) {
        return res.status(404).json({ message: "Wishlist item not found" });
      }
      res.json({ message: "Removed from wishlist" });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      res.status(500).json({ message: "Failed to remove from wishlist" });
    }
  });

  // Order routes
  app.get('/api/orders', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      let orders;
      if (user?.role === 'admin') {
        orders = await storage.getOrders();
      } else {
        orders = await storage.getUserOrders(userId);
      }
      
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Admin stats route
  app.get('/api/admin/stats', requireAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // ==================== ADVANCED FEATURES ====================

  // Supplier Management Routes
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
      const result = insertSupplierSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      const supplier = await storage.createSupplier(result.data);
      res.status(201).json(supplier);
    } catch (error) {
      console.error("Error creating supplier:", error);
      res.status(500).json({ message: "Failed to create supplier" });
    }
  });

  app.put('/api/suppliers/:id', requireAdmin, async (req, res) => {
    try {
      const supplier = await storage.updateSupplier(req.params.id, req.body);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error) {
      console.error("Error updating supplier:", error);
      res.status(500).json({ message: "Failed to update supplier" });
    }
  });

  app.delete('/api/suppliers/:id', requireAdmin, async (req, res) => {
    try {
      const success = await storage.deleteSupplier(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json({ message: "Supplier deleted successfully" });
    } catch (error) {
      console.error("Error deleting supplier:", error);
      res.status(500).json({ message: "Failed to delete supplier" });
    }
  });

  // Supplier Products Routes
  app.get('/api/supplier-products', requireAdmin, async (req, res) => {
    try {
      const supplierId = req.query.supplierId as string;
      const supplierProducts = await storage.getSupplierProducts(supplierId);
      res.json(supplierProducts);
    } catch (error) {
      console.error("Error fetching supplier products:", error);
      res.status(500).json({ message: "Failed to fetch supplier products" });
    }
  });

  app.post('/api/supplier-products', requireAdmin, async (req, res) => {
    try {
      const result = insertSupplierProductSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.errors });
      }
      const supplierProduct = await storage.createSupplierProduct(result.data);
      res.status(201).json(supplierProduct);
    } catch (error) {
      console.error("Error creating supplier product:", error);
      res.status(500).json({ message: "Failed to create supplier product" });
    }
  });

  app.put('/api/supplier-products/:id', requireAdmin, async (req, res) => {
    try {
      const supplierProduct = await storage.updateSupplierProduct(req.params.id, req.body);
      if (!supplierProduct) {
        return res.status(404).json({ message: "Supplier product not found" });
      }
      res.json(supplierProduct);
    } catch (error) {
      console.error("Error updating supplier product:", error);
      res.status(500).json({ message: "Failed to update supplier product" });
    }
  });

  // Inventory Management Routes (Excel-like Grid)
  app.get('/api/admin/inventory', requireAdmin, async (req, res) => {
    try {
      const viewMode = req.query.viewMode as string;
      const filters = req.query.filters ? JSON.parse(req.query.filters as string) : {};
      const products = await storage.getInventoryItems(viewMode, filters);
      res.json(products);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.put('/api/admin/inventory/:id', requireAdmin, async (req, res) => {
    try {
      const product = await storage.updateProduct(req.params.id, req.body);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error updating inventory item:", error);
      res.status(500).json({ message: "Failed to update inventory item" });
    }
  });

  app.put('/api/admin/inventory/bulk', requireAdmin, async (req, res) => {
    try {
      const { updates } = req.body;
      const success = await storage.bulkUpdateProducts(updates);
      if (!success) {
        return res.status(500).json({ message: "Bulk update failed" });
      }
      res.json({ message: "Bulk update completed successfully" });
    } catch (error) {
      console.error("Error in bulk update:", error);
      res.status(500).json({ message: "Failed to perform bulk update" });
    }
  });

  app.post('/api/admin/inventory/recompute-pricing', requireAdmin, async (req, res) => {
    try {
      const { itemIds } = req.body;
      const success = await storage.recomputeProductPricing(itemIds);
      if (!success) {
        return res.status(500).json({ message: "Pricing recomputation failed" });
      }
      res.json({ message: "Pricing recomputed successfully" });
    } catch (error) {
      console.error("Error recomputing pricing:", error);
      res.status(500).json({ message: "Failed to recompute pricing" });
    }
  });

  // Pricing Calculation Endpoint
  app.post('/api/calculate-pricing', requireAdmin, async (req, res) => {
    try {
      const pricingInput: PricingInput = req.body;
      const result = calculatePricing(pricingInput);
      res.json(result);
    } catch (error) {
      console.error("Error calculating pricing:", error);
      res.status(500).json({ message: "Failed to calculate pricing" });
    }
  });

  // Settings Routes
  app.get('/api/settings', requireAdmin, async (req, res) => {
    try {
      const category = req.query.category as string;
      const settings = await storage.getSettings(category);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put('/api/settings/:key', requireAdmin, async (req: any, res) => {
    try {
      const { value } = req.body;
      const userId = req.user.id;
      const setting = await storage.updateSetting(req.params.key, value, userId);
      res.json(setting);
    } catch (error) {
      console.error("Error updating setting:", error);
      res.status(500).json({ message: "Failed to update setting" });
    }
  });

  // ==================== PAYMENT PROCESSING ====================

  // Get admin stats
  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getOrders();
      const products = await storage.getProducts();
      const users = await storage.getUsers();

      const revenue = orders
        .filter(order => order.paymentStatus === 'paid')
        .reduce((sum, order) => sum + parseFloat(order.total), 0);

      const stats = {
        revenue: revenue.toString(),
        orders: orders.length,
        products: products.length,
        customers: users.length,
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Initialize payment
  app.post('/api/payments/initialize', requireAuth, async (req: any, res) => {
    try {
      const { cartItems, totalAmount, shippingAddress, billingAddress } = req.body;
      const user = req.user;
      
      // Validate cart items and calculate total
      let calculatedTotal = 0;
      const orderItems = [];
      
      for (const item of cartItems) {
        const product = await storage.getProduct(item.productId);
        if (!product) {
          return res.status(400).json({ message: `Product ${item.productId} not found` });
        }
        
        // Check inventory policy
        if (product.inventoryPolicy === 'stock' && (product.stockQuantity || 0) < item.quantity) {
          return res.status(400).json({ 
            message: `Insufficient stock for ${product.name}. Only ${product.stockQuantity} available.` 
          });
        }
        
        const itemTotal = parseFloat(product.basePrice || "0") * item.quantity;
        calculatedTotal += itemTotal;
        
        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          price: parseFloat(product.basePrice || "0"),
          subtotal: itemTotal,
        });
      }
      
      // Validate total amount
      if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
        return res.status(400).json({ message: "Total amount mismatch" });
      }
      
      // Generate payment reference
      const paymentReference = paystackService.generatePaymentReference("DELLORE");
      
      // Create pending order
      const orderData = {
        email: user.email,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        orderNumber: `DELLORE-${Date.now()}`,
        subtotal: totalAmount.toString(),
        total: totalAmount.toString(),
        userId: user.id,
        items: JSON.stringify(orderItems),
        paymentStatus: 'pending' as const,
        orderStatus: 'pending' as const,
        paymentReference,
        shippingAddress: JSON.stringify(shippingAddress),
        billingAddress: JSON.stringify(billingAddress),
        paymentProvider: 'paystack' as const,
      };
      
      const order = await storage.createOrder(orderData);
      
      // Initialize Paystack payment
      const paymentData = await paystackService.initializePayment({
        email: user.email,
        amount: totalAmount,
        reference: paymentReference,
        callback_url: `${req.protocol}://${req.get('host')}/payment/callback`,
        metadata: {
          orderId: order.id,
          userId: user.id,
          customerName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        },
      });
      
      res.json({
        paymentUrl: paymentData.data.authorization_url,
        reference: paymentReference,
        orderId: order.id,
        accessCode: paymentData.data.access_code,
      });
      
    } catch (error) {
      console.error("Payment initialization error:", error);
      res.status(500).json({ message: "Failed to initialize payment" });
    }
  });

  // Verify payment
  app.post('/api/payments/verify', async (req, res) => {
    try {
      const { reference } = req.body;
      
      if (!reference) {
        return res.status(400).json({ message: "Payment reference is required" });
      }
      
      // Verify payment with Paystack
      const verification = await paystackService.verifyPayment(reference);
      
      if (!verification.status) {
        return res.status(400).json({ message: "Payment verification failed" });
      }
      
      const paymentData = verification.data;
      
      // Find order by payment reference
      const order = await storage.getOrderByPaymentReference(reference);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Update order based on payment status
      if (paymentData.status === 'success') {
        const updatedOrder = await storage.updateOrder(order.id, {
          paymentStatus: 'paid',
          orderStatus: 'processing',
          paidAt: new Date(paymentData.paid_at),
          paymentData: JSON.stringify(paymentData),
        });
        
        // Update inventory for stock-managed products
        const orderItems = JSON.parse(order.items);
        for (const item of orderItems) {
          const product = await storage.getProduct(item.productId);
          if (product?.inventoryPolicy === 'stock') {
            await storage.updateProduct(item.productId, {
              stockQuantity: Math.max(0, (product.stockQuantity || 0) - item.quantity),
            });
          }
        }
        
        // Create audit log
        await storage.createAuditLog({
          userId: order.userId,
          action: 'payment_completed',
          entityType: 'order',
          entityId: order.id,
        });
        
        res.json({
          status: 'success',
          order: updatedOrder,
          paymentData: {
            amount: paymentData.amount / 100, // Convert from kobo to GHS
            currency: paymentData.currency,
            paidAt: paymentData.paid_at,
            channel: paymentData.channel,
            reference: paymentData.reference,
          },
        });
        
      } else {
        await storage.updateOrder(order.id, {
          paymentStatus: 'failed',
          orderStatus: 'cancelled',
          paymentData: JSON.stringify(paymentData),
        });
        
        res.json({
          status: 'failed',
          message: paymentData.gateway_response || 'Payment failed',
        });
      }
      
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // Paystack webhook endpoint
  app.post('/api/webhooks/paystack', async (req, res) => {
    try {
      const signature = req.headers['x-paystack-signature'] as string;
      const body = JSON.stringify(req.body);
      
      // Validate webhook signature
      if (!paystackService.validateWebhookSignature(body, signature)) {
        return res.status(400).json({ message: "Invalid signature" });
      }
      
      const webhookEvent = paystackService.processWebhookEvent(req.body);
      
      // Handle different webhook events
      switch (webhookEvent.eventType) {
        case 'charge.success':
          // Payment successful - this is handled in verify endpoint
          console.log(`Payment successful: ${webhookEvent.reference}`);
          break;
          
        case 'charge.failed':
          // Payment failed
          console.log(`Payment failed: ${webhookEvent.reference}`);
          if (webhookEvent.reference) {
            const order = await storage.getOrderByPaymentReference(webhookEvent.reference);
            if (order) {
              await storage.updateOrder(order.id, {
                paymentStatus: 'failed',
                orderStatus: 'cancelled',
              });
            }
          }
          break;
          
        case 'transfer.success':
        case 'transfer.failed':
        case 'transfer.reversed':
          // Handle transfer events (for future marketplace features)
          console.log(`Transfer event: ${webhookEvent.eventType}`);
          break;
          
        default:
          console.log(`Unhandled webhook event: ${webhookEvent.eventType}`);
      }
      
      res.status(200).json({ message: "Webhook processed successfully" });
      
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  // Payment callback page (for redirect after payment)
  app.get('/payment/callback', async (req, res) => {
    const { reference, trxref } = req.query;
    const paymentReference = reference || trxref;
    
    if (paymentReference) {
      // Redirect to frontend with payment reference for verification
      res.redirect(`/?payment_reference=${paymentReference}&payment_status=callback`);
    } else {
      res.redirect('/?payment_status=error');
    }
  });

  // Get payment fees calculation
  app.post('/api/payments/calculate-fees', async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Valid amount is required" });
      }
      
      const fees = paystackService.calculatePaymentFees(amount);
      res.json(fees);
      
    } catch (error) {
      console.error("Fee calculation error:", error);
      res.status(500).json({ message: "Failed to calculate fees" });
    }
  });

  // List payment transactions (admin only)
  app.get('/api/payments/transactions', requireAdmin, async (req, res) => {
    try {
      const { page = 1, perPage = 50, status, from, to } = req.query;
      
      const transactions = await paystackService.listTransactions({
        page: parseInt(page as string),
        perPage: parseInt(perPage as string),
        status: status as string,
        from: from as string,
        to: to as string,
      });
      
      res.json(transactions);
      
    } catch (error) {
      console.error("Transaction listing error:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
